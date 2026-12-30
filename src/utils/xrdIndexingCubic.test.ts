import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CU_K_ALPHA_ANGSTROM,
  XRD_CUBIC_SAMPLES,
  XRD_IDX_MIN_PEAKS,
  analyzeXrdCubicReadings,
  isDuplicateXrdPeak,
  measureAtTwoTheta,
  type XrdCubicReading,
  type XrdCubicSampleId,
} from './xrdIndexingCubic';

function recordAllSamplePeaks(sampleId: XrdCubicSampleId): XrdCubicReading[] {
  const spec = XRD_CUBIC_SAMPLES[sampleId];
  return spec.peaks.map((pk, idx) => {
    const m = measureAtTwoTheta(pk.measuredTwoThetaDeg, { sampleId });
    return {
      id: `p-${idx}`,
      setup: { sampleId },
      twoThetaDeg: m.twoThetaDeg,
      thetaDeg: m.thetaDeg,
      sinTheta: m.sinTheta,
      sin2Theta: m.sin2Theta,
      dSpacingAngstrom: m.dSpacingAngstrom,
      relativeIntensity: m.relativeIntensity,
    };
  });
}

test('identifies FCC Aluminium, BCC Iron, and SC Polonium correctly with accurate lattice constant a', () => {
  const expected: Array<{
    sampleId: XrdCubicSampleId;
    lattice: 'FCC' | 'BCC' | 'SC';
    acceptedA: number;
    firstHkl: string;
  }> = [
    { sampleId: 'al-fcc', lattice: 'FCC', acceptedA: 4.049, firstHkl: '(1 1 1)' },
    { sampleId: 'fe-bcc', lattice: 'BCC', acceptedA: 2.866, firstHkl: '(1 1 0)' },
    { sampleId: 'po-sc', lattice: 'SC', acceptedA: 3.359, firstHkl: '(1 0 0)' },
  ];

  for (const item of expected) {
    const readings = recordAllSamplePeaks(item.sampleId);
    assert.ok(readings.length >= XRD_IDX_MIN_PEAKS);
    const summary = analyzeXrdCubicReadings(readings, { sampleId: item.sampleId });
    assert.equal(summary.ready, true);
    assert.equal(summary.identifiedLattice, item.lattice);
    assert.equal(summary.indexedRows[0].hklLabel, item.firstHkl);
    assert.ok(
      Math.abs(summary.meanAAngstrom - item.acceptedA) < 0.015,
      `Expected mean a near ${item.acceptedA} for ${item.sampleId}, got ${summary.meanAAngstrom}`
    );
    assert.ok(summary.percentError < 0.5, `Expected <0.5% error, got ${summary.percentError}`);
    assert.ok(summary.rSquared > 0.9999);
    // Verify slope relation m = λ² / (4 a²)
    const expectedSlope = (CU_K_ALPHA_ANGSTROM ** 2) / (4 * item.acceptedA ** 2);
    assert.ok(Math.abs(summary.slopeValue - expectedSlope) < 0.001);
  }
});

test('locks result below 5 peaks, refuses duplicate 2θ peaks, and detects setup mismatch', () => {
  const allAl = recordAllSamplePeaks('al-fcc');
  const onlyFour = allAl.slice(0, 4);
  const locked = analyzeXrdCubicReadings(onlyFour, { sampleId: 'al-fcc' });
  assert.equal(locked.ready, false);
  assert.equal(locked.identifiedLattice, null);
  assert.equal(locked.indexedRows.length, 0);

  assert.equal(isDuplicateXrdPeak(onlyFour, allAl[0].twoThetaDeg + 0.4), true);
  assert.equal(isDuplicateXrdPeak(onlyFour, allAl[4].twoThetaDeg), false);

  // Changing sample after recording freezes old setup and flags mismatch
  const mismatchSummary = analyzeXrdCubicReadings(allAl, { sampleId: 'fe-bcc' });
  assert.equal(mismatchSummary.setupMismatch, true);
  assert.equal(mismatchSummary.recordedSetup.sampleId, 'al-fcc');
  assert.equal(mismatchSummary.identifiedLattice, 'FCC');
  assert.equal(mismatchSummary.acceptedAAngstrom, 4.049);
});
