import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BG_GE_ACCEPTED_EV,
  BG_MIN_READINGS,
  BandGapReading,
  computeBandGapLiveState,
  computeBandGapSummary,
  createBandGapReading,
  validateBandGapReading,
} from './bandGapSemiconductor';

test('band gap circuit starts OFF and refuses recording while OFF', () => {
  const off = computeBandGapLiveState({
    powerOn: false,
    diodeId: 'ge-a',
    tempC: 40,
    reverseBiasV: 2.0,
  });
  assert.equal(off.currentUa, 0);
  const val = validateBandGapReading(off, []);
  assert.equal(val.ok, false);
});

test('band gap extracts E_g close to 0.66 eV for Ge from 3+ temperatures and freezes on setup change', () => {
  const readings: BandGapReading[] = [];
  for (const tempC of [30, 45, 60, 75]) {
    const live = computeBandGapLiveState({
      powerOn: true,
      diodeId: 'ge-a',
      tempC,
      reverseBiasV: 2.0,
    });
    assert.equal(validateBandGapReading(live, readings).ok, true);
    readings.push(createBandGapReading(live));
  }

  // Duplicate refused
  const dupLive = computeBandGapLiveState({
    powerOn: true,
    diodeId: 'ge-a',
    tempC: 60,
    reverseBiasV: 2.0,
  });
  assert.equal(validateBandGapReading(dupLive, readings).ok, false);

  const summary = computeBandGapSummary(readings, 'ge-a', 2.0);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.totalReadings, 4);
  assert.ok(summary.totalReadings > BG_MIN_READINGS);
  assert.ok(summary.measuredEgEv !== null);
  assert.ok(
    Math.abs(summary.measuredEgEv! - BG_GE_ACCEPTED_EV) < 0.03,
    `Expected E_g near 0.66 eV, got ${summary.measuredEgEv}`
  );
  assert.ok(summary.linearR2! > 0.99);

  // Setup change keeps Result visible & frozen under recorded setup
  const mismatch = computeBandGapSummary(readings, 'ge-b', 3.0);
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.measuredEgEv, summary.measuredEgEv);
});
