import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXACT_SLOPE_AT_T2,
  TRUE_K_WMK,
  calculateCoolingTemperatureC,
  calculateThermalConductivityK,
  createLeesReading,
  computeLeesSummary,
  deduplicateCoolingReadings,
  estimateCoolingSlopeCPerSec,
} from './leesDisc';

test('exact slope at T2 yields TRUE_K = 0.16 W/(m·K)', () => {
  const k = calculateThermalConductivityK(EXACT_SLOPE_AT_T2);
  assert.ok(Math.abs(k - TRUE_K_WMK) < 0.001, `Expected K=0.16, got ${k}`);
});

test('cooling curve monotonically decreases from 82 C toward room temperature', () => {
  const t0 = calculateCoolingTemperatureC(0);
  const t120 = calculateCoolingTemperatureC(120);
  const t360 = calculateCoolingTemperatureC(360);
  assert.equal(Math.round(t0), 82);
  assert.ok(t120 < t0 && t360 < t120 && t360 > 26);
});

test('computeLeesSummary calculates slope and K close to 0.16 W/(m·K)', () => {
  const times = [180, 240, 300, 360, 420];
  const readings = times.map((time, idx) =>
    createLeesReading(`l-${idx}`, idx + 1, time, calculateCoolingTemperatureC(time), () => 0.5)
  );
  const summary = computeLeesSummary(readings, TRUE_K_WMK);
  assert.equal(summary.count, 5);
  assert.equal(summary.uniqueTimeCount, 5);
  assert.ok(summary.calculatedK !== null && summary.percentError !== null);
  assert.ok(summary.percentError < 15, `Unexpected K error: ${summary.percentError}%`);
});

test('duplicate timestamps are deduplicated so repeated times do not double-weight cooling slope', () => {
  const base = [
    { id: '1', index: 1, timeSec: 100, temperatureC: 76.0, errorC: 0 },
    { id: '2', index: 2, timeSec: 200, temperatureC: 72.0, errorC: 0 },
    { id: '3', index: 3, timeSec: 300, temperatureC: 68.0, errorC: 0 },
  ];
  const withManyDuplicates = [
    ...base,
    { id: '4', index: 4, timeSec: 100, temperatureC: 76.0, errorC: 0 },
    { id: '5', index: 5, timeSec: 100, temperatureC: 76.0, errorC: 0 },
    { id: '6', index: 6, timeSec: 100, temperatureC: 76.0, errorC: 0 },
  ];
  const dedup = deduplicateCoolingReadings(withManyDuplicates);
  assert.equal(dedup.length, 3);
  const slopeBase = estimateCoolingSlopeCPerSec(base);
  const slopeDup = estimateCoolingSlopeCPerSec(withManyDuplicates);
  assert.ok(slopeBase !== null && slopeDup !== null);
  assert.ok(Math.abs(slopeBase - slopeDup) < 1e-10);
});
