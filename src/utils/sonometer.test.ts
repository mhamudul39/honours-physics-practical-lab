import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORK_FREQUENCIES,
  calculateResonanceLengthCm,
  calculateWireFrequencyHz,
  calculateResonanceAmplitude,
  isAtResonance,
  createSonometerReading,
  computeSonometerSummary,
} from './sonometer';

test('resonance length lies within usable bridge span [15, 90] cm for all forks at M=2 kg', () => {
  for (const f of FORK_FREQUENCIES) {
    const l = calculateResonanceLengthCm(f, 2);
    assert.ok(l >= 15 && l <= 90, `Fork ${f} Hz gave l=${l} cm`);
    const nBack = calculateWireFrequencyHz(l, 2);
    assert.ok(Math.abs(nBack - f) < 0.1, `Expected ${f} Hz, got ${nBack}`);
  }
});

test('standing wave amplitude peaks at 1.0 at exact resonance', () => {
  assert.equal(calculateResonanceAmplitude(256, 256), 1);
  assert.ok(calculateResonanceAmplitude(200, 256) < 0.25);
  assert.equal(isAtResonance(258, 256), true);
  assert.equal(isAtResonance(270, 256), false);
});

test('createSonometerReading applies ±0.1–0.2 cm error and summary calculates % error', () => {
  const lExact = calculateResonanceLengthCm(256, 2);
  const r = createSonometerReading('s1', 1, 2, lExact, 256, () => 0.8);
  assert.ok(Math.abs(r.errorCm) >= 0.1 && Math.abs(r.errorCm) <= 0.2);
  const summary = computeSonometerSummary([r]);
  assert.equal(summary.count, 1);
  assert.ok(summary.averageFreqErrorPct !== null && summary.averageFreqErrorPct < 5);
});
