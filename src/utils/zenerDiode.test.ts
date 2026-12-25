import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORWARD_SUPPLY_MAX_V,
  MAX_SAFE_POWER_MW,
  MIN_REVERSE_READINGS,
  REVERSE_SUPPLY_MAX_V,
  STANDARD_FORWARD_KNEE_V,
  STANDARD_ZENER_VOLTAGE_V,
  buildSignedAlignedAxis,
  computeZenerSummary,
  createZenerReading,
  evaluateZenerCircuit,
  isZenerResultUnlocked,
  solveForwardZenerOperatingPoint,
  solveReverseZenerOperatingPoint,
  validateZenerReading,
} from './zenerDiode';

test('Zener diode blocks cleanly below 4.5 V in reverse, breaks down sharply near 5.1 V, and has ~0.7 V forward knee', () => {
  const preBreakdown = solveReverseZenerOperatingPoint(3.0);
  assert.ok(preBreakdown.diodeVoltageV >= 2.95 && preBreakdown.diodeVoltageV <= 3.01);
  assert.ok(preBreakdown.currentMa < 0.05, `Expected near-zero pre-breakdown current, got ${preBreakdown.currentMa} mA`);

  const breakdownMid = solveReverseZenerOperatingPoint(8.5);
  assert.ok(breakdownMid.diodeVoltageV >= 5.1 && breakdownMid.diodeVoltageV <= 5.65, `Expected regulated voltage near 5.1–5.6 V, got ${breakdownMid.diodeVoltageV}`);
  assert.ok(breakdownMid.currentMa >= 25 && breakdownMid.currentMa <= 38, `Expected strong Zener current, got ${breakdownMid.currentMa} mA`);

  const fwdLow = solveForwardZenerOperatingPoint(0.35);
  assert.ok(fwdLow.currentMa < 0.05);
  const fwdHigh = solveForwardZenerOperatingPoint(3.5);
  assert.ok(fwdHigh.diodeVoltageV >= 0.78 && fwdHigh.diodeVoltageV <= 1.05);
  assert.ok(fwdHigh.currentMa >= 20 && fwdHigh.currentMa <= 32);
});

test('power rating protection (> 400 mW), power OFF, and duplicate settings are strictly refused', () => {
  const off = evaluateZenerCircuit('reverse', false, 0.5);
  assert.equal(off.diodeVoltageV, 0);
  assert.equal(off.currentMa, 0);
  assert.equal(off.powerMw, 0);
  const offCheck = validateZenerReading(off, []);
  assert.equal(offCheck.allowed, false);
  assert.match(offCheck.reason ?? '', /Power key is OFF/i);

  const overload = evaluateZenerCircuit('reverse', true, 1.0); // 14.5 V tap -> > 400 mW
  assert.ok(overload.powerMw > MAX_SAFE_POWER_MW, `Expected >400 mW overload, got ${overload.powerMw} mW`);
  assert.equal(overload.isOverPower, true);
  const overloadCheck = validateZenerReading(overload, []);
  assert.equal(overloadCheck.allowed, false);
  assert.match(overloadCheck.reason ?? '', /Power rating exceeded/i);

  const safeRev = evaluateZenerCircuit('reverse', true, 8.5 / REVERSE_SUPPLY_MAX_V);
  const r1 = createZenerReading('zd-1', safeRev, 1);
  const dupRev = validateZenerReading(safeRev, [r1]);
  assert.equal(dupRev.allowed, false);
  assert.match(dupRev.reason ?? '', /Duplicate reverse/i);

  const safeFwd = evaluateZenerCircuit('forward', true, 2.5 / FORWARD_SUPPLY_MAX_V);
  const f1 = createZenerReading('zd-2', safeFwd, 2);
  const dupFwd = validateZenerReading(safeFwd, [r1, f1]);
  assert.equal(dupFwd.allowed, false);
  assert.match(dupFwd.reason ?? '', /Duplicate forward/i);
});

test('result stays locked before 5 distinct reverse readings and unlocks V_Z (~5.1 V) and dynamic r_z from breakdown slope', () => {
  const revTaps = [2.0, 4.0, 5.2, 6.8, 8.5, 10.2];
  const readings = [];

  for (let i = 0; i < revTaps.length; i++) {
    const state = evaluateZenerCircuit('reverse', true, revTaps[i] / REVERSE_SUPPLY_MAX_V);
    assert.equal(state.isOverPower, false);
    const check = validateZenerReading(state, readings);
    assert.equal(check.allowed, true, check.reason);
    readings.push(createZenerReading(`zd-r-${i + 1}`, state, i + 1));

    const summary = computeZenerSummary(readings);
    if (i + 1 < MIN_REVERSE_READINGS) {
      assert.equal(isZenerResultUnlocked(summary), false);
      assert.equal(summary.zenerVoltageV, null);
      assert.equal(summary.dynamicZenerResistanceOhm, null);
    }
  }

  // Add 3 forward readings to verify forward knee ~0.70 V too
  const fwdTaps = [0.35, 1.5, 3.6];
  for (let j = 0; j < fwdTaps.length; j++) {
    const fState = evaluateZenerCircuit('forward', true, fwdTaps[j] / FORWARD_SUPPLY_MAX_V);
    readings.push(createZenerReading(`zd-f-${j + 1}`, fState, 10 + j));
  }

  const finalSummary = computeZenerSummary(readings);
  assert.equal(isZenerResultUnlocked(finalSummary), true);
  assert.ok(finalSummary.zenerVoltageV !== null);
  assert.ok(
    Math.abs(finalSummary.zenerVoltageV - STANDARD_ZENER_VOLTAGE_V) < 0.15,
    `Expected V_Z near 5.10 V, got ${finalSummary.zenerVoltageV} V`
  );
  assert.ok(
    finalSummary.dynamicZenerResistanceOhm !== null &&
      finalSummary.dynamicZenerResistanceOhm >= 6 &&
      finalSummary.dynamicZenerResistanceOhm <= 18,
    `Expected dynamic resistance r_z 6–18 Ω, got ${finalSummary.dynamicZenerResistanceOhm} Ω`
  );
  assert.ok(
    finalSummary.forwardKneeVoltageV !== null &&
      Math.abs(finalSummary.forwardKneeVoltageV - STANDARD_FORWARD_KNEE_V) < 0.1,
    `Expected forward knee near 0.70 V, got ${finalSummary.forwardKneeVoltageV} V`
  );
});

test('buildSignedAlignedAxis produces strictly equal-step non-skipping ticks including zero', () => {
  const xAxis = buildSignedAlignedAxis(-6.2, 1.4, 7);
  assert.ok(xAxis.ticks.includes(0));
  assert.ok(xAxis.min <= -6.2 && xAxis.max >= 1.4);
  for (let i = 1; i < xAxis.ticks.length; i++) {
    assert.ok(Math.abs((xAxis.ticks[i] - xAxis.ticks[i - 1]) - xAxis.step) < 1e-6);
  }

  const yAxis = buildSignedAlignedAxis(-48, 32, 8);
  assert.ok(yAxis.ticks.includes(0));
  assert.ok(yAxis.min <= -48 && yAxis.max >= 32);
  for (let i = 1; i < yAxis.ticks.length; i++) {
    assert.ok(Math.abs((yAxis.ticks[i] - yAxis.ticks[i - 1]) - yAxis.step) < 1e-6);
  }
});
