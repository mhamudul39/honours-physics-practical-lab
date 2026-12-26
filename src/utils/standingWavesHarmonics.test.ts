import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SW_TRUE_MU_KG_PER_M,
  buildStandingWaveReading,
  computeStandingWaveSummary,
  computeTrueHarmonicFreqHz,
  evaluateStandingWaveResonance,
  validateStandingWaveReading,
} from './standingWavesHarmonics';

test('standing waves obey f_n = n f_1 and f inversely proportional to L', () => {
  const f1 = computeTrueHarmonicFreqHz(60, 2.0, 1);
  const f3 = computeTrueHarmonicFreqHz(60, 2.0, 3);
  const f5 = computeTrueHarmonicFreqHz(60, 2.0, 5);
  assert.ok(Math.abs(f3 - 3 * f1) < 1e-9);
  assert.ok(Math.abs(f5 - 5 * f1) < 1e-9);

  const fL40 = computeTrueHarmonicFreqHz(40, 2.0, 1);
  const fL80 = computeTrueHarmonicFreqHz(80, 2.0, 1);
  assert.ok(Math.abs(fL40 - 2 * fL80) < 1e-9);
});

test('validateStandingWaveReading refuses power OFF, off-resonance frequency, and duplicates', () => {
  const res = evaluateStandingWaveResonance({
    lengthCm: 60,
    massKg: 2.0,
    harmonicN: 2,
    drivingFreqHz: computeTrueHarmonicFreqHz(60, 2.0, 2),
  });
  assert.equal(res.isResonant, true);

  const offPower = validateStandingWaveReading({
    powerOn: false,
    lengthCm: 60,
    massKg: 2.0,
    harmonicN: 2,
    resonance: res,
    existingReadings: [],
  });
  assert.equal(offPower.canRecord, false);
  assert.match(offPower.reason ?? '', /power/i);

  const offFreq = evaluateStandingWaveResonance({
    lengthCm: 60,
    massKg: 2.0,
    harmonicN: 2,
    drivingFreqHz: res.exactHarmonicFreqHz + 15,
  });
  assert.equal(offFreq.isResonant, false);

  const existing = [
    buildStandingWaveReading({
      id: 'sw1',
      seq: 1,
      lengthCm: 60,
      massKg: 2.0,
      harmonicN: 2,
      frequencyHz: res.exactHarmonicFreqHz,
    }),
  ];
  const dup = validateStandingWaveReading({
    powerOn: true,
    lengthCm: 60,
    massKg: 2.0,
    harmonicN: 2,
    resonance: res,
    existingReadings: existing,
  });
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /duplicate/i);
});

test('computeStandingWaveSummary unlocks at >=3 readings, never caps count, recovers f_1 & mu, and never hides readings when setup changes', () => {
  const harmonics = [1, 2, 3, 4];
  const readings = harmonics.map((n, idx) => {
    const res = evaluateStandingWaveResonance({
      lengthCm: 60,
      massKg: 2.0,
      harmonicN: n,
      drivingFreqHz: computeTrueHarmonicFreqHz(60, 2.0, n),
    });
    return buildStandingWaveReading({
      id: `sw-${idx}`,
      seq: idx + 1,
      lengthCm: 60,
      massKg: 2.0,
      harmonicN: n,
      frequencyHz: res.exactHarmonicFreqHz,
    });
  });

  // Below 3 stays locked
  const locked = computeStandingWaveSummary({
    readings: readings.slice(0, 2),
    currentLengthCm: 60,
    currentMassKg: 2.0,
  });
  assert.equal(locked.unlocked, false);
  assert.equal(locked.totalCount, 2);

  // 4 harmonics unlocks and recovers f_1 and mu accurately
  const unlocked = computeStandingWaveSummary({
    readings,
    currentLengthCm: 60,
    currentMassKg: 2.0,
  });
  assert.equal(unlocked.unlocked, true);
  assert.equal(unlocked.totalCount, 4);
  assert.equal(unlocked.setupChangedAfterReadings, false);
  assert.ok(unlocked.primaryGroup !== null);
  assert.ok(unlocked.primaryGroup!.percentErrorF1 < 1.0);
  assert.ok(unlocked.meanMuKgPerM !== null);
  assert.ok(Math.abs(unlocked.meanMuKgPerM - SW_TRUE_MU_KG_PER_M) / SW_TRUE_MU_KG_PER_M < 0.02);

  // Changing hanging mass M after readings MUST NOT hide readings and MUST warn!
  const afterChange = computeStandingWaveSummary({
    readings,
    currentLengthCm: 60,
    currentMassKg: 3.0,
  });
  assert.equal(afterChange.evaluatedReadings.length, 4);
  assert.equal(afterChange.totalCount, 4);
  assert.equal(afterChange.setupChangedAfterReadings, true);
});
