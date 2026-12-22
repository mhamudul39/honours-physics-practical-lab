import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KATERS_LENGTH_M,
  KATERS_MATCH_TOLERANCE_S,
  TRUE_G_MS2,
  calculateKatersPeriods,
  calculateGFromPeriod,
  samplePeriodErrorS,
  createKatersReading,
  computeKatersSummary,
} from './katersPendulum';

test('T1 and T2 cross cleanly at an interior adjustable point (not at x=10 boundary) and give g ≈ 9.81', () => {
  const crossings: number[] = [];
  let prevDiff: number | null = null;
  for (let x = 10; x <= 90; x += 0.2) {
    const { t1, t2 } = calculateKatersPeriods(x, TRUE_G_MS2);
    const diff = t1 - t2;
    if (prevDiff !== null && prevDiff * diff <= 0) {
      crossings.push(x);
    }
    prevDiff = diff;
  }
  assert.ok(crossings.length >= 1, 'Expected at least one crossing in [10, 90] cm');
  const interior = crossings.find((x) => x > 20 && x < 80);
  assert.ok(interior !== undefined, `Expected interior crossing (20 < x < 80), got ${crossings.join(', ')}`);

  // Confirm boundary x=10 is NOT already matched
  const atBoundary = calculateKatersPeriods(10, TRUE_G_MS2);
  assert.ok(Math.abs(atBoundary.t1 - atBoundary.t2) > KATERS_MATCH_TOLERANCE_S);

  const { t1, t2 } = calculateKatersPeriods(interior!, TRUE_G_MS2);
  assert.ok(Math.abs(t1 - t2) < 0.01, `Expected T1≈T2 at x=${interior}, got ${t1} vs ${t2}`);
  const gCalc = calculateGFromPeriod((t1 + t2) / 2, KATERS_LENGTH_M);
  assert.ok(Math.abs(gCalc - TRUE_G_MS2) < 0.02, `Expected g≈9.81, got ${gCalc}`);
});

test('samplePeriodErrorS stays close to displayed periods (±0.001 to ±0.004 s)', () => {
  for (const r of [0, 0.25, 0.49, 0.5, 0.75, 0.99]) {
    const err = samplePeriodErrorS(() => r);
    const mag = Math.abs(err);
    assert.ok(mag >= 0.001 && mag <= 0.004, `Unexpected timing error: ${err}`);
  }
});

test('createKatersReading calculates g ONLY when |T1 - T2| <= 0.015 s and warns when unmatched', () => {
  // Interior crossing is near x ≈ 35.3 cm
  const matched = createKatersReading('k1', 1, 35.3, () => 0.5);
  assert.equal(matched.isMatched, true);
  assert.ok(matched.calculatedG !== null && matched.calculatedG > 9.6 && matched.calculatedG < 10.0);

  // Boundary x = 10 cm is unmatched (|T1 - T2| > 0.015 s)
  const unmatched = createKatersReading('k2', 2, 10, () => 0.5);
  assert.equal(unmatched.isMatched, false);
  assert.equal(unmatched.calculatedG, null);

  const summary = computeKatersSummary([matched, unmatched], TRUE_G_MS2);
  assert.equal(summary.count, 2);
  assert.equal(summary.matchedCount, 1);
  assert.ok(summary.averageG !== null && summary.percentError !== null);
  assert.equal(computeKatersSummary([unmatched]).averageG, null);
  assert.equal(computeKatersSummary([]).averageG, null);
});
