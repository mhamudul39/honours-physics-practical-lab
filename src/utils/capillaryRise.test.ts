import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRAVITY_MS2,
  POINTER_REF_CM,
  calculateCapillaryRiseCm,
  calculateSurfaceTensionFromSlope,
  calculateSurfaceTensionNm,
  computeCapillarySummary,
  createCapillaryReading,
  formatSurfaceTensionMNm,
  formatSurfaceTensionNm,
  getWaterDensityKgM3,
  getWaterSurfaceTensionNm,
  isMicroscopeAligned,
  validateCapillaryReading,
} from './capillaryRise';

test('standard water surface tension at 20 C is 0.0728 N/m and decreases with temperature', () => {
  const t10 = getWaterSurfaceTensionNm(10);
  const t20 = getWaterSurfaceTensionNm(20);
  const t30 = getWaterSurfaceTensionNm(30);
  const t40 = getWaterSurfaceTensionNm(40);

  assert.equal(t20, 0.0728);
  assert.ok(t10 > t20, 'Surface tension at 10 C should exceed 20 C');
  assert.ok(t20 > t30, 'Surface tension at 20 C should exceed 30 C');
  assert.ok(t30 > t40, 'Surface tension at 30 C should exceed 40 C');
  assert.equal(getWaterDensityKgM3(20), 998.2);
});

test('capillary rise h obeys Jurin law h = 2 T cos(theta) / (r rho g) and scales inversely with r', () => {
  const h025 = calculateCapillaryRiseCm(0.25, 20);
  const h050 = calculateCapillaryRiseCm(0.5, 20);

  // Exact check: h = 2 * 0.0728 / (0.00025 * 998.2 * 9.81) * 100 ≈ 5.9475 cm
  const expected = ((2 * 0.0728) / (0.00025 * 998.2 * GRAVITY_MS2)) * 100;
  assert.ok(Math.abs(h025 - expected) < 1e-4);
  assert.ok(Math.abs(h025 / h050 - 2.0) < 1e-6);

  // Higher temperature reduces T and lowers capillary rise height h
  const h025Warm = calculateCapillaryRiseCm(0.25, 35);
  assert.ok(h025Warm < h025);

  // Inverse recovery of T from (r, h)
  const recoveredT = calculateSurfaceTensionNm(0.25, h025, 20);
  assert.ok(Math.abs(recoveredT - 0.0728) < 1e-6);
});

test('validation rejects misaligned microscope, rejects temperature mismatch, and warns on duplicate radius', () => {
  const trueH = calculateCapillaryRiseCm(0.3, 20);
  assert.equal(isMicroscopeAligned(trueH, trueH), true);
  assert.equal(isMicroscopeAligned(trueH + 0.5, trueH), false);

  // Misaligned microscope blocked
  const misaligned = validateCapillaryReading(0.3, 20, trueH + 0.8, []);
  assert.equal(misaligned.allowed, false);
  assert.match(misaligned.warning ?? '', /not focused/i);

  // Valid first reading
  const valid = validateCapillaryReading(0.3, 20, trueH, []);
  assert.equal(valid.allowed, true);
  assert.equal(valid.warning, null);
  assert.equal(valid.isDuplicate, false);

  const firstReading = createCapillaryReading('r1', 1, 0.3, 20, () => 0.5);
  assert.equal(firstReading.pointerReadingCm, POINTER_REF_CM);
  assert.ok(
    Math.abs(firstReading.meniscusReadingCm - (POINTER_REF_CM + firstReading.heightCm)) < 1e-4
  );

  // Duplicate radius warns while allowing repeat trial
  const dup = validateCapillaryReading(0.3, 20, trueH, [firstReading]);
  assert.equal(dup.allowed, true);
  assert.equal(dup.isDuplicate, true);
  assert.match(dup.warning ?? '', /already in the table/i);

  // Temperature mismatch blocked
  const trueH30 = calculateCapillaryRiseCm(0.45, 30);
  const tempMismatch = validateCapillaryReading(0.45, 30, trueH30, [firstReading]);
  assert.equal(tempMismatch.allowed, false);
  assert.match(tempMismatch.warning ?? '', /temperature changed/i);
});

test('computeCapillarySummary recovers standard T from h vs 1/r slope with negligible error on noiseless readings', () => {
  const radii = [0.2, 0.3, 0.45, 0.6];
  const readings = radii.map((r, i) =>
    createCapillaryReading(`c-${i + 1}`, i + 1, r, 20, () => 0.5)
  );
  const summary = computeCapillarySummary(readings, 20);

  assert.equal(summary.distinctRadiusCount, 4);
  assert.equal(summary.temperatureC, 20);
  assert.ok(summary.slopeCmMm !== null && summary.slopeCmMm > 1.45 && summary.slopeCmMm < 1.52);
  assert.ok(summary.slopeM2 !== null);
  assert.ok(summary.slopeTNm !== null);
  assert.ok(Math.abs(summary.slopeTNm - 0.0728) < 0.0005);
  assert.ok(summary.percentError !== null && summary.percentError < 0.5);

  // Check calculateSurfaceTensionFromSlope directly at 30 C
  const t30 = getWaterSurfaceTensionNm(30);
  const rho30 = getWaterDensityKgM3(30);
  const idealSlope30 = (2 * t30) / (rho30 * GRAVITY_MS2);
  assert.ok(Math.abs(calculateSurfaceTensionFromSlope(idealSlope30, 30) - t30) < 1e-6);

  assert.equal(formatSurfaceTensionNm(0.0728), '0.0728 N/m');
  assert.equal(formatSurfaceTensionMNm(0.0728), '72.8 mN/m');
});
