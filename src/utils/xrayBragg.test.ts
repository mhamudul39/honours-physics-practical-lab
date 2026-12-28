import assert from 'node:assert/strict';
import test from 'node:test';
import {
  XRAY_CRYSTALS,
  XrayBraggReading,
  computeBraggPeaksForSetup,
  computeDetectorIntensityCps,
  computeXrayLiveState,
  computeXraySummary,
  createXrayReading,
  makeXraySetupSignature,
  validateXrayReading,
} from './xrayBragg';

test('NaCl (200) with Cu K-alpha produces 3 Bragg diffraction orders matching 2d sin(theta) = n lambda', () => {
  const lam = 1.5406;
  const peaks = computeBraggPeaksForSetup('nacl200', lam);
  assert.equal(peaks.length, 3);
  assert.equal(peaks[0].orderN, 1);
  assert.ok(Math.abs(peaks[0].twoThetaDeg - 31.71) < 0.05);
  assert.ok(Math.abs(peaks[1].twoThetaDeg - 66.23) < 0.05);
  assert.ok(Math.abs(peaks[2].twoThetaDeg - 110.06) < 0.05);

  const onPeak = computeDetectorIntensityCps('nacl200', lam, peaks[0].twoThetaDeg);
  const offPeak = computeDetectorIntensityCps('nacl200', lam, 20.0);
  assert.ok(onPeak > 3500);
  assert.ok(offPeak < 60);
});

test('X-ray Tube HV starts Power OFF, hides counter values, and blocks recording', () => {
  const readings: XrayBraggReading[] = [];
  const offLive = computeXrayLiveState({
    powerOn: false,
    crystalId: 'nacl200',
    wavelengthAngstrom: 1.5406,
    twoThetaDeg: 31.71,
    selectedOrderN: 1,
  });
  assert.equal(offLive.intensityCps, null);
  assert.equal(offLive.liveDPreview, null);
  const check = validateXrayReading(offLive, readings);
  assert.equal(check.ok, false);
  assert.match(check.reason ?? '', /Switch X-Ray Tube HV Power ON/i);
});

test('background angle is blocked, duplicates refused, 3 distinct peaks unlock Result & identify NaCl (200), and setup change freezes Result visibly', () => {
  const lam = 1.5406;
  const peaks = computeBraggPeaksForSetup('nacl200', lam);
  const readings: XrayBraggReading[] = [];

  // Background blocked
  const bgLive = computeXrayLiveState({
    powerOn: true,
    crystalId: 'nacl200',
    wavelengthAngstrom: lam,
    twoThetaDeg: 20.0,
    selectedOrderN: 1,
  });
  assert.equal(validateXrayReading(bgLive, readings).ok, false);

  // Record peak 1
  const live1 = computeXrayLiveState({
    powerOn: true,
    crystalId: 'nacl200',
    wavelengthAngstrom: lam,
    twoThetaDeg: peaks[0].twoThetaDeg,
    selectedOrderN: 1,
  });
  assert.equal(validateXrayReading(live1, readings).ok, true);
  readings.push(createXrayReading(live1));

  // Duplicate refused
  assert.equal(validateXrayReading(live1, readings).ok, false);

  // Record peak 2 & 3
  for (const pk of [peaks[1], peaks[2]]) {
    const liveN = computeXrayLiveState({
      powerOn: true,
      crystalId: 'nacl200',
      wavelengthAngstrom: lam,
      twoThetaDeg: pk.twoThetaDeg,
      selectedOrderN: pk.orderN,
    });
    assert.equal(validateXrayReading(liveN, readings).ok, true);
    readings.push(createXrayReading(liveN));
  }

  const sig = makeXraySetupSignature('nacl200', lam);
  const summary = computeXraySummary(readings, sig);
  assert.equal(summary.isUnlocked, true);
  assert.ok(summary.meanDAngstrom !== null);
  assert.ok(Math.abs(summary.meanDAngstrom! - XRAY_CRYSTALS.nacl200.referenceDAngstrom) < 0.01);
  assert.ok(summary.pctError !== null && summary.pctError < 0.5);
  assert.equal(summary.identifiedPlane?.planeHkl, 'NaCl (200)');

  // Setup change keeps Result visible & frozen
  const changedSig = makeXraySetupSignature('kcl200', lam);
  const frozen = computeXraySummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.totalReadings, 3);
  assert.equal(frozen.identifiedPlane?.planeHkl, 'NaCl (200)');
});
