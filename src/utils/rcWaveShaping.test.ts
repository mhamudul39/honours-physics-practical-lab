import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OP_AMP_RAIL_V,
  computeTimeConstantMs,
  evaluateRCWaveShaping,
  isDuplicateRCReading,
  sampleRCWaveforms,
  summarizeRCWaveReadings,
  type RCWaveReading,
} from './rcWaveShaping';

test('Power OFF returns null and prevents answer leakage', () => {
  const res = evaluateRCWaveShaping({
    powerOn: false,
    mode: 'rc-differentiator',
    opAmpStage: 'buffer',
    frequencyHz: 500,
    resistanceKOhm: 10,
    capacitanceNF: 10,
    inputAmpV: 4.0,
  });
  assert.equal(res, null);
});

test('Time constant tau=RC and differentiator spike condition (tau << T) match theory', () => {
  assert.equal(computeTimeConstantMs(10, 10), 0.1);
  assert.equal(computeTimeConstantMs(20, 100), 2.0);

  const sharp = evaluateRCWaveShaping({
    powerOn: true,
    mode: 'rc-differentiator',
    opAmpStage: 'buffer',
    frequencyHz: 500, // T = 2.0 ms
    resistanceKOhm: 10,
    capacitanceNF: 10, // τ = 0.1 ms -> τ/T = 0.05
    inputAmpV: 4.0,
  });
  assert.ok(sharp);
  assert.equal(sharp.periodMs, 2.0);
  assert.equal(sharp.tauMs, 0.1);
  assert.equal(sharp.tauOverT, 0.05);
  assert.equal(sharp.regime, 'good-differentiation');
  // 2 * 4 / (1 + exp(-10)) ≈ 7.9996 V
  assert.ok(Math.abs(sharp.theoreticalOutAmpV - 8.0) < 0.01);
  // Displayed percentage error reproduces displayed values exactly
  const expectedPct =
    Math.round(
      ((Math.abs(sharp.measuredOutAmpV - sharp.theoreticalOutAmpV) / sharp.theoreticalOutAmpV) *
        100) *
        100
    ) / 100;
  assert.equal(sharp.percentError, expectedPct);

  // Op-amp rail clamping at ±12 V when 2*V_in > 12 V
  const sat = evaluateRCWaveShaping({
    powerOn: true,
    mode: 'rc-differentiator',
    opAmpStage: 'inverting',
    frequencyHz: 500,
    resistanceKOhm: 10,
    capacitanceNF: 10,
    inputAmpV: 8.0, // 2*8 = 16 V > 12 V rail
  });
  assert.ok(sat);
  assert.equal(sat.saturated, true);
  assert.equal(sat.theoreticalOutAmpV, OP_AMP_RAIL_V);
  assert.ok(sat.measuredOutAmpV <= OP_AMP_RAIL_V);
});

test('Integrator triangle condition (tau >> T) and bounded 2-cycle waveform sampling work accurately', () => {
  const integ = evaluateRCWaveShaping({
    powerOn: true,
    mode: 'rc-integrator',
    opAmpStage: 'inverting',
    frequencyHz: 2500, // T = 0.4 ms
    resistanceKOhm: 20,
    capacitanceNF: 100, // τ = 2.0 ms -> τ/T = 5.0
    inputAmpV: 5.0,
  });
  assert.ok(integ);
  assert.equal(integ.tauOverT, 5.0);
  assert.equal(integ.regime, 'good-integration');
  // V_out ≈ V_in * tanh(0.4 / 8) = 5 * tanh(0.05) ≈ 0.250 V
  assert.ok(Math.abs(integ.theoreticalOutAmpV - 0.25) < 0.005);

  const samples = sampleRCWaveforms(integ, 80);
  assert.equal(samples[0].timeMs, 0);
  assert.ok(Math.abs(samples[samples.length - 1].timeMs - 2 * integ.periodMs) < 1e-9);
  for (const pt of samples) {
    assert.ok(pt.timeMs >= 0 && pt.timeMs <= 2 * integ.periodMs + 1e-9);
    assert.ok(Math.abs(pt.vout) <= OP_AMP_RAIL_V + 1e-9);
  }
});

test('Duplicate detection, >=3 readings unlock, and frozen recorded setup summary', () => {
  const r1 = evaluateRCWaveShaping({
    powerOn: true,
    mode: 'rc-differentiator',
    opAmpStage: 'buffer',
    frequencyHz: 500,
    resistanceKOhm: 10,
    capacitanceNF: 10,
    inputAmpV: 4.0,
  })!;
  const r2 = evaluateRCWaveShaping({
    powerOn: true,
    mode: 'rc-differentiator',
    opAmpStage: 'buffer',
    frequencyHz: 1000,
    resistanceKOhm: 10,
    capacitanceNF: 10,
    inputAmpV: 4.0,
  })!;
  const r3 = evaluateRCWaveShaping({
    powerOn: true,
    mode: 'rc-differentiator',
    opAmpStage: 'buffer',
    frequencyHz: 2000,
    resistanceKOhm: 20,
    capacitanceNF: 10,
    inputAmpV: 4.0,
  })!;

  const list: RCWaveReading[] = [
    { ...r1, id: '1' },
    { ...r2, id: '2' },
  ];
  assert.equal(isDuplicateRCReading(list, r1), true);
  assert.equal(isDuplicateRCReading(list, r3), false);

  const locked = summarizeRCWaveReadings(list, { mode: 'rc-differentiator', opAmpStage: 'buffer' });
  assert.equal(locked.unlocked, false);

  const list3: RCWaveReading[] = [...list, { ...r3, id: '3' }];
  // Switching fallbackSetup to rc-integrator must keep recordedSetup frozen as rc-differentiator
  const frozen = summarizeRCWaveReadings(list3, {
    mode: 'rc-integrator',
    opAmpStage: 'inverting',
  });
  assert.equal(frozen.unlocked, true);
  assert.equal(frozen.recordedSetup.mode, 'rc-differentiator');
  assert.equal(frozen.recordedSetup.opAmpStage, 'buffer');
  assert.equal(frozen.goodCount, 2);
});
