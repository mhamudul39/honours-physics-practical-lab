import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIPRISM_TRUE_D_MM,
  BiprismFringeReading,
  computeBiprismSummary,
  computeConjugateLensPositions,
  computeFringePositionMm,
  evaluateLensFocusState,
  evaluateMicrometerAlignment,
  validateBiprismFringeReading,
} from './biprismWavelength';

test('displacement method conjugate lens positions satisfy d = sqrt(d1 * d2) = 2.40 mm', () => {
  const conj = computeConjugateLensPositions(100);
  assert.ok(conj.u1Cm > 20 && conj.u1Cm < 35);
  assert.ok(conj.u2Cm > 65 && conj.u2Cm < 80);
  assert.ok(Math.abs(conj.u1Cm + conj.v1Cm - 100) < 0.2);
  const d = Math.sqrt(conj.d1Mm * conj.d2Mm);
  assert.ok(Math.abs(d - BIPRISM_TRUE_D_MM) < 0.03, `Expected ~2.40 mm, got ${d}`);

  const atPos1 = evaluateLensFocusState(conj.lensPos1Cm, 100);
  assert.equal(atPos1.nearPos1, true);
  assert.equal(atPos1.visibleSeparationMm, conj.d1Mm);

  const between = evaluateLensFocusState(60, 100);
  assert.equal(between.nearPos1, false);
  assert.equal(between.nearPos2, false);
  assert.equal(between.visibleSeparationMm, null);
});

test('validation refuses lamp OFF, unaligned slit, unaligned cross-wire, and duplicate fringe numbers', () => {
  const existing: BiprismFringeReading[] = [
    { id: '1', seq: 1, sourceId: 'sodium', fringeNumber: 2, positionMm: 12.49, distanceDCm: 100 },
  ];

  assert.equal(
    validateBiprismFringeReading({
      lampOn: false,
      slitAligned: true,
      alignedToFringe: true,
      fringeNumber: 4,
      sourceId: 'sodium',
      distanceDCm: 100,
      existingReadings: existing,
    }).canRecord,
    false
  );

  assert.equal(
    validateBiprismFringeReading({
      lampOn: true,
      slitAligned: false,
      alignedToFringe: true,
      fringeNumber: 4,
      sourceId: 'sodium',
      distanceDCm: 100,
      existingReadings: existing,
    }).canRecord,
    false
  );

  const dup = validateBiprismFringeReading({
    lampOn: true,
    slitAligned: true,
    alignedToFringe: true,
    fringeNumber: 2,
    sourceId: 'sodium',
    distanceDCm: 100,
    existingReadings: existing,
  });
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /already recorded/i);
});

test('summary stays locked until >= 3 distinct fringes AND both d1 and d2 are measured, then recovers sodium ~589 nm', () => {
  const D = 100;
  const conj = computeConjugateLensPositions(D);
  const readings: BiprismFringeReading[] = [0, 3, 6, 9].map((n, idx) => ({
    id: `r-${idx}`,
    seq: idx + 1,
    sourceId: 'sodium',
    fringeNumber: n,
    positionMm: computeFringePositionMm('sodium', D, n),
    distanceDCm: D,
  }));

  // Only 2 fringes -> locked
  const twoOnly = computeBiprismSummary({
    readings: readings.slice(0, 2),
    sourceId: 'sodium',
    distanceDCm: D,
    d1Mm: conj.d1Mm,
    d2Mm: conj.d2Mm,
  });
  assert.equal(twoOnly.unlocked, false);
  assert.equal(twoOnly.measuredLambdaNm, null);
  assert.equal(twoOnly.completedGates, 4);
  assert.equal(twoOnly.totalGates, 5);

  // 4 fringes without d2 -> locked, uncapped progress counter = 4 + 1 = 5
  const missingD2 = computeBiprismSummary({
    readings,
    sourceId: 'sodium',
    distanceDCm: D,
    d1Mm: conj.d1Mm,
    d2Mm: null,
  });
  assert.equal(missingD2.unlocked, false);
  assert.equal(missingD2.completedGates, 5);

  // Complete -> unlocked and accurate to within 1.5%, uncapped progress counter = 4 + 2 = 6
  const full = computeBiprismSummary({
    readings,
    sourceId: 'sodium',
    distanceDCm: D,
    d1Mm: conj.d1Mm,
    d2Mm: conj.d2Mm,
  });
  assert.equal(full.unlocked, true);
  assert.equal(full.completedGates, 6);
  assert.ok(full.measuredLambdaNm !== null);
  assert.ok(
    Math.abs(full.measuredLambdaNm - 589.0) < 8,
    `Expected ~589 nm, got ${full.measuredLambdaNm}`
  );
  assert.ok(full.percentageError !== null && full.percentageError < 1.5);

  // Check micrometer alignment helper
  const targetPos = computeFringePositionMm('sodium', D, 5);
  const aligned = evaluateMicrometerAlignment(targetPos, 'sodium', D);
  assert.equal(aligned.aligned, true);
  assert.equal(aligned.nearestFringe, 5);
});
