import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BALMER_LINES,
  BalmerReading,
  RYDBERG_STD_PER_M,
  computeBalmerLiveState,
  computeBalmerSummary,
  computeDiffractionAngleDeg,
  createBalmerReading,
  makeBalmerSetupSignature,
  validateBalmerReading,
} from './hydrogenBalmer';

test('diffraction grating equation d sin(theta) = m * lambda produces valid Balmer angles', () => {
  const alphaDeg = computeDiffractionAngleDeg('g-600', 1, BALMER_LINES[0].trueWavelengthNm);
  const betaDeg = computeDiffractionAngleDeg('g-600', 1, BALMER_LINES[1].trueWavelengthNm);
  assert.ok(alphaDeg !== null && betaDeg !== null);
  assert.ok(alphaDeg > 22 && alphaDeg < 24);
  assert.ok(betaDeg > 16 && betaDeg < 18);
  assert.ok(alphaDeg > betaDeg);
});

test('hydrogen discharge tube starts Power OFF, hides spectral lines, and refuses recording', () => {
  const alphaDeg = computeDiffractionAngleDeg('g-600', 1, BALMER_LINES[0].trueWavelengthNm)!;
  const off = computeBalmerLiveState({
    powerOn: false,
    gratingId: 'g-600',
    orderM: 1,
    angleDeg: alphaDeg,
  });
  assert.equal(off.alignedLine, null);
  assert.equal(off.measuredWavelengthNm, null);
  assert.equal(validateBalmerReading(off, []).ok, false);
});

test('recording H-alpha, H-beta, H-gamma recovers Rydberg constant R_H within 1%, refuses duplicates, and freezes on grating change', () => {
  const sig = makeBalmerSetupSignature('g-600', 1);
  const readings: BalmerReading[] = [];

  for (const line of BALMER_LINES.slice(0, 3)) {
    const theta = computeDiffractionAngleDeg('g-600', 1, line.trueWavelengthNm)!;
    const live = computeBalmerLiveState({
      powerOn: true,
      gratingId: 'g-600',
      orderM: 1,
      angleDeg: theta,
    });
    assert.equal(live.alignedLine?.line.id, line.id);
    assert.equal(validateBalmerReading(live, readings).ok, true);
    readings.push(createBalmerReading(live));
  }

  // Duplicate H-alpha refused
  const dupAngle = computeDiffractionAngleDeg('g-600', 1, BALMER_LINES[0].trueWavelengthNm)!;
  const dupLive = computeBalmerLiveState({
    powerOn: true,
    gratingId: 'g-600',
    orderM: 1,
    angleDeg: dupAngle,
  });
  assert.equal(validateBalmerReading(dupLive, readings).ok, false);

  const summary = computeBalmerSummary(readings, sig);
  assert.equal(summary.isUnlocked, true);
  assert.ok(
    summary.measuredRydbergPerM !== null &&
      Math.abs(summary.measuredRydbergPerM - RYDBERG_STD_PER_M) / RYDBERG_STD_PER_M < 0.005
  );

  // Grating change freezes result
  const changedSig = makeBalmerSetupSignature('g-300', 1);
  const frozen = computeBalmerSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.measuredRydbergPerM, summary.measuredRydbergPerM);
});
