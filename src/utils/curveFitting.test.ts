import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURVE_FIT_PRESETS,
  CurveFitReading,
  computeCurveFitLiveState,
  computeCurveFitSummary,
  createCurveFitReading,
  makeCurveFitSetupSignature,
  solveLeastSquares,
  validateCurveFitReading,
} from './curveFitting';

test('solveLeastSquares recovers exact straight line y = 1 + 2x with R^2 = 1', () => {
  const pts = [
    { x: 0, y: 1 },
    { x: 1, y: 3 },
    { x: 2, y: 5 },
    { x: 3, y: 7 },
  ];
  const fit = solveLeastSquares(pts, 1);
  assert.ok(fit);
  assert.ok(Math.abs(fit.coefficients[0] - 1) < 1e-10);
  assert.ok(Math.abs(fit.coefficients[1] - 2) < 1e-10);
  assert.ok(Math.abs(fit.rSquared - 1) < 1e-10);
  assert.ok(fit.rmse < 1e-10);
});

test('solveLeastSquares quadratic fit beats linear fit on free-fall data', () => {
  const pts = CURVE_FIT_PRESETS.freeFallQuad.points;
  const lin = solveLeastSquares(pts, 1);
  const quad = solveLeastSquares(pts, 2);
  assert.ok(lin && quad);
  assert.ok(quad.rSquared > 0.999);
  assert.ok(quad.rSquared > lin.rSquared + 0.04);
  assert.ok(Math.abs(quad.coefficients[2] - 4.9) < 0.08);
});

test('solveLeastSquares cubic fit models thermocouple calibration accurately', () => {
  const pts = CURVE_FIT_PRESETS.thermalCubic.points;
  const cub = solveLeastSquares(pts, 3);
  assert.ok(cub);
  assert.ok(cub.rSquared > 0.999);
  assert.equal(cub.coefficients.length, 4);
});

test('workbench starts Power OFF and blocks recording until switched ON', () => {
  const readings: CurveFitReading[] = [];
  const offLive = computeCurveFitLiveState({
    powerOn: false,
    presetId: 'hookesLinear',
    degree: 1,
    inputX: 1,
    inputY: 2.1,
    readings,
  });
  assert.equal(offLive.liveFit, null);
  const v = validateCurveFitReading(offLive, readings);
  assert.equal(v.ok, false);
  assert.match(v.reason ?? '', /Switch the Least-Squares Workbench ON/i);
});

test('duplicate x refusal, 3-point unlock, and setup-change freeze work accurately', () => {
  const readings: CurveFitReading[] = [];
  const pts = CURVE_FIT_PRESETS.hookesLinear.points;

  for (let i = 0; i < 2; i++) {
    const live = computeCurveFitLiveState({
      powerOn: true,
      presetId: 'hookesLinear',
      degree: 1,
      inputX: pts[i].x,
      inputY: pts[i].y,
      readings,
    });
    assert.equal(validateCurveFitReading(live, readings).ok, true);
    readings.push(createCurveFitReading(live));
  }

  // Duplicate x refused
  const dupLive = computeCurveFitLiveState({
    powerOn: true,
    presetId: 'hookesLinear',
    degree: 1,
    inputX: pts[0].x,
    inputY: 9.9,
    readings,
  });
  const dupCheck = validateCurveFitReading(dupLive, readings);
  assert.equal(dupCheck.ok, false);
  assert.match(dupCheck.reason ?? '', /Duplicate/i);

  // Locked with 2 distinct points
  const sig = makeCurveFitSetupSignature('hookesLinear', 1);
  assert.equal(computeCurveFitSummary(readings, sig).isUnlocked, false);

  // 3rd distinct point unlocks linear fit
  const live3 = computeCurveFitLiveState({
    powerOn: true,
    presetId: 'hookesLinear',
    degree: 1,
    inputX: pts[2].x,
    inputY: pts[2].y,
    readings,
  });
  readings.push(createCurveFitReading(live3));
  const unlocked = computeCurveFitSummary(readings, sig);
  assert.equal(unlocked.isUnlocked, true);
  assert.ok(unlocked.fit && unlocked.fit.rSquared > 0.99);

  // Changing degree after recording keeps Result visible & frozen
  const changedSig = makeCurveFitSetupSignature('hookesLinear', 2);
  const frozen = computeCurveFitSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.fit?.degree, 1);
  assert.equal(frozen.totalReadings, 3);
});
