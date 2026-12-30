import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CURIE_MATERIALS,
  CURIE_MIN_READINGS,
  analyzeCurieReadings,
  isDuplicateCurieReading,
  simulateCurieMeasurement,
  type CurieReading,
} from './ferromagneticCurie';

describe('ferromagneticCurie physics & transition extraction', () => {
  it('models high EMF below T_c and sharp drop to small paramagnetic baseline above T_c', () => {
    const low = simulateCurieMeasurement('nickel', 60, 'heating');
    const mid = simulateCurieMeasurement('nickel', 359, 'heating');
    const high = simulateCurieMeasurement('nickel', 430, 'heating');

    assert.ok(low.inducedEmfMv > 130, `Expected high EMF below T_c, got ${low.inducedEmfMv}`);
    assert.ok(mid.inducedEmfMv < low.inducedEmfMv * 0.7 && mid.inducedEmfMv > high.inducedEmfMv * 2);
    assert.ok(high.inducedEmfMv < 14, `Expected small baseline above T_c, got ${high.inducedEmfMv}`);
  });

  it('extracts Nickel, Ferrite, and Monel Curie temperatures accurately and locks below 8 points', () => {
    for (const matId of ['nickel', 'ferrite-mnzn', 'monel-alloy'] as const) {
      const spec = CURIE_MATERIALS[matId];
      const heatingReadings: CurieReading[] = spec.quickStepsC.map((t, idx) => ({
        id: `${matId}-h-${idx}`,
        ...simulateCurieMeasurement(matId, t, 'heating'),
      }));
      const coolingReadings: CurieReading[] = spec.coolingStepsC.map((t, idx) => ({
        id: `${matId}-c-${idx}`,
        ...simulateCurieMeasurement(matId, t, 'cooling'),
      }));

      // Locked when < 8 readings
      const locked = analyzeCurieReadings(
        heatingReadings.slice(0, CURIE_MIN_READINGS - 1),
        matId
      );
      assert.equal(locked.ready, false);

      // Unlocked with heating + cooling readings
      const full = analyzeCurieReadings([...heatingReadings, ...coolingReadings], matId);
      assert.equal(full.ready, true);
      assert.equal(full.setupMismatch, false);
      assert.ok(
        Math.abs(full.measuredCurieC - spec.acceptedCurieC) < 8,
        `${matId}: expected T_c near ${spec.acceptedCurieC} °C, got ${full.measuredCurieC.toFixed(1)} °C`
      );
      assert.ok(full.percentError < 4.5, `${matId}: expected % error < 4.5%, got ${full.percentError.toFixed(2)}%`);
      assert.ok(full.coolingCurieC !== null, `${matId}: expected cooling T_c estimate`);
    }
  });

  it('allows cooling reading at same temperature as heating while rejecting same-phase duplicates', () => {
    const h1: CurieReading = {
      id: 'h1',
      ...simulateCurieMeasurement('nickel', 360, 'heating'),
    };
    assert.equal(isDuplicateCurieReading([h1], 'heating', 360), true);
    assert.equal(isDuplicateCurieReading([h1], 'heating', 361.2), true);
    assert.equal(isDuplicateCurieReading([h1], 'cooling', 360), false);
  });

  it('detects material change as setup mismatch while preserving recorded material', () => {
    const h1: CurieReading = {
      id: 'h1',
      ...simulateCurieMeasurement('nickel', 200, 'heating'),
    };
    const summary = analyzeCurieReadings([h1], 'ferrite-mnzn');
    assert.equal(summary.setupMismatch, true);
    assert.equal(summary.recordedMaterialId, 'nickel');
  });
});
