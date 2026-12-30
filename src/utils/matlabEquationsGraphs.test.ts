import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LINEAR_PRESETS,
  executeMatlabTask,
  isDuplicateMatlabReading,
  solveLinearSystemBackslash,
  solvePolynomialRealRoots,
  summarizeMatlabReadings,
  type MatlabReading,
} from './matlabEquationsGraphs';

test('Workstation starts OFF and refuses execution', () => {
  const res = executeMatlabTask({
    powerOn: false,
    taskType: 'polynomial',
    formatMode: 'short',
    polyCoeffs: [1, -5, 6],
    linearPresetId: 'lin-2x2',
    plotPresetId: 'sin-cos',
    plotXMin: 0,
    plotXMax: 6.2832,
  });
  assert.equal(res, null);
});

test('Polynomial roots of x^2 - 5x + 6 = 0 and cubic x^3 - 6x^2 + 11x - 6 = 0 verify with ~0 residual', () => {
  const quad = solvePolynomialRealRoots([1, -5, 6]);
  assert.equal(quad.complex, false);
  assert.deepEqual(quad.roots.map((r) => Math.round(r)), [3, 2]);

  const cubic = solvePolynomialRealRoots([1, -6, 11, -6]);
  assert.equal(cubic.complex, false);
  assert.deepEqual(cubic.roots.map((r) => Math.round(r)), [3, 2, 1]);

  const run = executeMatlabTask({
    powerOn: true,
    taskType: 'polynomial',
    formatMode: 'short',
    polyCoeffs: [1, -5, 6],
    linearPresetId: 'lin-2x2',
    plotPresetId: 'sin-cos',
    plotXMin: 0,
    plotXMax: 6.2832,
  });
  assert.ok(run);
  assert.equal(run.passed, true);
  assert.ok(run.residual < 1e-10);
});

test('Linear system backslash solver A\\b returns exact solution and zero residual', () => {
  const sol2 = solveLinearSystemBackslash(LINEAR_PRESETS[0].A, LINEAR_PRESETS[0].b);
  assert.ok(sol2);
  assert.ok(Math.abs(sol2[0] - 2) < 1e-10);
  assert.ok(Math.abs(sol2[1] - 1) < 1e-10);

  const sol3 = solveLinearSystemBackslash(LINEAR_PRESETS[2].A, LINEAR_PRESETS[2].b);
  assert.ok(sol3);
  assert.ok(Math.abs(sol3[0] - 2) < 1e-10);
  assert.ok(Math.abs(sol3[1] - 3) < 1e-10);
  assert.ok(Math.abs(sol3[2] - -1) < 1e-10);
});

test('Function plot sin(x) & cos(x) over [0, 2pi] verifies sin(pi/2)=1, refuses duplicates, unlocks at 3, and freezes on format switch', () => {
  const r1 = executeMatlabTask({
    powerOn: true,
    taskType: 'polynomial',
    formatMode: 'short',
    polyCoeffs: [1, -5, 6],
    linearPresetId: 'lin-2x2',
    plotPresetId: 'sin-cos',
    plotXMin: 0,
    plotXMax: 6.2832,
  })!;
  const r2 = executeMatlabTask({
    powerOn: true,
    taskType: 'linear-system',
    formatMode: 'short',
    polyCoeffs: [1, -5, 6],
    linearPresetId: 'lin-2x2',
    plotPresetId: 'sin-cos',
    plotXMin: 0,
    plotXMax: 6.2832,
  })!;
  const r3 = executeMatlabTask({
    powerOn: true,
    taskType: 'function-plot',
    formatMode: 'short',
    polyCoeffs: [1, -5, 6],
    linearPresetId: 'lin-2x2',
    plotPresetId: 'sin-cos',
    plotXMin: 0,
    plotXMax: Number((2 * Math.PI).toFixed(4)),
  })!;

  assert.equal(r3.passed, true);
  assert.ok(r3.outputDisplay.includes('1.0000'));

  const readings: MatlabReading[] = [r1, r2, r3].map((r, i) => ({
    id: `m-${i}`,
    taskType: r.taskType,
    taskKey: r.taskKey,
    taskLabel: r.taskLabel,
    command: r.command,
    outputDisplay: r.outputDisplay,
    checkedValue: r.checkedValue,
    residual: r.residual,
    percentError: r.percentError,
    passed: r.passed,
    setup: { formatMode: 'short' },
    plotData: r.plotData,
  }));

  assert.equal(isDuplicateMatlabReading(readings, r1.taskKey), true);
  assert.equal(isDuplicateMatlabReading(readings, 'poly:1,-7,12'), false);

  const summary = summarizeMatlabReadings(readings, { formatMode: 'long' });
  assert.equal(summary.unlocked, true);
  assert.equal(summary.setupMismatch, true);
  assert.equal(summary.recordedSetup.formatMode, 'short');
  assert.equal(summary.passedCount, 3);
  assert.equal(summary.distinctTypes, 3);
});
