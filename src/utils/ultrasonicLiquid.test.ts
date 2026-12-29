import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIQUID_SAMPLES,
  ULTRASONIC_MIN_READINGS,
  UltrasonicReading,
  UltrasonicSetup,
  buildStandingWaveCurve,
  clampFrequencyMHz,
  computeDetectorCurrentMicroA,
  computeTrueHalfLambdaMm,
  computeUltrasonicLiveState,
  createUltrasonicReading,
  findNextPeakPositionMm,
  getPeakPositionMm,
  summarizeUltrasonic,
  validateUltrasonicRecord,
} from './ultrasonicLiquid';

test('Power OFF returns zero current and blocks recording', () => {
  const setup: UltrasonicSetup = { liquidId: 'water', frequencyMHz: 2.0 };
  const peakPos = getPeakPositionMm(setup, 1);
  const liveOff = computeUltrasonicLiveState(false, setup, peakPos);

  assert.equal(liveOff.currentMicroA, 0);
  assert.equal(liveOff.isAlignedOnPeak, false);
  const check = validateUltrasonicRecord(liveOff, []);
  assert.equal(check.ok, false);
  assert.match(check.reason ?? '', /ON/i);
});

test('Detector current peaks at half-wavelength intervals λ/2 = v / (2f)', () => {
  const setup: UltrasonicSetup = { liquidId: 'water', frequencyMHz: 2.0 };
  const halfLambda = computeTrueHalfLambdaMm('water', 2.0);
  assert.ok(Math.abs(halfLambda - 0.37425) < 1e-4);

  const p1 = getPeakPositionMm(setup, 1);
  const p2 = getPeakPositionMm(setup, 2);
  const mid = (p1 + p2) / 2;

  const iPeak1 = computeDetectorCurrentMicroA(setup, p1, true);
  const iMid = computeDetectorCurrentMicroA(setup, mid, true);
  const iPeak2 = computeDetectorCurrentMicroA(setup, p2, true);

  assert.ok(iPeak1 > 80, `Expected sharp peak > 80 uA, got ${iPeak1}`);
  assert.ok(iPeak2 > 75, `Expected second peak > 75 uA, got ${iPeak2}`);
  assert.ok(iMid < 25, `Expected trough < 25 uA between peaks, got ${iMid}`);
});

test('Recording 4 successive maxima recovers Distilled Water velocity (~1497 m/s) within 1%', () => {
  const setup: UltrasonicSetup = { liquidId: 'water', frequencyMHz: 2.0 };
  const readings: UltrasonicReading[] = [];

  for (let n = 1; n <= 4; n++) {
    const pos = getPeakPositionMm(setup, n);
    const live = computeUltrasonicLiveState(true, setup, pos);
    assert.equal(live.isAlignedOnPeak, true);
    const check = validateUltrasonicRecord(live, readings);
    assert.equal(check.ok, true);
    readings.push(createUltrasonicReading(live));
  }

  const summary = summarizeUltrasonic(readings, setup);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.distinctPeaks, 4);
  assert.equal(summary.gaps.length, 3);
  assert.ok(summary.velocityMs !== null);
  assert.ok(summary.pctError !== null && summary.pctError < 1.0);
  assert.ok(Math.abs(summary.velocityMs! - LIQUID_SAMPLES.water.trueVelocityMs) < 10);
});

test('Duplicate maximum is refused and setup change freezes summary', () => {
  const setup: UltrasonicSetup = { liquidId: 'ethanol', frequencyMHz: 3.0 };
  const readings: UltrasonicReading[] = [];

  for (let n = 1; n <= ULTRASONIC_MIN_READINGS; n++) {
    const next = findNextPeakPositionMm(setup, 0, readings);
    assert.ok(next !== null);
    const live = computeUltrasonicLiveState(true, setup, next!.positionMm);
    readings.push(createUltrasonicReading(live));
  }

  // Duplicate peak 1 refused
  const dupLive = computeUltrasonicLiveState(true, setup, readings[0].positionMm);
  const dupCheck = validateUltrasonicRecord(dupLive, readings);
  assert.equal(dupCheck.ok, false);
  assert.match(dupCheck.reason ?? '', /already recorded/i);

  // Changing frequency triggers setupMismatch while preserving recorded velocity
  const altered: UltrasonicSetup = { liquidId: 'ethanol', frequencyMHz: 4.0 };
  const summaryAltered = summarizeUltrasonic(readings, altered);
  assert.equal(summaryAltered.setupMismatch, true);
  assert.equal(summaryAltered.isUnlocked, true);
  assert.equal(summaryAltered.referenceVelocityMs, LIQUID_SAMPLES.ethanol.trueVelocityMs);

  // Standing wave curve stays strictly within [minX, maxX]
  const curve = buildStandingWaveCurve(setup, readings[0].positionMm, readings[readings.length - 1].positionMm, 80);
  assert.equal(curve.length, 81);
  assert.equal(curve[0].x, readings[0].positionMm);
  assert.equal(curve[curve.length - 1].x, readings[readings.length - 1].positionMm);
  assert.equal(clampFrequencyMHz(99), 10.0);
});
