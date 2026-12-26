import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POLARIMETER_BLANK_ANGLE_DEG,
  SUCROSE_STANDARD_SPECIFIC_ROTATION,
  computeMatchingAnalyzerAngleDeg,
  computePolarimeterSummary,
  evaluateHalfShadeField,
  validatePolarimeterReading,
} from './polarimeter';

test('evaluateHalfShadeField achieves equal left/right brightness at exact matching angle', () => {
  const target = computeMatchingAnalyzerAngleDeg(0.15, 2.0);
  const matched = evaluateHalfShadeField(target, 0.15, 2.0);
  assert.equal(matched.matched, true);
  assert.ok(Math.abs(matched.leftBrightness - matched.rightBrightness) < 0.001);

  const below = evaluateHalfShadeField(target - 4, 0.15, 2.0);
  assert.equal(below.matched, false);
  assert.ok(below.rightBrightness > below.leftBrightness);

  const above = evaluateHalfShadeField(target + 4, 0.15, 2.0);
  assert.equal(above.matched, false);
  assert.ok(above.leftBrightness > above.rightBrightness);
});

test('validatePolarimeterReading enforces lamp ON, half-shade match, blank first, and no duplicates', () => {
  const lampOff = validatePolarimeterReading({
    lampOn: false,
    isWaterBlank: true,
    matched: true,
    blankAngleDeg: null,
    tubeLengthDm: 2.0,
    concentrationGml: 0,
    existingReadings: [],
  });
  assert.equal(lampOff.canRecord, false);

  const noBlank = validatePolarimeterReading({
    lampOn: true,
    isWaterBlank: false,
    matched: true,
    blankAngleDeg: null,
    tubeLengthDm: 2.0,
    concentrationGml: 0.1,
    existingReadings: [],
  });
  assert.equal(noBlank.canRecord, false);
  assert.match(noBlank.reason ?? '', /Water Blank/i);

  const dup = validatePolarimeterReading({
    lampOn: true,
    isWaterBlank: false,
    matched: true,
    blankAngleDeg: POLARIMETER_BLANK_ANGLE_DEG,
    tubeLengthDm: 2.0,
    concentrationGml: 0.1,
    existingReadings: [
      {
        id: 'p-1',
        seq: 1,
        tubeLengthDm: 2.0,
        concentrationGml: 0.1,
        analyzerAngleDeg: computeMatchingAnalyzerAngleDeg(0.1, 2.0),
      },
    ],
  });
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /already recorded/i);
});

test('computePolarimeterSummary unlocks after blank + 3 concentrations and recovers +66.5 specific rotation', () => {
  const tubeLengthDm = 2.0;
  const blank = POLARIMETER_BLANK_ANGLE_DEG;
  const readings = [0.05, 0.1, 0.2, 0.25].map((c, idx) => ({
    id: `pol-${idx}`,
    seq: idx + 1,
    tubeLengthDm,
    concentrationGml: c,
    analyzerAngleDeg: computeMatchingAnalyzerAngleDeg(c, tubeLengthDm),
  }));

  const lockedNoBlank = computePolarimeterSummary({
    readings,
    blankAngleDeg: null,
    tubeLengthDm,
  });
  assert.equal(lockedNoBlank.unlocked, false);
  assert.equal(lockedNoBlank.completedGates, 3);
  assert.equal(lockedNoBlank.totalGates, 4);

  const lockedFew = computePolarimeterSummary({
    readings: readings.slice(0, 2),
    blankAngleDeg: blank,
    tubeLengthDm,
  });
  assert.equal(lockedFew.unlocked, false);
  assert.equal(lockedFew.completedGates, 3);

  const unlocked = computePolarimeterSummary({
    readings,
    blankAngleDeg: blank,
    tubeLengthDm,
  });
  assert.equal(unlocked.unlocked, true);
  assert.ok(unlocked.measuredSpecificRotation !== null);
  assert.ok(
    Math.abs(unlocked.measuredSpecificRotation - SUCROSE_STANDARD_SPECIFIC_ROTATION) < 0.8
  );
  assert.ok(unlocked.percentageError !== null && unlocked.percentageError < 1.0);
});
