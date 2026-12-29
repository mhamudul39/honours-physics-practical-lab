import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THERM_T0_K,
  ThermistorReading,
  computeThermistorLiveState,
  computeThermistorResistanceOhm,
  computeThermistorSummary,
  createThermistorReading,
  makeThermistorSetupSignature,
  validateThermistorReading,
} from './thermistorTemp';

test('NTC thermistor follows R(T) = R0 * exp[B*(1/T - 1/T0)] and decreases with temperature', () => {
  const r25 = computeThermistorResistanceOhm('ntc-10k', 25);
  assert.ok(Math.abs(r25 - 10000) < 1e-6);

  const r60 = computeThermistorResistanceOhm('ntc-10k', 60);
  const r85 = computeThermistorResistanceOhm('ntc-10k', 85);
  assert.ok(r25 > r60 && r60 > r85 && r85 > 0);
});

test('water bath & ohmmeter start Power OFF, hide resistance, and refuse recording', () => {
  const off = computeThermistorLiveState({
    powerOn: false,
    thermistorId: 'ntc-10k',
    tempC: 40,
  });
  assert.equal(off.resistanceOhm, null);
  assert.equal(off.lnR, null);

  const val = validateThermistorReading(off, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /on/i);
});

test('OLS fit of ln(R) vs 1000/T recovers B and alpha = -B/T^2 accurately, refuses duplicates, and freezes on thermistor change', () => {
  const sig = makeThermistorSetupSignature('ntc-10k');
  const temps = [30, 45, 60, 75, 90];
  const readings: ThermistorReading[] = [];

  for (const tempC of temps) {
    const live = computeThermistorLiveState({
      powerOn: true,
      thermistorId: 'ntc-10k',
      tempC,
    });
    assert.equal(validateThermistorReading(live, readings).ok, true);
    readings.push(createThermistorReading(live));
  }

  // Duplicate temperature refused
  const dupLive = computeThermistorLiveState({
    powerOn: true,
    thermistorId: 'ntc-10k',
    tempC: 60,
  });
  const dupVal = validateThermistorReading(dupLive, readings);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /duplicate/i);

  const summary = computeThermistorSummary(readings, sig);
  assert.equal(summary.isUnlocked, true);
  assert.ok(summary.measuredBetaK !== null && Math.abs(summary.measuredBetaK - 3950) < 10);
  assert.ok(summary.pctErrorBeta !== null && summary.pctErrorBeta < 0.5);
  const expectedAlpha = -summary.measuredBetaK! / (THERM_T0_K * THERM_T0_K);
  assert.ok(
    summary.measuredAlphaRefPerK !== null &&
      Math.abs(summary.measuredAlphaRefPerK - expectedAlpha) < 1e-4
  );

  // Setup change keeps result visible & frozen
  const changedSig = makeThermistorSetupSignature('ntc-4k7');
  const frozen = computeThermistorSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.measuredBetaK, summary.measuredBetaK);
});
