import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_SETTINGS_FOR_RESULT,
  computeInstrumentationSummary,
  computeWaveformRmsV,
  createInstrumentationReading,
  evaluateMultimeterBench,
  evaluateScopeState,
  isInstrumentationResultUnlocked,
  measureScopeDivisions,
  recommendScopeScales,
  validateInstrumentationReading,
} from './electronicsInstrumentation';

test('oscilloscope auto-scale and division measurements obey T = N_h * Time/div, f = 1/T, and V_p = N_v * Volts/div', () => {
  const testCases = [
    { f: 200, vp: 2.0 },
    { f: 500, vp: 4.0 },
    { f: 1000, vp: 6.0 },
    { f: 2000, vp: 8.0 },
  ];

  for (const tc of testCases) {
    const scales = recommendScopeScales(tc.f, tc.vp);
    const state = evaluateScopeState(
      'sine',
      true,
      tc.f,
      tc.vp,
      scales.timePerDivMs,
      scales.voltsPerDiv
    );
    assert.equal(state.isReadableOnScreen, true, `Auto-scale must be readable for ${tc.f} Hz, ${tc.vp} V`);
    assert.equal(state.isClippingVertically, false);

    const m = measureScopeDivisions(state);
    assert.ok(Math.abs(m.measuredPeriodMs - m.horizontalDivs * scales.timePerDivMs) < 1e-3);
    assert.ok(Math.abs(m.measuredFrequencyHz - 1000 / m.measuredPeriodMs) < 0.05);
    assert.ok(Math.abs(m.measuredPeakVoltageV - m.verticalPeakDivs * scales.voltsPerDiv) < 1e-2);
    assert.ok(Math.abs(m.measuredVppV - 2 * m.measuredPeakVoltageV) < 1e-2);

    const freqErr = Math.abs(m.measuredFrequencyHz - tc.f) / tc.f;
    assert.ok(freqErr < 0.03, `Expected measured f within 3% of ${tc.f} Hz, got ${m.measuredFrequencyHz}`);
  }

  // RMS ratios: sine = Vp/sqrt(2), square = Vp, triangle = Vp/sqrt(3)
  assert.ok(Math.abs(computeWaveformRmsV('sine', 10) - 10 / Math.SQRT2) < 1e-6);
  assert.equal(computeWaveformRmsV('square', 10), 10);
  assert.ok(Math.abs(computeWaveformRmsV('triangle', 10) - 10 / Math.sqrt(3)) < 1e-6);
});

test('multimeter bench enforces safety rules: flags parallel current short-circuit and live-circuit resistance measurement', () => {
  const scopeState = evaluateScopeState('sine', true, 500, 4.0, 0.5, 2.0);

  const parallelCurrent = evaluateMultimeterBench('current-parallel-unsafe', true, 5.0, scopeState);
  assert.equal(parallelCurrent.safe, false);
  assert.equal(parallelCurrent.fuseTripped, true);
  assert.match(parallelCurrent.safetyAlert ?? '', /parallel/i);

  const seriesCurrent = evaluateMultimeterBench('current-series', true, 5.0, scopeState);
  assert.equal(seriesCurrent.safe, true);
  assert.equal(seriesCurrent.fuseTripped, false);
  assert.equal(seriesCurrent.displayValue, '5.00');

  const liveResistance = evaluateMultimeterBench('resistance', true, 5.0, scopeState);
  assert.equal(liveResistance.safe, false);
  assert.match(liveResistance.safetyAlert ?? '', /OFF/i);

  const safeResistance = evaluateMultimeterBench('resistance', false, 5.0, scopeState);
  assert.equal(safeResistance.safe, true);
  assert.equal(safeResistance.displayValue, '1.000');
});

test('validation refuses generator OFF, vertical clipping, unreadable timebase, unmeasured divisions, and duplicate set frequencies', () => {
  const offState = evaluateScopeState('sine', false, 500, 4.0, 0.5, 2.0);
  const checkOff = validateInstrumentationReading(offState, null, []);
  assert.equal(checkOff.allowed, false);
  assert.match(checkOff.warning ?? '', /OFF/i);

  // Clipping: 8.0 V peak at 1.0 V/div => 8 div > 4 div
  const clipState = evaluateScopeState('sine', true, 500, 8.0, 0.5, 1.0);
  assert.equal(clipState.isClippingVertically, true);
  const checkClip = validateInstrumentationReading(clipState, null, []);
  assert.equal(checkClip.allowed, false);
  assert.match(checkClip.warning ?? '', /clips/i);

  // Too wide: 100 Hz => T = 10 ms; at 0.5 ms/div => 20 div > 9.5 div
  const wideState = evaluateScopeState('sine', true, 100, 4.0, 0.5, 2.0);
  assert.equal(wideState.isPeriodTooWide, true);
  const checkWide = validateInstrumentationReading(wideState, null, []);
  assert.equal(checkWide.allowed, false);
  assert.match(checkWide.warning ?? '', /Time\/div/i);

  // Unmeasured divisions
  const goodState = evaluateScopeState('sine', true, 500, 4.0, 0.5, 2.0);
  const checkUnmeasured = validateInstrumentationReading(goodState, null, []);
  assert.equal(checkUnmeasured.allowed, false);
  assert.match(checkUnmeasured.warning ?? '', /Read Screen Divisions/i);

  // Valid first reading, then duplicate frequency refused
  const m1 = measureScopeDivisions(goodState);
  assert.equal(validateInstrumentationReading(goodState, m1, []).allowed, true);
  const row1 = createInstrumentationReading('r1', 1, m1);

  const dupCheck = validateInstrumentationReading(goodState, m1, [row1]);
  assert.equal(dupCheck.allowed, false);
  assert.match(dupCheck.warning ?? '', /Duplicate/i);
});

test('summary stays locked below 3 distinct frequencies and unlocks at 3+ with slope near 1.00 and low error', () => {
  const freqs = [250, 500, 1000, 1500];
  const rows = freqs.map((f, i) => {
    const scales = recommendScopeScales(f, 4.0);
    const st = evaluateScopeState('sine', true, f, 4.0, scales.timePerDivMs, scales.voltsPerDiv);
    const m = measureScopeDivisions(st);
    return createInstrumentationReading(`ei-${i + 1}`, i + 1, m);
  });

  // Locked at 0, 1, 2 readings
  for (let k = 0; k < MIN_SETTINGS_FOR_RESULT; k++) {
    const partial = computeInstrumentationSummary(rows.slice(0, k));
    assert.equal(isInstrumentationResultUnlocked(partial), false);
    assert.equal(partial.calibrationSlope, null);
    assert.equal(partial.meanFreqErrorPercent, null);
  }

  // Unlocked at 3 and 4 distinct settings
  const unlocked3 = computeInstrumentationSummary(rows.slice(0, 3));
  assert.equal(isInstrumentationResultUnlocked(unlocked3), true);
  assert.ok(unlocked3.calibrationSlope !== null);
  assert.ok(Math.abs(unlocked3.calibrationSlope - 1.0) < 0.03);
  assert.ok(unlocked3.meanFreqErrorPercent !== null && unlocked3.meanFreqErrorPercent < 2.5);
  assert.ok(unlocked3.rSquared !== null && unlocked3.rSquared > 0.999);
});
