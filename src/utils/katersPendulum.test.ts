import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KATERS_LENGTH_M,
  TRUE_G_MS2,
  calculateKatersPeriods,
  calculateGFromPeriod,
  samplePeriodErrorS,
  createKatersReading,
  computeKatersSummary,
} from './katersPendulum';

test('T1 and T2 cross cleanly within [10, 90] cm and give g = 9.81 at intersection', () => {
  // Sweep to locate crossing point where T1 - T2 changes sign
  let prevDiff: number | null = null;
  let crossingX: number | null = null;
  for (let x = 10; x <= 90; x += 0.2) {
    const { t1, t2 } = calculateKatersPeriods(x, TRUE_G_MS2);
    const diff = t1 - t2;
    if (prevDiff !== null && prevDiff * diff <= 0) {
      crossingX = x;
      break;
    }
    prevDiff = diff;
  }
  assert.ok(crossingX !== null, 'Expected T1 and T2 curves to cross in [10, 90] cm');
  const { t1, t2 } = calculateKatersPeriods(crossingX!, TRUE_G_MS2);
  assert.ok(Math.abs(t1 - t2) < 0.01, `Expected T1≈T2 at x=${crossingX}, got ${t1} vs ${t2}`);
  const gCalc = calculateGFromPeriod((t1 + t2) / 2, KATERS_LENGTH_M);
  assert.ok(Math.abs(gCalc - TRUE_G_MS2) < 0.02, `Expected g≈9.81, got ${gCalc}`);
});

test('samplePeriodErrorS stays within ±0.01 to ±0.02 s', () => {
  for (const r of [0, 0.25, 0.49, 0.5, 0.75, 0.99]) {
    const err = samplePeriodErrorS(() => r);
    const mag = Math.abs(err);
    assert.ok(mag >= 0.01 && mag <= 0.02, `Unexpected timing error: ${err}`);
  }
});

test('createKatersReading and computeKatersSummary work accurately', () => {
  const r1 = createKatersReading('k1', 1, 50, () => 0.2);
  const r2 = createKatersReading('k2', 2, 52, () => 0.8);
  assert.ok(r1.calculatedG > 8 && r1.calculatedG < 12);
  const summary = computeKatersSummary([r1, r2], TRUE_G_MS2);
  assert.equal(summary.count, 2);
  assert.ok(summary.averageG !== null && summary.percentError !== null);
  assert.equal(computeKatersSummary([]).averageG, null);
});
