import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PSO_THEORETICAL_CONST,
  computePsoLiveState,
  computePsoSummary,
  computePsoTheoreticalHz,
  createPsoReading,
  validatePsoReading,
} from './phaseShiftOscillator';

test('RC phase-shift oscillator obeys f = 1 / (2 pi R C sqrt(6)) and reproduces f = 1 / T exactly', () => {
  const fTh = computePsoTheoreticalHz(10.0, 10.0);
  assert.ok(Math.abs(fTh - 649.75) < 0.05, `Expected ~649.75 Hz, got ${fTh}`);

  const off = computePsoLiveState({ powerOn: false, stageId: 'opamp-741', rKohm: 10, cNf: 10 });
  assert.equal(off.periodMs, 0);
  assert.equal(off.measuredFreqHz, 0);

  const on = computePsoLiveState({ powerOn: true, stageId: 'opamp-741', rKohm: 10, cNf: 10 });
  assert.equal(on.measuredFreqHz, Number((1000 / on.periodMs).toFixed(1)));
  assert.ok(Math.abs(on.measuredFreqHz - fTh) / fTh < 0.015);
});

test('validatePsoReading refuses power OFF, out-of-range R/C, duplicates, and stage mismatch', () => {
  const off = computePsoLiveState({ powerOn: false, stageId: 'opamp-741', rKohm: 10, cNf: 10 });
  assert.equal(validatePsoReading(off, []).ok, false);

  const invalid = computePsoLiveState({ powerOn: true, stageId: 'opamp-741', rKohm: 0, cNf: 10 });
  assert.equal(validatePsoReading(invalid, []).ok, false);

  const s1 = computePsoLiveState({ powerOn: true, stageId: 'opamp-741', rKohm: 10, cNf: 10 });
  assert.equal(validatePsoReading(s1, []).ok, true);
  const r1 = createPsoReading(s1);
  // Duplicate 1/(RC) refused
  assert.equal(validatePsoReading(s1, [r1]).ok, false);

  // Stage mismatch refused
  const otherStage = computePsoLiveState({ powerOn: true, stageId: 'bjt-ce', rKohm: 15, cNf: 10 });
  assert.equal(validatePsoReading(otherStage, [r1]).ok, false);
});

test('computePsoSummary locks below 3 distinct RC settings, recovers slope 1/(2 pi sqrt(6)), and gates on stage change', () => {
  const mk = (r: number, c: number) =>
    createPsoReading(
      computePsoLiveState({ powerOn: true, stageId: 'opamp-741', rKohm: r, cNf: c })
    );

  const s2 = computePsoSummary([mk(10, 10), mk(15, 10)], 'opamp-741');
  assert.equal(s2.isUnlocked, false);
  assert.equal(s2.totalReadings, 2);

  const rows = [mk(4.7, 10), mk(10, 10), mk(22, 10)];
  const s3 = computePsoSummary(rows, 'opamp-741');
  assert.equal(s3.isUnlocked, true);
  assert.ok(s3.fit !== null);
  assert.ok(
    Math.abs(s3.fit!.experimentalConst - PSO_THEORETICAL_CONST) / PSO_THEORETICAL_CONST < 0.02
  );
  assert.ok(s3.meanFreqErrorPct !== null && s3.meanFreqErrorPct < 1.5);

  const mismatch = computePsoSummary(rows, 'bjt-ce');
  assert.equal(mismatch.stageMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.recordedStageId, 'opamp-741');
  assert.equal(mismatch.fit?.experimentalConst, s3.fit?.experimentalConst);
  assert.equal(mismatch.totalReadings, 3);
});
