import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SB_ACCEPTED_EXPONENT,
  SB_ACCEPTED_SIGMA_1E8,
  computeSbLiveState,
  computeSbSummary,
  createSbReading,
  validateSbReading,
} from './stefanBoltzmann';

test('Stefan-Boltzmann: starts Power OFF and blocks recording until Power ON', () => {
  const off = computeSbLiveState({ powerOn: false, emitterId: 'emitter-a', temperatureK: 1400 });
  assert.equal(off.powerOn, false);
  assert.equal(off.powerW, 0);
  const v = validateSbReading(off, []);
  assert.equal(v.ok, false);
  assert.match(v.reason ?? '', /Power ON/i);
});

test('Stefan-Boltzmann: electrical power P = V*I increases steeply with T^4', () => {
  const t1 = computeSbLiveState({ powerOn: true, emitterId: 'emitter-a', temperatureK: 1000 });
  const t2 = computeSbLiveState({ powerOn: true, emitterId: 'emitter-a', temperatureK: 2000 });
  assert.ok(Math.abs(t1.powerW - t1.voltageV * t1.currentA) < 0.002);
  // Doubling T multiplies T^4 by ~16
  const ratio = t2.powerW / t1.powerW;
  assert.ok(ratio > 15.3 && ratio < 16.8);
});

test('Stefan-Boltzmann: 3+ distinct temperatures unlock slope n ≈ 4.00 and σ ≈ 5.67e-8 with setup freeze', () => {
  const temps = [1000, 1400, 1800, 2200];
  const rows = temps.map((temperatureK) =>
    createSbReading(computeSbLiveState({ powerOn: true, emitterId: 'emitter-a', temperatureK }))
  );

  // Duplicate refused
  const dup = validateSbReading(
    computeSbLiveState({ powerOn: true, emitterId: 'emitter-a', temperatureK: 1400 }),
    rows
  );
  assert.equal(dup.ok, false);
  assert.match(dup.reason ?? '', /Duplicate/i);

  const summary = computeSbSummary(rows, 'emitter-a');
  assert.equal(summary.isUnlocked, true);
  assert.ok(summary.slopeExponentN !== null);
  assert.ok(Math.abs(summary.slopeExponentN - SB_ACCEPTED_EXPONENT) < 0.08);
  assert.ok(summary.meanSigma1e8 !== null);
  assert.ok(Math.abs(summary.meanSigma1e8 - SB_ACCEPTED_SIGMA_1E8) < 0.12);
  assert.ok((summary.rSquared ?? 0) > 0.998);

  // Switching emitter after recording keeps Result visible & frozen
  const frozen = computeSbSummary(rows, 'emitter-b');
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.recordedEmitterId, 'emitter-a');
  assert.equal(frozen.meanSigma1e8, summary.meanSigma1e8);
});
