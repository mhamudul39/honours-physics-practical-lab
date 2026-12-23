import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STANDARD_PLATINUM_ALPHA,
  TRUE_ICE_RESISTANCE_OHM,
  UNKNOWN_BATH_TRUE_TEMP_C,
  calculateBridgeResistance,
  calculateNullJockeyPos,
  calculatePlatinumResistance,
  calculatePlatinumTempFromFixedPoints,
  computePlatinumSummary,
  createPlatinumReading,
  evaluateBridgeState,
  getRecommendedBoxResistance,
  validatePlatinumReading,
} from './platinumThermometer';

test('platinum resistance follows R(t) = R0 (1 + alpha t) with standard alpha = 0.00385 /°C', () => {
  const r0 = calculatePlatinumResistance(0);
  const r50 = calculatePlatinumResistance(50);
  const r100 = calculatePlatinumResistance(100);

  assert.equal(r0, TRUE_ICE_RESISTANCE_OHM);
  assert.ok(Math.abs(r100 - 13.85) < 1e-6);
  assert.ok(Math.abs(r50 - 11.925) < 1e-6);

  const tCheck = calculatePlatinumTempFromFixedPoints(r50, r0, r100);
  assert.ok(tCheck !== null && Math.abs(tCheck - 50.0) < 1e-6);
});

test('Callendar-Griffiths bridge balances accurately at exact null jockey position and shows deflection off-null', () => {
  const r100 = calculatePlatinumResistance(100); // 13.85 Ω
  const recBox = getRecommendedBoxResistance(r100); // 14 Ω
  assert.equal(recBox, 14);

  const nullPos = calculateNullJockeyPos(r100, recBox); // 50 + (-0.15 / 0.04) = 46.25 cm
  assert.ok(Math.abs(nullPos - 46.25) < 1e-6);
  assert.ok(Math.abs(calculateBridgeResistance(recBox, nullPos) - r100) < 1e-6);

  const balanced = evaluateBridgeState('known', 100, recBox, nullPos);
  assert.equal(balanced.isBalanced, true);
  assert.equal(balanced.isNullInRange, true);
  assert.ok(Math.abs(balanced.galvanometerDiv) < 1e-6);

  const offNull = evaluateBridgeState('known', 100, recBox, 70);
  assert.equal(offNull.isBalanced, false);
  assert.ok(offNull.galvanometerDiv > 1);

  const outOfRange = evaluateBridgeState('known', 100, 10, 50);
  assert.equal(outOfRange.isNullInRange, false);
  assert.equal(outOfRange.isBalanced, false);
});

test('validation blocks unbalanced or out-of-range bridge states and warns on duplicate bath readings', () => {
  const unbalanced = evaluateBridgeState('known', 0, 10, 80);
  const blockUnbal = validatePlatinumReading('known', 0, unbalanced, []);
  assert.equal(blockUnbal.allowed, false);
  assert.match(blockUnbal.warning ?? '', /not balanced/i);

  const outOfRange = evaluateBridgeState('known', 100, 9, 50);
  const blockRange = validatePlatinumReading('known', 100, outOfRange, []);
  assert.equal(blockRange.allowed, false);
  assert.match(blockRange.warning ?? '', /outside the 100 cm bridge wire/i);

  const bal0 = evaluateBridgeState('known', 0, 10, 50);
  const firstOk = validatePlatinumReading('known', 0, bal0, []);
  assert.equal(firstOk.allowed, true);
  assert.equal(firstOk.warning, null);

  const r0Reading = createPlatinumReading('p1', 1, 'known', 0, 10, 50, () => 0.5);
  const dup = validatePlatinumReading('known', 0, bal0, [r0Reading]);
  assert.equal(dup.allowed, true);
  assert.equal(dup.isDuplicate, true);
  assert.match(dup.warning ?? '', /already in the table/i);
});

test('classic 3-reading run (Ice 0°C, Steam 100°C, Unknown Bath) accurately recovers alpha and unknown temperature t', () => {
  const r0 = createPlatinumReading('p1', 1, 'known', 0, 10, 50, () => 0.5);
  const r100 = createPlatinumReading('p2', 2, 'known', 100, 14, 46.25, () => 0.5);
  const rUnknown = createPlatinumReading('p3', 3, 'unknown', 0, 12, 60.16, () => 0.5);

  const summary = computePlatinumSummary([r0, r100, rUnknown]);
  assert.equal(summary.distinctKnownTempCount, 2);
  assert.equal(summary.usedDirectFixedPoints, true);
  assert.ok(summary.measuredR0 !== null && Math.abs(summary.measuredR0 - 10.0) < 1e-4);
  assert.ok(summary.measuredR100 !== null && Math.abs(summary.measuredR100 - 13.85) < 1e-4);
  assert.ok(
    summary.slopeOhmPerC !== null && Math.abs(summary.slopeOhmPerC - 0.0385) < 1e-5
  );
  assert.ok(
    summary.alphaPerC !== null &&
      Math.abs(summary.alphaPerC - STANDARD_PLATINUM_ALPHA) < 1e-5
  );
  assert.ok(
    summary.unknownTempC !== null &&
      Math.abs(summary.unknownTempC - UNKNOWN_BATH_TRUE_TEMP_C) < 0.05
  );
  assert.ok(summary.percentErrorAlpha !== null && summary.percentErrorAlpha < 0.05);
});

test('multi-point calibration run (0°C, 25°C, 50°C, 75°C, 100°C) yields accurate linear slope and alpha', () => {
  const temps = [0, 25, 50, 75, 100];
  const readings = temps.map((t, idx) => {
    const rTrue = calculatePlatinumResistance(t);
    const box = getRecommendedBoxResistance(rTrue);
    const nullPos = calculateNullJockeyPos(rTrue, box);
    return createPlatinumReading(`m-${idx}`, idx + 1, 'known', t, box, nullPos, () => 0.5);
  });

  const summary = computePlatinumSummary(readings);
  assert.equal(summary.distinctKnownTempCount, 5);
  assert.equal(summary.unknownReadingsCount, 0);
  assert.ok(summary.slopeOhmPerC !== null && Math.abs(summary.slopeOhmPerC - 0.0385) < 1e-5);
  assert.ok(
    summary.alphaPerC !== null &&
      Math.abs(summary.alphaPerC - STANDARD_PLATINUM_ALPHA) < 1e-5
  );
});
