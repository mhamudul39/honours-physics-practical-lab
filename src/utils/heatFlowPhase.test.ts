import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAR_PAIRS,
  HEAT_TIME_STEP_SEC,
  PHASE_SAMPLES,
  evaluateCompositeBarTemp,
  evaluateHeatingCurveTemp,
  isDuplicateBarPosition,
  isDuplicateCurveTime,
  summarizeHeatFlowExperiment,
  type HeatFlowReading,
} from './heatFlowPhase';

test('composite bar Fourier conduction recovers unknown thermal conductivity within 2% for both Cu-Al and Al-Cu', () => {
  for (const barPairId of ['cu-al', 'al-cu'] as const) {
    const setup = { barPairId, heaterPowerW: 55, phaseSampleId: 'wax' as const };
    const readings: HeatFlowReading[] = [];

    for (const pos of BAR_PAIRS[barPairId].thermocouplePositionsCm) {
      readings.push({
        kind: 'bar',
        id: `b-${pos}`,
        ...setup,
        positionCm: pos,
        rodIndex: pos < 10 ? 1 : 2,
        temperatureC: evaluateCompositeBarTemp(barPairId, setup.heaterPowerW, pos, true),
      });
    }

    for (let t = 0; t <= 450; t += HEAT_TIME_STEP_SEC) {
      const m = evaluateHeatingCurveTemp('wax', t, true);
      readings.push({
        kind: 'curve',
        id: `c-${t}`,
        ...setup,
        timeSec: t,
        temperatureC: m.temperatureC,
      });
    }

    const summary = summarizeHeatFlowExperiment(readings, setup);
    assert.equal(summary.ready, true);
    assert.ok(summary.kPercentError < 2.0, `k error too high: ${summary.kPercentError}%`);
    assert.ok(
      summary.transitionPercentError < 1.0,
      `Tm error too high: ${summary.transitionPercentError}%`
    );
  }
});

test('heating curve identifies plateau temperature for alloy and locks until both Part A and Part B meet minimums', () => {
  const setup = { barPairId: 'cu-al' as const, heaterPowerW: 55, phaseSampleId: 'alloy' as const };
  const barOnly: HeatFlowReading[] = BAR_PAIRS['cu-al'].thermocouplePositionsCm.map((pos) => ({
    kind: 'bar',
    id: `b-${pos}`,
    ...setup,
    positionCm: pos,
    rodIndex: pos < 10 ? 1 : 2,
    temperatureC: evaluateCompositeBarTemp('cu-al', 55, pos, true),
  }));

  assert.equal(isDuplicateBarPosition(barOnly, 5), true);
  assert.equal(summarizeHeatFlowExperiment(barOnly, setup).ready, false);

  const curveAll: HeatFlowReading[] = [];
  for (let t = 0; t <= 480; t += 30) {
    curveAll.push({
      kind: 'curve',
      id: `c-${t}`,
      ...setup,
      timeSec: t,
      temperatureC: evaluateHeatingCurveTemp('alloy', t, true).temperatureC,
    });
  }
  assert.equal(isDuplicateCurveTime(curveAll, 180), true);
  assert.equal(summarizeHeatFlowExperiment(curveAll, setup).ready, false);

  const combined = [...barOnly, ...curveAll];
  const full = summarizeHeatFlowExperiment(combined, setup);
  assert.equal(full.ready, true);
  assert.ok(Math.abs(full.measuredTransitionC - PHASE_SAMPLES.alloy.acceptedTransitionTempC) < 0.5);

  const mismatch = summarizeHeatFlowExperiment(combined, { ...setup, phaseSampleId: 'wax' });
  assert.equal(mismatch.setupMismatch, true);
});
