import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOPPLER_DEFAULT_F0_HZ,
  DOPPLER_TRUE_SOUND_SPEED_MS,
  DopplerReading,
  computeDopplerLiveMeasurement,
  computeDopplerSummary,
  computeObservedFrequencyHz,
  computeSingleReadingSoundSpeedMs,
  validateDopplerReading,
} from './dopplerUltrasonic';

test('Doppler observed frequency shifts up for approaching and down for receding accurately', () => {
  const fApp = computeObservedFrequencyHz(40000, 1.5, 'approaching', 343.0);
  const fRec = computeObservedFrequencyHz(40000, 1.5, 'receding', 343.0);

  // Expected: 40000 * 343 / (343 - 1.5) = 40175.695 -> 40175.7 Hz
  assert.ok(fApp > 40000);
  assert.ok(Math.abs(fApp - 40175.7) <= 0.11);

  // Expected: 40000 * 343 / (343 + 1.5) = 39825.834 -> 39825.8 Hz
  assert.ok(fRec < 40000);
  assert.ok(Math.abs(fRec - 39825.8) <= 0.11);

  // Single-reading inversion recovers v ≈ 343.0 m/s
  const vApp = computeSingleReadingSoundSpeedMs(40000, fApp, 1.5, 'approaching');
  const vRec = computeSingleReadingSoundSpeedMs(40000, fRec, 1.5, 'receding');
  assert.ok(Math.abs(vApp - 343.0) < 0.5, `Expected ~343 m/s, got ${vApp}`);
  assert.ok(Math.abs(vRec - 343.0) < 0.5, `Expected ~343 m/s, got ${vRec}`);
});

test('validateDopplerReading strictly blocks power OFF, zero speed, unrun cart, and duplicates', () => {
  const existing: DopplerReading[] = [
    {
      id: 'd1',
      direction: 'approaching',
      f0Hz: 40000,
      cartSpeedMs: 0.8,
      travelTimeSec: 1.25,
      observedFreqHz: computeObservedFrequencyHz(40000, 0.8, 'approaching'),
    },
  ];

  // Power OFF blocked
  const offCheck = validateDopplerReading({
    powerOn: false,
    runCompleted: true,
    isRunning: false,
    f0Hz: 40000,
    cartSpeedMs: 1.2,
    direction: 'approaching',
    existing,
  });
  assert.equal(offCheck.canRecord, false);
  assert.match(offCheck.reason ?? '', /power/i);

  // Zero speed blocked
  const zeroSpeed = validateDopplerReading({
    powerOn: true,
    runCompleted: true,
    isRunning: false,
    f0Hz: 40000,
    cartSpeedMs: 0,
    direction: 'approaching',
    existing,
  });
  assert.equal(zeroSpeed.canRecord, false);

  // Cart not yet run blocked
  const notRun = validateDopplerReading({
    powerOn: true,
    runCompleted: false,
    isRunning: false,
    f0Hz: 40000,
    cartSpeedMs: 1.2,
    direction: 'approaching',
    existing,
  });
  assert.equal(notRun.canRecord, false);

  // Duplicate blocked
  const dup = validateDopplerReading({
    powerOn: true,
    runCompleted: true,
    isRunning: false,
    f0Hz: 40000,
    cartSpeedMs: 0.8,
    direction: 'approaching',
    existing,
  });
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /already recorded/i);

  // Distinct speed & direction allowed
  const ok = validateDopplerReading({
    powerOn: true,
    runCompleted: true,
    isRunning: false,
    f0Hz: 40000,
    cartSpeedMs: 0.8,
    direction: 'receding',
    existing,
  });
  assert.equal(ok.canRecord, true);
});

test('computeDopplerSummary stays locked below 3 readings, recovers v from 1/f\' slope, never caps count, and never hides readings on f0 change', () => {
  const mk = (id: string, direction: 'approaching' | 'receding', vs: number): DopplerReading => {
    const live = computeDopplerLiveMeasurement({
      f0Hz: DOPPLER_DEFAULT_F0_HZ,
      cartSpeedMs: vs,
      direction,
      cartActive: true,
    });
    return {
      id,
      direction,
      f0Hz: DOPPLER_DEFAULT_F0_HZ,
      cartSpeedMs: vs,
      travelTimeSec: live.travelTimeSec ?? 1,
      observedFreqHz: live.observedFreqHz,
    };
  };

  // Only 2 readings -> locked
  const two = computeDopplerSummary([mk('1', 'approaching', 0.8), mk('2', 'receding', 0.8)], 40000);
  assert.equal(two.isUnlocked, false);
  assert.equal(two.finalSoundSpeedMs, null);

  // 5 distinct readings across both branches -> unlocked, uncapped count, accurate v & branch slopes
  const rows = [
    mk('1', 'approaching', 0.4),
    mk('2', 'approaching', 1.2),
    mk('3', 'approaching', 2.0),
    mk('4', 'receding', 0.8),
    mk('5', 'receding', 1.6),
  ];
  const sum = computeDopplerSummary(rows, 40000);
  assert.equal(sum.isUnlocked, true);
  assert.equal(sum.totalReadings, 5);
  assert.ok(sum.finalSoundSpeedMs !== null);
  assert.ok(
    Math.abs(sum.finalSoundSpeedMs - DOPPLER_TRUE_SOUND_SPEED_MS) < 0.6,
    `Expected v ≈ 343.0 m/s, got ${sum.finalSoundSpeedMs}`
  );
  assert.ok(sum.percentError !== null && sum.percentError < 0.2);
  assert.ok(sum.approachingFit !== null && sum.approachingFit.slopeUsPerMs < 0);
  assert.ok(sum.recedingFit !== null && sum.recedingFit.slopeUsPerMs > 0);
  assert.equal(sum.f0MismatchCount, 0);

  // Changing f0 constant after readings warns via f0MismatchCount without hiding any reading
  const editedF0 = computeDopplerSummary(rows, 38000);
  assert.equal(editedF0.totalReadings, 5);
  assert.equal(editedF0.evaluatedReadings.length, 5);
  assert.equal(editedF0.f0MismatchCount, 5);
});
