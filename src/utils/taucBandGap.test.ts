import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TAUC_MATERIALS,
  TAUC_MIN_READINGS,
  computeAbsorptionCoeff,
  computeTaucOrdinate,
  createTaucReading,
  evaluateUvVisMeasurement,
  isDuplicateWavelength,
  summarizeTaucExperiment,
  thicknessNmToCm,
  wavelengthToEnergyEv,
  type TaucRecordedReading,
} from './taucBandGap';

test('photon energy E = 1240 / lambda and absorption coefficient alpha = 2.303 A / t conversions are exact', () => {
  assert.ok(Math.abs(wavelengthToEnergyEv(400) - 3.1) < 1e-9);
  assert.ok(Math.abs(wavelengthToEnergyEv(620) - 2.0) < 1e-9);
  assert.ok(Math.abs(thicknessNmToCm(400) - 4e-5) < 1e-12);

  const alpha = computeAbsorptionCoeff(1.0, 400); // 2.303 / 4e-5 = 57575 cm^-1
  assert.ok(Math.abs(alpha - 57575) < 1e-6);

  const taucY = computeTaucOrdinate(alpha, 3.5);
  assert.ok(Math.abs(taucY - (57575 * 3.5) ** 2) < 1);
});

test('spectrophotometer returns zero when power is OFF and subtracts blank glass baseline when zeroed', () => {
  const off = evaluateUvVisMeasurement('zno', 400, 350, false, false);
  assert.equal(off.correctedAbsorbance, 0);
  assert.equal(off.taucY, 0);

  const unzeroed = evaluateUvVisMeasurement('zno', 400, 500, true, false);
  const zeroed = evaluateUvVisMeasurement('zno', 400, 500, true, true);
  assert.ok(unzeroed.rawAbsorbance > zeroed.correctedAbsorbance);
  assert.ok(zeroed.blankAbsorbance > 0.03);
  assert.ok(zeroed.correctedAbsorbance < 0.05);
});

test('ZnO and TiO2 Tauc linear-region fits recover accepted optical band gaps within 1.5% error and exclude Urbach tail', () => {
  for (const materialId of ['zno', 'tio2'] as const) {
    const spec = TAUC_MATERIALS[materialId];
    const setup = { materialId, thicknessNm: spec.defaultThicknessNm };
    const readings: TaucRecordedReading[] = spec.suggestedWavelengthsNm.map((nm, idx) => {
      const m = evaluateUvVisMeasurement(materialId, setup.thicknessNm, nm, true, true);
      return createTaucReading(setup, m, `r-${idx}`);
    });

    const summary = summarizeTaucExperiment(readings, setup);
    assert.equal(summary.ready, true, `Expected ${materialId} summary to unlock`);
    assert.ok(summary.fit !== null);
    assert.ok(summary.tailPointCount >= 4, 'Tail/transparent points should be excluded from Tauc linear fit');
    assert.ok(summary.linearPointCount >= 5, 'Linear region above edge should be fitted');
    assert.ok(summary.fit.rSquared > 0.99, `Expected linear fit R² > 0.99, got ${summary.fit.rSquared}`);
    assert.ok(
      summary.percentError < 1.5,
      `Expected ${materialId} band gap error < 1.5%, got Eg=${summary.measuredBandGapEv.toFixed(3)} eV (${summary.percentError.toFixed(2)}%)`
    );
  }
});

test('result stays locked below 10 readings, refuses duplicate wavelengths, and freezes on material or thickness change', () => {
  const spec = TAUC_MATERIALS.zno;
  const setup = { materialId: 'zno' as const, thicknessNm: 400 };
  const nineReadings: TaucRecordedReading[] = spec.suggestedWavelengthsNm
    .slice(0, TAUC_MIN_READINGS - 1)
    .map((nm, idx) => {
      const m = evaluateUvVisMeasurement('zno', 400, nm, true, true);
      return createTaucReading(setup, m, `r-${idx}`);
    });

  const locked = summarizeTaucExperiment(nineReadings, setup);
  assert.equal(locked.ready, false);
  assert.equal(isDuplicateWavelength(nineReadings, 360), true);
  assert.equal(isDuplicateWavelength(nineReadings, 361.5), true);
  assert.equal(isDuplicateWavelength(nineReadings, 315), false);

  const fullReadings: TaucRecordedReading[] = spec.suggestedWavelengthsNm.map((nm, idx) => {
    const m = evaluateUvVisMeasurement('zno', 400, nm, true, true);
    return createTaucReading(setup, m, `f-${idx}`);
  });
  const mismatchMat = summarizeTaucExperiment(fullReadings, { materialId: 'tio2', thicknessNm: 350 });
  assert.equal(mismatchMat.setupMismatch, true);
  assert.equal(mismatchMat.recordedSetup.materialId, 'zno');
  assert.equal(mismatchMat.recordedSetup.thicknessNm, 400);

  const mismatchThick = summarizeTaucExperiment(fullReadings, { materialId: 'zno', thicknessNm: 550 });
  assert.equal(mismatchThick.setupMismatch, true);
});
