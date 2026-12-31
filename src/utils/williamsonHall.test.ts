import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WH_LAMBDA_NM,
  WH_MIN_PEAKS,
  WH_SAMPLES,
  computeTrueFwhmDeg,
  createWhReading,
  degToRad,
  evaluateWhDiffractometer,
  isDuplicateWhPeak,
  summarizeWhExperiment,
  type WhRecordedReading,
} from './williamsonHall';

test('degree-to-radian conversion and Williamson-Hall broadening relation are exact', () => {
  assert.ok(Math.abs(degToRad(180) - Math.PI) < 1e-12);
  const fwhmDeg = computeTrueFwhmDeg(36.25, 24.0, 0.0028);
  const thetaRad = degToRad(36.25 / 2);
  const betaCos = degToRad(fwhmDeg) * Math.cos(thetaRad);
  const expected = (0.9 * WH_LAMBDA_NM) / 24.0 + 4 * 0.0028 * Math.sin(thetaRad);
  assert.ok(Math.abs(betaCos - expected) < 1e-9);
});

test('Williamson-Hall linear fit separates crystallite size D and microstrain epsilon within 3% for ZnO and TiO2', () => {
  for (const sampleId of ['zno', 'tio2'] as const) {
    const spec = WH_SAMPLES[sampleId];
    const readings: WhRecordedReading[] = [];
    for (const p of spec.peaks) {
      const m = evaluateWhDiffractometer(sampleId, p.twoThetaDeg, true);
      const r = createWhReading(sampleId, m, `wh-${p.id}`);
      assert.ok(r);
      readings.push(r);
    }

    const summary = summarizeWhExperiment(readings, sampleId);
    assert.equal(summary.ready, true);
    assert.ok(summary.fit);
    assert.ok(summary.fit.rSquared > 0.98);
    assert.ok(summary.sizePercentError < 3.0, `Size err too high: ${summary.sizePercentError}%`);
    assert.ok(summary.strainPercentError < 3.0, `Strain err too high: ${summary.strainPercentError}%`);
    // Scherrer-only size ignoring strain must be smaller than true Williamson-Hall size
    assert.ok(summary.scherrerOnlySizeNm < summary.measuredSizeNm);
  }
});

test('Williamson-Hall stays locked below 5 peaks, refuses duplicates, and freezes on sample change', () => {
  const spec = WH_SAMPLES.zno;
  const fourReadings: WhRecordedReading[] = spec.peaks.slice(0, WH_MIN_PEAKS - 1).map((p) => {
    const m = evaluateWhDiffractometer('zno', p.twoThetaDeg, true);
    return createWhReading('zno', m, `r-${p.id}`)!;
  });

  const locked = summarizeWhExperiment(fourReadings, 'zno');
  assert.equal(locked.ready, false);
  assert.equal(isDuplicateWhPeak(fourReadings, 36.25), true);
  assert.equal(isDuplicateWhPeak(fourReadings, 62.86), false);

  const off = evaluateWhDiffractometer('zno', 36.25, false);
  assert.equal(off.isOnPeak, false);
  assert.equal(off.intensityCps, 0);

  const sixReadings: WhRecordedReading[] = spec.peaks.slice(0, 6).map((p) => {
    const m = evaluateWhDiffractometer('zno', p.twoThetaDeg, true);
    return createWhReading('zno', m, `s-${p.id}`)!;
  });
  const mismatch = summarizeWhExperiment(sixReadings, 'tio2');
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.recordedSampleId, 'zno');
});
