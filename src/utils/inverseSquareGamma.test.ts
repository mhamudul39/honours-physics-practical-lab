import test from 'node:test';
import assert from 'node:assert/strict';
import {
  InvSqReading,
  computeInvSqLiveState,
  computeInvSqSummary,
  createInvSqReading,
  validateInvSqReading,
} from './inverseSquareGamma';

test('Inverse Square Law refuses readings while HV is OFF and zeroes scaler', () => {
  const live = computeInvSqLiveState({
    hvOn: false,
    sourceId: 'cs137-a',
    sourceIn: true,
    distanceCm: 10,
    gateTimeS: 60,
  });
  assert.equal(live.counts, 0);
  assert.equal(live.totalRateCpm, 0);
  const v = validateInvSqReading(live, []);
  assert.equal(v.ok, false);
  assert.match(v.reason ?? '', /ON/i);
});

test('Inverse Square Law verifies log-log slope near -2, linearity R^2 > 0.99, and locks on setup change', () => {
  const readings: InvSqReading[] = [];

  // Record background
  const bgLive = computeInvSqLiveState({
    hvOn: true,
    sourceId: 'cs137-a',
    sourceIn: false,
    distanceCm: 10,
    gateTimeS: 60,
  });
  assert.equal(validateInvSqReading(bgLive, readings).ok, true);
  readings.push(createInvSqReading(bgLive));

  // Record 5 distinct distances
  for (const r of [5, 8, 10, 15, 20]) {
    const live = computeInvSqLiveState({
      hvOn: true,
      sourceId: 'cs137-a',
      sourceIn: true,
      distanceCm: r,
      gateTimeS: 60,
    });
    assert.equal(validateInvSqReading(live, readings).ok, true);
    readings.push(createInvSqReading(live));
  }

  // Duplicate distance refused
  const dup = computeInvSqLiveState({
    hvOn: true,
    sourceId: 'cs137-a',
    sourceIn: true,
    distanceCm: 10,
    gateTimeS: 60,
  });
  assert.equal(validateInvSqReading(dup, readings).ok, false);

  const summary = computeInvSqSummary(readings, 'cs137-a', 60);
  assert.equal(summary.isUnlocked, true);
  assert.ok(summary.logLogSlope !== null && Math.abs(summary.logLogSlope - -2) < 0.05);
  assert.ok(summary.linearR2 !== null && summary.linearR2 > 0.995);
  assert.ok((summary.slopeDeviationPct ?? 99) < 2.5);

  // Setup mismatch keeps Result visible and frozen under recorded source
  const mismatch = computeInvSqSummary(readings, 'co60-b', 60);
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.recordedSourceId, 'cs137-a');
  assert.equal(mismatch.logLogSlope, summary.logLogSlope);
  assert.equal(mismatch.totalReadings, 6);
});
