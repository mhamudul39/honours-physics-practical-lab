import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BATTERY_EMF_V,
  CIRCUIT_INTERNAL_OHM,
  OHM_RESISTORS,
  computeOhmSummary,
  createOhmReading,
  evaluateOhmCircuitState,
  isOhmResultUnlocked,
  validateOhmReading,
} from './ohmsLaw';

test('open plug key yields zero current and voltage and refuses adding a reading', () => {
  const openState = evaluateOhmCircuitState('coil-b', 20, false);
  assert.equal(openState.currentA, 0);
  assert.equal(openState.voltageV, 0);
  assert.equal(openState.powerW, 0);
  assert.equal(openState.isHighCurrentHeating, false);

  const check = validateOhmReading(openState, []);
  assert.equal(check.allowed, false);
  assert.match(check.warning ?? '', /open/i);
});

test('closed circuit obeys V = I * R across all selectable resistor coils', () => {
  for (const coilId of ['coil-a', 'coil-b', 'coil-c', 'coil-d'] as const) {
    const rTrue = OHM_RESISTORS[coilId].standardResistanceOhm;
    const state = evaluateOhmCircuitState(coilId, 15, true);
    const expectedI = BATTERY_EMF_V / (rTrue + 15 + CIRCUIT_INTERNAL_OHM);
    const expectedV = expectedI * rTrue;
    assert.ok(Math.abs(state.currentA - expectedI) < 0.002);
    assert.ok(Math.abs(state.voltageV - expectedV) < 0.02);
    assert.ok(Math.abs(state.voltageV / state.currentA - rTrue) < 0.15);
  }
});

test('low rheostat resistance on low-ohm coil triggers high-current heating warning', () => {
  const highState = evaluateOhmCircuitState('coil-a', 0, true);
  assert.equal(highState.isHighCurrentHeating, true);
  assert.ok(highState.currentA > 0.7);

  const safeState = evaluateOhmCircuitState('coil-b', 30, true);
  assert.equal(safeState.isHighCurrentHeating, false);
});

test('duplicate rheostat setting and mixed resistor coils are refused cleanly', () => {
  const r1 = createOhmReading('r1', 1, 'coil-b', 20, () => 0.5);

  const dupState = evaluateOhmCircuitState('coil-b', 20, true);
  const dupCheck = validateOhmReading(dupState, [r1]);
  assert.equal(dupCheck.allowed, false);
  assert.equal(dupCheck.isDuplicate, true);
  assert.match(dupCheck.warning ?? '', /duplicate/i);

  const mixedState = evaluateOhmCircuitState('coil-c', 40, true);
  const mixedCheck = validateOhmReading(mixedState, [r1]);
  assert.equal(mixedCheck.allowed, false);
  assert.equal(mixedCheck.isDuplicate, false);
  assert.match(mixedCheck.warning ?? '', /clear the table|switch back/i);
});

test('result unlocks only at >= 3 distinct readings and recovers accurate resistance slope R', () => {
  const r1 = createOhmReading('r1', 1, 'coil-c', 5, () => 0.5);
  const r2 = createOhmReading('r2', 2, 'coil-c', 25, () => 0.5);
  const r3 = createOhmReading('r3', 3, 'coil-c', 50, () => 0.5);

  const sum1 = computeOhmSummary([r1]);
  assert.equal(isOhmResultUnlocked(sum1), false);

  const sum2 = computeOhmSummary([r1, r2]);
  assert.equal(isOhmResultUnlocked(sum2), false);

  // Even 3 rows with only 2 distinct settings stays locked
  const r1Dup = { ...r1, id: 'r1d', index: 3 };
  const sum2WithDup = computeOhmSummary([r1, r1Dup, r2]);
  assert.equal(sum2WithDup.distinctCount, 2);
  assert.equal(isOhmResultUnlocked(sum2WithDup), false);

  const sum3 = computeOhmSummary([r1, r2, r3]);
  assert.equal(isOhmResultUnlocked(sum3), true);
  assert.ok(sum3.meanROhm !== null && Math.abs(sum3.meanROhm - 15.0) < 0.15);
  assert.ok(sum3.slopeROhm !== null && Math.abs(sum3.slopeROhm - 15.0) < 0.15);
  assert.ok(sum3.percentErrorSlope !== null && sum3.percentErrorSlope < 1.5);
  assert.ok(sum3.rSquared !== null && sum3.rSquared > 0.99);
});
