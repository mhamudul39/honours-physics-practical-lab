import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LASER_SOURCES,
  computeDiffractionSpots,
  computeGratingSpacingNm,
  computeLaserLiveState,
  createLaserReading,
  summarizeLaserGrating,
  validateLaserRecord,
  type LaserGratingReading,
  type LaserGratingSetup,
} from './laserGrating';

const DEFAULT_SETUP: LaserGratingSetup = {
  laserId: 'source-a',
  linesPerMm: 300,
  screenDistanceCm: 100,
};

test('grating equation d sin(theta) = m lambda produces valid diffraction spots across orders', () => {
  const dNm = computeGratingSpacingNm(300);
  assert.ok(Math.abs(dNm - 3333.3333) < 0.01);

  const spots = computeDiffractionSpots(DEFAULT_SETUP);
  assert.ok(spots.length >= 4, '300 lines/mm Red laser must show at least 4 diffraction orders');
  assert.equal(spots[0].order, 1);

  // Check tan(theta) = y / L and d sin(theta) / m ≈ 632.8 nm
  for (const s of spots) {
    const recoveredLambda = (dNm * s.sinTheta) / s.order;
    assert.ok(
      Math.abs(recoveredLambda - LASER_SOURCES['source-a'].trueWavelengthNm) < 3,
      `Order ${s.order} wavelength ${recoveredLambda} nm too far from 632.8 nm`
    );
  }
});

test('laser bench starts Power OFF, hides angle/sin values, and refuses recording', () => {
  const liveOff = computeLaserLiveState(false, DEFAULT_SETUP, 19.3);
  assert.equal(liveOff.powerOn, false);
  assert.equal(liveOff.angleDeg, null);
  assert.equal(liveOff.sinTheta, null);
  assert.equal(liveOff.tanTheta, null);

  const check = validateLaserRecord(liveOff, []);
  assert.equal(check.ok, false);
  assert.match(check.reason ?? '', /power on/i);
});

test('recording >= 3 distinct orders recovers exact laser wavelength from sin(theta) vs m slope, refuses duplicates, and freezes on setup change', () => {
  const spots = computeDiffractionSpots(DEFAULT_SETUP);
  const readings: LaserGratingReading[] = [];

  for (let i = 0; i < 3; i++) {
    const live = computeLaserLiveState(true, DEFAULT_SETUP, spots[i].yCm);
    assert.equal(live.alignedOrder, spots[i].order);
    assert.equal(validateLaserRecord(live, readings).ok, true);
    readings.push(createLaserReading(live));
  }

  // Duplicate order refused
  const dupLive = computeLaserLiveState(true, DEFAULT_SETUP, spots[0].yCm);
  const dupCheck = validateLaserRecord(dupLive, readings);
  assert.equal(dupCheck.ok, false);
  assert.match(dupCheck.reason ?? '', /already recorded/i);

  const summary = summarizeLaserGrating(readings, DEFAULT_SETUP);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.setupMismatch, false);
  assert.ok(summary.wavelengthSlopeNm !== null);
  assert.ok(Math.abs(summary.wavelengthSlopeNm! - 632.8) < 3.0);
  assert.ok(summary.pctError !== null && summary.pctError < 1.0);
  assert.match(summary.identifiedColour ?? '', /Red/i);

  // Changing setup after recording keeps result visible & frozen with setupMismatch = true
  const changedSetup: LaserGratingSetup = {
    laserId: 'source-b',
    linesPerMm: 500,
    screenDistanceCm: 120,
  };
  const frozenSummary = summarizeLaserGrating(readings, changedSetup);
  assert.equal(frozenSummary.isUnlocked, true);
  assert.equal(frozenSummary.setupMismatch, true);
  assert.equal(frozenSummary.wavelengthSlopeNm, summary.wavelengthSlopeNm);
});
