import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AMP_NOMINAL_BW_HZ,
  AMP_NOMINAL_FH_HZ,
  AMP_NOMINAL_FL_HZ,
  AMP_NOMINAL_MIDBAND_GAIN,
  computeAmplifierGain,
  computeAmplifierSummary,
  createAmplifierReading,
  evaluateAmplifierCircuit,
  validateAmplifierReading,
} from './transistorAmplifier';

test('CE amplifier has flat midband gain ~80 and exact -3 dB points at 120 Hz and 120 kHz', () => {
  const mid = computeAmplifierGain(3000);
  assert.ok(mid > 79.5 && mid <= 80.01, `Unexpected midband gain: ${mid}`);

  const atFl = computeAmplifierGain(AMP_NOMINAL_FL_HZ);
  assert.ok(
    Math.abs(atFl - AMP_NOMINAL_MIDBAND_GAIN / Math.SQRT2) < 0.2,
    `Expected -3 dB at f_L=120 Hz, got ${atFl}`
  );

  const atFh = computeAmplifierGain(AMP_NOMINAL_FH_HZ);
  assert.ok(
    Math.abs(atFh - AMP_NOMINAL_MIDBAND_GAIN / Math.SQRT2) < 0.2,
    `Expected -3 dB at f_H=120 kHz, got ${atFh}`
  );
});

test('power OFF and duplicate frequencies are strictly refused', () => {
  const offState = evaluateAmplifierCircuit({
    powerOn: false,
    frequencyHz: 1000,
    vinMv: 20,
    waveform: 'sine',
  });
  assert.equal(offState.voutV, 0);
  assert.equal(offState.gainAv, 0);
  const offCheck = validateAmplifierReading(offState, []);
  assert.equal(offCheck.allowed, false);
  assert.match(offCheck.reason ?? '', /power/i);

  const onState = evaluateAmplifierCircuit({
    powerOn: true,
    frequencyHz: 1000,
    vinMv: 20,
    waveform: 'sine',
  });
  assert.equal(validateAmplifierReading(onState, []).allowed, true);
  const existing = [createAmplifierReading(1, onState)];
  const dupCheck = validateAmplifierReading(onState, existing);
  assert.equal(dupCheck.allowed, false);
  assert.match(dupCheck.reason ?? '', /duplicate/i);
});

test('result stays locked before 5 distinct frequencies and extracts bandwidth from -3 dB points', () => {
  const freqs = [40, 120, 1000, 120000, 300000];
  const readings = freqs.map((f, idx) =>
    createAmplifierReading(
      idx + 1,
      evaluateAmplifierCircuit({
        powerOn: true,
        frequencyHz: f,
        vinMv: 20,
        waveform: 'sine',
      })
    )
  );

  // Locked with 4 readings
  const locked = computeAmplifierSummary(readings.slice(0, 4));
  assert.equal(locked.unlocked, false);
  assert.equal(locked.midbandGainAv, null);
  assert.equal(locked.bandwidthHz, null);

  // Unlocked with 5 distinct readings
  const unlocked = computeAmplifierSummary(readings);
  assert.equal(unlocked.unlocked, true);
  assert.ok(unlocked.midbandGainAv !== null && unlocked.midbandGainAv > 78);
  assert.ok(unlocked.lowerCutoffHz !== null && Math.abs(unlocked.lowerCutoffHz - 120) <= 10);
  assert.ok(
    unlocked.upperCutoffHz !== null && Math.abs(unlocked.upperCutoffHz - 120000) <= 6000
  );
  assert.ok(
    unlocked.bandwidthHz !== null &&
      Math.abs(unlocked.bandwidthHz - AMP_NOMINAL_BW_HZ) / AMP_NOMINAL_BW_HZ < 0.06
  );
});
