import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_READINGS_FOR_RESULT,
  hasDuplicateSetting,
  hasEnoughReadings,
  validateFlywheelReading,
  validateLeesDiscReading,
  validateMeterBridgeReading,
  validateSonometerReading,
} from './readingValidation';

test('minimum 3 readings required for final result', () => {
  assert.equal(MIN_READINGS_FOR_RESULT, 3);
  assert.equal(hasEnoughReadings(0), false);
  assert.equal(hasEnoughReadings(1), false);
  assert.equal(hasEnoughReadings(2), false);
  assert.equal(hasEnoughReadings(3), true);
  assert.equal(hasEnoughReadings(5), true);
});

test('duplicate setting detection works accurately', () => {
  const existing = [{ s: 5 }, { s: 10 }];
  assert.equal(hasDuplicateSetting(existing, (r) => r.s === 5), true);
  assert.equal(hasDuplicateSetting(existing, (r) => r.s === 15), false);
});

test('Meter Bridge refuses plug key OFF or large galvanometer deflection', () => {
  const off = validateMeterBridgeReading({ plugKeyClosed: false, deflection: 0 });
  assert.equal(off.ok, false);
  assert.ok(off.error && off.error.length > 0);

  const farFromNull = validateMeterBridgeReading({ plugKeyClosed: true, deflection: 4.5 });
  assert.equal(farFromNull.ok, false);

  const atNull = validateMeterBridgeReading({ plugKeyClosed: true, deflection: -0.35 });
  assert.equal(atNull.ok, true);
});

test('Sonometer refuses readings far from resonance', () => {
  assert.equal(validateSonometerReading({ resonanceAmplitude: 0.25 }).ok, false);
  assert.equal(validateSonometerReading({ resonanceAmplitude: 0.92 }).ok, true);
});

test('Lee Disc refuses readings before steady state / cooling', () => {
  assert.equal(validateLeesDiscReading({ phase: 'idle' }).ok, false);
  assert.equal(validateLeesDiscReading({ phase: 'heating' }).ok, false);
  assert.equal(validateLeesDiscReading({ phase: 'steady' }).ok, true);
  assert.equal(validateLeesDiscReading({ phase: 'cooling' }).ok, true);
});

test('Flywheel refuses readings before spin-down completes', () => {
  assert.equal(validateFlywheelReading({ runCompleted: false }).ok, false);
  assert.equal(validateFlywheelReading({ runCompleted: true }).ok, true);
});
