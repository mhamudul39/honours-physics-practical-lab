import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FTIR_AMU_KG,
  FTIR_SAMPLES,
  computeFtirForceConstantNm,
  computeFtirReducedMassU,
  createFtirReading,
  evaluateFtirSpectrum,
  isDuplicateFtirPeak,
  summarizeFtirExperiment,
  wavenumberToFreqHz,
  type FtirRecordedPeak,
} from './ftirSpectroscopy';

test('FTIR C=O reduced mass, vibrational frequency, and force constant conversions are exact', () => {
  const muU = computeFtirReducedMassU(12, 16);
  assert.ok(Math.abs(muU - 192 / 28) < 1e-9);
  const muKg = muU * FTIR_AMU_KG;
  const nu = wavenumberToFreqHz(1715);
  assert.ok(Math.abs(nu - 5.145e13) < 1e8);
  const k = computeFtirForceConstantNm(muKg, nu);
  assert.ok(Math.abs(k - 1189.6) < 2.0, `Expected k ≈ 1190 N/m, got ${k}`);
});

test('FTIR unlocks at 4+ correctly assigned bands including C=O, refuses duplicates, and freezes on sample switch', () => {
  const spec = FTIR_SAMPLES['liquid-film'];
  const three: FtirRecordedPeak[] = spec.bands.slice(0, 3).map((b) => {
    const m = evaluateFtirSpectrum('liquid-film', b.wavenumberCm1, true);
    return createFtirReading('liquid-film', m, b.groupId, `r-${b.id}`)!;
  });

  assert.equal(summarizeFtirExperiment(three, 'liquid-film').ready, false);
  assert.equal(isDuplicateFtirPeak(three, 1715), true);
  assert.equal(isDuplicateFtirPeak(three, 1050), false);

  const fourthBand = spec.bands[4]; // C-O stretch at 1050
  const m4 = evaluateFtirSpectrum('liquid-film', fourthBand.wavenumberCm1, true);
  const four = [...three, createFtirReading('liquid-film', m4, fourthBand.groupId, 'r-4')!];

  const unlocked = summarizeFtirExperiment(four, 'liquid-film');
  assert.equal(unlocked.ready, true);
  assert.equal(unlocked.correctGroupCount, 4);
  assert.ok(unlocked.percentError < 0.5);

  const mismatch = summarizeFtirExperiment(four, 'kbr-pellet');
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.recordedSampleId, 'liquid-film');
});
