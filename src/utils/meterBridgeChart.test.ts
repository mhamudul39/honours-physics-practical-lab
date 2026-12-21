import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMergedSLData,
  buildReadingPoints,
  buildResistanceLengthCurve,
  calculateResistanceFromLength,
  computeLengthDomainForX,
  computeResistanceLengthDomains,
  computeXAxisDomain,
} from './meterBridgeChart';
import {
  TRUE_UNKNOWN_RESISTANCE_OHM,
  calculateBalancePoint,
  createReading,
} from './meterBridge';

test('calculateResistanceFromLength inverts calculateBalancePoint accurately', () => {
  for (const s of [2, 5, 10, 12.5, 25, 45]) {
    const l = calculateBalancePoint(TRUE_UNKNOWN_RESISTANCE_OHM, s);
    const recoveredS = calculateResistanceFromLength(TRUE_UNKNOWN_RESISTANCE_OHM, l);
    assert.ok(
      Math.abs(recoveredS - s) < 0.01,
      `Expected S=${s}, got ${recoveredS} at l=${l}`
    );
  }
});

test('buildResistanceLengthCurve decreases monotonically and includes optional fit curve', () => {
  const curve = buildResistanceLengthCurve(12.5, 12.8, 25, 85, 20, 60);
  assert.equal(curve.length, 21);
  assert.ok(curve[0].sTheory !== undefined && curve[0].sFit !== undefined);
  for (let i = 1; i < curve.length; i++) {
    assert.ok(curve[i].l > curve[i - 1].l);
    assert.ok((curve[i].sTheory ?? 0) < (curve[i - 1].sTheory ?? 0));
  }
});

test('buildReadingPoints produces index-ordered and length-sorted series with deltas', () => {
  const r1 = createReading('a', 1, 20, calculateBalancePoint(12.5, 20), () => 0.25);
  const r2 = createReading('b', 2, 5, calculateBalancePoint(12.5, 5), () => 0.75);
  const { byIndex, byLength } = buildReadingPoints([r1, r2], 12.5, 12.6);

  assert.equal(byIndex[0].label, '#1');
  assert.equal(byIndex[1].label, '#2');
  assert.ok(byLength[0].l <= byLength[1].l);
  assert.equal(byLength[0].index, 1); // higher S has lower l
  assert.equal(byLength[1].index, 2);
  assert.ok(typeof byIndex[0].deltaFromMeanX === 'number');
});

test('computeResistanceLengthDomains zooms cleanly onto readings and widens in full mode', () => {
  const r1 = createReading('a', 1, 10, 55.6, () => 0.5);
  const r2 = createReading('b', 2, 15, 45.5, () => 0.5);

  const zoomed = computeResistanceLengthDomains([r1, r2], true, 12.5);
  const full = computeResistanceLengthDomains([r1, r2], false, 12.5);

  assert.ok(zoomed.xDomain.max - zoomed.xDomain.min < full.xDomain.max - full.xDomain.min);
  assert.ok(zoomed.yDomain.max - zoomed.yDomain.min < full.yDomain.max - full.yDomain.min);
  assert.ok(zoomed.xDomain.min <= r2.balanceL && zoomed.xDomain.max >= r1.balanceL);
  assert.ok(zoomed.yDomain.min <= r1.knownS && zoomed.yDomain.max >= r2.knownS);
});

test('computeXAxisDomain and computeLengthDomainForX respect zoom toggle', () => {
  const r1 = createReading('a', 1, 10, 55.6, () => 0.5);
  const r2 = createReading('b', 2, 12, 51.0, () => 0.5);

  const xZoom = computeXAxisDomain([r1, r2], 12.5, 12.55, true);
  const xFull = computeXAxisDomain([r1, r2], 12.5, 12.55, false);
  assert.ok(xZoom.max - xZoom.min < xFull.max - xFull.min);
  assert.ok(xZoom.min <= 12.5 && xZoom.max >= 12.55);

  const lZoom = computeLengthDomainForX([r1, r2], true);
  const lFull = computeLengthDomainForX([r1, r2], false);
  assert.ok(lZoom.max - lZoom.min < lFull.max - lFull.min);
  assert.equal(lFull.min, 0);
  assert.equal(lFull.max, 100);
});

test('buildMergedSLData merges curve and recorded rows sorted by length with theory & fit S', () => {
  const r1 = createReading('a', 1, 10, 55.6, () => 0.5);
  const { byLength } = buildReadingPoints([r1], 12.5, 12.6);
  const curve = buildResistanceLengthCurve(12.5, 12.6, 40, 70, 6, 60);
  const merged = buildMergedSLData(curve, byLength, 12.5, 12.6, 60);

  assert.equal(merged.length, curve.length + 1);
  const recRow = merged.find((p) => p.reading?.id === 'a');
  assert.ok(recRow);
  assert.equal(recRow.sRecorded, 10);
  assert.ok(recRow.sTheory !== undefined && recRow.sFit !== undefined);
  for (let i = 1; i < merged.length; i++) {
    assert.ok(merged[i].l >= merged[i - 1].l);
  }
});
