import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CALORIMETER_METALS,
  calculateEquilibriumTempC,
  calculateSpecificHeatJPerKgK,
  computeSpecificHeatSummary,
  createSpecificHeatReading,
  evaluateCalorimeterState,
  isSpecificHeatResultUnlocked,
  validateCalorimeterReading,
} from './specificHeatCalorimeter';

test('calorimetry balance computes equilibrium θ and inverts accurately for copper, brass, iron, and aluminium', () => {
  for (const metalId of ['copper', 'brass', 'iron', 'aluminium'] as const) {
    const std = CALORIMETER_METALS[metalId].standardSpecificHeatJPerKgK;
    const theta = calculateEquilibriumTempC(std, 100, 150, 10, 25, 100);
    assert.ok(theta > 25 && theta < 100);
    const recovered = calculateSpecificHeatJPerKgK(100, 150, 10, 25, 100, theta);
    assert.ok(Math.abs(recovered - std) < 1e-6);
  }
  // Aluminium (900) raises water temperature noticeably more than Copper (385) for the same mass
  const thetaAl = calculateEquilibriumTempC(900, 100, 150, 10, 25, 100);
  const thetaCu = calculateEquilibriumTempC(385, 100, 150, 10, 25, 100);
  assert.ok(thetaAl > thetaCu + 3);
});

test('validation rejects m=0, θ₂<=θ₁, undropped metal, unstirred water, mixed metals, and warns on duplicate mass', () => {
  const zeroMass = evaluateCalorimeterState('copper', 0, 150, 10, 25, 100, true, true);
  assert.equal(validateCalorimeterReading(zeroMass, []).allowed, false);

  const coldSolid = evaluateCalorimeterState('copper', 80, 150, 10, 25, 25, true, true);
  assert.equal(validateCalorimeterReading(coldSolid, []).allowed, false);

  const notDropped = evaluateCalorimeterState('copper', 80, 150, 10, 25, 100, false, true);
  assert.equal(validateCalorimeterReading(notDropped, []).allowed, false);

  const notStirred = evaluateCalorimeterState('copper', 80, 150, 10, 25, 100, true, false);
  assert.equal(validateCalorimeterReading(notStirred, []).allowed, false);

  const validCu = evaluateCalorimeterState('copper', 80, 150, 10, 25, 100, true, true);
  assert.equal(validateCalorimeterReading(validCu, []).allowed, true);
  const r1 = createSpecificHeatReading(validCu, 1, 0);

  // Duplicate mass warns but allows
  const dup = validateCalorimeterReading(validCu, [r1]);
  assert.equal(dup.allowed, true);
  assert.equal(dup.isDuplicate, true);
  assert.ok(dup.warning !== null);

  // Mixing metal blocked
  const validAl = evaluateCalorimeterState('aluminium', 120, 150, 10, 25, 100, true, true);
  assert.equal(validateCalorimeterReading(validAl, [r1]).allowed, false);
});

test('result stays locked until >= 3 distinct metal masses, then recovers standard specific heat within 3%', () => {
  for (const metalId of ['copper', 'brass', 'iron', 'aluminium'] as const) {
    const readings = [40, 80, 120, 160].map((m, idx) => {
      const st = evaluateCalorimeterState(metalId, m, 150, 10, 25, 100, true, true);
      return createSpecificHeatReading(st, idx + 1);
    });

    // 2 readings must stay locked
    const partial = computeSpecificHeatSummary(readings.slice(0, 2));
    assert.equal(isSpecificHeatResultUnlocked(2, partial), false);

    // 3 identical masses must stay locked
    const dupSummary = computeSpecificHeatSummary([readings[0], readings[0], readings[0]]);
    assert.equal(isSpecificHeatResultUnlocked(3, dupSummary), false);

    // >= 3 distinct masses unlock & match standard within 3%
    const summary = computeSpecificHeatSummary(readings);
    assert.equal(isSpecificHeatResultUnlocked(readings.length, summary), true);
    assert.ok(summary.meanSpecificHeatJPerKgK !== null);
    assert.ok(summary.percentError !== null && summary.percentError < 3);
  }
});
