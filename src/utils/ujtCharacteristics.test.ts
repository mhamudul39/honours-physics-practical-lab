import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UJT_DEVICES,
  UjtReading,
  computeUjtEmitterVoltage,
  computeUjtLiveState,
  computeUjtSummary,
  createUjtReading,
  validateUjtReading,
} from './ujtCharacteristics';

test('UJT starts safe and zeroed when power is OFF, and refuses OFF readings', () => {
  const live = computeUjtLiveState({
    powerOn: false,
    deviceId: '2n2646-std',
    mode: 'emitter',
    vbbV: 10,
    ieMa: 0.2,
    rtKohm: 22,
    ctUf: 0.1,
  });
  assert.equal(live.veV, 0);
  assert.equal(live.periodMs, 0);
  const v = validateUjtReading(live, []);
  assert.equal(v.ok, false);
  assert.match(v.reason ?? '', /ON/i);
});

test('UJT emitter curve shows clear peak point, negative resistance drop, valley, and saturation', () => {
  const dev = UJT_DEVICES['2n2646-std'];
  const atPeak = computeUjtEmitterVoltage(dev, 10, 0.2);
  const atNeg = computeUjtEmitterVoltage(dev, 10, 3.0);
  const atValley = computeUjtEmitterVoltage(dev, 10, 8.0);
  const atSat = computeUjtEmitterVoltage(dev, 10, 16.0);

  assert.equal(atPeak.region, 'Peak Point');
  assert.equal(atPeak.veV, 7.2); // 0.65 * 10 + 0.70
  assert.equal(atNeg.region, 'Negative Resistance');
  assert.ok(atNeg.veV < atPeak.veV && atNeg.veV > atValley.veV);
  assert.equal(atValley.region, 'Valley Point');
  assert.equal(atValley.veV, 1.6);
  assert.equal(atSat.region, 'Saturation');
  assert.ok(atSat.veV > atValley.veV);
});

test('UJT duplicate detection, setup mismatch lock, and full unlock calculation accuracy', () => {
  const readings: UjtReading[] = [];
  const emitterCurrents = [0.2, 2.0, 8.0, 16.0];
  for (const ieMa of emitterCurrents) {
    const live = computeUjtLiveState({
      powerOn: true,
      deviceId: '2n2646-std',
      mode: 'emitter',
      vbbV: 10,
      ieMa,
      rtKohm: 22,
      ctUf: 0.1,
    });
    assert.equal(validateUjtReading(live, readings).ok, true);
    readings.push(createUjtReading(live));
  }

  // Duplicate emitter current refused
  const dupEmitter = computeUjtLiveState({
    powerOn: true,
    deviceId: '2n2646-std',
    mode: 'emitter',
    vbbV: 10,
    ieMa: 2.0,
    rtKohm: 22,
    ctUf: 0.1,
  });
  assert.equal(validateUjtReading(dupEmitter, readings).ok, false);

  // Not unlocked yet because oscillator readings are missing
  const partialSummary = computeUjtSummary(readings, '2n2646-std', 10);
  assert.equal(partialSummary.isUnlocked, false);
  assert.match(partialSummary.unlockReason ?? '', /Oscillator/i);

  // Record 3 distinct RC combinations
  const rcPairs: Array<[number, number]> = [
    [10, 0.1],
    [22, 0.1],
    [47, 0.1],
  ];
  for (const [rtKohm, ctUf] of rcPairs) {
    const live = computeUjtLiveState({
      powerOn: true,
      deviceId: '2n2646-std',
      mode: 'oscillator',
      vbbV: 10,
      ieMa: 0.2,
      rtKohm,
      ctUf,
    });
    assert.equal(validateUjtReading(live, readings).ok, true);
    readings.push(createUjtReading(live));
  }

  const fullSummary = computeUjtSummary(readings, '2n2646-std', 10);
  assert.equal(fullSummary.isUnlocked, true);
  assert.equal(fullSummary.measuredVpV, 7.2);
  assert.equal(fullSummary.measuredVvV, 1.6);
  assert.equal(fullSummary.measuredEta, 0.65);
  assert.equal(fullSummary.etaErrorPct, 0);
  assert.ok((fullSummary.meanOscFreqErrorPct ?? 99) < 3.0);

  // Displayed period reproduces displayed frequency exactly
  for (const row of fullSummary.oscRowMetrics) {
    const recomputed = Math.round((1000 / row.periodMs) * 100) / 100;
    assert.equal(row.measuredFreqHz, recomputed);
  }

  // Changing V_BB after readings keeps Result visible and frozen under recorded setup
  const mismatchSummary = computeUjtSummary(readings, '2n2646-std', 12);
  assert.equal(mismatchSummary.setupMismatch, true);
  assert.equal(mismatchSummary.isUnlocked, true);
  assert.equal(mismatchSummary.recordedVbbV, 10);
  assert.equal(mismatchSummary.measuredEta, fullSummary.measuredEta);
  assert.equal(mismatchSummary.totalReadings, 7);
});
