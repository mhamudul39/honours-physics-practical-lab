import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRUE_UNKNOWN_RESISTANCE_OHM,
  calculateBalancePoint,
  calculateUnknownResistance,
  calculateGalvanometerDeflection,
  sampleReadingErrorCm,
  createReading,
  computeExperimentSummary,
  isNearBalance,
} from './meterBridge';

test('calculateBalancePoint computes l = 100 * X / (X + S)', () => {
  assert.equal(calculateBalancePoint(12.5, 12.5), 50);
  assert.equal(Math.round(calculateBalancePoint(12.5, 25) * 100) / 100, 33.33);
  assert.equal(Math.round(calculateBalancePoint(12.5, 5) * 100) / 100, 71.43);
  assert.equal(Math.round(calculateBalancePoint(12.5, 10) * 100) / 100, 55.56);
});

test('calculateUnknownResistance inverts balance point accurately', () => {
  const sValues = [2, 5, 10, 12.5, 20, 35, 50];
  for (const s of sValues) {
    const l = calculateBalancePoint(TRUE_UNKNOWN_RESISTANCE_OHM, s);
    const x = calculateUnknownResistance(s, l);
    assert.ok(
      Math.abs(x - TRUE_UNKNOWN_RESISTANCE_OHM) < 0.001,
      `Expected ~12.5 for S=${s}, got ${x}`
    );
  }
});

test('calculateGalvanometerDeflection returns 0 when key is open or at balance point', () => {
  assert.equal(calculateGalvanometerDeflection(10, 50, false), 0);
  assert.equal(calculateGalvanometerDeflection(50, 50, true), 0);
  assert.equal(calculateGalvanometerDeflection(50.05, 50, true), 0);
  assert.equal(isNearBalance(50.04, 50, true), true);
  assert.equal(isNearBalance(50.04, 50, false), false);
});

test('calculateGalvanometerDeflection deflects left (<0) below balance and right (>0) above balance', () => {
  const left = calculateGalvanometerDeflection(30, 50, true);
  const right = calculateGalvanometerDeflection(70, 50, true);
  assert.ok(left < 0 && left >= -30, `Left deflection out of range: ${left}`);
  assert.ok(right > 0 && right <= 30, `Right deflection out of range: ${right}`);
  assert.equal(Math.abs(left), Math.abs(right));
});

test('sampleReadingErrorCm stays within ±0.1 to ±0.2 cm', () => {
  const samples = [0, 0.25, 0.49, 0.5, 0.75, 0.99];
  for (const v of samples) {
    const err = sampleReadingErrorCm(() => v);
    const mag = Math.abs(err);
    assert.ok(mag >= 0.1 && mag <= 0.2, `Error magnitude out of bounds: ${err}`);
  }
});

test('createReading applies error and keeps l + (100 - l) = 100', () => {
  const seq = [0.8, 0.5]; // positive +0.15 cm
  let idx = 0;
  const reading = createReading('r-1', 1, 12.5, 50.0, () => seq[idx++]);
  assert.equal(reading.knownS, 12.5);
  assert.equal(reading.appliedErrorCm, 0.15);
  assert.equal(reading.balanceL, 50.2);
  assert.equal(reading.complementL, 49.8);
  assert.equal(Math.round((reading.balanceL + reading.complementL) * 10) / 10, 100);
  assert.equal(reading.calculatedX, 12.6);
});

test('computeExperimentSummary handles empty and populated readings', () => {
  const empty = computeExperimentSummary([]);
  assert.equal(empty.count, 0);
  assert.equal(empty.averageX, null);
  assert.equal(empty.percentError, null);

  const summary = computeExperimentSummary(
    [
      {
        id: '1',
        index: 1,
        knownS: 10,
        balanceL: 55.5,
        complementL: 44.5,
        calculatedX: 12.47,
        appliedErrorCm: -0.1,
        recordedAt: '10:00:00',
      },
      {
        id: '2',
        index: 2,
        knownS: 15,
        balanceL: 45.6,
        complementL: 54.4,
        calculatedX: 12.57,
        appliedErrorCm: 0.15,
        recordedAt: '10:01:00',
      },
    ],
    12.5
  );

  assert.equal(summary.count, 2);
  assert.equal(summary.averageX, 12.52);
  assert.equal(summary.percentError, 0.16);
  assert.equal(summary.minX, 12.47);
  assert.equal(summary.maxX, 12.57);
});

test('decomposeResistanceBoxPlugs decomposes every integer 1–50 Ω exactly and flags end-error zone outside 30–70 cm', async () => {
  const { decomposeResistanceBoxPlugs, isBalanceInEndErrorZone } = await import('./meterBridge');
  for (let s = 1; s <= 50; s++) {
    const res = decomposeResistanceBoxPlugs(s);
    assert.equal(res.sumOhm, s, `Plug sum mismatch for S=${s}`);
    assert.ok(res.removedPlugs.length >= 1);
  }
  assert.equal(isBalanceInEndErrorZone(25), true);
  assert.equal(isBalanceInEndErrorZone(75), true);
  assert.equal(isBalanceInEndErrorZone(45), false);
  assert.equal(isBalanceInEndErrorZone(55), false);
});
