import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  THIN_FILM_SAMPLES,
  getSampleFringeTargets,
  getTransmittancePercent,
  detectExtremumAtWavelength,
  calculatePairThicknessNm,
  canUnlockThinFilmAnalysis,
  analyzeThinFilmReadings,
  isDuplicateThinFilmReading,
  type ThinFilmReading,
} from './thinFilmInterference.ts';

describe('Thin Film Thickness by UV-Visible Interference Spectra', () => {
  it('computes exact Swanepoel pair thickness for ZnO and TiO₂ thin films', () => {
    const zno = THIN_FILM_SAMPLES.zno;
    const dZno = calculatePairThicknessNm(850.0, 680.0, 1, zno.refractiveIndex);
    assert.ok(Math.abs(dZno - 850.0) < 0.2, `Expected ~850 nm, got ${dZno}`);

    const tio2 = THIN_FILM_SAMPLES.tio2;
    const dTio2 = calculatePairThicknessNm(893.0, 714.4, 1, tio2.refractiveIndex);
    assert.ok(Math.abs(dTio2 - 760.0) < 0.5, `Expected ~760 nm, got ${dTio2}`);
  });

  it('produces constructive maxima at 2nd = m*lambda and minima at (m+0.5)*lambda', () => {
    const tMax = getTransmittancePercent('zno', 850.0);
    const tMin = getTransmittancePercent('zno', 755.6);
    assert.ok(tMax > 88, `Expected transmittance maximum > 88%, got ${tMax}`);
    assert.ok(tMin < 72, `Expected transmittance minimum < 72%, got ${tMin}`);

    const detMax = detectExtremumAtWavelength('zno', 850.0);
    assert.equal(detMax.isExtremum, true);
    assert.equal(detMax.extremumType, 'max');

    const detMid = detectExtremumAtWavelength('zno', 802.0);
    assert.equal(detMid.isExtremum, false);
  });

  it('locks before 6 extrema, prevents duplicates, and recovers accurate thickness once unlocked', () => {
    const targets = getSampleFringeTargets('zno');
    assert.ok(targets.length >= 8, `Expected at least 8 fringe extrema, got ${targets.length}`);

    const readings: ThinFilmReading[] = targets.slice(0, 5).map((t, i) => ({
      id: `r-${i}`,
      sampleId: 'zno',
      wavelengthNm: t.wavelengthNm,
      transmittancePercent: getTransmittancePercent('zno', t.wavelengthNm),
      extremumType: t.type,
      orderIndex: t.orderValue,
    }));

    assert.equal(canUnlockThinFilmAnalysis(readings, 'zno').unlocked, false);
    assert.equal(analyzeThinFilmReadings(readings, 'zno'), null);
    assert.equal(isDuplicateThinFilmReading(readings, 'zno', targets[0].wavelengthNm + 2), true);

    const sixth = targets[5];
    readings.push({
      id: 'r-5',
      sampleId: 'zno',
      wavelengthNm: sixth.wavelengthNm,
      transmittancePercent: getTransmittancePercent('zno', sixth.wavelengthNm),
      extremumType: sixth.type,
      orderIndex: sixth.orderValue,
    });

    const gate = canUnlockThinFilmAnalysis(readings, 'zno');
    assert.equal(gate.unlocked, true);

    const analysis = analyzeThinFilmReadings(readings, 'zno');
    assert.ok(analysis !== null);
    assert.ok(analysis.pairs.length >= 4);
    assert.ok(analysis.percentError < 1.0, `Expected <1% error, got ${analysis.percentError}%`);
    assert.ok(Math.abs(analysis.meanThicknessUm - 0.85) < 0.01);
  });
});
