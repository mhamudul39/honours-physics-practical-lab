import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GAUSS_PRESETS,
  GaussReading,
  computeGaussLiveState,
  computeGaussSummary,
  createGaussReading,
  makeGaussMatrixSignature,
  solveGaussWithSteps,
  validateGaussReading,
} from './gaussElimination';

test('3x3 default system swaps R1 <-> R3 via partial pivoting and solves to exact [2, 1, 3]', () => {
  const p = GAUSS_PRESETS.circuit3;
  const res = solveGaussWithSteps(p.matrixA, p.vectorB);
  assert.equal(res.singular, false);
  assert.equal(res.stages.length, 3);
  assert.equal(res.stages[0].swapped, true);
  assert.equal(res.stages[0].pivotRowFrom, 3);
  assert.equal(res.stages[0].pivotRowTo, 1);
  assert.equal(res.stages[0].pivotValue, 4);
  assert.ok(res.solution);
  assert.ok(Math.abs(res.solution[0] - 2) < 1e-6);
  assert.ok(Math.abs(res.solution[1] - 1) < 1e-6);
  assert.ok(Math.abs(res.solution[2] - 3) < 1e-6);
  assert.ok((res.maxResidual ?? 1) < 1e-6);
});

test('4x4 network system solves to exact [1, 2, -1, 2] with zero residual', () => {
  const p = GAUSS_PRESETS.node4;
  const res = solveGaussWithSteps(p.matrixA, p.vectorB);
  assert.equal(res.singular, false);
  assert.equal(res.stages.length, 4);
  assert.ok(res.solution);
  assert.deepEqual(res.solution, [1, 2, -1, 2]);
  assert.equal(res.maxResidual, 0);
});

test('singular matrix is rejected cleanly without NaN or Infinity', () => {
  const singularA = [
    [1, 2, 3],
    [2, 4, 6],
    [1, 1, 1],
  ];
  const b = [6, 12, 3];
  const res = solveGaussWithSteps(singularA, b);
  assert.equal(res.singular, true);
  assert.equal(res.solution, null);
  assert.match(res.singularReason ?? '', /singular/i);
});

test('Power OFF suppresses live solution and blocks recording', () => {
  const p = GAUSS_PRESETS.circuit3;
  const live = computeGaussLiveState({
    powerOn: false,
    size: 3,
    matrixA: p.matrixA,
    vectorB: p.vectorB,
    activeStage: 3,
  });
  assert.equal(live.solution, null);
  assert.equal(live.currentStageStep, null);
  const val = validateGaussReading(live, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /ON/i);
});

test('Duplicate stage refused, 3 stages unlock Result, and matrix change freezes Result visibly', () => {
  const p = GAUSS_PRESETS.circuit3;
  const readings: GaussReading[] = [];

  for (const stage of [1, 2, 3]) {
    const live = computeGaussLiveState({
      powerOn: true,
      size: 3,
      matrixA: p.matrixA,
      vectorB: p.vectorB,
      activeStage: stage,
    });
    const val = validateGaussReading(live, readings);
    assert.equal(val.ok, true);
    readings.push(createGaussReading(live));
  }

  // Duplicate stage 2 must be refused
  const dupLive = computeGaussLiveState({
    powerOn: true,
    size: 3,
    matrixA: p.matrixA,
    vectorB: p.vectorB,
    activeStage: 2,
  });
  const dupVal = validateGaussReading(dupLive, readings);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /duplicate/i);

  const origSig = makeGaussMatrixSignature(3, p.matrixA, p.vectorB);
  const summary = computeGaussSummary(readings, origSig);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.distinctReadingsCount, 3);
  assert.deepEqual(summary.solution, [2, 1, 3]);

  // Changing matrix after recording keeps rows & Result unlocked and frozen
  const otherSig = makeGaussMatrixSignature(3, GAUSS_PRESETS.force3.matrixA, GAUSS_PRESETS.force3.vectorB);
  const frozenSummary = computeGaussSummary(readings, otherSig);
  assert.equal(frozenSummary.setupMismatch, true);
  assert.equal(frozenSummary.isUnlocked, true);
  assert.deepEqual(frozenSummary.solution, [2, 1, 3]);
});
