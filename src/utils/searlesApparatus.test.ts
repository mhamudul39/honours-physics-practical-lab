import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRUE_Y_PA,
  calculateExtensionMm,
  calculateYoungModulusPa,
  createSearlesReading,
  computeSearlesSummary,
  formatSciPa,
} from './searlesApparatus';

test('calculateExtensionMm scales linearly with load and inverts to Y = 2.0e11 Pa', () => {
  const e1 = calculateExtensionMm(1.0);
  const e2 = calculateExtensionMm(2.0);
  assert.ok(Math.abs(e2 - 2 * e1) < 1e-6);
  const yCalc = calculateYoungModulusPa(2.0, e2);
  assert.ok(Math.abs(yCalc - TRUE_Y_PA) / TRUE_Y_PA < 0.001);
});

test('createSearlesReading applies small micrometer error and computes summary', () => {
  const r1 = createSearlesReading('sr1', 1, 1.5, () => 0.25);
  const r2 = createSearlesReading('sr2', 2, 3.0, () => 0.75);
  assert.ok(Math.abs(r1.errorMm) >= 0.005 && Math.abs(r1.errorMm) <= 0.015);
  const summary = computeSearlesSummary([r1, r2], TRUE_Y_PA);
  assert.equal(summary.count, 2);
  assert.ok(summary.averageYPa !== null && summary.percentError !== null);
  assert.ok(summary.percentError < 5);
  assert.ok(formatSciPa(2.0e11).includes('2.00'));
});

test('Searle loading/unloading paired mean, rigidity modulus η, and Poisson ratio σ compute accurately', async () => {
  const {
    TRUE_ETA_PA,
    TRUE_POISSON_SIGMA,
    calculatePoissonRatio,
    calculateRigidityModulusPa,
    calculateTorsionPeriodS,
  } = await import('./searlesApparatus');

  const rLoad = createSearlesReading('l1', 1, 2.0, () => 0.5, 'loading');
  const rUnload = createSearlesReading('u1', 2, 2.0, () => 0.5, 'unloading');
  const summary = computeSearlesSummary([rLoad, rUnload], TRUE_Y_PA);
  assert.equal(summary.pairedRows.length, 1);
  assert.ok(summary.pairedRows[0].loadingMm !== null && summary.pairedRows[0].unloadingMm !== null);

  const t0 = calculateTorsionPeriodS(50, TRUE_ETA_PA);
  const etaCalc = calculateRigidityModulusPa(50, t0);
  assert.ok(Math.abs(etaCalc - TRUE_ETA_PA) / TRUE_ETA_PA < 1e-6);

  const sigma = calculatePoissonRatio(TRUE_Y_PA, etaCalc);
  assert.ok(Math.abs(sigma - TRUE_POISSON_SIGMA) < 1e-4);
  assert.ok(sigma > 0.2 && sigma < 0.35);
});

test('Searle Y and η means group by distinct settings and never double-count duplicates', async () => {
  const { computeElasticConstantsSummary, createTorsionReading } = await import('./searlesApparatus');

  // 3 copies of load 1.0 kg (same extension) + 1 copy of load 2.0 kg (different extension)
  const rA1 = createSearlesReading('a1', 1, 1.0, () => 0.5, 'loading');
  const rA2 = { ...rA1, id: 'a2', index: 2 };
  const rA3 = { ...rA1, id: 'a3', index: 3 };
  const rB = createSearlesReading('b1', 4, 2.0, () => 0.9, 'loading');

  const summaryWithDups = computeSearlesSummary([rA1, rA2, rA3, rB], TRUE_Y_PA);
  const summaryDistinct = computeSearlesSummary([rA1, rB], TRUE_Y_PA);
  assert.equal(summaryWithDups.pairedRows.length, 2);
  assert.ok(
    Math.abs((summaryWithDups.averageYPa ?? 0) - (summaryDistinct.averageYPa ?? 0)) < 1e3,
    'Duplicate loads must not bias mean Y'
  );

  const t1 = createTorsionReading('t1', 1, 40, () => 0.1);
  const t1Dup = { ...t1, id: 't1d', index: 2 };
  const t2 = createTorsionReading('t2', 3, 60, () => 0.9);
  const eDups = computeElasticConstantsSummary(summaryDistinct.averageYPa, [t1, t1Dup, t2]);
  const eDistinct = computeElasticConstantsSummary(summaryDistinct.averageYPa, [t1, t2]);
  assert.ok(
    Math.abs((eDups.averageEtaPa ?? 0) - (eDistinct.averageEtaPa ?? 0)) < 1e3,
    'Duplicate torsion lengths must not bias mean η'
  );
});

