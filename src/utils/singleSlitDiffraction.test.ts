import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SINGLE_SLIT_SOURCES,
  buildSingleSlitReading,
  computeMinimumPositionMm,
  computeSingleSlitIntensity,
  computeSingleSlitLiveState,
  computeSingleSlitSummary,
  validateSingleSlitReading,
} from './singleSlitDiffraction';

test('single-slit intensity peaks at center and vanishes at exact dark minima a sin(theta) = m lambda', () => {
  const i0 = computeSingleSlitIntensity(0, 'red-laser', 0.25, 1.2);
  assert.equal(i0, 1);

  const x1 = computeMinimumPositionMm(1, 'red-laser', 0.25, 1.2);
  const x2 = computeMinimumPositionMm(2, 'red-laser', 0.25, 1.2);
  assert.ok(x1 !== null && x2 !== null);
  assert.ok(Math.abs(x1 - 3.0374) < 0.01);
  assert.ok(Math.abs(x2 - 2 * x1) < 0.01);

  const iMin1 = computeSingleSlitIntensity(x1, 'red-laser', 0.25, 1.2);
  const iMin2 = computeSingleSlitIntensity(x2, 'red-laser', 0.25, 1.2);
  assert.ok(iMin1 < 1e-9);
  assert.ok(iMin2 < 1e-9);
});

test('validateSingleSlitReading refuses power OFF, bright-fringe misalignment, duplicates, and setup mismatch', () => {
  const off = computeSingleSlitLiveState(false, 'red-laser', 0.25, 1.2, 3.04);
  assert.equal(validateSingleSlitReading(off, []).ok, false);

  const centerBright = computeSingleSlitLiveState(true, 'red-laser', 0.25, 1.2, 0);
  assert.equal(validateSingleSlitReading(centerBright, []).ok, false);

  const atM1 = computeSingleSlitLiveState(true, 'red-laser', 0.25, 1.2, 3.04);
  assert.equal(atM1.alignedMinimumOrder, 1);
  assert.equal(validateSingleSlitReading(atM1, []).ok, true);

  const r1 = buildSingleSlitReading(atM1);
  assert.ok(r1 !== null);
  assert.equal(validateSingleSlitReading(atM1, [r1]).ok, false);

  const changedA = computeSingleSlitLiveState(true, 'red-laser', 0.35, 1.2, 4.34);
  assert.equal(validateSingleSlitReading(changedA, [r1]).ok, false);
});

test('computeSingleSlitSummary unlocks at >=3 distinct orders, recovers exact wavelength from slope, and gates on constant change without hiding rows', () => {
  const readings = [1, 2, 3, 4].map((m) => {
    const xMm = computeMinimumPositionMm(m, 'red-laser', 0.25, 1.2)!;
    const live = computeSingleSlitLiveState(true, 'red-laser', 0.25, 1.2, xMm);
    return buildSingleSlitReading(live)!;
  });

  // Below 3 orders stays locked
  const locked = computeSingleSlitSummary(readings.slice(0, 2), 'red-laser', 0.25, 1.2);
  assert.equal(locked.isUnlocked, false);
  assert.equal(locked.lambdaSlopeNm, null);
  assert.equal(locked.totalReadings, 2);

  // 4 readings unlocked and uncapped
  const unlocked = computeSingleSlitSummary(readings, 'red-laser', 0.25, 1.2);
  assert.equal(unlocked.isUnlocked, true);
  assert.equal(unlocked.totalReadings, 4);
  assert.ok(unlocked.lambdaSlopeNm !== null);
  assert.ok(
    Math.abs(unlocked.lambdaSlopeNm - SINGLE_SLIT_SOURCES['red-laser'].wavelengthNm) < 1.5,
    `Expected ~632.8 nm, got ${unlocked.lambdaSlopeNm}`
  );
  assert.ok(unlocked.percentError !== null && unlocked.percentError < 0.5);

  // Changing slit width after readings freezes setup and keeps Result visible under recorded slit width
  const mismatch = computeSingleSlitSummary(readings, 'red-laser', 0.4, 1.2);
  assert.equal(mismatch.hasSetupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.totalReadings, 4);
  assert.equal(mismatch.recordedSlitWidthMm, 0.25);
  assert.equal(mismatch.lambdaSlopeNm, unlocked.lambdaSlopeNm);
});
