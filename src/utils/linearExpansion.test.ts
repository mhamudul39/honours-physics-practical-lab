import test from 'node:test';
import assert from 'node:assert/strict';
import {
  METAL_MATERIALS,
  calculateTrueExpansionMm,
  computeLinearExpansionSummary,
  createLinearExpansionReading,
  evaluateLinearExpansionState,
  isLinearExpansionResultUnlocked,
  validateLinearExpansionReading,
} from './linearExpansion';

test('linear expansion obeys ΔL = α · L₀ · ΔT for copper, brass, iron, and aluminium', () => {
  // L₀ = 100 cm = 1000 mm, ΔT = 75°C (25°C -> 100°C)
  assert.ok(Math.abs(calculateTrueExpansionMm('copper', 100, 75) - 1.275) < 1e-6);
  assert.ok(Math.abs(calculateTrueExpansionMm('brass', 100, 75) - 1.425) < 1e-6);
  assert.ok(Math.abs(calculateTrueExpansionMm('iron', 100, 75) - 0.9) < 1e-6);
  assert.ok(Math.abs(calculateTrueExpansionMm('aluminium', 100, 75) - 1.725) < 1e-6);

  // Half rod length halves expansion
  assert.ok(Math.abs(calculateTrueExpansionMm('copper', 50, 75) - 0.6375) < 1e-6);
  // Zero temperature rise gives zero expansion
  assert.equal(calculateTrueExpansionMm('aluminium', 100, 0), 0);
});

test('micrometer/spherometer contact detection distinguishes open gap, contact, and over-tightened', () => {
  // Copper, 100 cm, ΔT = 60°C => ΔL = 1.020 mm
  const openState = evaluateLinearExpansionState('copper', 100, 60, 'micrometer', true, 1.3);
  assert.equal(openState.contactStatus, 'open');
  assert.equal(openState.isInContact, false);

  const contactState = evaluateLinearExpansionState('copper', 100, 60, 'micrometer', true, 1.02);
  assert.equal(contactState.contactStatus, 'contact');
  assert.equal(contactState.isInContact, true);

  const tightState = evaluateLinearExpansionState('copper', 100, 60, 'spherometer', true, 0.8);
  assert.equal(tightState.contactStatus, 'overtight');
  assert.equal(tightState.isInContact, false);
});

test('validation rejects ΔT=0, unsteady temperature, non-contact screw, mixed materials/lengths, and warns on duplicate ΔT', () => {
  const zeroT = evaluateLinearExpansionState('copper', 100, 0, 'micrometer', true, 0);
  assert.equal(validateLinearExpansionReading(zeroT, []).allowed, false);

  const unsteady = evaluateLinearExpansionState('copper', 100, 45, 'micrometer', false, 0.77);
  assert.equal(validateLinearExpansionReading(unsteady, []).allowed, false);

  const noContact = evaluateLinearExpansionState('copper', 100, 45, 'micrometer', true, 1.5);
  assert.equal(validateLinearExpansionReading(noContact, []).allowed, false);

  const validCu = evaluateLinearExpansionState('copper', 100, 45, 'micrometer', true, 0.77);
  assert.equal(validateLinearExpansionReading(validCu, []).allowed, true);
  const r1 = createLinearExpansionReading(validCu, 1, 0);

  // Duplicate ΔT warns but allows
  const dupCheck = validateLinearExpansionReading(validCu, [r1]);
  assert.equal(dupCheck.allowed, true);
  assert.equal(dupCheck.isDuplicate, true);
  assert.ok(dupCheck.warning !== null);

  // Mixing material blocked
  const validBrass = evaluateLinearExpansionState('brass', 100, 60, 'micrometer', true, 1.14);
  assert.equal(validateLinearExpansionReading(validBrass, [r1]).allowed, false);

  // Mixing rod length blocked
  const validShortCu = evaluateLinearExpansionState('copper', 50, 60, 'micrometer', true, 0.51);
  assert.equal(validateLinearExpansionReading(validShortCu, [r1]).allowed, false);
});

test('result stays locked until >= 3 distinct ΔT readings, then OLS slope accurately recovers α for all 4 metals', () => {
  for (const materialId of ['copper', 'brass', 'iron', 'aluminium'] as const) {
    const readings = [15, 30, 45, 60, 75].map((dT, idx) => {
      const trueDl = calculateTrueExpansionMm(materialId, 100, dT);
      const st = evaluateLinearExpansionState(materialId, 100, dT, 'micrometer', true, trueDl);
      return createLinearExpansionReading(st, idx + 1);
    });

    // 2 readings must stay locked
    const partialSummary = computeLinearExpansionSummary(readings.slice(0, 2));
    assert.equal(isLinearExpansionResultUnlocked(2, partialSummary), false);

    // 3 identical ΔT readings must stay locked (needs 3 distinct ΔT for slope)
    const dupReadings = [readings[0], readings[0], readings[0]];
    const dupSummary = computeLinearExpansionSummary(dupReadings);
    assert.equal(isLinearExpansionResultUnlocked(3, dupSummary), false);

    // >= 3 distinct ΔT readings unlock and recover standard α within 3%
    const summary = computeLinearExpansionSummary(readings);
    assert.equal(isLinearExpansionResultUnlocked(readings.length, summary), true);
    assert.ok(summary.alphaFromSlopePerC !== null);
    assert.ok(summary.percentError !== null && summary.percentError < 3);

    const std = METAL_MATERIALS[materialId].standardAlphaPerC;
    assert.ok(Math.abs(summary.alphaFromSlopePerC - std) / std < 0.03);
  }
});
