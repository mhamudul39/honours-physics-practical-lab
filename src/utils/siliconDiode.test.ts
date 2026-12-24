import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORWARD_SUPPLY_MAX_V,
  MAX_SAFE_FORWARD_CURRENT_MA,
  MIN_FORWARD_READINGS,
  REVERSE_SUPPLY_MAX_V,
  STANDARD_SI_KNEE_V,
  computeDiodeSummary,
  createDiodeReading,
  evaluateDiodeCircuit,
  isDiodeResultUnlocked,
  solveForwardDiodeOperatingPoint,
  validateDiodeReading,
} from './siliconDiode';

test('silicon diode forward bias stays near zero below 0.50 V, bends near 0.70 V knee, and conducts strongly above knee', () => {
  const low = solveForwardDiodeOperatingPoint(0.35);
  assert.ok(low.diodeVoltageV > 0.33 && low.diodeVoltageV <= 0.35);
  assert.ok(low.currentMa < 0.05, `Expected negligible current below knee, got ${low.currentMa} mA`);

  const knee = solveForwardDiodeOperatingPoint(1.1);
  assert.ok(knee.diodeVoltageV >= 0.65 && knee.diodeVoltageV <= 0.76, `Expected knee voltage ~0.70 V, got ${knee.diodeVoltageV}`);
  assert.ok(knee.currentMa >= 2.0 && knee.currentMa <= 6.0, `Expected moderate knee current, got ${knee.currentMa} mA`);

  const high = solveForwardDiodeOperatingPoint(4.0);
  assert.ok(high.diodeVoltageV >= 0.80 && high.diodeVoltageV <= 1.08);
  assert.ok(high.currentMa >= 25 && high.currentMa <= 36, `Expected strong forward current, got ${high.currentMa} mA`);
});

test('reverse bias keeps saturation current very small (few microamperes) and power OFF zeros meters', () => {
  const offState = evaluateDiodeCircuit('forward', false, 0.5);
  assert.equal(offState.diodeVoltageV, 0);
  assert.equal(offState.forwardCurrentMa, 0);
  assert.equal(offState.isOvercurrent, false);

  const revLow = evaluateDiodeCircuit('reverse', true, 2.0 / REVERSE_SUPPLY_MAX_V);
  const revHigh = evaluateDiodeCircuit('reverse', true, 12.0 / REVERSE_SUPPLY_MAX_V);
  assert.ok(revLow.diodeVoltageV >= 1.9 && revLow.diodeVoltageV <= 2.1);
  assert.ok(revLow.reverseCurrentUa > 1.5 && revLow.reverseCurrentUa < 4.0);
  assert.ok(revHigh.reverseCurrentUa > revLow.reverseCurrentUa && revHigh.reverseCurrentUa < 8.0);
  assert.equal(revHigh.forwardCurrentMa, 0);
});

test('overcurrent safety limit (> 50 mA), power OFF, and duplicate readings are strictly refused', () => {
  const offState = evaluateDiodeCircuit('forward', false, 0.4);
  const offCheck = validateDiodeReading(offState, []);
  assert.equal(offCheck.allowed, false);
  assert.match(offCheck.reason ?? '', /Power key is OFF/i);

  const unsafeState = evaluateDiodeCircuit('forward', true, 1.0); // 6.5 V tap -> > 50 mA
  assert.ok(unsafeState.forwardCurrentMa > MAX_SAFE_FORWARD_CURRENT_MA);
  assert.equal(unsafeState.isOvercurrent, true);
  const unsafeCheck = validateDiodeReading(unsafeState, []);
  assert.equal(unsafeCheck.allowed, false);
  assert.match(unsafeCheck.reason ?? '', /Unsafe current/i);

  const safeState = evaluateDiodeCircuit('forward', true, 2.5 / FORWARD_SUPPLY_MAX_V);
  const firstReading = createDiodeReading('sd-1', safeState, 1);
  const dupCheck = validateDiodeReading(safeState, [firstReading]);
  assert.equal(dupCheck.allowed, false);
  assert.match(dupCheck.reason ?? '', /Duplicate forward/i);

  const revState = evaluateDiodeCircuit('reverse', true, 6.0 / REVERSE_SUPPLY_MAX_V);
  const revReading = createDiodeReading('sd-2', revState, 2);
  const revDupCheck = validateDiodeReading(revState, [firstReading, revReading]);
  assert.equal(revDupCheck.allowed, false);
  assert.match(revDupCheck.reason ?? '', /Duplicate reverse/i);
});

test('result stays locked before 5 distinct forward readings and unlocks knee voltage (~0.70 V) and dynamic resistance from slope', () => {
  const tapsV = [0.30, 0.55, 1.15, 2.20, 3.60, 4.90];
  const readings = [];

  for (let i = 0; i < tapsV.length; i++) {
    const state = evaluateDiodeCircuit('forward', true, tapsV[i] / FORWARD_SUPPLY_MAX_V);
    assert.equal(state.isOvercurrent, false);
    const check = validateDiodeReading(state, readings);
    assert.equal(check.allowed, true);
    readings.push(createDiodeReading(`sd-${i + 1}`, state, i + 1));

    const summary = computeDiodeSummary(readings);
    if (i + 1 < MIN_FORWARD_READINGS) {
      assert.equal(isDiodeResultUnlocked(summary), false);
      assert.equal(summary.kneeVoltageV, null);
      assert.equal(summary.dynamicResistanceOhm, null);
    }
  }

  // Also add 2 reverse readings
  const r1 = createDiodeReading('sd-10', evaluateDiodeCircuit('reverse', true, 5.0 / REVERSE_SUPPLY_MAX_V), 10);
  const r2 = createDiodeReading('sd-11', evaluateDiodeCircuit('reverse', true, 10.0 / REVERSE_SUPPLY_MAX_V), 11);
  const finalSummary = computeDiodeSummary([...readings, r1, r2]);

  assert.equal(isDiodeResultUnlocked(finalSummary), true);
  assert.ok(finalSummary.kneeVoltageV !== null);
  assert.ok(
    Math.abs(finalSummary.kneeVoltageV - STANDARD_SI_KNEE_V) < 0.08,
    `Expected experimental knee voltage near 0.70 V, got ${finalSummary.kneeVoltageV} V`
  );
  assert.ok(
    finalSummary.dynamicResistanceOhm !== null &&
      finalSummary.dynamicResistanceOhm >= 6 &&
      finalSummary.dynamicResistanceOhm <= 18,
    `Expected realistic dynamic resistance 6–18 Ω, got ${finalSummary.dynamicResistanceOhm} Ω`
  );
  assert.ok(finalSummary.meanReverseCurrentUa !== null && finalSummary.meanReverseCurrentUa > 2 && finalSummary.meanReverseCurrentUa < 6);
});
