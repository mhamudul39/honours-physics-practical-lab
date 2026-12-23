import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_READINGS_FOR_NEUTRAL,
  POT_GRADIENT_MV_PER_CM,
  STANDARD_INVERSION_TEMP_C,
  STANDARD_MAX_EMF_MV,
  STANDARD_NEUTRAL_TEMP_C,
  calculateParabolicEmfMv,
  computeNeutralTempSummary,
  createNeutralReading,
  evaluateNeutralThermocoupleState,
  isNeutralResultUnlocked,
  validateNeutralReading,
} from './thermocoupleNeutral';

test('parabolic thermocouple E = a t - b t^2 rises to maximum at 270 C, falls to 400 C, and zeroes at 540 C', () => {
  assert.equal(STANDARD_NEUTRAL_TEMP_C, 270);
  assert.equal(STANDARD_INVERSION_TEMP_C, 540);
  assert.equal(calculateParabolicEmfMv(0), 0);

  const e100 = calculateParabolicEmfMv(100);
  const e200 = calculateParabolicEmfMv(200);
  const e270 = calculateParabolicEmfMv(270);
  const e350 = calculateParabolicEmfMv(350);
  const e400 = calculateParabolicEmfMv(400);
  const e540 = calculateParabolicEmfMv(540);

  assert.ok(e100 > 3.4 && e100 < 3.6);
  assert.ok(e200 > e100);
  assert.ok(e270 > e200);
  assert.ok(Math.abs(e270 - STANDARD_MAX_EMF_MV) < 1e-9);
  assert.ok(e350 < e270, 'E must decrease beyond neutral temperature');
  assert.ok(e400 < e350, 'E must continue decreasing toward inversion');
  assert.ok(Math.abs(e540) < 1e-9, 'E returns to 0 at inversion temperature 540 C');
});

test('cold junction out of ice shifts net emf down and potentiometer null tracks E / k', () => {
  const inIce = evaluateNeutralThermocoupleState(270, true, 'potentiometer', 50);
  const inAir = evaluateNeutralThermocoupleState(270, false, 'potentiometer', 50);

  assert.equal(inIce.coldTempC, 0);
  assert.equal(inAir.coldTempC, 25);
  assert.ok(inAir.trueEmfMv < inIce.trueEmfMv - 0.9, 'Missing ice lowers net emf by ~1 mV');

  const balanced = evaluateNeutralThermocoupleState(
    270,
    true,
    'potentiometer',
    inIce.exactNullCm
  );
  assert.equal(balanced.isPotBalanced, true);
  assert.ok(Math.abs(balanced.galvanometerDiv) < 1e-9);
  assert.ok(Math.abs(balanced.potVoltageMv - balanced.trueEmfMv) < 1e-6);
  assert.ok(
    Math.abs(inIce.exactNullCm - STANDARD_MAX_EMF_MV / POT_GRADIENT_MV_PER_CM) < 1e-6
  );
});

test('validation rejects non-ice cold junction, 0 C hot junction, unbalanced pot, and warns on duplicate temp', () => {
  const noIce = evaluateNeutralThermocoupleState(200, false, 'millivoltmeter', 50);
  assert.equal(validateNeutralReading(noIce, 'millivoltmeter', []).allowed, false);

  const zeroHot = evaluateNeutralThermocoupleState(0, true, 'millivoltmeter', 50);
  assert.equal(validateNeutralReading(zeroHot, 'millivoltmeter', []).allowed, false);

  const unbalancedPot = evaluateNeutralThermocoupleState(200, true, 'potentiometer', 10);
  assert.equal(validateNeutralReading(unbalancedPot, 'potentiometer', []).allowed, false);

  const valid = evaluateNeutralThermocoupleState(200, true, 'millivoltmeter', 50);
  const firstCheck = validateNeutralReading(valid, 'millivoltmeter', []);
  assert.equal(firstCheck.allowed, true);
  assert.equal(firstCheck.isDuplicate, false);

  const existing = [createNeutralReading('r1', 1, 200, 'millivoltmeter', () => 0.5)];
  const dupCheck = validateNeutralReading(valid, 'millivoltmeter', existing);
  assert.equal(dupCheck.allowed, true);
  assert.equal(dupCheck.isDuplicate, true);
  assert.ok(dupCheck.warning && dupCheck.warning.toLowerCase().includes('already'));
});

test('result stays locked without >=5 readings or without points beyond maximum, then recovers t_n = 270 C & t_i = 540 C', () => {
  const fixedRng = () => 0.5; // zero jitter

  // 5 readings ONLY on rising side (50..250 C) -> MUST remain locked (no points beyond max)
  const risingOnly = [50, 100, 150, 200, 250].map((t, i) =>
    createNeutralReading(`r-${i}`, i + 1, t, 'millivoltmeter', fixedRng)
  );
  const risingSummary = computeNeutralTempSummary(risingOnly);
  assert.equal(risingSummary.hasPointsBeyondMax, false);
  assert.equal(isNeutralResultUnlocked(risingOnly.length, risingSummary), false);

  // Only 4 readings spanning peak -> MUST remain locked (< 5 readings)
  const onlyFour = [100, 200, 300, 400].map((t, i) =>
    createNeutralReading(`f-${i}`, i + 1, t, 'millivoltmeter', fixedRng)
  );
  const fourSummary = computeNeutralTempSummary(onlyFour);
  assert.equal(onlyFour.length < MIN_READINGS_FOR_NEUTRAL, true);
  assert.equal(isNeutralResultUnlocked(onlyFour.length, fourSummary), false);

  // 6 readings spanning rising + beyond peak (50, 150, 250, 300, 350, 400 C) -> UNLOCKED & exact!
  const fullSpan = [50, 150, 250, 300, 350, 400].map((t, i) =>
    createNeutralReading(`s-${i}`, i + 1, t, 'millivoltmeter', fixedRng)
  );
  const fullSummary = computeNeutralTempSummary(fullSpan);
  assert.equal(fullSummary.hasPointsBeyondMax, true);
  assert.equal(isNeutralResultUnlocked(fullSpan.length, fullSummary), true);
  assert.ok(fullSummary.neutralTempC !== null);
  assert.ok(fullSummary.inversionTempC !== null);
  assert.ok(Math.abs(fullSummary.neutralTempC - 270) < 0.2);
  assert.ok(Math.abs(fullSummary.inversionTempC - 540) < 0.4);
  assert.ok(fullSummary.percentErrorNeutral !== null && fullSummary.percentErrorNeutral < 0.2);
});
