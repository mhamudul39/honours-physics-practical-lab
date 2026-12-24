import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WIRE_LENGTH_OPTIONS_CM,
  WIRE_MATERIALS,
  WIRE_MATERIAL_LIST,
  calculateCrossSectionAreaM2,
  computeSpecificResistanceSummary,
  createSpecificResistanceReading,
  evaluateBridgeState,
  formatSci,
  isSpecificResistanceUnlocked,
  measureWireDiameter,
  validateSpecificResistanceReading,
} from './specificResistance';

test('standard resistivities match exact Copper, Constantan, and Nichrome specifications and balance cleanly in middle bridge span', () => {
  assert.equal(WIRE_MATERIALS.copper.standardRhoOhmM, 1.68e-8);
  assert.equal(WIRE_MATERIALS.constantan.standardRhoOhmM, 4.90e-7);
  assert.equal(WIRE_MATERIALS.nichrome.standardRhoOhmM, 1.10e-6);

  for (const spec of WIRE_MATERIAL_LIST) {
    const area = calculateCrossSectionAreaM2(spec.trueDiameterMm);
    assert.ok(area > 0);
    for (const lenCm of WIRE_LENGTH_OPTIONS_CM) {
      const st = evaluateBridgeState(
        spec.id,
        lenCm,
        spec.defaultResistanceBoxOhm,
        50,
        true
      );
      assert.ok(
        st.trueBalanceCm >= 20 && st.trueBalanceCm <= 80,
        `Expected ${spec.id} at L=${lenCm}cm (S=${spec.defaultResistanceBoxOhm}Ω) to balance in [20, 80] cm, got ${st.trueBalanceCm} cm`
      );
    }
  }
});

test('validation refuses open key, unmeasured diameter, unbalanced galvanometer, mixed materials, and duplicate lengths', () => {
  const diam = measureWireDiameter('copper', () => 0.5);

  // Open key
  const openState = evaluateBridgeState('copper', 60, 0.5, 39.1, false);
  assert.equal(openState.galvanometerDiv, 0);
  const openCheck = validateSpecificResistanceReading(openState, diam, []);
  assert.equal(openCheck.allowed, false);
  assert.match(openCheck.warning ?? '', /open/i);

  // Unmeasured diameter
  const balBase = evaluateBridgeState('copper', 60, 0.5, 50, true);
  const balState = evaluateBridgeState('copper', 60, 0.5, balBase.trueBalanceCm, true);
  const noDiamCheck = validateSpecificResistanceReading(balState, null, []);
  assert.equal(noDiamCheck.allowed, false);
  assert.match(noDiamCheck.warning ?? '', /screw gauge/i);

  // Unbalanced galvanometer
  const unbalState = evaluateBridgeState('copper', 60, 0.5, 75, true);
  assert.equal(unbalState.isBalanced, false);
  const unbalCheck = validateSpecificResistanceReading(unbalState, diam, []);
  assert.equal(unbalCheck.allowed, false);
  assert.match(unbalCheck.warning ?? '', /null/i);

  // Valid first reading
  const validCheck = validateSpecificResistanceReading(balState, diam, []);
  assert.equal(validCheck.allowed, true);
  const r1 = createSpecificResistanceReading('r1', 1, balState, diam, () => 0.5);

  // Duplicate length refused
  const dupCheck = validateSpecificResistanceReading(balState, diam, [r1]);
  assert.equal(dupCheck.allowed, false);
  assert.equal(dupCheck.isDuplicate, true);
  assert.match(dupCheck.warning ?? '', /duplicate/i);

  // Mixing wire materials refused
  const niDiam = measureWireDiameter('nichrome', () => 0.5);
  const niBase = evaluateBridgeState('nichrome', 80, 5.0, 50, true);
  const niBal = evaluateBridgeState('nichrome', 80, 5.0, niBase.trueBalanceCm, true);
  const mixCheck = validateSpecificResistanceReading(niBal, niDiam, [r1]);
  assert.equal(mixCheck.allowed, false);
  assert.match(mixCheck.warning ?? '', /clear the observation table/i);
});

test('R vs L slope recovers exact standard resistivity ρ for all 3 materials and stays locked before 3 distinct lengths', () => {
  for (const spec of WIRE_MATERIAL_LIST) {
    const diam = measureWireDiameter(spec.id, () => 0.5); // zero scatter
    const lengths = [40, 80, 120];
    const rows = lengths.map((lenCm, idx) => {
      const probe = evaluateBridgeState(
        spec.id,
        lenCm,
        spec.defaultResistanceBoxOhm,
        50,
        true
      );
      const bal = evaluateBridgeState(
        spec.id,
        lenCm,
        spec.defaultResistanceBoxOhm,
        probe.trueBalanceCm,
        true
      );
      return createSpecificResistanceReading(
        `sr-${spec.id}-${idx}`,
        idx + 1,
        bal,
        diam,
        () => 0.5
      );
    });

    // Locked at 0, 1, 2 distinct lengths
    assert.equal(isSpecificResistanceUnlocked(computeSpecificResistanceSummary([])), false);
    assert.equal(isSpecificResistanceUnlocked(computeSpecificResistanceSummary([rows[0]])), false);
    assert.equal(isSpecificResistanceUnlocked(computeSpecificResistanceSummary(rows.slice(0, 2))), false);

    // Unlocks at 3 distinct lengths and recovers standard ρ within 1.5%
    const summary = computeSpecificResistanceSummary(rows);
    assert.equal(isSpecificResistanceUnlocked(summary), true);
    assert.equal(summary.distinctCount, 3);
    assert.ok(summary.slopeRPerM !== null && summary.slopeRPerM > 0);
    assert.ok(summary.rhoFromSlopeOhmM !== null);
    assert.ok(
      (summary.percentErrorSlope ?? 99) < 1.5,
      `Expected <1.5% error for ${spec.id}, got ${summary.percentErrorSlope}%`
    );
    assert.ok((summary.rSquared ?? 0) > 0.999);
  }

  assert.equal(formatSci(1.68e-8, 'Ω·m'), '1.68 × 10⁻⁸ Ω·m');
  assert.equal(formatSci(1.10e-6, 'Ω·m'), '1.10 × 10⁻⁶ Ω·m');
});
