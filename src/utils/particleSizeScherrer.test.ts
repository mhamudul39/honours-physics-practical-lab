import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INSTRUMENTAL_STANDARD_FWHM_DEG,
  INSTRUMENTAL_STANDARD_TWO_THETA_DEG,
  SCHERRER_MIN_SAMPLE_PEAKS,
  SCHERRER_SAMPLES,
  analyzeScherrerReadings,
  computeSimulatedFwhmDeg,
  isDuplicateScherrerReading,
  measureScherrerAtAngle,
  type ScherrerReading,
  type ScherrerSampleId,
} from './particleSizeScherrer';

function makeStandardReading(sampleId: ScherrerSampleId): ScherrerReading {
  const m = measureScherrerAtAngle(INSTRUMENTAL_STANDARD_TWO_THETA_DEG, 'standard', { sampleId });
  return {
    id: 'std-1',
    kind: 'standard',
    setup: { sampleId },
    hklLabel: m.hklLabel,
    twoThetaDeg: m.twoThetaDeg,
    thetaDeg: m.thetaDeg,
    relativeIntensity: m.relativeIntensity,
    fwhmMeasuredDeg: m.fwhmMeasuredDeg ?? INSTRUMENTAL_STANDARD_FWHM_DEG,
  };
}

function makeSampleReadings(sampleId: ScherrerSampleId, count?: number): ScherrerReading[] {
  const spec = SCHERRER_SAMPLES[sampleId];
  const peaks = count ? spec.peaks.slice(0, count) : spec.peaks;
  return peaks.map((pk, idx) => {
    const m = measureScherrerAtAngle(pk.twoThetaDeg, 'sample', { sampleId });
    return {
      id: `s-${idx}`,
      kind: 'sample',
      setup: { sampleId },
      hklLabel: m.hklLabel,
      twoThetaDeg: m.twoThetaDeg,
      thetaDeg: m.thetaDeg,
      relativeIntensity: m.relativeIntensity,
      fwhmMeasuredDeg: m.fwhmMeasuredDeg ?? 0.4,
    };
  });
}

test('smaller crystallites produce broader XRD peaks (TiO2 16.5 nm broader than ZnO 24.0 nm)', () => {
  const fwhmSmall = computeSimulatedFwhmDeg(35, 16.5);
  const fwhmLarge = computeSimulatedFwhmDeg(35, 24.0);
  assert.ok(fwhmSmall > fwhmLarge, `Expected ${fwhmSmall}° > ${fwhmLarge}°`);
});

test('recovers stated crystallite size accurately for both ZnO and TiO2 after instrumental quadrature subtraction and radian conversion', () => {
  for (const sampleId of ['zno', 'tio2'] as ScherrerSampleId[]) {
    const spec = SCHERRER_SAMPLES[sampleId];
    const readings = [makeStandardReading(sampleId), ...makeSampleReadings(sampleId)];
    const summary = analyzeScherrerReadings(readings, { sampleId });

    assert.equal(summary.ready, true);
    assert.equal(summary.hasInstrumentalReading, true);
    assert.equal(summary.instrumentalFwhmDeg, INSTRUMENTAL_STANDARD_FWHM_DEG);
    assert.ok(summary.samplePeakCount >= SCHERRER_MIN_SAMPLE_PEAKS);
    assert.ok(
      Math.abs(summary.meanSizeNm - spec.statedSizeNm) < 0.35,
      `Expected mean D near ${spec.statedSizeNm} nm for ${sampleId}, got ${summary.meanSizeNm}`
    );
    assert.ok(summary.percentError < 1.5, `Expected <1.5% error, got ${summary.percentError}`);
    // Verify radian conversion was applied (betaCorrectedRad = betaCorrectedDeg * pi / 180)
    const first = summary.peakCalcs[0];
    assert.ok(
      Math.abs(first.betaCorrectedRad - (first.betaCorrectedDeg * Math.PI) / 180) < 1e-10
    );
  }
});

test('stays locked without standard reading or with fewer than 4 sample peaks, refuses duplicates, and freezes on sample change', () => {
  const fourZno = makeSampleReadings('zno', 4);
  const stdZno = makeStandardReading('zno');

  // Missing instrumental standard -> locked
  const noStd = analyzeScherrerReadings(fourZno, { sampleId: 'zno' });
  assert.equal(noStd.ready, false);
  assert.equal(noStd.hasInstrumentalReading, false);

  // Only 3 sample peaks + standard -> locked
  const onlyThree = analyzeScherrerReadings([stdZno, ...fourZno.slice(0, 3)], { sampleId: 'zno' });
  assert.equal(onlyThree.ready, false);

  // 4 sample peaks + standard -> unlocked
  const unlocked = analyzeScherrerReadings([stdZno, ...fourZno], { sampleId: 'zno' });
  assert.equal(unlocked.ready, true);

  // Duplicate checks
  assert.equal(isDuplicateScherrerReading([stdZno, ...fourZno], 'standard', 28.44), true);
  assert.equal(isDuplicateScherrerReading([stdZno, ...fourZno], 'sample', fourZno[0].twoThetaDeg + 0.3), true);
  assert.equal(isDuplicateScherrerReading([stdZno, ...fourZno], 'sample', SCHERRER_SAMPLES.zno.peaks[4].twoThetaDeg), false);

  // Setup freeze on switching to TiO2
  const mismatch = analyzeScherrerReadings([stdZno, ...fourZno], { sampleId: 'tio2' });
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.recordedSetup.sampleId, 'zno');
  assert.equal(mismatch.statedSizeNm, 24.0);
});
