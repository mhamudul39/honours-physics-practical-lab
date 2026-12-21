import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MASS_OPTIONS_KG,
  TRUE_I_KGM2,
  calculateMomentOfInertia,
  computeFlywheelSummary,
  createFlywheelReading,
  sampleFallTimeErrorS,
  sampleN2ErrorRevs,
  simulateFlywheelRun,
} from './flywheel.ts';

test('simulateFlywheelRun inverts exactly to TRUE_I_KGM2 with n2 in [20, 40] rev for all masses', () => {
  for (const m of MASS_OPTIONS_KG) {
    const run = simulateFlywheelRun(m);
    assert.ok(run.trueFallTimeS > 3 && run.trueFallTimeS < 15, `fall time for ${m} kg`);
    assert.ok(run.n1Revs > 10 && run.n1Revs < 11, `n1 ≈ 10.61 revs for r=1.5 cm, h=100 cm`);
    assert.ok(
      run.n2Revs >= 20 && run.n2Revs <= 40,
      `Expected n2 (${run.n2Revs}) in [20, 40] for ${m} kg`
    );
    const recoveredI = calculateMomentOfInertia(m, run.trueFallTimeS, run.n1Revs, run.n2Revs);
    assert.ok(
      Math.abs(recoveredI - TRUE_I_KGM2) < 1e-6,
      `Expected recovered I (${recoveredI}) to match TRUE_I (${TRUE_I_KGM2})`
    );
  }
});

test('sampleFallTimeErrorS is in ±0.10–0.20 s and sampleN2ErrorRevs is in ±0.4–1.2 rev', () => {
  for (let i = 0; i < 40; i++) {
    const errT = sampleFallTimeErrorS();
    assert.ok(Math.abs(errT) >= 0.1 && Math.abs(errT) <= 0.2, `t error ${errT} out of bounds`);
    const errN2 = sampleN2ErrorRevs();
    assert.ok(Math.abs(errN2) >= 0.4 && Math.abs(errN2) <= 1.2, `n2 error ${errN2} out of bounds`);
  }
});

test('computeFlywheelSummary computes mean I close to TRUE_I_KGM2 across masses', () => {
  const readings = MASS_OPTIONS_KG.map((m, idx) => {
    const run = simulateFlywheelRun(m);
    return createFlywheelReading(
      `r-${idx}`,
      idx + 1,
      m,
      run.trueFallTimeS + sampleFallTimeErrorS(),
      run.n1Revs,
      run.n2Revs + sampleN2ErrorRevs()
    );
  });
  const summary = computeFlywheelSummary(readings);
  assert.equal(summary.count, 5);
  assert.ok(summary.averageI !== null && summary.averageI > 0.04 && summary.averageI < 0.05);
});
