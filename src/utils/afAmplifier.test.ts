import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AF_STAGES,
  computeAfLiveState,
  computeAfSummary,
  createAfReading,
  validateAfReading,
} from './afAmplifier';

test('AF amplifier bandpass response peaks in midband and rolls off by ~3 dB at f_L and f_H', () => {
  const off = computeAfLiveState({
    powerOn: false,
    stageId: 'stage-a',
    frequencyHz: 1000,
    vinMv: 20,
  });
  assert.equal(off.voutMv, 0);
  assert.equal(off.voltageGain, 0);

  const mid = computeAfLiveState({
    powerOn: true,
    stageId: 'stage-a',
    frequencyHz: 2000,
    vinMv: 20,
  });
  assert.ok(Math.abs(mid.voltageGain - 50) < 1.0, `Expected midband gain ~50, got ${mid.voltageGain}`);

  const atFl = computeAfLiveState({
    powerOn: true,
    stageId: 'stage-a',
    frequencyHz: AF_STAGES['stage-a'].standardFlHz,
    vinMv: 20,
  });
  assert.ok(Math.abs(mid.gainDb - atFl.gainDb - 3.01) < 0.2, `Expected -3 dB at f_L`);

  const atFh = computeAfLiveState({
    powerOn: true,
    stageId: 'stage-a',
    frequencyHz: AF_STAGES['stage-a'].standardFhHz,
    vinMv: 20,
  });
  assert.ok(Math.abs(mid.gainDb - atFh.gainDb - 3.01) < 0.2, `Expected -3 dB at f_H`);
});

test('validateAfReading refuses power OFF, duplicate frequencies, and stage mismatch', () => {
  const offState = computeAfLiveState({
    powerOn: false,
    stageId: 'stage-a',
    frequencyHz: 1000,
    vinMv: 20,
  });
  assert.equal(validateAfReading(offState, []).ok, false);

  const on1k = computeAfLiveState({
    powerOn: true,
    stageId: 'stage-a',
    frequencyHz: 1000,
    vinMv: 20,
  });
  assert.equal(validateAfReading(on1k, []).ok, true);

  const r1 = createAfReading(on1k);
  // Displayed V_out / V_in must reproduce voltageGain exactly
  assert.equal(r1.voltageGain, Number((r1.voutMv / r1.vinMv).toFixed(2)));
  assert.equal(validateAfReading(on1k, [r1]).ok, false);

  const stageB = computeAfLiveState({
    powerOn: true,
    stageId: 'stage-b',
    frequencyHz: 2000,
    vinMv: 20,
  });
  assert.equal(validateAfReading(stageB, [r1]).ok, false);
});

test('computeAfSummary locks below 5 points, without >=2 on both sides, or without both -3 dB crossings, then unlocks cleanly', () => {
  const mk = (f: number) =>
    createAfReading(
      computeAfLiveState({ powerOn: true, stageId: 'stage-a', frequencyHz: f, vinMv: 20 })
    );

  // Only 3 points -> locked (< 5)
  const s3 = computeAfSummary([mk(20), mk(1000), mk(150000)], 'stage-a');
  assert.equal(s3.isUnlocked, false);
  assert.equal(s3.totalReadings, 3);
  assert.match(s3.unlockReason ?? '', /5/);

  // 5 points with only 1 on the high side -> still locked
  const sOneHigh = computeAfSummary([mk(10), mk(40), mk(80), mk(1000), mk(150000)], 'stage-a');
  assert.equal(sOneHigh.isUnlocked, false);
  assert.equal(sOneHigh.highSideCount, 1);

  // 5 points midband only without -3 dB crossings -> locked with clear reason
  const sMidOnly = computeAfSummary([mk(400), mk(700), mk(1000), mk(3000), mk(6000)], 'stage-a');
  assert.equal(sMidOnly.isUnlocked, false);
  assert.ok(sMidOnly.unlockReason && sMidOnly.unlockReason.includes('−3 dB'));

  // Full sweep spanning low roll-off (>=2), midband, high roll-off (>=2) -> unlocks accurately
  const readings = [mk(20), mk(80), mk(1000), mk(40000), mk(150000)];
  const sFull = computeAfSummary(readings, 'stage-a');
  assert.equal(sFull.isUnlocked, true);
  assert.equal(sFull.totalReadings, 5);
  assert.equal(sFull.lowSideCount, 2);
  assert.equal(sFull.highSideCount, 2);
  assert.ok(sFull.midbandGain !== null && Math.abs(sFull.midbandGain - 50) < 1);
  assert.ok(sFull.lowerCutoffHz !== null && Math.abs(sFull.lowerCutoffHz - 80) < 5);
  assert.ok(sFull.upperCutoffHz !== null && Math.abs(sFull.upperCutoffHz - 40000) < 1500);
  assert.ok(sFull.bandwidthErrorPct !== null && sFull.bandwidthErrorPct < 4);

  // Changing stage after readings must keep Result visible and frozen under recorded stage
  const sMismatch = computeAfSummary(readings, 'stage-b');
  assert.equal(sMismatch.stageMismatch, true);
  assert.equal(sMismatch.isUnlocked, true);
  assert.equal(sMismatch.recordedStageId, 'stage-a');
  assert.equal(sMismatch.midbandGain, sFull.midbandGain);
  assert.equal(sMismatch.totalReadings, 5);
});
