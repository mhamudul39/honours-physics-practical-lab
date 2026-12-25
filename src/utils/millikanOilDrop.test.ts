import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MILLIKAN_CONSTANTS,
  MILLIKAN_DROPS,
  MILLIKAN_DROP_LIST,
  MIN_DROPS_FOR_MILLIKAN,
  computeMillikanSummary,
  computeRadiusFromFallVelocityM,
  computeStokesTerminalVelocityMS,
  createMillikanReading,
  evaluateMillikanChamberState,
  isMillikanResultUnlocked,
  measureDropFallTime,
  validateMillikanReading,
} from './millikanOilDrop';

test('Stokes law forward/inverse radius and balancing voltage recover q = n*e accurately for all 6 drops', () => {
  assert.equal(MILLIKAN_DROP_LIST.length, 6);

  for (const spec of MILLIKAN_DROP_LIST) {
    const fall = measureDropFallTime(spec.id);
    assert.ok(fall.fallTimeS >= 3.0 && fall.fallTimeS <= 12.0, `Realistic fall time for ${spec.id}`);
    const invertedRUm = computeRadiusFromFallVelocityM(
      computeStokesTerminalVelocityMS(spec.trueRadiusUm * 1e-6)
    ) * 1e6;
    assert.ok(Math.abs(invertedRUm - spec.trueRadiusUm) < 1e-6);

    const stateOff = evaluateMillikanChamberState(spec.id, false, 0);
    assert.equal(stateOff.motionState, 'falling');
    assert.equal(stateOff.isBalanced, false);
    assert.ok(stateOff.trueBalanceVoltageV >= 180 && stateOff.trueBalanceVoltageV <= 550);

    const stateBal = evaluateMillikanChamberState(
      spec.id,
      true,
      stateBalRound(stateOff.trueBalanceVoltageV)
    );
    assert.equal(stateBal.isBalanced, true);
    assert.equal(stateBal.motionState, 'balanced');
    assert.equal(stateBal.netVelocityMmS, 0);

    const reading = createMillikanReading(`m-${spec.id}`, 1, stateBal, fall);
    const expectedE19 = spec.trueChargeN * 1.602;
    assert.ok(
      Math.abs(reading.chargeE19 - expectedE19) / expectedE19 < 0.015,
      `Expected q ≈ ${expectedE19}e-19 C for ${spec.id}, got ${reading.chargeE19}e-19 C`
    );
  }
});

test('validation refuses unmeasured fall time, field OFF, unbalanced voltage, and duplicate drops', () => {
  const dropId = 'drop-1';
  const fall = measureDropFallTime(dropId);
  const stateOff = evaluateMillikanChamberState(dropId, false, 0);

  // 1. Unmeasured fall time
  const noFall = validateMillikanReading(stateOff, null, []);
  assert.equal(noFall.allowed, false);
  assert.match(noFall.warning ?? '', /fall time/i);

  // 2. Field OFF
  const fieldOff = validateMillikanReading(stateOff, fall, []);
  assert.equal(fieldOff.allowed, false);
  assert.match(fieldOff.warning ?? '', /Electric Field is OFF/i);

  // 3. Unbalanced (falling — V too low)
  const lowV = evaluateMillikanChamberState(dropId, true, 120);
  const unbalLow = validateMillikanReading(lowV, fall, []);
  assert.equal(unbalLow.allowed, false);
  assert.match(unbalLow.warning ?? '', /increase plate voltage/i);

  // 4. Unbalanced (rising — V too high)
  const highV = evaluateMillikanChamberState(dropId, true, 620);
  const unbalHigh = validateMillikanReading(highV, fall, []);
  assert.equal(unbalHigh.allowed, false);
  assert.match(unbalHigh.warning ?? '', /decrease plate voltage/i);

  // 5. Balanced — allowed
  const balState = evaluateMillikanChamberState(
    dropId,
    true,
    stateBalRound(stateOff.trueBalanceVoltageV)
  );
  const ok = validateMillikanReading(balState, fall, []);
  assert.equal(ok.allowed, true);
  assert.equal(ok.warning, null);

  // 6. Duplicate drop refused
  const existing = [createMillikanReading('r-1', 1, balState, fall)];
  const dup = validateMillikanReading(balState, fall, existing);
  assert.equal(dup.allowed, false);
  assert.equal(dup.isDuplicate, true);
  assert.match(dup.warning ?? '', /Duplicate drop refused/i);
});

test('result stays locked until 5 distinct drops, then recovers e = 1.602e-19 C within 1.5% from smallest quantization step', () => {
  const readings = [];
  for (let i = 0; i < 4; i++) {
    const spec = MILLIKAN_DROP_LIST[i];
    const fall = measureDropFallTime(spec.id);
    const bal = evaluateMillikanChamberState(
      spec.id,
      true,
      stateBalRound(evaluateMillikanChamberState(spec.id, false, 0).trueBalanceVoltageV)
    );
    readings.push(createMillikanReading(`r-${i + 1}`, i + 1, bal, fall));
  }

  // At 4 drops, strictly locked
  const summary4 = computeMillikanSummary(readings);
  assert.equal(summary4.distinctCount, 4);
  assert.equal(isMillikanResultUnlocked(summary4), false);

  // Add 5th distinct drop -> unlocks!
  const spec5 = MILLIKAN_DROP_LIST[4];
  const fall5 = measureDropFallTime(spec5.id);
  const bal5 = evaluateMillikanChamberState(
    spec5.id,
    true,
    stateBalRound(evaluateMillikanChamberState(spec5.id, false, 0).trueBalanceVoltageV)
  );
  readings.push(createMillikanReading('r-5', 5, bal5, fall5));

  const summary5 = computeMillikanSummary(readings);
  assert.equal(summary5.distinctCount, MIN_DROPS_FOR_MILLIKAN);
  assert.equal(isMillikanResultUnlocked(summary5), true);
  assert.ok(summary5.meanElementaryChargeE19 !== null);
  assert.ok(summary5.elementaryChargeFromStepC !== null);
  assert.ok(summary5.percentError !== null && summary5.percentError < 1.5, `Expected <1.5% error, got ${summary5.percentError}%`);
  const expectedErrFromMean =
    (Math.abs(summary5.meanElementaryChargeE19 * 1e-19 - MILLIKAN_CONSTANTS.standardElementaryChargeC) /
      MILLIKAN_CONSTANTS.standardElementaryChargeC) *
    100;
  assert.ok(Math.abs(summary5.percentError - expectedErrFromMean) < 0.02);
  assert.equal(summary5.standardEC, MILLIKAN_CONSTANTS.standardElementaryChargeC);
  assert.equal(summary5.inferredMultiples['r-1'], MILLIKAN_DROPS['drop-1'].trueChargeN);
  assert.equal(summary5.inferredMultiples['r-3'], MILLIKAN_DROPS['drop-3'].trueChargeN);
  assert.equal(summary5.inferredMultiples['r-5'], MILLIKAN_DROPS['drop-5'].trueChargeN);
});

function stateBalRound(v: number): number {
  return Math.round(v * 2) / 2;
}
