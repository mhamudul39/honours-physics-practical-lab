import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GLASS_PLATE_REF_MM,
  MERCURY_CONTACT_ANGLE_DEG,
  MERCURY_STANDARD_T_NM,
  calculateApproxSurfaceTensionNm,
  calculateAsymptoticHeightMm,
  calculateDropHeightMm,
  calculateQuinckeSurfaceTensionNm,
  computeQuinckeSummary,
  createQuinckeReading,
  formatSurfaceTensionMNm,
  formatSurfaceTensionNm,
  getQuinckeAngleFactor,
  isDropLargeEnough,
  isMicroscopeAligned,
  validateQuinckeReading,
} from './quinckeMercury';

test('Quincke exact angle factor equals 2(1 - cos 140 deg) = 4 sin^2(70 deg) and inverts to T = 0.465 N/m', () => {
  const factor140 = getQuinckeAngleFactor(140);
  const expectedFactor = 4 * Math.pow(Math.sin((70 * Math.PI) / 180), 2);
  assert.ok(Math.abs(factor140 - expectedFactor) < 1e-9);
  assert.ok(Math.abs(getQuinckeAngleFactor(180) - 4.0) < 1e-9);

  const hInf = calculateAsymptoticHeightMm(MERCURY_STANDARD_T_NM, MERCURY_CONTACT_ANGLE_DEG);
  assert.ok(Math.abs(hInf - 3.5093) < 0.002, `Expected hInf ~ 3.509 mm, got ${hInf}`);

  const recoveredT = calculateQuinckeSurfaceTensionNm(hInf, 140);
  assert.ok(Math.abs(recoveredT - 0.465) < 1e-6);

  // Uncorrected T = rho g h^2 / 4 underestimates T because sin^2(70°) < 1
  const approxT = calculateApproxSurfaceTensionNm(hInf);
  assert.ok(approxT < recoveredT);
});

test('drop height h increases with drop diameter D and plateaus near hInf for large flat drops', () => {
  const h10 = calculateDropHeightMm(1.0);
  const h20 = calculateDropHeightMm(2.0);
  const h35 = calculateDropHeightMm(3.5);
  const h60 = calculateDropHeightMm(6.0);
  const hInf = calculateAsymptoticHeightMm();

  assert.ok(h10 < h20);
  assert.ok(h20 < h35);
  assert.ok(h35 < h60);
  assert.ok(Math.abs(h60 - hInf) < 0.005);

  assert.equal(isDropLargeEnough(1.0), false);
  assert.equal(isDropLargeEnough(2.0), true);
});

test('validation rejects small drops, rejects misaligned microscope, and warns on duplicate drop diameter', () => {
  // Small drop blocked
  const h10 = calculateDropHeightMm(1.0);
  const smallCheck = validateQuinckeReading(1.0, h10, []);
  assert.equal(smallCheck.allowed, false);
  assert.match(smallCheck.warning ?? '', /too small/i);

  // Misaligned microscope blocked
  const h35 = calculateDropHeightMm(3.5);
  assert.equal(isMicroscopeAligned(h35, h35), true);
  assert.equal(isMicroscopeAligned(h35 + 0.5, h35), false);
  const misCheck = validateQuinckeReading(3.5, h35 + 0.5, []);
  assert.equal(misCheck.allowed, false);
  assert.match(misCheck.warning ?? '', /not focused/i);

  // Valid reading
  const okCheck = validateQuinckeReading(3.5, h35, []);
  assert.equal(okCheck.allowed, true);
  assert.equal(okCheck.warning, null);

  const r1 = createQuinckeReading('q1', 1, 3.5, () => 0.5);
  assert.equal(r1.plateReadingMm, GLASS_PLATE_REF_MM);
  assert.ok(Math.abs(r1.topReadingMm - (GLASS_PLATE_REF_MM + r1.heightMm)) < 1e-4);

  // Duplicate diameter warns
  const dupCheck = validateQuinckeReading(3.5, h35, [r1]);
  assert.equal(dupCheck.allowed, true);
  assert.equal(dupCheck.isDuplicate, true);
  assert.match(dupCheck.warning ?? '', /already in the table/i);
});

test('computeQuinckeSummary recovers standard mercury T ≈ 0.465 N/m from large flat drops', () => {
  const diameters = [2.5, 3.5, 4.5, 6.0];
  const readings = diameters.map((d, i) =>
    createQuinckeReading(`q-${i + 1}`, i + 1, d, () => 0.5)
  );
  const summary = computeQuinckeSummary(readings);

  assert.equal(summary.distinctDiameterCount, 4);
  assert.ok(summary.meanHeightMm !== null && summary.meanHeightMm > 3.48 && summary.meanHeightMm < 3.53);
  assert.ok(summary.meanHeightSqMm2 !== null && summary.meanHeightSqMm2 > 12.1 && summary.meanHeightSqMm2 < 12.4);
  assert.ok(summary.meanTNm !== null && Math.abs(summary.meanTNm - 0.465) < 0.005);
  assert.ok(summary.percentError !== null && summary.percentError < 1.0);

  assert.equal(formatSurfaceTensionNm(0.465), '0.4650 N/m');
  assert.equal(formatSurfaceTensionMNm(0.465), '465.0 mN/m');
});
