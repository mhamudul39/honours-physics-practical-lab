import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GE_ACCEPTED_BAND_GAP_EV,
  GE_MIN_READINGS,
  analyzeGeBandGap,
  computeValdesG7,
  isDuplicateGeTemp,
  simulateGeFourProbe,
  type GeFourProbeReading,
  type GeFourProbeSetup,
} from './fourProbeGermanium';

const DEFAULT_SETUP: GeFourProbeSetup = {
  probeSpacingCm: 0.2,
  thicknessCm: 0.05,
  currentMa: 2.0,
};

describe('fourProbeGermanium physics & Arrhenius regression', () => {
  it('computes accurate Valdes G_7(W/s) thin-wafer and thick-wafer limits', () => {
    const g7Thin = computeValdesG7(0.05, 0.2); // W/s = 0.25, (2s/W)ln2 = 5.5452
    assert.ok(Math.abs(g7Thin - 5.5452) < 0.02, `Expected ~5.5452, got ${g7Thin}`);

    const g7Thick = computeValdesG7(2.0, 0.2); // W/s = 10 -> approaches 1.0
    assert.ok(Math.abs(g7Thick - 1.0) < 0.01, `Expected ~1.0, got ${g7Thick}`);
  });

  it('shows resistivity falling and conductivity rising smoothly with temperature', () => {
    const r25 = simulateGeFourProbe(25, DEFAULT_SETUP);
    const r85 = simulateGeFourProbe(85, DEFAULT_SETUP);
    const r145 = simulateGeFourProbe(145, DEFAULT_SETUP);

    assert.ok(r25.rhoOhmCm > 40 && r25.rhoOhmCm < 52, `Room-temp Ge rho expected ~46 Ω·cm, got ${r25.rhoOhmCm}`);
    assert.ok(r25.rhoOhmCm > r85.rhoOhmCm && r85.rhoOhmCm > r145.rhoOhmCm);
    assert.ok(r25.sigmaSPerCm < r85.sigmaSPerCm && r85.sigmaSPerCm < r145.sigmaSPerCm);
    assert.ok(r25.voltageMv > r85.voltageMv && r85.voltageMv > r145.voltageMv);
  });

  it('recovers Germanium band gap near 0.66 eV from 5+ temperatures and locks below 5', () => {
    const temps = [25, 50, 75, 100, 125, 145];
    const readings: GeFourProbeReading[] = temps.map((t, i) => ({
      id: `r-${i}`,
      setup: DEFAULT_SETUP,
      ...simulateGeFourProbe(t, DEFAULT_SETUP),
    }));

    const lockedSummary = analyzeGeBandGap(readings.slice(0, GE_MIN_READINGS - 1), DEFAULT_SETUP);
    assert.equal(lockedSummary.ready, false);

    const summary = analyzeGeBandGap(readings, DEFAULT_SETUP);
    assert.equal(summary.ready, true);
    assert.equal(summary.setupMismatch, false);
    assert.ok(summary.slopeK < -3.5 && summary.slopeK > -4.2, `Expected slope ~ -3.84 K, got ${summary.slopeK}`);
    assert.ok(summary.rSquared > 0.999, `Expected R^2 > 0.999, got ${summary.rSquared}`);
    assert.ok(
      Math.abs(summary.bandGapEv - GE_ACCEPTED_BAND_GAP_EV) < 0.02,
      `Expected E_g near 0.66 eV, got ${summary.bandGapEv}`
    );
    assert.ok(summary.percentError < 2.0, `Expected % error < 2%, got ${summary.percentError}`);
  });

  it('rejects duplicate temperatures within 1 °C and detects setup changes', () => {
    const r1: GeFourProbeReading = {
      id: 'r1',
      setup: DEFAULT_SETUP,
      ...simulateGeFourProbe(65, DEFAULT_SETUP),
    };
    assert.equal(isDuplicateGeTemp([r1], 65), true);
    assert.equal(isDuplicateGeTemp([r1], 65.6), true);
    assert.equal(isDuplicateGeTemp([r1], 68), false);

    const modifiedSetup: GeFourProbeSetup = { ...DEFAULT_SETUP, thicknessCm: 0.1 };
    const summary = analyzeGeBandGap([r1], modifiedSetup);
    assert.equal(summary.setupMismatch, true);
    assert.deepEqual(summary.recordedSetup, DEFAULT_SETUP);
  });
});
