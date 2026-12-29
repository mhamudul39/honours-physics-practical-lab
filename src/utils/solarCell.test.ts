import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SOLAR_CELLS,
  SolarReading,
  computeSolarLiveState,
  computeSolarReferenceMetrics,
  computeSolarSummary,
  createSolarReading,
  makeSolarSetupSignature,
  solveSolarOperatingPoint,
  validateSolarReading,
} from './solarCell';

test('solar cell diode model satisfies SC/OC limits and FF = P_max / (V_oc * I_sc)', () => {
  const sc = solveSolarOperatingPoint('mono-si', 1000, 0);
  assert.equal(sc.voltageV, 0);
  assert.ok(Math.abs(sc.currentMa - SOLAR_CELLS['mono-si'].isc1000Ma) < 1e-6);

  const oc = solveSolarOperatingPoint('mono-si', 1000, null);
  assert.equal(oc.currentMa, 0);
  assert.ok(Math.abs(oc.voltageV - SOLAR_CELLS['mono-si'].voc1000V) < 1e-6);

  const knee = solveSolarOperatingPoint('mono-si', 1000, 1.3);
  assert.ok(knee.voltageV > 0.45 && knee.voltageV < 0.6);
  assert.ok(knee.currentMa > 300 && knee.currentMa < 420);
  assert.ok(Math.abs(knee.powerMw - knee.voltageV * knee.currentMa) < 1e-6);

  const ref = computeSolarReferenceMetrics('mono-si', 'lamp-20cm');
  assert.ok(ref.fillFactor > 0.7 && ref.fillFactor < 0.85);
  assert.ok(ref.efficiencyPct > 14 && ref.efficiencyPct < 20);
});

test('illumination lamp starts Power OFF, hides V/I/P, and refuses recording', () => {
  const off = computeSolarLiveState({
    powerOn: false,
    cellId: 'mono-si',
    lampId: 'lamp-20cm',
    rLoadOhm: 1.3,
  });
  assert.equal(off.voltageV, null);
  assert.equal(off.currentMa, null);
  assert.equal(off.powerMw, null);

  const val = validateSolarReading(off, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /lamp|on/i);
});

test('recording SC, knee, and OC points unlocks exact FF and efficiency, refuses duplicates, and freezes on setup change', () => {
  const sig = makeSolarSetupSignature('mono-si', 'lamp-20cm');
  const loads: Array<number | null> = [0, 1.0, 1.3, 2.0, null];
  const readings: SolarReading[] = [];

  for (const rLoadOhm of loads) {
    const live = computeSolarLiveState({
      powerOn: true,
      cellId: 'mono-si',
      lampId: 'lamp-20cm',
      rLoadOhm,
    });
    assert.equal(validateSolarReading(live, readings).ok, true);
    readings.push(createSolarReading(live));
  }

  // Duplicate load must be refused
  const dupLive = computeSolarLiveState({
    powerOn: true,
    cellId: 'mono-si',
    lampId: 'lamp-20cm',
    rLoadOhm: 1.3,
  });
  const dupVal = validateSolarReading(dupLive, readings);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /duplicate/i);

  const summary = computeSolarSummary(readings, sig);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.distinctReadingsCount, 5);
  assert.ok(summary.vocV !== null && Math.abs(summary.vocV - 0.61) < 0.005);
  assert.ok(summary.iscMa !== null && Math.abs(summary.iscMa - 420) < 0.5);
  assert.ok(summary.fillFactor !== null && summary.fillFactor > 0.72);
  assert.ok(summary.efficiencyPct !== null && summary.efficiencyPct > 15);
  assert.ok(summary.pctErrorFF !== null && summary.pctErrorFF < 3);

  // Setup change freezes summary
  const changedSig = makeSolarSetupSignature('poly-si', 'lamp-26cm');
  const frozen = computeSolarSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.fillFactor, summary.fillFactor);
  assert.equal(frozen.efficiencyPct, summary.efficiencyPct);
});
