import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_READINGS_FOR_POB,
  POB_COIL_LIST,
  POB_R_MAX_OHM,
  POB_RATIO_OPTIONS,
  computePobSummary,
  createPobReading,
  decomposeRToRemovedPlugIds,
  evaluatePobBridgeState,
  isPobResultUnlocked,
  sumRemovedPlugsOhm,
  validatePobReading,
} from './postOfficeBox';

test('brass plug decomposition reproduces any integer resistance R from 0 to 11,110 Ω exactly', () => {
  assert.equal(POB_R_MAX_OHM, 11110);
  for (const target of [0, 1, 7, 15, 37, 147, 374, 826, 1465, 3742, 8264, 11110]) {
    const plugs = decomposeRToRemovedPlugIds(target);
    assert.equal(sumRemovedPlugsOhm(plugs), target);
  }
});

test('all 3 unknown coils balance cleanly across 10:10, 100:10, and 1000:10 with exact X = R·Q/P', () => {
  assert.deepEqual([...POB_RATIO_OPTIONS], [10, 100, 1000]);

  for (const coil of POB_COIL_LIST) {
    const readings = [];
    const ratioPairs: Array<[10 | 100 | 1000, 10 | 100 | 1000]> = [
      [10, 10],
      [100, 10],
      [1000, 10],
    ];
    for (let i = 0; i < ratioPairs.length; i++) {
      const [P, Q] = ratioPairs[i];
      const probe = evaluatePobBridgeState(coil.id, P, Q, 10, true, true);
      assert.equal(probe.outOfBoxRange, false);
      assert.ok(probe.nearestNullROhm >= 1 && probe.nearestNullROhm <= POB_R_MAX_OHM);

      const balanced = evaluatePobBridgeState(
        coil.id,
        P,
        Q,
        probe.nearestNullROhm,
        true,
        true
      );
      assert.equal(balanced.isBalanced, true);
      assert.equal(balanced.galvanometerDiv, 0);

      const row = createPobReading(`r-${i}`, i + 1, balanced);
      assert.equal(row.measuredXOhm, Math.round(((probe.nearestNullROhm * Q) / P) * 1000) / 1000);
      readings.push(row);
    }

    // Locked at 1 and 2 distinct ratio settings
    assert.equal(isPobResultUnlocked(computePobSummary(readings.slice(0, 1))), false);
    assert.equal(isPobResultUnlocked(computePobSummary(readings.slice(0, 2))), false);

    // Unlocks at 3 distinct ratio settings with < 1.5% error
    const summary = computePobSummary(readings);
    assert.equal(summary.distinctCount, MIN_READINGS_FOR_POB);
    assert.equal(isPobResultUnlocked(summary), true);
    assert.ok(summary.percentError !== null && summary.percentError < 1.5);
  }
});

test('validation refuses open K1, open K2, out-of-range ratios, unbalanced R, mixed coils, and duplicate (P, Q) ratios', () => {
  const probe = evaluatePobBridgeState('coil-b', 100, 10, 374, true, true);
  assert.equal(probe.isBalanced, true);

  // Open K1
  const openK1 = evaluatePobBridgeState('coil-b', 100, 10, 374, false, true);
  assert.equal(validatePobReading(openK1, []).allowed, false);
  assert.match(validatePobReading(openK1, []).warning ?? '', /K₁/);

  // Open K2
  const openK2 = evaluatePobBridgeState('coil-b', 100, 10, 374, true, false);
  assert.equal(validatePobReading(openK2, []).allowed, false);
  assert.match(validatePobReading(openK2, []).warning ?? '', /K₂/);

  // Out-of-range ratio (Coil A 14.65 Ω at P=10, Q=1000 requires R = 0.1465 Ω < 1 Ω)
  const outRange = evaluatePobBridgeState('coil-a', 10, 1000, 1, true, true);
  assert.equal(outRange.outOfBoxRange, true);
  assert.equal(validatePobReading(outRange, []).allowed, false);

  // Unbalanced galvanometer
  const unbal = evaluatePobBridgeState('coil-b', 100, 10, 350, true, true);
  assert.equal(unbal.isBalanced, false);
  assert.ok(unbal.galvanometerDiv < 0);
  const vUnbal = validatePobReading(unbal, []);
  assert.equal(vUnbal.allowed, false);
  assert.match(vUnbal.warning ?? '', /null/i);

  // Record first valid reading
  const first = createPobReading('r1', 1, probe);
  assert.equal(validatePobReading(probe, []).allowed, true);

  // Duplicate at same (P=100, Q=10) refused
  const vDup = validatePobReading(probe, [first]);
  assert.equal(vDup.allowed, false);
  assert.equal(vDup.isDuplicate, true);
  assert.match(vDup.warning ?? '', /duplicate/i);

  // Different coil refused without clearing table
  const otherProbe = evaluatePobBridgeState('coil-a', 100, 10, 147, true, true);
  const vMixed = validatePobReading(otherProbe, [first]);
  assert.equal(vMixed.allowed, false);
  assert.match(vMixed.warning ?? '', /clear/i);
});
