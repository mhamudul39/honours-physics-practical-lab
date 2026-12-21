import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AXLE_RADIUS_M,
  FALL_HEIGHT_M,
  MASS_OPTIONS_KG,
  TRUE_I_KGM2,
  calculateMomentOfInertia,
  computeEffectiveFrictionTorqueNm,
  computeFlywheelSummary,
  createFlywheelReading,
  formatMassKg,
  parseCustomMassKg,
  roundTo,
  sampleFallTimeErrorS,
  sampleN2ErrorRevs,
  simulateFlywheelRun,
} from './flywheel.ts';

test('drag-matched flywheel model keeps n2 in 20–60 revs and inverts exactly to TRUE_I_KGM2 across 0.2–20 kg', () => {
  const testMasses = [0.2, 0.5, 1, 2.5, 5, 10, 20];
  const expectedN1 = FALL_HEIGHT_M / (2 * Math.PI * AXLE_RADIUS_M);
  let prevOmega = 0;
  let prevN2 = 0;
  let prevFriction = 0;

  for (const m of testMasses) {
    const run = simulateFlywheelRun(m);
    const expectedTau = computeEffectiveFrictionTorqueNm(m, TRUE_I_KGM2);

    // n1 is strictly determined by h and axle radius r
    assert.ok(Math.abs(run.n1Revs - expectedN1) < 1e-10);

    // Coasting deceleration matches effective drag + bearing friction torque
    assert.ok(Math.abs(run.effectiveFrictionTorqueNm - expectedTau) < 1e-12);
    assert.ok(Math.abs(run.alpha2RadS2 - run.effectiveFrictionTorqueNm / TRUE_I_KGM2) < 1e-10);
    assert.ok(run.effectiveFrictionTorqueNm > prevFriction, `friction should grow with mass/speed at ${m} kg`);
    prevFriction = run.effectiveFrictionTorqueNm;

    // Heavier mass produces higher final angular velocity and gently increasing n2 within 20–60 revs
    assert.ok(run.omegaMaxRadS > prevOmega, `omega should increase with mass at ${m} kg`);
    assert.ok(run.n2Revs > prevN2, `n2 should increase with mass at ${m} kg`);
    assert.ok(
      run.n2Revs >= 20 && run.n2Revs <= 60,
      `n2 (${run.n2Revs.toFixed(2)}) out of realistic 20–60 range at m=${m} kg`
    );
    prevOmega = run.omegaMaxRadS;
    prevN2 = run.n2Revs;

    const recoveredI = calculateMomentOfInertia(m, run.trueFallTimeS, run.n1Revs, run.n2Revs);
    assert.ok(
      Math.abs(recoveredI - TRUE_I_KGM2) < 1e-9,
      `Expected exact recovered I (${recoveredI}) to match TRUE_I (${TRUE_I_KGM2}) at ${m} kg`
    );
  }
});

test('measured readings keep n2 in 20–60, I within 2% of 0.045, and timing error below 1% for m = 0.2, 0.5, 1, 2.5, 5, 10, 20 kg', () => {
  const testMasses = [0.2, 0.5, 1, 2.5, 5, 10, 20];

  for (const m of testMasses) {
    const run = simulateFlywheelRun(m);
    for (let trial = 0; trial < 500; trial++) {
      const errT = sampleFallTimeErrorS(run.trueFallTimeS);
      const errN2 = sampleN2ErrorRevs(run.n2Revs);
      const measuredT = roundTo(run.trueFallTimeS + errT, 2);
      const measuredN2 = Math.max(0.5, roundTo(run.n2Revs + errN2, 1));

      assert.ok(
        measuredN2 >= 20 && measuredN2 <= 60,
        `Measured n2 (${measuredN2}) out of 20–60 range at m=${m} kg`
      );

      const relTErr = Math.abs(measuredT - run.trueFallTimeS) / run.trueFallTimeS;
      assert.ok(
        relTErr < 0.01,
        `Timing error ${(relTErr * 100).toFixed(2)}% exceeded 1% at m=${m} kg (t=${run.trueFallTimeS.toFixed(3)}, measured=${measuredT})`
      );

      const reading = createFlywheelReading(`r-${m}-${trial}`, trial + 1, m, measuredT, run.n1Revs, measuredN2);
      const relIErr = Math.abs(reading.calculatedI - TRUE_I_KGM2) / TRUE_I_KGM2;
      assert.ok(
        relIErr < 0.02,
        `Calculated I (${reading.calculatedI.toFixed(5)}) error ${(relIErr * 100).toFixed(2)}% exceeded 2% at m=${m} kg`
      );
    }
  }
});

test('custom masses (0.2 to 20 kg) parse and format cleanly', () => {
  assert.equal(parseCustomMassKg(''), null);
  assert.equal(parseCustomMassKg('0'), null);
  assert.equal(parseCustomMassKg('0.1'), null);
  assert.equal(parseCustomMassKg('-1.5'), null);
  assert.equal(parseCustomMassKg('25'), null);
  assert.equal(parseCustomMassKg('abc'), null);
  assert.equal(parseCustomMassKg('0.2'), 0.2);
  assert.equal(parseCustomMassKg('1.25'), 1.25);
  assert.equal(parseCustomMassKg('20'), 20);

  assert.equal(formatMassKg(1), '1.0');
  assert.equal(formatMassKg(2.5), '2.5');
  assert.equal(formatMassKg(1.25), '1.25');
  assert.equal(formatMassKg(0.375), '0.375');
});

test('computeFlywheelSummary computes mean I within 2% of TRUE_I_KGM2 across masses', () => {
  const readings = MASS_OPTIONS_KG.map((m, idx) => {
    const run = simulateFlywheelRun(m);
    return createFlywheelReading(
      `r-${idx}`,
      idx + 1,
      m,
      run.trueFallTimeS + sampleFallTimeErrorS(run.trueFallTimeS),
      run.n1Revs,
      run.n2Revs + sampleN2ErrorRevs(run.n2Revs)
    );
  });
  const summary = computeFlywheelSummary(readings);
  assert.equal(summary.count, 5);
  assert.ok(summary.averageI !== null && summary.percentError !== null);
  assert.ok(summary.percentError < 2, `Expected mean error < 2%, got ${summary.percentError.toFixed(2)}%`);
});
