import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VERNIER_CONSTANT_CM,
  SCREW_LC_MM,
  SPHEROMETER_LC_MM,
  calipersObservedForObject,
  calculateRadiusOfCurvatureCm,
  calculateSagittaCm,
  checkPracticeAnswer,
  computeAvoReading,
  computeCalipersReading,
  computeMeasuringSummary,
  computeScrewGaugeReading,
  computeSpherometerReading,
  resistanceToOhmFraction,
  screwObservedForObject,
} from './measuringInstruments';

test('Slide Calipers computes exact MSR, VSR, total, and zero-error correction', () => {
  assert.equal(VERNIER_CONSTANT_CM, 0.01);

  const none = computeCalipersReading(calipersObservedForObject(2.46, 'none'), 'none');
  assert.equal(none.msrCm, 2.4);
  assert.equal(none.vsrDiv, 6);
  assert.equal(none.totalReadingCm, 2.46);
  assert.equal(none.correctedCm, 2.46);

  const pos = computeCalipersReading(calipersObservedForObject(2.46, 'positive'), 'positive');
  assert.equal(pos.zeroErrorCm, 0.03);
  assert.equal(pos.totalReadingCm, 2.49);
  assert.equal(pos.correctedCm, 2.46);

  const neg = computeCalipersReading(calipersObservedForObject(1.64, 'negative'), 'negative');
  assert.equal(neg.zeroErrorCm, -0.02);
  assert.equal(neg.totalReadingCm, 1.62);
  assert.equal(neg.correctedCm, 1.64);
});

test('Screw Gauge computes exact sleeve, thimble, LC, and zero-error correction', () => {
  assert.equal(SCREW_LC_MM, 0.01);

  const none = computeScrewGaugeReading(screwObservedForObject(1.28, 'none'), 'none');
  assert.equal(none.sleeveReadingMm, 1.0);
  assert.equal(none.thimbleDiv, 28);
  assert.equal(none.totalReadingMm, 1.28);
  assert.equal(none.correctedMm, 1.28);

  const half = computeScrewGaugeReading(screwObservedForObject(0.64, 'none'), 'none');
  assert.equal(half.sleeveReadingMm, 0.5);
  assert.equal(half.thimbleDiv, 14);

  const pos = computeScrewGaugeReading(screwObservedForObject(2.37, 'positive'), 'positive');
  assert.equal(pos.totalReadingMm, 2.41);
  assert.equal(pos.correctedMm, 2.37);

  const neg = computeScrewGaugeReading(screwObservedForObject(1.15, 'negative'), 'negative');
  assert.equal(neg.totalReadingMm, 1.12);
  assert.equal(neg.correctedMm, 1.15);
});

test('Spherometer sagitta and radius formula R = d²/(6h) + h/2 invert accurately', () => {
  assert.equal(SPHEROMETER_LC_MM, 0.01);
  const d = 4.0;
  for (const rTrue of [12.5, 20.0, 30.0]) {
    const hCm = calculateSagittaCm(rTrue, d);
    const rCalc = calculateRadiusOfCurvatureCm(d, hCm);
    assert.ok(rCalc !== null);
    assert.ok(Math.abs(rCalc - rTrue) < 1e-6);
  }

  const flat = computeSpherometerReading(4.0, 0);
  assert.equal(flat.radiusCm, null);
  assert.equal(flat.mainScaleMm, 0);
  assert.equal(flat.circularDiv, 0);
});

test('AVO Meter handles optimal range, overload, too-small, wrong mode, and live OHM danger', () => {
  const okDc = computeAvoReading('DCV', '10V', 'battery-dc');
  assert.equal(okDc.warning, 'none');
  assert.equal(okDc.isOptimalRange, true);
  assert.ok(Math.abs(okDc.needleFraction - 0.6) < 1e-6);

  const overload = computeAvoReading('DCV', '2.5V', 'battery-dc');
  assert.equal(overload.warning, 'overload');
  assert.equal(overload.needleFraction, 1);

  const tooSmall = computeAvoReading('DCV', '50V', 'battery-dc');
  assert.equal(tooSmall.warning, 'too-small');

  const wrongMode = computeAvoReading('ACV', '10V', 'battery-dc');
  assert.equal(wrongMode.warning, 'wrong-mode');

  const danger = computeAvoReading('OHM', 'x10', 'resistor-47', true);
  assert.equal(danger.warning, 'live-ohm-danger');

  assert.ok(resistanceToOhmFraction(0, 1) > resistanceToOhmFraction(20, 1));
  assert.ok(resistanceToOhmFraction(20, 1) > resistanceToOhmFraction(200, 1));

  // 470 Ω on ×10 multiplier must read ~47 on the top Ohm scale (same fraction as 47 Ω on ×1)
  const frac470x10 = resistanceToOhmFraction(470, 10);
  const frac47x1 = resistanceToOhmFraction(47, 1);
  assert.ok(Math.abs(frac470x10 - frac47x1) < 1e-6);

  // Zero-adjust OFF causes small zero-error offset and flags hasZeroError
  const zeroOn = computeAvoReading('OHM', 'x10', 'resistor-470', false, true);
  const zeroOff = computeAvoReading('OHM', 'x10', 'resistor-470', false, false);
  assert.equal(zeroOn.hasZeroError, false);
  assert.equal(zeroOff.hasZeroError, true);
  assert.ok(Math.abs(zeroOff.needleFraction - zeroOn.needleFraction) > 0.01 && Math.abs(zeroOff.needleFraction - zeroOn.needleFraction) < 0.05);
});

test('Practice checker and summary compute correctness and average errors', () => {
  const good = checkPracticeAnswer('2.46', 2.46, 0.01, 'cm', 'MSR + VC×VSR');
  assert.ok(good?.isCorrect);
  const bad = checkPracticeAnswer('2.80', 2.46, 0.01, 'cm', 'MSR + VC×VSR');
  assert.equal(bad?.isCorrect, false);

  const summary = computeMeasuringSummary([
    {
      id: '1',
      index: 1,
      instrumentTab: 'slide-calipers',
      instrumentLabel: 'Slide Calipers',
      objectLabel: 'Coin',
      readingText: '2.46 cm',
      trueValueText: '2.46 cm',
      readingValue: 2.46,
      trueValue: 2.46,
      unit: 'cm',
      absError: 0,
      pctError: 0,
      isCorrect: true,
    },
    {
      id: '2',
      index: 2,
      instrumentTab: 'screw-gauge',
      instrumentLabel: 'Screw Gauge',
      objectLabel: 'Wire',
      readingText: '1.30 mm',
      trueValueText: '1.28 mm',
      readingValue: 1.3,
      trueValue: 1.28,
      unit: 'mm',
      absError: 0.02,
      pctError: 1.56,
      isCorrect: false,
    },
  ]);
  assert.equal(summary.count, 2);
  assert.equal(summary.correctCount, 1);
  assert.equal(summary.accuracyPct, 50);
  assert.equal(summary.averagePctError, 0.78);
});
