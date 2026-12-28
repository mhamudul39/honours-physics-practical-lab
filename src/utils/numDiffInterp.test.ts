import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NUM_FUNC_PRESETS,
  NumDiffInterpReading,
  buildNodesForExpression,
  computeNumDiffInterpLiveState,
  computeNumDiffInterpSummary,
  createNumDiffInterpReading,
  evaluateLagrange,
  evaluateMathExpression,
  validateNumDiffInterpReading,
} from './numDiffInterp';

test('Safe math expression parser evaluates standard physics functions accurately without eval', () => {
  assert.ok(Math.abs((evaluateMathExpression('sin(x)', Math.PI / 6) ?? 0) - 0.5) < 1e-10);
  assert.ok(Math.abs((evaluateMathExpression('x^3 - 2*x^2 + 3*x + 1', 2) ?? 0) - 7) < 1e-10);
  assert.ok(Math.abs((evaluateMathExpression('exp(0.5)', 0) ?? 0) - Math.exp(0.5)) < 1e-10);
  assert.equal(evaluateMathExpression('invalid$$expr', 1), null);
});

test('Power OFF blocks recording and hides derivative/interpolated values', () => {
  const nodes = buildNodesForExpression('sin(x)', NUM_FUNC_PRESETS.sin.defaultNodesX);
  const live = computeNumDiffInterpLiveState({
    powerOn: false,
    presetId: 'sin',
    expression: 'sin(x)',
    xPoint: 0.75,
    stepH: 0.1,
    nodes,
  });
  assert.equal(live.centralDiff, null);
  assert.equal(live.lagrangeValue, null);
  const val = validateNumDiffInterpReading(live, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /Workbench ON/i);
});

test('Central difference achieves O(h^2) accuracy superior to Forward difference O(h)', () => {
  const nodes = buildNodesForExpression('sin(x)', NUM_FUNC_PRESETS.sin.defaultNodesX);
  const liveLarge = computeNumDiffInterpLiveState({
    powerOn: true,
    presetId: 'sin',
    expression: 'sin(x)',
    xPoint: 0.75,
    stepH: 0.2,
    nodes,
  });
  const liveSmall = computeNumDiffInterpLiveState({
    powerOn: true,
    presetId: 'sin',
    expression: 'sin(x)',
    xPoint: 0.75,
    stepH: 0.1,
    nodes,
  });

  // Central error must be much smaller than forward error
  assert.ok((liveLarge.centralAbsError ?? 1) < (liveLarge.forwardAbsError ?? 0));
  // Halving h reduces central error by ~4x (O(h^2))
  const ratio = (liveLarge.centralAbsError ?? 1) / Math.max(1e-9, liveSmall.centralAbsError ?? 1);
  assert.ok(ratio > 3.5 && ratio < 4.5);
});

test('Lagrange polynomial reproduces degree-3 polynomial identically and interpolates sin(x) accurately', () => {
  const polyNodes = buildNodesForExpression('x^3 - 2*x^2 + 3*x + 1', [0, 0.5, 1, 1.5, 2]);
  const resPoly = evaluateLagrange(polyNodes, 0.75);
  const exactPoly = evaluateMathExpression('x^3 - 2*x^2 + 3*x + 1', 0.75)!;
  assert.ok(resPoly !== null && Math.abs(resPoly.value - exactPoly) < 1e-6);

  const sinNodes = buildNodesForExpression('sin(x)', [0, 0.5, 1, 1.5, 2]);
  const resSin = evaluateLagrange(sinNodes, 0.75);
  assert.ok(resSin !== null && Math.abs(resSin.value - Math.sin(0.75)) < 1e-3);
});

test('Duplicate step rejection, 3-reading Result unlock, and setup-freeze visibility on setup change', () => {
  const nodes = buildNodesForExpression('sin(x)', [0, 0.5, 1, 1.5, 2]);
  const rows: NumDiffInterpReading[] = [];

  for (const h of [0.25, 0.1, 0.05]) {
    const live = computeNumDiffInterpLiveState({
      powerOn: true,
      presetId: 'sin',
      expression: 'sin(x)',
      xPoint: 0.75,
      stepH: h,
      nodes,
    });
    assert.equal(validateNumDiffInterpReading(live, rows).ok, true);
    rows.push(createNumDiffInterpReading(live));
  }

  // Duplicate h = 0.05 refused
  const dupLive = computeNumDiffInterpLiveState({
    powerOn: true,
    presetId: 'sin',
    expression: 'sin(x)',
    xPoint: 0.75,
    stepH: 0.05,
    nodes,
  });
  const dupVal = validateNumDiffInterpReading(dupLive, rows);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /Duplicate/i);

  // Result unlocked at 3 distinct h values
  const summary = computeNumDiffInterpSummary(rows, 'sin(x)', 0.75);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.totalReadings, 3);
  assert.equal(summary.bestCentralReading?.stepH, 0.05);

  // Changing x or function keeps Result visible and frozen
  const frozen = computeNumDiffInterpSummary(rows, 'exp(x)', 1.0);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.totalReadings, 3);
});
