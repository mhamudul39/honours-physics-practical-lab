import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HELMHOLTZ_K_MT_PER_A,
  THOMSON_ACCEPTED_EM_1E11,
  computeThomsonLiveState,
  computeThomsonSummary,
  createThomsonReading,
  validateThomsonReading,
} from './thomsonEm';

test('Thomson e/m: starts Power OFF and blocks recording until Power ON', () => {
  const off = computeThomsonLiveState({ powerOn: false, anodeVoltageV: 200, coilCurrentA: 1.5 });
  assert.equal(off.powerOn, false);
  assert.equal(off.beamRadiusCm, 0);
  const v = validateThomsonReading(off, []);
  assert.equal(v.ok, false);
  assert.match(v.reason ?? '', /Power ON/i);
});

test('Thomson e/m: Helmholtz constant matches μ₀ (4/5)^(3/2) N/R ≈ 0.779 mT/A', () => {
  assert.ok(HELMHOLTZ_K_MT_PER_A > 0.775 && HELMHOLTZ_K_MT_PER_A < 0.785);
});

test('Thomson e/m: higher magnetic field shrinks circular beam radius monotonically', () => {
  const lowI = computeThomsonLiveState({ powerOn: true, anodeVoltageV: 200, coilCurrentA: 1.2 });
  const highI = computeThomsonLiveState({ powerOn: true, anodeVoltageV: 200, coilCurrentA: 2.4 });
  assert.ok(highI.magneticFieldMt > lowI.magneticFieldMt);
  assert.ok(highI.beamRadiusCm < lowI.beamRadiusCm);
});

test('Thomson e/m: 3+ distinct readings unlock accurate e/m and duplicate/setup changes behave properly', () => {
  const currents = [1.2, 1.8, 2.4];
  const rows = currents.map((coilCurrentA) =>
    createThomsonReading(computeThomsonLiveState({ powerOn: true, anodeVoltageV: 200, coilCurrentA }))
  );

  // Duplicate refused
  const dupState = computeThomsonLiveState({ powerOn: true, anodeVoltageV: 200, coilCurrentA: 1.8 });
  const dupVal = validateThomsonReading(dupState, rows);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /Duplicate/i);

  // Summary unlocked & accurate
  const summary = computeThomsonSummary(rows, 200);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.setupMismatch, false);
  assert.ok(summary.emFromSlope1e11 !== null);
  assert.ok(Math.abs(summary.emFromSlope1e11 - THOMSON_ACCEPTED_EM_1E11) < 0.08);
  assert.ok((summary.errorPct ?? 99) < 4);
  assert.ok((summary.rSquared ?? 0) > 0.99);

  // Changing anode voltage after recording keeps Result visible & frozen
  const frozen = computeThomsonSummary(rows, 300);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.recordedVoltageV, 200);
  assert.equal(frozen.emFromSlope1e11, summary.emFromSlope1e11);
});
