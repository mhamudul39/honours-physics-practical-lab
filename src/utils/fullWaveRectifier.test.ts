import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFullWaveSummary,
  createFullWaveReading,
  evaluateFullWaveCircuit,
  isFullWaveResultUnlocked,
  sampleFullWaveWaveforms,
  validateFullWaveReading,
} from './fullWaveRectifier';
import { evaluateHalfWaveCircuit } from './halfWaveRectifier';

test('full-wave rectifier starts at 0 V when OFF, achieves ~2x V_dc, γ ≈ 0.48, η ≈ 78-81% when ON, and bridge drops ~0.7 V more than centre-tapped', () => {
  const offState = evaluateFullWaveCircuit(10.0, false, false, 'centre-tapped');
  assert.equal(offState.vDc, 0);
  assert.equal(offState.rippleFactor, 0);

  const ct = evaluateFullWaveCircuit(10.0, true, false, 'centre-tapped');
  const br = evaluateFullWaveCircuit(10.0, true, false, 'bridge');
  const hw = evaluateHalfWaveCircuit(10.0, true, false);

  // Centre-tapped produces ~2x DC voltage of half-wave at same V_rms
  assert.ok(ct.vDc > hw.vDc * 1.9 && ct.vDc < hw.vDc * 2.1, `Expected ct.vDc≈2×hw.vDc (${ct.vDc} vs ${hw.vDc})`);
  // Bridge conducts 2 diodes in series -> lower V_dc than centre-tapped by ~0.4-0.5 V
  assert.ok(ct.vDc > br.vDc + 0.3, `Expected centre-tapped V_dc (${ct.vDc}) > bridge V_dc (${br.vDc})`);

  // Ripple factor ~0.48–0.56 (less than half of half-wave ~1.21)
  assert.ok(ct.rippleFactor > 0.45 && ct.rippleFactor < 0.58, `Unexpected ct γ=${ct.rippleFactor}`);
  assert.ok(ct.rippleFactor < hw.rippleFactor * 0.5);

  // Efficiency ~76–82% (~2x half-wave ~40%)
  assert.ok(ct.efficiencyPercent > 74 && ct.efficiencyPercent < 82, `Unexpected ct η=${ct.efficiencyPercent}`);
  assert.equal(ct.rippleFreqHz, 100);
});

test('100 uF capacitor filter on full-wave gives roughly half the ripple of filtered half-wave', () => {
  const fwFlt = evaluateFullWaveCircuit(10.0, true, true, 'bridge');
  const hwFlt = evaluateHalfWaveCircuit(10.0, true, true);

  assert.ok(fwFlt.rippleFactor < 0.045, `Expected very low filtered full-wave γ, got ${fwFlt.rippleFactor}`);
  assert.ok(fwFlt.rippleFactor < hwFlt.rippleFactor * 0.65);

  const scope = sampleFullWaveWaveforms(10.0, true, false, 'bridge', 100);
  assert.equal(scope.length, 201);
  assert.ok(scope.every((p) => p.outputV >= 0));
});

test('validation refuses Power OFF and duplicate (topology, filter, V_in) settings', () => {
  const off = evaluateFullWaveCircuit(6.0, false, false, 'bridge');
  assert.equal(validateFullWaveReading(off, []).allowed, false);

  const br6 = evaluateFullWaveCircuit(6.0, true, false, 'bridge');
  const r1 = createFullWaveReading('fw-1', br6, 1);

  const dup = validateFullWaveReading(br6, [r1]);
  assert.equal(dup.allowed, false);
  assert.match(dup.reason ?? '', /duplicate/i);

  // Same voltage in Centre-Tapped topology is distinct and allowed
  const ct6 = evaluateFullWaveCircuit(6.0, true, false, 'centre-tapped');
  assert.equal(validateFullWaveReading(ct6, [r1]).allowed, true);
});

test('full-wave summary stays locked before 3 distinct input voltages and unlocks results + Half-Wave comparison at 3 readings', () => {
  const voltages = [4.0, 8.0, 12.0];
  const readings = voltages.map((v, i) =>
    createFullWaveReading(`fw-${i + 1}`, evaluateFullWaveCircuit(v, true, false, 'bridge'), i + 1)
  );

  const locked = computeFullWaveSummary(readings.slice(0, 2));
  assert.equal(isFullWaveResultUnlocked(locked), false);
  assert.equal(locked.meanRippleFactor, null);
  assert.equal(locked.halfWaveComparison, null);

  const unlocked = computeFullWaveSummary(readings);
  assert.equal(isFullWaveResultUnlocked(unlocked), true);
  assert.equal(unlocked.unlockedGroup?.topology, 'bridge');
  assert.ok(unlocked.meanRippleFactor !== null && unlocked.meanRippleFactor < 0.65);
  assert.ok(unlocked.meanEfficiencyPercent !== null && unlocked.meanEfficiencyPercent > 70);
  assert.ok(unlocked.halfWaveComparison !== null && unlocked.halfWaveComparison.rippleReductionVsHwPercent > 45);
  assert.equal(unlocked.halfWaveComparison.source, 'ideal-theoretical');

  const withMeasuredHw = computeFullWaveSummary(readings, {
    filterOn: false,
    rippleFactor: 1.25,
    efficiencyPercent: 39.2,
    readingsCount: 3,
  });
  assert.equal(withMeasuredHw.halfWaveComparison?.source, 'measured');
  assert.equal(withMeasuredHw.halfWaveComparison?.hwRefRipple, 1.25);
});
