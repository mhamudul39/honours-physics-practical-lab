import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRISM_TRUE_ANGLE_DEG,
  computeCauchyMu,
  computeDispersionSummary,
  computeMinDevIncidenceDeg,
  computeMinimumDeviationDeg,
  computeMuFromPrismFormula,
  computePrismDeviation,
  computePrismRefractiveSummary,
  computeStandardDispersivePower,
  evaluateReflectionMethod,
  getSpectralLine,
  validateDeviationReading,
  validateDispersionReading,
  validatePrismAngleTrial,
} from './prismOptics';

test('Snell prism refraction reaches exact minimum deviation at i = (A + Dm)/2 and inverts to exact mu', () => {
  const yellow = getSpectralLine('yellow');
  const muTrue = computeCauchyMu(yellow.wavelengthNm);
  const dmTrue = computeMinimumDeviationDeg(muTrue, PRISM_TRUE_ANGLE_DEG);
  const imTrue = computeMinDevIncidenceDeg(muTrue, PRISM_TRUE_ANGLE_DEG);

  const atMin = computePrismDeviation(imTrue, muTrue, PRISM_TRUE_ANGLE_DEG);
  const below = computePrismDeviation(imTrue - 8, muTrue, PRISM_TRUE_ANGLE_DEG);
  const above = computePrismDeviation(imTrue + 8, muTrue, PRISM_TRUE_ANGLE_DEG);

  assert.equal(atMin.valid, true);
  assert.ok(Math.abs(atMin.deviationDeg - dmTrue) < 0.05);
  assert.ok(below.deviationDeg > atMin.deviationDeg);
  assert.ok(above.deviationDeg > atMin.deviationDeg);

  const muRecovered = computeMuFromPrismFormula(PRISM_TRUE_ANGLE_DEG, dmTrue);
  assert.ok(Math.abs(muRecovered - muTrue) < 1e-4);
});

test('Refractive Index lab requires lamp ON, prism angle A, and >=3 distinct incidence angles; refuses duplicates', () => {
  assert.equal(
    validatePrismAngleTrial({
      lampOn: false,
      alignedLeft: true,
      alignedRight: true,
      offsetDeg: 0,
      existingTrials: [],
    }).allowed,
    false
  );

  const refl = evaluateReflectionMethod(0);
  assert.equal(refl.measuredADeg, 60);
  const angleTrials = [{ id: 1, trialOffsetDeg: 0, ...refl }];

  const yellow = getSpectralLine('yellow');
  const muTrue = computeCauchyMu(yellow.wavelengthNm);
  const incAngles = [46, 56, 66];
  const devReadings = incAngles.map((inc, idx) => {
    const d = computePrismDeviation(inc, muTrue);
    return {
      id: idx + 1,
      sourceId: 'yellow' as const,
      sourceLabel: yellow.sourceName,
      wavelengthNm: yellow.wavelengthNm,
      incidenceDeg: inc,
      emergenceDeg: d.emergenceDeg,
      deviationDeg: d.deviationDeg,
    };
  });

  // Duplicate incidence refused
  assert.equal(
    validateDeviationReading({
      lampOn: true,
      sourceId: 'yellow',
      incidenceDeg: 56,
      validRay: true,
      existingReadings: devReadings,
    }).allowed,
    false
  );

  // Locked without prism angle A
  assert.equal(computePrismRefractiveSummary([], devReadings, 'yellow').unlocked, false);
  // Locked with only 2 incidence angles
  assert.equal(
    computePrismRefractiveSummary(angleTrials, devReadings.slice(0, 2), 'yellow').unlocked,
    false
  );

  // Unlocked with A + 3 distinct incidence angles
  const summary = computePrismRefractiveSummary(angleTrials, devReadings, 'yellow');
  assert.equal(summary.unlocked, true);
  assert.ok(summary.measuredMu !== null && Math.abs(summary.measuredMu - muTrue) < 0.01);
  assert.ok(summary.minDeviationDeg !== null && summary.minDevIncidenceDeg !== null && summary.meanPrismAngleDeg !== null);
  const expectedIm = (summary.meanPrismAngleDeg + summary.minDeviationDeg) / 2;
  assert.ok(
    Math.abs(summary.minDevIncidenceDeg - expectedIm) < 0.05,
    `Expected exact i_m = (A + D_m)/2 (${expectedIm.toFixed(2)}°), got ${summary.minDevIncidenceDeg.toFixed(2)}°`
  );
});

test('Dispersive Power lab requires lamp ON, min deviation lock, >=3 distinct colours (Red, Yellow, Violet), and computes omega', () => {
  assert.equal(
    validateDispersionReading({
      lampOn: false,
      colourId: 'red',
      incidenceDeg: 55.3,
      atMinDeviation: true,
      existingReadings: [],
    }).allowed,
    false
  );
  assert.equal(
    validateDispersionReading({
      lampOn: true,
      colourId: 'red',
      incidenceDeg: 45,
      atMinDeviation: false,
      existingReadings: [],
    }).allowed,
    false
  );

  const std = computeStandardDispersivePower();
  const cols: Array<'red' | 'yellow' | 'violet'> = ['red', 'yellow', 'violet'];
  const readings = cols.map((c, idx) => {
    const spec = getSpectralLine(c);
    const mu = computeCauchyMu(spec.wavelengthNm);
    const dm = computeMinimumDeviationDeg(mu);
    return {
      id: idx + 1,
      colourId: c,
      colourName: spec.name,
      wavelengthNm: spec.wavelengthNm,
      hexColor: spec.hexColor,
      prismAngleDeg: PRISM_TRUE_ANGLE_DEG,
      minDeviationDeg: Number(dm.toFixed(2)),
      measuredMu: Number(computeMuFromPrismFormula(PRISM_TRUE_ANGLE_DEG, dm).toFixed(4)),
      standardMu: Number(mu.toFixed(4)),
    };
  });

  // Duplicate colour refused
  assert.equal(
    validateDispersionReading({
      lampOn: true,
      colourId: 'red',
      incidenceDeg: 55.3,
      atMinDeviation: true,
      existingReadings: readings,
    }).allowed,
    false
  );

  // Locked with 2 colours
  assert.equal(computeDispersionSummary(readings.slice(0, 2)).unlocked, false);
  // Unlocked with Red, Yellow, Violet
  const summary = computeDispersionSummary(readings);
  assert.equal(summary.unlocked, true);
  assert.ok(summary.omegaMeasured !== null && Math.abs(summary.omegaMeasured - std.omega) < 0.002);
});
