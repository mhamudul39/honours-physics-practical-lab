import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FH_MIN_READINGS,
  FhReading,
  computeFhLiveState,
  computeFhSummary,
  createFhReading,
  validateFhReading,
} from './franckHertz';

test('franck-hertz starts OFF and refuses recording while OFF', () => {
  const off = computeFhLiveState({ powerOn: false, tubeId: 'hg', acceleratingVoltageV: 6.1 });
  assert.equal(off.collectorCurrentNa, 0);
  assert.equal(validateFhReading(off, []).ok, false);
});

test('franck-hertz detects successive mercury peaks near 4.90 V spacing and freezes on tube change', () => {
  // Record peaks and a dip between them for Hg
  const voltages = [6.1, 8.6, 11.0, 15.9];
  const readings: FhReading[] = [];
  for (const v of voltages) {
    const live = computeFhLiveState({ powerOn: true, tubeId: 'hg', acceleratingVoltageV: v });
    assert.equal(validateFhReading(live, readings).ok, true);
    readings.push(createFhReading(live));
  }

  const summary = computeFhSummary(readings, 'hg');
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.totalReadings, 4);
  assert.ok(summary.totalReadings > FH_MIN_READINGS);
  assert.equal(summary.detectedPeaks.length, 3);
  assert.equal(summary.detectedDips.length, 1);
  assert.ok(summary.meanExcitationV !== null);
  assert.ok(
    Math.abs(summary.meanExcitationV! - 4.9) < 0.15,
    `Expected Hg excitation potential near 4.90 V, got ${summary.meanExcitationV}`
  );

  // Switching to Neon tube keeps Result visible and frozen on Hg
  const mismatch = computeFhSummary(readings, 'ne');
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.meanExcitationV, summary.meanExcitationV);
});
