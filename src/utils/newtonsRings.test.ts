import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEWTON_LENSES,
  SODIUM_WAVELENGTH_NM,
  buildNewtonRingReading,
  computeDarkRingDiameterCm,
  computeNewtonRadiusSummary,
  computeNewtonWavelengthSummary,
  computeRingTangentPositionsCm,
  evaluateMicroscopeRingAlignment,
  parseKnownRadiusCm,
  validateNewtonRingReading,
} from './newtonsRings';

test('computeDarkRingDiameterCm satisfies D_n^2 = 4 n lambda R', () => {
  const d4 = computeDarkRingDiameterCm(4, 100, SODIUM_WAVELENGTH_NM);
  const expectedSq = 4 * 4 * (SODIUM_WAVELENGTH_NM * 1e-7) * 100;
  assert.ok(Math.abs(d4 * d4 - expectedSq) < 1e-10);
});

test('validateNewtonRingReading refuses lamp OFF, missing tangent, and duplicate ring n', () => {
  const off = validateNewtonRingReading({
    lampOn: false,
    ringNumber: 4,
    xLeftCm: 4.846,
    xRightCm: 5.154,
    lensKey: 'lens-a',
    existingReadings: [],
  });
  assert.equal(off.canRecord, false);
  assert.match(off.reason ?? '', /Switch ON/i);

  const missingRight = validateNewtonRingReading({
    lampOn: true,
    ringNumber: 4,
    xLeftCm: 4.846,
    xRightCm: null,
    lensKey: 'lens-a',
    existingReadings: [],
  });
  assert.equal(missingRight.canRecord, false);
  assert.match(missingRight.reason ?? '', /Right tangent/i);

  const existing = [
    buildNewtonRingReading({
      id: 'nr-1',
      seq: 1,
      lensKey: 'lens-a',
      ringNumber: 4,
      xLeftCm: 4.846,
      xRightCm: 5.154,
    }),
  ];
  const dup = validateNewtonRingReading({
    lampOn: true,
    ringNumber: 4,
    xLeftCm: 4.846,
    xRightCm: 5.154,
    lensKey: 'lens-a',
    existingReadings: existing,
  });
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /already recorded/i);
});

test('computeNewtonRadiusSummary locks below 3 rings and recovers R within 1% for all lenses', () => {
  for (const lensId of ['lens-a', 'lens-b', 'lens-c'] as const) {
    const spec = NEWTON_LENSES[lensId];
    const readings = [2, 6, 10, 12].map((n, idx) => {
      const pos = computeRingTangentPositionsCm(n, spec.trueRadiusCm, SODIUM_WAVELENGTH_NM);
      return buildNewtonRingReading({
        id: `r-${lensId}-${n}`,
        seq: idx + 1,
        lensKey: lensId,
        ringNumber: n,
        xLeftCm: pos.xLeftCm,
        xRightCm: pos.xRightCm,
      });
    });

    const locked = computeNewtonRadiusSummary({
      readings: readings.slice(0, 2),
      lensId,
    });
    assert.equal(locked.unlocked, false);
    assert.equal(locked.measuredRadiusCm, null);

    const unlocked = computeNewtonRadiusSummary({
      readings,
      lensId,
    });
    assert.equal(unlocked.unlocked, true);
    assert.ok(unlocked.measuredRadiusCm !== null);
    assert.ok(unlocked.percentageError !== null && unlocked.percentageError < 1.0);
  }
});

test('computeNewtonWavelengthSummary requires valid known R and >= 3 rings, recovers 589 nm', () => {
  assert.equal(parseKnownRadiusCm(''), null);
  assert.equal(parseKnownRadiusCm('10'), null);
  assert.equal(parseKnownRadiusCm('105.5'), 105.5);

  const knownR = 110;
  const readings = [2, 4, 8, 12].map((n, idx) => {
    const pos = computeRingTangentPositionsCm(n, knownR, SODIUM_WAVELENGTH_NM);
    return buildNewtonRingReading({
      id: `w-${n}`,
      seq: idx + 1,
      lensKey: 'known-lens',
      ringNumber: n,
      xLeftCm: pos.xLeftCm,
      xRightCm: pos.xRightCm,
    });
  });

  const noR = computeNewtonWavelengthSummary({ readings, knownRadiusCm: null });
  assert.equal(noR.unlocked, false);
  assert.equal(noR.completedGates, 4);
  assert.equal(noR.totalGates, 4);

  const ok = computeNewtonWavelengthSummary({ readings, knownRadiusCm: knownR });
  assert.equal(ok.unlocked, true);
  assert.ok(ok.measuredLambdaNm !== null);
  assert.ok(Math.abs(ok.measuredLambdaNm - SODIUM_WAVELENGTH_NM) < 5);
  assert.ok(ok.pairwiseSample !== null && ok.pairwiseSample.p === 10);
});

test('evaluateMicroscopeRingAlignment identifies aligned left and right dark ring tangents', () => {
  const pos = computeRingTangentPositionsCm(6, 100, SODIUM_WAVELENGTH_NM);
  const leftCheck = evaluateMicroscopeRingAlignment(pos.xLeftCm, 100, SODIUM_WAVELENGTH_NM);
  assert.equal(leftCheck.aligned, true);
  assert.equal(leftCheck.side, 'left');
  assert.equal(leftCheck.nearestRing, 6);

  const rightCheck = evaluateMicroscopeRingAlignment(pos.xRightCm, 100, SODIUM_WAVELENGTH_NM);
  assert.equal(rightCheck.aligned, true);
  assert.equal(rightCheck.side, 'right');
  assert.equal(rightCheck.nearestRing, 6);
});
