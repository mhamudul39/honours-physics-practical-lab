import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BEAM_MATERIALS,
  BeamConfig,
  GRAVITY_MS2,
  calculateDepressionMm,
  calculateMaxBendingStressPa,
  calculateMomentOfInertiaM4,
  calculateSingleReadingYPa,
  calculateYFromSlope,
  computeBendingSummary,
  createBendingReading,
  evaluateElasticLimit,
  formatSciPa,
  sampleEulerBernoulliCurve,
  validateBendingReading,
} from './youngsModulusBending';

test('calculateMomentOfInertiaM4 computes I = b d³ / 12 accurately in m⁴', () => {
  // b = 2.5 cm = 0.025 m, d = 0.5 cm = 0.005 m
  const I = calculateMomentOfInertiaM4(2.5, 0.5);
  const expected = (0.025 * Math.pow(0.005, 3)) / 12;
  assert.ok(Math.abs(I - expected) < 1e-18);
});

test('calculateDepressionMm obeys δ = W L³ / (48 Y I) for steel and wood', () => {
  // Steel: L = 80 cm, b = 2.5 cm, d = 0.5 cm, M = 1.0 kg, Y = 2.0e11 Pa
  const deltaSteelMm = calculateDepressionMm(1.0, 80, 2.5, 0.5, BEAM_MATERIALS.steel.trueYPa);
  const expectedSteelMm =
    ((1.0 * GRAVITY_MS2 * Math.pow(0.8, 3)) /
      (4 * 2.0e11 * 0.025 * Math.pow(0.005, 3))) *
    1000;
  assert.ok(Math.abs(deltaSteelMm - expectedSteelMm) < 1e-9);
  assert.ok(deltaSteelMm > 1.9 && deltaSteelMm < 2.1);

  // Wood: L = 80 cm, b = 2.5 cm, d = 1.0 cm, M = 1.0 kg, Y = 1.0e10 Pa
  const deltaWoodMm = calculateDepressionMm(1.0, 80, 2.5, 1.0, BEAM_MATERIALS.wood.trueYPa);
  const expectedWoodMm =
    ((1.0 * GRAVITY_MS2 * Math.pow(0.8, 3)) /
      (4 * 1.0e10 * 0.025 * Math.pow(0.01, 3))) *
    1000;
  assert.ok(Math.abs(deltaWoodMm - expectedWoodMm) < 1e-9);
  assert.ok(deltaWoodMm > 4.9 && deltaWoodMm < 5.15);

  // Depression scales linearly with load W
  const deltaDouble = calculateDepressionMm(2.0, 80, 2.5, 0.5, BEAM_MATERIALS.steel.trueYPa);
  assert.ok(Math.abs(deltaDouble - 2 * deltaSteelMm) < 1e-9);
});

test('OLS slope dδ/dW accurately recovers standard Y for steel and wood', () => {
  const zeroNoise = () => 0.5; // rng() = 0.5 => noise = 0

  const steelCfg: BeamConfig = {
    material: 'steel',
    lengthCm: 80,
    breadthCm: 2.5,
    thicknessCm: 0.5,
  };
  const steelReadings = [0.5, 1.0, 1.5, 2.0, 2.5].map((m, idx) =>
    createBendingReading(`s-${idx}`, idx + 1, m, steelCfg, 'microscope', 'loading', zeroNoise)
  );
  const steelSummary = computeBendingSummary(steelReadings, steelCfg);
  assert.ok(steelSummary.slopeMmPerN !== null);
  assert.ok(steelSummary.slopeYPa !== null);
  assert.ok(steelSummary.percentError !== null);
  assert.ok(
    steelSummary.percentError < 0.2,
    `Expected <0.2% error for noiseless steel, got ${steelSummary.percentError}%`
  );
  assert.equal(steelSummary.distinctLoadCount, 5);

  const woodCfg: BeamConfig = {
    material: 'wood',
    lengthCm: 80,
    breadthCm: 2.5,
    thicknessCm: 1.0,
  };
  const woodReadings = [0.25, 0.5, 0.75, 1.0, 1.25].map((m, idx) =>
    createBendingReading(`w-${idx}`, idx + 1, m, woodCfg, 'spherometer', 'loading', zeroNoise)
  );
  const woodSummary = computeBendingSummary(woodReadings, woodCfg);
  assert.ok(woodSummary.slopeYPa !== null);
  assert.ok(
    Math.abs(woodSummary.slopeYPa - BEAM_MATERIALS.wood.trueYPa) / BEAM_MATERIALS.wood.trueYPa < 0.005
  );
});

test('calculateYFromSlope and calculateSingleReadingYPa invert depression formula', () => {
  const L = 75;
  const b = 3.0;
  const d = 0.55;
  const Ytrue = 2.0e11;
  const delta1 = calculateDepressionMm(1.5, L, b, d, Ytrue);
  const Ysingle = calculateSingleReadingYPa(1.5, delta1, L, b, d);
  assert.ok(Math.abs(Ysingle - Ytrue) / Ytrue < 1e-9);

  const slopeMPerN = (delta1 / 1000) / (1.5 * GRAVITY_MS2);
  const Yslope = calculateYFromSlope(slopeMPerN, L, b, d);
  assert.ok(Math.abs(Yslope - Ytrue) / Ytrue < 1e-9);
});

test('elastic limit evaluation warns at high load and blocks exceeding elastic limit', () => {
  const steelCfg: BeamConfig = {
    material: 'steel',
    lengthCm: 80,
    breadthCm: 2.5,
    thicknessCm: 0.5,
  };
  assert.equal(evaluateElasticLimit(1.5, steelCfg).level, 'safe');
  assert.equal(evaluateElasticLimit(3.2, steelCfg).level, 'warning');
  assert.equal(evaluateElasticLimit(4.5, steelCfg).level, 'exceeded');

  const stress = calculateMaxBendingStressPa(4.5, 80, 2.5, 0.5);
  assert.ok(stress > BEAM_MATERIALS.steel.safeStressPa);

  const checkZero = validateBendingReading(0, 'loading', steelCfg, []);
  assert.equal(checkZero.allowed, false);

  const checkOver = validateBendingReading(4.5, 'loading', steelCfg, []);
  assert.equal(checkOver.allowed, false);
});

test('validation rejects mixed beam configurations and warns on duplicate load+cycle', () => {
  const cfg1: BeamConfig = {
    material: 'steel',
    lengthCm: 80,
    breadthCm: 2.5,
    thicknessCm: 0.5,
  };
  const r1 = createBendingReading('r1', 1, 1.0, cfg1, 'microscope', 'loading', () => 0.5);

  const dup = validateBendingReading(1.0, 'loading', cfg1, [r1]);
  assert.equal(dup.allowed, false);
  assert.equal(dup.isDuplicate, true);
  assert.ok(dup.warning !== null);

  const unloadingSameLoad = validateBendingReading(1.0, 'unloading', cfg1, [r1]);
  assert.equal(unloadingSameLoad.allowed, true);
  assert.equal(unloadingSameLoad.isDuplicate, false);

  const cfgDifferentMaterial: BeamConfig = { ...cfg1, material: 'wood', thicknessCm: 1.0 };
  const mismatch = validateBendingReading(0.5, 'loading', cfgDifferentMaterial, [r1]);
  assert.equal(mismatch.allowed, false);
  assert.ok(mismatch.warning !== null);
});

test('sampleEulerBernoulliCurve is symmetric with zero deflection at knife edges and max at midpoint', () => {
  const pts = sampleEulerBernoulliCurve(100, 700, 200, 24, 32);
  assert.equal(pts.length, 33);
  assert.equal(pts[0].y, 200);
  assert.equal(pts[32].y, 200);
  assert.equal(pts[16].y, 224);
  assert.equal(pts[8].y, pts[24].y);
});

test('formatSciPa formats Youngs modulus cleanly in scientific notation', () => {
  assert.equal(formatSciPa(2.0e11), '2.00 × 10¹¹ Pa');
  assert.equal(formatSciPa(1.0e10), '1.00 × 10¹⁰ Pa');
});
