import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RAMAN_AMU_KG,
  RAMAN_C_CM_S,
  RAMAN_LASER_NM,
  RAMAN_MIN_PEAKS,
  RAMAN_SAMPLES,
  computeForceConstantFromShift,
  computeReducedMassU,
  createRamanReading,
  evaluateRamanSpectrum,
  isDuplicateRamanPeak,
  shiftCm1ToScatteredNm,
  summarizeRamanExperiment,
  wavelengthsToShiftCm1,
  type RamanReading,
} from './ramanSpectroscopy';

test('Raman shift conversion between wavelength (nm) and wavenumber (cm⁻¹) is exact and symmetric', () => {
  const lambda459 = shiftCm1ToScatteredNm(459.0, RAMAN_LASER_NM);
  assert.ok(lambda459 > RAMAN_LASER_NM, 'Stokes wavelength must be longer than 532 nm');
  const recoveredShift = wavelengthsToShiftCm1(lambda459, RAMAN_LASER_NM);
  assert.ok(Math.abs(recoveredShift - 459.0) < 1e-6);

  const lambdaAnti = shiftCm1ToScatteredNm(-459.0, RAMAN_LASER_NM);
  assert.ok(lambdaAnti < RAMAN_LASER_NM, 'Anti-Stokes wavelength must be shorter than 532 nm');
  assert.ok(Math.abs(wavelengthsToShiftCm1(lambdaAnti, RAMAN_LASER_NM) + 459.0) < 1e-6);
});

test('computes CCl4 C-Cl reduced mass and bond force constant accurately near 111.4 N/m', () => {
  const muU = computeReducedMassU(12, 35.5);
  assert.ok(Math.abs(muU - (12 * 35.5) / 47.5) < 1e-9);
  const { vibrationalFreqHz, reducedMassKg, forceConstantNm } = computeForceConstantFromShift(
    459.0,
    muU
  );
  assert.ok(Math.abs(vibrationalFreqHz - RAMAN_C_CM_S * 459.0) < 1);
  assert.ok(Math.abs(reducedMassKg - muU * RAMAN_AMU_KG) < 1e-34);
  assert.ok(
    Math.abs(forceConstantNm - RAMAN_SAMPLES.ccl4.acceptedForceConstantNm) < 0.2,
    `Expected ~111.4 N/m, got ${forceConstantNm}`
  );
});

test('Anti-Stokes intensity is weaker than corresponding Stokes peak and Rayleigh line is rejected as a Raman peak', () => {
  const stokes = evaluateRamanSpectrum('ccl4', 459.0, true);
  const antiStokes = evaluateRamanSpectrum('ccl4', -459.0, true);
  const rayleigh = evaluateRamanSpectrum('ccl4', 0.0, true);

  assert.equal(stokes.isOnRamanPeak, true);
  assert.equal(antiStokes.isOnRamanPeak, true);
  assert.ok(antiStokes.relativeIntensity < stokes.relativeIntensity);

  assert.equal(rayleigh.isOnRayleigh, true);
  assert.equal(rayleigh.isOnRamanPeak, false);
  assert.equal(createRamanReading('ccl4', 0.0, rayleigh, 'r0'), null);
});

test('result stays locked below 3 peaks or without main peak, unlocks at 3+ valid peaks, refuses duplicates, and freezes on sample change', () => {
  const shifts = [218.0, 314.0, 459.0];
  const readings: RamanReading[] = [];
  for (let i = 0; i < shifts.length; i++) {
    const m = evaluateRamanSpectrum('ccl4', shifts[i], true);
    const rec = createRamanReading('ccl4', shifts[i], m, `r-${i}`);
    assert.ok(rec);
    readings.push(rec);
  }

  // Locked with 2 peaks
  const summary2 = summarizeRamanExperiment(readings.slice(0, 2), { sampleId: 'ccl4' });
  assert.equal(summary2.ready, false);
  assert.equal(summary2.peakCount, 2);

  // Duplicate detection within 12 cm⁻¹
  assert.equal(isDuplicateRamanPeak(readings, 461.0), true);
  assert.equal(isDuplicateRamanPeak(readings, 762.0), false);

  // Unlocks at 3 peaks including main 459 cm⁻¹ stretch
  assert.equal(RAMAN_MIN_PEAKS, 3);
  const summary3 = summarizeRamanExperiment(readings, { sampleId: 'ccl4' });
  assert.equal(summary3.ready, true);
  assert.equal(summary3.setupMismatch, false);
  assert.ok(summary3.shiftPercentError < 0.5);
  assert.ok(summary3.forceConstantPercentError < 0.5);

  // Switching active sample freezes old result
  const frozen = summarizeRamanExperiment(readings, { sampleId: 'silicon' });
  assert.equal(frozen.ready, true);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.recordedSetup.sampleId, 'ccl4');

  // Silicon wafer test (3 peaks including 520.5 cm⁻¹)
  const siShifts = [302.0, 520.5, 965.0];
  const siReadings = siShifts.map((s, idx) => {
    const m = evaluateRamanSpectrum('silicon', s, true);
    const r = createRamanReading('silicon', s, m, `si-${idx}`);
    assert.ok(r);
    return r;
  });
  const siSummary = summarizeRamanExperiment(siReadings, { sampleId: 'silicon' });
  assert.equal(siSummary.ready, true);
  assert.ok(siSummary.forceConstantPercentError < 0.5);
});
