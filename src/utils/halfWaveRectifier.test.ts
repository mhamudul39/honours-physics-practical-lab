import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHalfWaveSummary,
  createHalfWaveReading,
  evaluateHalfWaveCircuit,
  isHalfWaveResultUnlocked,
  sampleHalfWaveWaveforms,
  validateHalfWaveReading,
} from './halfWaveRectifier';

test('half-wave rectifier starts safely at 0 V when power is OFF and matches textbook γ ≈ 1.21 and η ≈ 40% when ON (Filter OFF)', () => {
  const offState = evaluateHalfWaveCircuit(6.0, false, false);
  assert.equal(offState.vDc, 0);
  assert.equal(offState.rippleFactor, 0);
  assert.equal(offState.efficiencyPercent, 0);

  const onUnfiltered = evaluateHalfWaveCircuit(10.0, true, false);
  // V_m = 14.14 V, V_p ≈ 13.24 V -> V_dc ≈ 4.15-4.35 V, γ ≈ 1.21-1.26, η ≈ 37-41%
  assert.ok(onUnfiltered.vDc > 3.8 && onUnfiltered.vDc < 4.5, `Unexpected V_dc=${onUnfiltered.vDc}`);
  assert.ok(
    onUnfiltered.rippleFactor > 1.15 && onUnfiltered.rippleFactor < 1.32,
    `Unexpected rippleFactor=${onUnfiltered.rippleFactor}`
  );
  assert.ok(
    onUnfiltered.efficiencyPercent > 36 && onUnfiltered.efficiencyPercent < 42,
    `Unexpected efficiency=${onUnfiltered.efficiencyPercent}`
  );
});

test('turning capacitor filter ON raises V_dc near V_peak and drastically cuts ripple factor', () => {
  const offFilter = evaluateHalfWaveCircuit(10.0, true, false);
  const onFilter = evaluateHalfWaveCircuit(10.0, true, true);

  assert.ok(onFilter.vDc > offFilter.vDc * 2.5, 'Capacitor filter should raise V_dc strongly');
  assert.ok(
    onFilter.rippleFactor < 0.1,
    `Expected low filtered ripple < 0.1, got ${onFilter.rippleFactor}`
  );
  assert.ok(onFilter.vRipplePp < offFilter.vRipplePp * 0.35);

  const scope = sampleHalfWaveWaveforms(10.0, true, true, 100);
  assert.equal(scope.length, 201);
  assert.ok(scope.every((p) => p.outputV >= 0), 'Rectified output must never go negative');
});

test('validation strictly refuses Power OFF and duplicate AC input voltages in same filter mode', () => {
  const offState = evaluateHalfWaveCircuit(6.0, false, false);
  const offCheck = validateHalfWaveReading(offState, []);
  assert.equal(offCheck.allowed, false);
  assert.match(offCheck.reason ?? '', /power/i);

  const s6 = evaluateHalfWaveCircuit(6.0, true, false);
  const r1 = createHalfWaveReading('hw-1', s6, 1);

  const dupCheck = validateHalfWaveReading(s6, [r1]);
  assert.equal(dupCheck.allowed, false);
  assert.match(dupCheck.reason ?? '', /duplicate/i);

  // Same voltage with Filter ON is distinct and allowed
  const s6Filtered = evaluateHalfWaveCircuit(6.0, true, true);
  assert.equal(validateHalfWaveReading(s6Filtered, [r1]).allowed, true);
});

test('result stays locked before 3 distinct input voltages and unlocks slope, ripple factor, and efficiency at 3 readings', () => {
  const voltages = [4.0, 8.0, 12.0];
  const readings = voltages.map((v, i) =>
    createHalfWaveReading(`hw-${i + 1}`, evaluateHalfWaveCircuit(v, true, false), i + 1)
  );

  // Only 2 readings -> locked with zero leakage
  const partial = computeHalfWaveSummary(readings.slice(0, 2));
  assert.equal(isHalfWaveResultUnlocked(partial), false);
  assert.equal(partial.meanRippleFactor, null);
  assert.equal(partial.meanEfficiencyPercent, null);
  assert.equal(partial.slopeVdcPerVrms, null);

  // All 3 distinct readings -> unlocked!
  const full = computeHalfWaveSummary(readings);
  assert.equal(isHalfWaveResultUnlocked(full), true);
  assert.equal(full.unlockedMode, 'unfiltered');
  assert.ok(full.slopeVdcPerVrms !== null && full.slopeVdcPerVrms > 0.38 && full.slopeVdcPerVrms < 0.5);
  assert.ok(full.meanRippleFactor !== null && full.meanRippleFactor > 1.15 && full.meanRippleFactor < 1.35);
  assert.ok(full.meanEfficiencyPercent !== null && full.meanEfficiencyPercent > 35 && full.meanEfficiencyPercent < 42);
});
