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
  assert.equal(summary.hasMixedConditions, false);
  assert.ok(summary.averageN !== null);
  assert.ok(summary.averageFreqErrorPct !== null && summary.averageFreqErrorPct < 5);
});

test('wire diameter (1/d) and material density (1/sqrt(rho)) scale frequency accurately and mixed conditions are never averaged together', async () => {
  const { calculateLinearMassDensityKgPerM } = await import('./sonometer');
  const muThin = calculateLinearMassDensityKgPerM(0.20, 7850);
  const muThick = calculateLinearMassDensityKgPerM(0.40, 7850);
  assert.ok(Math.abs(muThick / muThin - 4) < 1e-9, 'mu must scale with d^2');

  const nThin = calculateWireFrequencyHz(40, 2, muThin);
  const nThick = calculateWireFrequencyHz(40, 2, muThick);
  assert.ok(Math.abs(nThin / nThick - 2) < 1e-9, 'n must scale as 1/d');

  const muAl = calculateLinearMassDensityKgPerM(0.22, 2700);
  const muSteel = calculateLinearMassDensityKgPerM(0.22, 7850);
  const nAl = calculateWireFrequencyHz(40, 2, muAl);
  const nSteel = calculateWireFrequencyHz(40, 2, muSteel);
  assert.ok(Math.abs(nAl / nSteel - Math.sqrt(7850 / 2700)) < 1e-6, 'n must scale as 1/sqrt(rho)');

  // Mixed conditions (256 Hz vs 512 Hz) MUST NOT produce a combined averageN
  const r1 = createSonometerReading('m1', 1, 2, calculateResonanceLengthCm(256, 2), 256, () => 0.5);
  const r2 = createSonometerReading('m2', 2, 2, calculateResonanceLengthCm(512, 2), 512, () => 0.5);
  const mixed = computeSonometerSummary([r1, r2]);
  assert.equal(mixed.hasMixedConditions, true);
  assert.equal(mixed.groups.length, 2);
  assert.equal(mixed.averageN, null);
});
