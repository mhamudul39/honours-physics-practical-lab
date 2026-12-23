import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAR_WELL_SPACING_CM,
  INLET_WATER_TEMP_C,
  STANDARD_COPPER_K,
  calculateCopperK,
  calculateCrossSectionAreaM2,
  calculateSteadyState,
  computeSearleCopperSummary,
  createSearleCopperReading,
  interpolateHeatingTemps,
  validateSearleCopperReading,
} from './searleCopper';

test('steady-state heat balance conserves energy and inverts exactly to K = 400 W/(m·K)', () => {
  for (const d of [2.5, 3.0, 3.5, 4.0]) {
    for (const flow of [1.0, 2.0, 3.0, 4.0]) {
      const steady = calculateSteadyState(d, flow, BAR_WELL_SPACING_CM);
      assert.ok(steady.t1C > steady.t2C, 'T1 must exceed T2 along copper bar');
      assert.ok(steady.theta2C > steady.theta1C, 'Outlet water θ2 must exceed inlet θ1');
      assert.ok(steady.t1C < 100 && steady.t2C > INLET_WATER_TEMP_C);

      const timeS = 60;
      const massG = flow * timeS;
      const k = calculateCopperK(
        massG,
        timeS,
        steady.theta1C,
        steady.theta2C,
        steady.t1C,
        steady.t2C,
        d,
        BAR_WELL_SPACING_CM
      );
      assert.ok(
        Math.abs(k - STANDARD_COPPER_K) < 1e-6,
        `Expected exact K = 400 for d=${d}, flow=${flow}, got ${k}`
      );
    }
  }
});

test('higher water flow rate decreases water temperature rise Δθ while larger bar area carries more heat', () => {
  const slow = calculateSteadyState(3.0, 1.0);
  const fast = calculateSteadyState(3.0, 4.0);
  assert.ok(
    slow.waterDeltaThetaC > fast.waterDeltaThetaC * 2.5,
    'Water temperature rise Δθ must decrease strongly as flow rate increases'
  );

  const thinBar = calculateSteadyState(2.5, 2.0);
  const thickBar = calculateSteadyState(4.0, 2.0);
  assert.ok(
    thickBar.heatRateW > thinBar.heatRateW * 2,
    'Larger cross-sectional area A must conduct significantly more heat'
  );
  assert.ok(
    Math.abs(calculateCrossSectionAreaM2(3.0) - Math.PI * 0.015 * 0.015) < 1e-9
  );
});

test('heating transient starts at 20°C and converges smoothly to exact steady state', () => {
  const steady = calculateSteadyState(3.0, 2.0);
  const cold = interpolateHeatingTemps(steady, 0);
  const mid = interpolateHeatingTemps(steady, 0.5);
  const hot = interpolateHeatingTemps(steady, 1);

  assert.equal(cold.t1C, INLET_WATER_TEMP_C);
  assert.equal(cold.t2C, INLET_WATER_TEMP_C);
  assert.equal(cold.theta2C, INLET_WATER_TEMP_C);
  assert.ok(mid.t1C > cold.t1C && mid.t1C < steady.t1C);
  assert.equal(hot.t1C, steady.t1C);
  assert.equal(hot.t2C, steady.t2C);
  assert.equal(hot.theta2C, steady.theta2C);
});

test('validation rejects unsteady state, short/running collection, diameter mismatch, and warns on duplicate flow rate', () => {
  const notSteady = validateSearleCopperReading(3.0, 2.0, false, false, 60, 120, []);
  assert.equal(notSteady.allowed, false);
  assert.match(notSteady.warning ?? '', /steady state/i);

  const running = validateSearleCopperReading(3.0, 2.0, true, true, 30, 60, []);
  assert.equal(running.allowed, false);
  assert.match(running.warning ?? '', /Stop Collection/i);

  const tooShort = validateSearleCopperReading(3.0, 2.0, true, false, 8, 16, []);
  assert.equal(tooShort.allowed, false);
  assert.match(tooShort.warning ?? '', /at least 20 s/i);

  const r1 = createSearleCopperReading('s-1', 1, 3.0, 2.0, 60, BAR_WELL_SPACING_CM, () => 0.5);

  const mismatch = validateSearleCopperReading(3.5, 2.5, true, false, 60, 150, [r1]);
  assert.equal(mismatch.allowed, false);
  assert.match(mismatch.warning ?? '', /diameter changed/i);

  const dup = validateSearleCopperReading(3.0, 2.0, true, false, 60, 120, [r1]);
  assert.equal(dup.allowed, true);
  assert.equal(dup.isDuplicate, true);
  assert.match(dup.warning ?? '', /already in the table/i);
});

test('computeSearleCopperSummary recovers K ≈ 400 W/(m·K) with low error across varied flow rates', () => {
  const fixedRng = () => 0.5;
  const readings = [1.0, 1.5, 2.5, 3.5].map((flow, idx) =>
    createSearleCopperReading(`s-${idx}`, idx + 1, 3.0, flow, 60, BAR_WELL_SPACING_CM, fixedRng)
  );
  const summary = computeSearleCopperSummary(readings, 3.0);
  assert.equal(summary.distinctFlowCount, 4);
  assert.ok(summary.meanK !== null && Math.abs(summary.meanK - 400) < 1.5);
  assert.ok(summary.fittedHeatRateW !== null && summary.fittedHeatRateW > 85);
  assert.ok(summary.percentError !== null && summary.percentError < 0.5);
});
