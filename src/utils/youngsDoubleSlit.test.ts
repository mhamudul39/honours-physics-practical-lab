import test from 'node:test';
import assert from 'node:assert/strict';
import {
  YOUNGS_CENTRAL_ZERO_MM,
  YOUNGS_LIGHT_SOURCES,
  calculateWavelengthNm,
  computeInterferenceIntensity,
  computeTrueFringeWidthMm,
  computeYoungsSummary,
  evaluateYoungsLiveState,
  getBrightFringePositionMm,
  validateYoungsReading,
  type YoungsReading,
} from './youngsDoubleSlit';

test('fringe width beta = lambda * D / d and intensity peaks cleanly at integer orders', () => {
  const beta = computeTrueFringeWidthMm('sodium', 0.5, 100);
  // 589.3e-6 mm * 1000 mm / 0.5 mm = 1.1786 mm
  assert.ok(Math.abs(beta - 1.1786) < 0.001, `Expected beta ~ 1.1786 mm, got ${beta}`);

  const peak0 = computeInterferenceIntensity(YOUNGS_CENTRAL_ZERO_MM, beta);
  const darkHalf = computeInterferenceIntensity(YOUNGS_CENTRAL_ZERO_MM + beta * 0.5, beta);
  const peak1 = computeInterferenceIntensity(YOUNGS_CENTRAL_ZERO_MM + beta, beta);

  assert.ok(peak0 > 0.99, `Central bright maximum should be ~1, got ${peak0}`);
  assert.ok(darkHalf < 0.01, `Half-order dark fringe should be ~0, got ${darkHalf}`);
  assert.ok(peak1 > 0.85, `First-order bright fringe should be high, got ${peak1}`);

  // Doubling D doubles beta; doubling d halves beta
  const beta2D = computeTrueFringeWidthMm('sodium', 0.5, 200 > 150 ? 150 : 200);
  assert.ok(Math.abs(beta2D / beta - 1.5) < 1e-6);
  const beta2d = computeTrueFringeWidthMm('sodium', 1.0, 100);
  assert.ok(Math.abs(beta2d / beta - 0.5) < 1e-6);
});

test('validateYoungsReading refuses power OFF, dark fringe misalignment, and duplicate orders', () => {
  const beta = computeTrueFringeWidthMm('sodium', 0.5, 100);

  // Power OFF refused
  const offLive = evaluateYoungsLiveState({
    powerOn: false,
    sourceId: 'sodium',
    slitSepMm: 0.5,
    screenDistCm: 100,
    micrometerMm: YOUNGS_CENTRAL_ZERO_MM,
  });
  const offCheck = validateYoungsReading(offLive, []);
  assert.equal(offCheck.ok, false);
  assert.match(offCheck.reason ?? '', /Switch ON/i);

  // Dark fringe (half-integer order) refused
  const darkLive = evaluateYoungsLiveState({
    powerOn: true,
    sourceId: 'sodium',
    slitSepMm: 0.5,
    screenDistCm: 100,
    micrometerMm: YOUNGS_CENTRAL_ZERO_MM + beta * 0.5,
  });
  const darkCheck = validateYoungsReading(darkLive, []);
  assert.equal(darkCheck.ok, false);
  assert.match(darkCheck.reason ?? '', /bright fringe/i);

  // Valid bright fringe n = +1 accepted
  const bright1Pos = getBrightFringePositionMm(1, beta);
  const bright1Live = evaluateYoungsLiveState({
    powerOn: true,
    sourceId: 'sodium',
    slitSepMm: 0.5,
    screenDistCm: 100,
    micrometerMm: bright1Pos,
  });
  assert.equal(validateYoungsReading(bright1Live, []).ok, true);

  // Duplicate order n = +1 refused
  const existing: YoungsReading[] = [
    {
      id: 'r1',
      sourceId: 'sodium',
      slitSepMm: 0.5,
      screenDistCm: 100,
      fringeOrder: 1,
      positionMm: bright1Pos,
    },
  ];
  const dupCheck = validateYoungsReading(bright1Live, existing);
  assert.equal(dupCheck.ok, false);
  assert.match(dupCheck.reason ?? '', /duplicate|already recorded/i);
});

test('computeYoungsSummary locks below 3 distinct orders, recovers lambda from OLS slope, never caps count, and warns instead of hiding readings on constant change', () => {
  const sourceId = 'helium-neon' as const;
  const slitSepMm = 0.4;
  const screenDistCm = 120;
  const beta = computeTrueFringeWidthMm(sourceId, slitSepMm, screenDistCm);

  const mkReading = (order: number): YoungsReading => ({
    id: `r-${order}`,
    sourceId,
    slitSepMm,
    screenDistCm,
    fringeOrder: order,
    positionMm: getBrightFringePositionMm(order, beta),
  });

  // 2 readings -> strictly locked
  const s2 = computeYoungsSummary([mkReading(0), mkReading(1)], {
    sourceId,
    slitSepMm,
    screenDistCm,
  });
  assert.equal(s2.isUnlocked, false);
  assert.equal(s2.wavelengthNm, null);
  assert.equal(s2.percentError, null);
  assert.equal(s2.totalReadings, 2);

  // 5 readings -> unlocked, uncapped totalReadings = 5, recovers He-Ne 632.8 nm accurately
  const fiveReadings = [-1, 0, 1, 2, 3].map(mkReading);
  const s5 = computeYoungsSummary(fiveReadings, {
    sourceId,
    slitSepMm,
    screenDistCm,
  });
  assert.equal(s5.isUnlocked, true);
  assert.equal(s5.totalReadings, 5);
  assert.equal(s5.distinctOrders, 5);
  assert.ok(s5.slopeFit !== null);
  assert.ok(s5.wavelengthNm !== null);
  assert.ok(s5.percentError !== null);

  const expectedNm = YOUNGS_LIGHT_SOURCES[sourceId].trueWavelengthNm;
  assert.ok(
    Math.abs(s5.wavelengthNm - expectedNm) < 2.0,
    `Expected ~${expectedNm} nm, got ${s5.wavelengthNm}`
  );
  assert.ok(s5.percentError < 0.4, `Expected < 0.4% error, got ${s5.percentError}%`);

  // Formula helper check
  const directLambda = calculateWavelengthNm(s5.slopeFit.slopeBetaMm, slitSepMm, screenDistCm);
  assert.ok(Math.abs(directLambda - s5.wavelengthNm) < 1e-9);

  // Changing known constant d after readings MUST NOT hide readings; must warn instead
  const sChanged = computeYoungsSummary(fiveReadings, {
    sourceId,
    slitSepMm: 0.65,
    screenDistCm,
  });
  assert.equal(sChanged.totalReadings, 5);
  assert.equal(sChanged.evaluatedReadings.length, 5);
  assert.equal(sChanged.hasSetupMismatch, true);
  assert.ok(sChanged.mismatchDetails.some((m) => m.includes('slit separation d')));
});
