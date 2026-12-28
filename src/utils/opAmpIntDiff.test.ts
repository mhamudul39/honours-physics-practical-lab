import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OpAmpIntDiffReading,
  computeOpAmpIntDiffLiveState,
  computeOpAmpIntDiffSummary,
  createOpAmpIntDiffReading,
  sampleIntDiffWaveforms,
  theoreticalIntDiffVoutPeak,
  validateOpAmpIntDiffReading,
} from './opAmpIntDiff';

test('Power OFF returns zero output and blocks recording', () => {
  const live = computeOpAmpIntDiffLiveState({
    powerOn: false,
    mode: 'integrator',
    waveform: 'square',
    rcPresetId: 'rc-100us',
    freqHz: 1000,
    vInPeak: 1.0,
  });
  assert.equal(live.vOutPeak, 0);
  const val = validateOpAmpIntDiffReading(live, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /Power Supply ON/i);
});

test('Integrator Square -> Triangle obeys V_out = V_in / (4 f RC)', () => {
  const theory = theoreticalIntDiffVoutPeak('integrator', 'square', 1000, 1.0, 1e-4);
  assert.ok(Math.abs(theory - 2.5) < 1e-6);

  const live = computeOpAmpIntDiffLiveState({
    powerOn: true,
    mode: 'integrator',
    waveform: 'square',
    rcPresetId: 'rc-100us',
    freqHz: 1000,
    vInPeak: 1.0,
  });
  assert.equal(live.outputShape, 'Triangle (Inverted)');
  assert.ok(Math.abs(live.vOutPeak - 2.5) < 0.03);
  assert.equal(live.isSaturated, false);

  // Waveform samples confirm linear ramp down during positive square half-cycle
  const wave = sampleIntDiffWaveforms(live, 1, 40);
  assert.ok(wave[0].vIn > 0 && wave[0].vOut > 0);
  assert.ok(wave[10].vOut < wave[0].vOut);
});

test('Differentiator Triangle -> Square obeys V_out = 4 f RC V_in', () => {
  const theory = theoreticalIntDiffVoutPeak('differentiator', 'triangle', 2000, 1.0, 1e-4);
  assert.ok(Math.abs(theory - 0.8) < 1e-6);

  const live = computeOpAmpIntDiffLiveState({
    powerOn: true,
    mode: 'differentiator',
    waveform: 'triangle',
    rcPresetId: 'rc-100us',
    freqHz: 2000,
    vInPeak: 1.0,
  });
  assert.equal(live.outputShape, 'Square (Inverted)');
  assert.ok(Math.abs(live.vOutPeak - 0.8) < 0.02);

  // Waveform samples confirm negative flat plateau during rising triangle slope
  const wave = sampleIntDiffWaveforms(live, 1, 40);
  assert.ok(wave[5].vOut < 0);
  assert.ok(wave[25].vOut > 0);
});

test('Saturation guard clips at ±13.5 V and blocks saturated recording', () => {
  const live = computeOpAmpIntDiffLiveState({
    powerOn: true,
    mode: 'integrator',
    waveform: 'square',
    rcPresetId: 'rc-100us',
    freqHz: 200,
    vInPeak: 2.0, // theoretical = 2 / (4 * 200 * 1e-4) = 25 V -> clips at 13.5 V
  });
  assert.equal(live.isSaturated, true);
  assert.equal(live.vOutPeak, 13.5);
  const val = validateOpAmpIntDiffReading(live, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /saturated/i);
});

test('Duplicate rejection, 3-reading unlock, Square->Triangle & Triangle->Square verification, and RC setup freeze', () => {
  const rows: OpAmpIntDiffReading[] = [];

  const s1 = computeOpAmpIntDiffLiveState({
    powerOn: true,
    mode: 'integrator',
    waveform: 'square',
    rcPresetId: 'rc-100us',
    freqHz: 1000,
    vInPeak: 1.0,
  });
  rows.push(createOpAmpIntDiffReading(s1));

  // Duplicate rejected
  const dup = validateOpAmpIntDiffReading(s1, rows);
  assert.equal(dup.ok, false);
  assert.match(dup.reason ?? '', /Duplicate/i);

  // Add second Integrator square at 2000 Hz
  const s2 = computeOpAmpIntDiffLiveState({
    powerOn: true,
    mode: 'integrator',
    waveform: 'square',
    rcPresetId: 'rc-100us',
    freqHz: 2000,
    vInPeak: 1.0,
  });
  rows.push(createOpAmpIntDiffReading(s2));

  // Still locked at 2 readings
  assert.equal(computeOpAmpIntDiffSummary(rows, 'rc-100us').isUnlocked, false);

  // Add third reading: Differentiator Triangle at 2000 Hz
  const s3 = computeOpAmpIntDiffLiveState({
    powerOn: true,
    mode: 'differentiator',
    waveform: 'triangle',
    rcPresetId: 'rc-100us',
    freqHz: 2000,
    vInPeak: 1.0,
  });
  rows.push(createOpAmpIntDiffReading(s3));

  const unlocked = computeOpAmpIntDiffSummary(rows, 'rc-100us');
  assert.equal(unlocked.isUnlocked, true);
  assert.equal(unlocked.squareToTriangleVerified, true);
  assert.equal(unlocked.triangleToSquareVerified, true);
  assert.ok((unlocked.meanErrorPct ?? 99) < 1.5);
  assert.ok(Math.abs((unlocked.meanMeasuredRcMs ?? 0) - 0.1) < 0.005);

  // Setup change freezes Result visibly without hiding it
  const frozen = computeOpAmpIntDiffSummary(rows, 'rc-200us');
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.totalReadings, 3);
});
