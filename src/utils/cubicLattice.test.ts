import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CubicReading,
  computeCubicLiveState,
  computeCubicMetrics,
  computeCubicSummary,
  computeLatticeParameterA,
  createCubicReading,
  makeCubicSetupSignature,
  validateCubicReading,
} from './cubicLattice';

test('SC, BCC, and FCC hard-sphere relations reproduce exact a(r), APF, and copper density', () => {
  assert.ok(Math.abs(computeLatticeParameterA('SC', 1.5) - 3.0) < 1e-9);
  assert.ok(Math.abs(computeLatticeParameterA('BCC', 1.5) - 6 / Math.sqrt(3)) < 1e-9);
  assert.ok(Math.abs(computeLatticeParameterA('FCC', 1.278) - 3.61473) < 1e-4);

  const cu = computeCubicMetrics('FCC', 1.278, 63.546);
  assert.ok(Math.abs(cu.densityGcm3 - 8.94) < 0.05);
  assert.ok(Math.abs(cu.apf - 0.7405) < 0.001);

  const fe = computeCubicMetrics('BCC', 1.241, 55.845);
  assert.ok(Math.abs(fe.densityGcm3 - 7.87) < 0.05);
  assert.ok(Math.abs(fe.apf - 0.6802) < 0.001);

  const po = computeCubicMetrics('SC', 1.68, 209.0);
  assert.ok(Math.abs(po.apf - 0.5236) < 0.001);
});

test('crystal analyzer starts Power OFF, hides lattice/density values, and refuses recording', () => {
  const off = computeCubicLiveState({
    powerOn: false,
    structureId: 'FCC',
    presetId: 'cu-fcc',
    molarMassGmol: 63.546,
    radiusA: 1.278,
  });
  assert.equal(off.aAngstrom, null);
  assert.equal(off.densityGcm3, null);
  assert.equal(validateCubicReading(off, []).ok, false);
});

test('recording >= 3 radii recovers exact Z = 4 and APF = 0.7405 from ρ vs 1/a^3 fit, refuses duplicates, and freezes on structure change', () => {
  const sig = makeCubicSetupSignature('FCC', 63.546);
  const radii = [1.15, 1.278, 1.45, 1.65];
  const readings: CubicReading[] = [];

  for (const radiusA of radii) {
    const live = computeCubicLiveState({
      powerOn: true,
      structureId: 'FCC',
      presetId: 'cu-fcc',
      molarMassGmol: 63.546,
      radiusA,
    });
    assert.equal(validateCubicReading(live, readings).ok, true);
    readings.push(createCubicReading(live));
  }

  // Duplicate radius refused
  const dup = computeCubicLiveState({
    powerOn: true,
    structureId: 'FCC',
    presetId: 'cu-fcc',
    molarMassGmol: 63.546,
    radiusA: 1.278,
  });
  assert.equal(validateCubicReading(dup, readings).ok, false);

  const summary = computeCubicSummary(readings, sig);
  assert.equal(summary.isUnlocked, true);
  assert.ok(summary.recoveredZ !== null && Math.abs(summary.recoveredZ - 4.0) < 0.02);
  assert.ok(summary.meanApf !== null && Math.abs(summary.meanApf - 0.7405) < 0.002);
  assert.ok(summary.pctErrorSlope !== null && summary.pctErrorSlope < 0.5);

  // Structure change freezes summary
  const changedSig = makeCubicSetupSignature('BCC', 55.845);
  const frozen = computeCubicSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.recoveredZ, summary.recoveredZ);
});
