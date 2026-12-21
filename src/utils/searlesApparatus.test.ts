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
