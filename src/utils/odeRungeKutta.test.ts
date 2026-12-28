import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ODE_PRESETS,
  OdeReading,
  computeOdeLiveState,
  computeOdeSummary,
  createOdeReading,
  evaluateOdeRhs,
  integrateOdeTrajectory,
  makeOdeSetupSignature,
  validateOdeReading,
} from './odeRungeKutta';

test('safe 2-variable parser evaluates f(x, y) accurately and rejects invalid input', () => {
  assert.equal(evaluateOdeRhs('x + y', 2, 3), 5);
  assert.ok(Math.abs((evaluateOdeRhs('-0.8*y + sin(x)', 0, 5) ?? 0) - -4) < 1e-10);
  assert.equal(evaluateOdeRhs('2 - y', 1, 0.5), 1.5);
  assert.equal(evaluateOdeRhs('alert(1)', 0, 1), null);
});

test('RK4 beats Euler dramatically on dy/dx = y with h = 0.2 up to x = 2.0', () => {
  const p = ODE_PRESETS.expGrowth;
  const traj = integrateOdeTrajectory({
    presetId: 'expGrowth',
    expression: p.expression,
    x0: p.x0,
    y0: p.y0,
    xFinal: p.xFinal,
    stepH: 0.2,
  });
  assert.equal(traj.valid, true);
  assert.equal(traj.steps.length, 11); // n = 0 .. 10
  const last = traj.steps[10];
  assert.equal(last.x, 2);
  const exactE2 = Math.exp(2);
  assert.ok(Math.abs((last.exactY ?? 0) - exactE2) < 1e-5);
  // RK4 error at x=2 with h=0.2 is ~1e-4, whereas Euler error is >1.1
  assert.ok((last.rk4AbsError ?? 1) < 0.001);
  assert.ok((last.eulerAbsError ?? 0) > 1.0);
  assert.ok((last.eulerAbsError ?? 0) / (last.rk4AbsError ?? 1) > 1000);
});

test('Power OFF hides live values and blocks recording', () => {
  const p = ODE_PRESETS.expGrowth;
  const live = computeOdeLiveState({
    powerOn: false,
    presetId: 'expGrowth',
    expression: p.expression,
    x0: p.x0,
    y0: p.y0,
    xFinal: p.xFinal,
    stepH: 0.2,
    activeStepIndex: 5,
  });
  assert.equal(live.currentPoint, null);
  const val = validateOdeReading(live, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /ON/i);
});

test('Duplicate x refused, 3 distinct steps unlock Result, and setup change freezes Result visibly', () => {
  const p = ODE_PRESETS.expGrowth;
  const readings: OdeReading[] = [];
  for (const idx of [0, 3, 6, 10]) {
    const live = computeOdeLiveState({
      powerOn: true,
      presetId: 'expGrowth',
      expression: p.expression,
      x0: p.x0,
      y0: p.y0,
      xFinal: p.xFinal,
      stepH: 0.2,
      activeStepIndex: idx,
    });
    assert.equal(validateOdeReading(live, readings).ok, true);
    readings.push(createOdeReading(live));
  }

  // Duplicate step 6 refused
  const dupLive = computeOdeLiveState({
    powerOn: true,
    presetId: 'expGrowth',
    expression: p.expression,
    x0: p.x0,
    y0: p.y0,
    xFinal: p.xFinal,
    stepH: 0.2,
    activeStepIndex: 6,
  });
  const dupVal = validateOdeReading(dupLive, readings);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /duplicate/i);

  const origSig = makeOdeSetupSignature(p.expression, p.x0, p.y0, p.xFinal, 0.2);
  const summary = computeOdeSummary(readings, origSig);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.distinctReadingsCount, 4);
  assert.ok((summary.rk4ImprovementFactor ?? 0) > 100);

  // Setup change freezes Result visibly
  const newSig = makeOdeSetupSignature(ODE_PRESETS.decay.expression, 0, 4, 2.4, 0.2);
  const frozen = computeOdeSummary(readings, newSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.meanRk4PctError, summary.meanRk4PctError);
});
