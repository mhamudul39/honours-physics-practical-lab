import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FE_ACCEPTED_CURIE_C,
  FE_COOLING_STEPS_C,
  FE_HEATING_STEPS_C,
  FE_MIN_READINGS,
  FE_TRUE_CW_CONST_K,
  analyzeFerroelectricReadings,
  isDuplicateFerroReading,
  simulateFerroelectric,
  type FerroPelletSetup,
  type FerroReading,
} from './ferroelectricDielectric';

const DEFAULT_PELLET: FerroPelletSetup = {
  thicknessMm: 1.0,
  diameterMm: 10.0,
};

describe('ferroelectricDielectric (BaTiO3) physics & Curie-Weiss law', () => {
  it('shows a sharp dielectric peak near 120 °C and cooling thermal hysteresis', () => {
    const room = simulateFerroelectric(25, 'heating', DEFAULT_PELLET);
    const peak = simulateFerroelectric(121, 'heating', DEFAULT_PELLET);
    const para = simulateFerroelectric(180, 'heating', DEFAULT_PELLET);
    const coolPeak = simulateFerroelectric(115, 'cooling', DEFAULT_PELLET);

    assert.ok(room.epsilonR > 1400 && room.epsilonR < 2200, `Expected room eps_r ~1780, got ${room.epsilonR}`);
    assert.ok(peak.epsilonR > 8500, `Expected sharp peak > 8500, got ${peak.epsilonR}`);
    assert.ok(para.epsilonR < peak.epsilonR * 0.3);
    assert.ok(coolPeak.epsilonR > 8500, `Expected cooling peak at 115 °C, got ${coolPeak.epsilonR}`);
  });

  it('extracts T_c near 120 °C, positive thermal hysteresis, and Curie-Weiss constant C_cw above T_c', () => {
    const heatRows: FerroReading[] = FE_HEATING_STEPS_C.map((t, idx) => ({
      id: `h-${idx}`,
      setup: DEFAULT_PELLET,
      ...simulateFerroelectric(t, 'heating', DEFAULT_PELLET),
    }));
    const coolRows: FerroReading[] = FE_COOLING_STEPS_C.map((t, idx) => ({
      id: `c-${idx}`,
      setup: DEFAULT_PELLET,
      ...simulateFerroelectric(t, 'cooling', DEFAULT_PELLET),
    }));

    // Locked below 8 points
    const locked = analyzeFerroelectricReadings(
      heatRows.slice(0, FE_MIN_READINGS - 1),
      DEFAULT_PELLET
    );
    assert.equal(locked.ready, false);

    const summary = analyzeFerroelectricReadings([...heatRows, ...coolRows], DEFAULT_PELLET);
    assert.equal(summary.ready, true);
    assert.equal(summary.setupMismatch, false);
    assert.ok(
      Math.abs(summary.measuredCurieC - FE_ACCEPTED_CURIE_C) <= 2.5,
      `Expected T_c near 120 °C, got ${summary.measuredCurieC}`
    );
    assert.ok(summary.percentError < 2.5);
    assert.ok(
      summary.thermalHysteresisC !== null && summary.thermalHysteresisC >= 4,
      `Expected ~6 °C thermal hysteresis, got ${summary.thermalHysteresisC}`
    );
    assert.ok(
      Math.abs(summary.curieWeissConstK - FE_TRUE_CW_CONST_K) / FE_TRUE_CW_CONST_K < 0.05,
      `Expected C_cw near 145000 K, got ${summary.curieWeissConstK}`
    );
    assert.ok(summary.cwRSquared > 0.998, `Expected Curie-Weiss R^2 > 0.998, got ${summary.cwRSquared}`);
    assert.ok(summary.weissTempT0C > 98 && summary.weissTempT0C < 115);
  });

  it('refuses same-phase duplicates while permitting cooling at same T, and detects setup change', () => {
    const r1: FerroReading = {
      id: 'r1',
      setup: DEFAULT_PELLET,
      ...simulateFerroelectric(121, 'heating', DEFAULT_PELLET),
    };
    assert.equal(isDuplicateFerroReading([r1], 'heating', 121), true);
    assert.equal(isDuplicateFerroReading([r1], 'cooling', 121), false);

    const changed = analyzeFerroelectricReadings([r1], { thicknessMm: 1.5, diameterMm: 10.0 });
    assert.equal(changed.setupMismatch, true);
    assert.deepEqual(changed.recordedSetup, DEFAULT_PELLET);
  });
});
