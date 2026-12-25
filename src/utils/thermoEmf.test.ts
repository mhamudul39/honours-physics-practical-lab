import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POTENTIOMETER_GRADIENT_MV_PER_CM,
  STANDARD_SEEBECK_AT_100_UV_PER_C,
  STANDARD_SEEBECK_A_MV_PER_C,
  STANDARD_SEEBECK_B_MV_PER_C2,
  THERMO_EMF_MODEL_VERSION,
  areStoredThermoEmfReadingsCompatible,
  calculateSeebeckUvPerC,
  calculateThermoEmfMv,
  computeThermoEmfSummary,
  createThermoEmfReading,
  evaluateThermocoupleState,
  validateThermoEmfReading,
} from './thermoEmf';

test('Copper-Constantan thermocouple obeys E = a t + b t^2 with realistic NIST-scale mV values', () => {
  assert.equal(calculateThermoEmfMv(0), 0);
  const e100 = calculateThermoEmfMv(100);
  const e200 = calculateThermoEmfMv(200);
  const e300 = calculateThermoEmfMv(300);

  assert.ok(Math.abs(e100 - 4.26) < 0.01);
  assert.ok(Math.abs(e200 - 9.28) < 0.01);
  assert.ok(Math.abs(e300 - 15.06) < 0.01);

  const s100 = calculateSeebeckUvPerC(100);
  assert.ok(Math.abs(s100 - STANDARD_SEEBECK_AT_100_UV_PER_C) < 1e-6);
  assert.ok(s100 > calculateSeebeckUvPerC(0));
});

test('cold junction in ice vs room air shifts net emf and potentiometer null tracks E / k', () => {
  const inIce = evaluateThermocoupleState(150, true, 'potentiometer', 0);
  const inAir = evaluateThermocoupleState(150, false, 'potentiometer', 0);
  assert.ok(inIce.trueEmfMv > inAir.trueEmfMv);

  const expectedNull = inIce.trueEmfMv / POTENTIOMETER_GRADIENT_MV_PER_CM;
  assert.ok(Math.abs(inIce.exactNullCm - expectedNull) < 1e-6);
  assert.equal(inIce.isPotBalanced, false);

  const balanced = evaluateThermocoupleState(150, true, 'potentiometer', expectedNull);
  assert.equal(balanced.isPotBalanced, true);
  assert.ok(Math.abs(balanced.galvanometerDiv) < 1e-6);
});

test('validation rejects non-ice cold junction, zero hot temperature, unbalanced potentiometer, and warns on duplicate temperature', () => {
  const noIce = evaluateThermocoupleState(100, false, 'millivoltmeter', 0);
  const resNoIce = validateThermoEmfReading(noIce, 'millivoltmeter', []);
  assert.equal(resNoIce.allowed, false);
  assert.match(resNoIce.warning ?? '', /ice bath/i);

  const zeroHot = evaluateThermocoupleState(0, true, 'millivoltmeter', 0);
  const resZero = validateThermoEmfReading(zeroHot, 'millivoltmeter', []);
  assert.equal(resZero.allowed, false);
  assert.match(resZero.warning ?? '', /0°C/);

  const unbalPot = evaluateThermocoupleState(200, true, 'potentiometer', 10);
  const resUnbal = validateThermoEmfReading(unbalPot, 'potentiometer', []);
  assert.equal(resUnbal.allowed, false);
  assert.match(resUnbal.warning ?? '', /not balanced/i);

  const valid100 = evaluateThermocoupleState(100, true, 'millivoltmeter', 0);
  const okFirst = validateThermoEmfReading(valid100, 'millivoltmeter', []);
  assert.equal(okFirst.allowed, true);
  assert.equal(okFirst.warning, null);

  const r1 = createThermoEmfReading('t1', 1, 100, 'millivoltmeter', () => 0.5);
  const dup = validateThermoEmfReading(valid100, 'millivoltmeter', [r1]);
  assert.equal(dup.allowed, false);
  assert.equal(dup.isDuplicate, true);
  assert.match(dup.warning ?? '', /already|duplicate/i);
});

test('quadratic OLS fit accurately recovers a, b, and Seebeck coefficient S(100°C) from slope', () => {
  const temps = [50, 100, 150, 200, 250, 300];
  const readings = temps.map((t, idx) =>
    createThermoEmfReading(`r-${idx}`, idx + 1, t, 'millivoltmeter', () => 0.5)
  );
  const summary = computeThermoEmfSummary(readings);

  assert.equal(summary.distinctTempCount, 6);
  assert.ok(
    summary.fittedAMvPerC !== null &&
      Math.abs(summary.fittedAMvPerC - STANDARD_SEEBECK_A_MV_PER_C) < 1e-4
  );
  assert.ok(
    summary.fittedBMvPerC2 !== null &&
      Math.abs(summary.fittedBMvPerC2 - STANDARD_SEEBECK_B_MV_PER_C2) < 1e-6
  );
  assert.ok(
    summary.seebeckAt100UvPerC !== null &&
      Math.abs(summary.seebeckAt100UvPerC - STANDARD_SEEBECK_AT_100_UV_PER_C) < 0.1
  );
  assert.ok(summary.percentErrorSeebeck !== null && summary.percentErrorSeebeck < 0.2);
});

test('stale or unversioned thermo-emf readings are detected and rejected cleanly', () => {
  const valid = createThermoEmfReading('r-1', 1, 100, 'millivoltmeter', () => 0.5);
  assert.equal(areStoredThermoEmfReadingsCompatible([valid], THERMO_EMF_MODEL_VERSION), true);
  assert.equal(areStoredThermoEmfReadingsCompatible([valid], undefined), false);
  const stale = { ...valid, modelVersion: undefined, measuredEmfMv: 1.5 };
  assert.equal(areStoredThermoEmfReadingsCompatible([stale], THERMO_EMF_MODEL_VERSION), false);
});
