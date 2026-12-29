import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DielectricReading,
  EPSILON_0_F_PER_M,
  PLATE_PRESETS,
  computeDielectricLiveState,
  computeDielectricSummary,
  computeTheoreticalCapacitancePf,
  createDielectricReading,
  makeDielectricSetupSignature,
  validateCaptureStep,
  validatePairedRow,
} from './dielectricCapacitor';

test('parallel plate capacitance obeys C = K * epsilon_0 * A / d and distinguishes dielectric materials', () => {
  const plate = PLATE_PRESETS['d-12cm'];
  const cAir2mm = computeTheoreticalCapacitancePf('d-12cm', 2.0, 1.0);
  const expected = ((EPSILON_0_F_PER_M * plate.areaM2) / 0.002) * 1e12;
  assert.ok(Math.abs(cAir2mm - expected) < 1e-6);

  const cAir4mm = computeTheoreticalCapacitancePf('d-12cm', 4.0, 1.0);
  assert.ok(Math.abs(cAir2mm / cAir4mm - 2.0) < 1e-9);

  const cBakelite = computeTheoreticalCapacitancePf('d-12cm', 2.0, 4.8);
  const cGlass = computeTheoreticalCapacitancePf('d-12cm', 2.0, 6.5);
  assert.ok(cGlass > cBakelite && cBakelite > cAir2mm * 4);
});

test('LCR meter starts Power OFF, hides capacitance reading, and refuses capture or recording', () => {
  const liveOff = computeDielectricLiveState({
    powerOn: false,
    materialId: 'bakelite',
    plateId: 'd-12cm',
    slabInserted: false,
    dMm: 2.0,
  });
  assert.equal(liveOff.measuredCapacitancePf, null);

  const airVal = validateCaptureStep(liveOff, 'air', []);
  assert.equal(airVal.ok, false);
  assert.match(airVal.reason ?? '', /power|on/i);

  const rowVal = validatePairedRow({
    live: liveOff,
    stagedAir: null,
    stagedDielectric: null,
    existing: [],
  });
  assert.equal(rowVal.ok, false);
  assert.match(rowVal.reason ?? '', /power|on/i);
});

test('paired (C0, C) capture computes exact K = C/C0 and C vs 1/d slope ratio, refuses duplicates, and freezes on setup change', () => {
  const sig = makeDielectricSetupSignature('bakelite', 'd-12cm');
  const separations = [1.5, 2.0, 3.0, 4.0];
  const readings: DielectricReading[] = [];

  for (const dMm of separations) {
    const liveAir = computeDielectricLiveState({
      powerOn: true,
      materialId: 'bakelite',
      plateId: 'd-12cm',
      slabInserted: false,
      dMm,
    });
    assert.equal(validateCaptureStep(liveAir, 'air', readings).ok, true);
    assert.equal(validateCaptureStep(liveAir, 'dielectric', readings).ok, false);

    const stagedAir = {
      dMm,
      setupSignature: sig,
      capacitancePf: liveAir.measuredCapacitancePf!,
    };

    // Trying to add row before capturing dielectric must be refused
    const incomplete = validatePairedRow({
      live: liveAir,
      stagedAir,
      stagedDielectric: null,
      existing: readings,
    });
    assert.equal(incomplete.ok, false);

    const liveSlab = computeDielectricLiveState({
      powerOn: true,
      materialId: 'bakelite',
      plateId: 'd-12cm',
      slabInserted: true,
      dMm,
    });
    assert.equal(validateCaptureStep(liveSlab, 'dielectric', readings).ok, true);

    const stagedDielectric = {
      dMm,
      setupSignature: sig,
      capacitancePf: liveSlab.measuredCapacitancePf!,
    };

    const ready = validatePairedRow({
      live: liveSlab,
      stagedAir,
      stagedDielectric,
      existing: readings,
    });
    assert.equal(ready.ok, true);

    readings.push(
      createDielectricReading({
        materialId: 'bakelite',
        plateId: 'd-12cm',
        dMm,
        c0Pf: stagedAir.capacitancePf,
        cPf: stagedDielectric.capacitancePf,
      })
    );
  }

  // Duplicate plate separation d = 2.0 mm must be refused
  const dupLive = computeDielectricLiveState({
    powerOn: true,
    materialId: 'bakelite',
    plateId: 'd-12cm',
    slabInserted: true,
    dMm: 2.0,
  });
  const dupVal = validatePairedRow({
    live: dupLive,
    stagedAir: { dMm: 2.0, setupSignature: sig, capacitancePf: 50.07 },
    stagedDielectric: { dMm: 2.0, setupSignature: sig, capacitancePf: 240.34 },
    existing: readings,
  });
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /duplicate/i);

  const summary = computeDielectricSummary(readings, sig);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.distinctReadingsCount, 4);
  assert.ok(summary.meanK !== null && Math.abs(summary.meanK - 4.8) < 0.05);
  assert.ok(summary.slopeRatioK !== null && Math.abs(summary.slopeRatioK - 4.8) < 0.05);
  assert.ok(summary.pctErrorMeanK !== null && summary.pctErrorMeanK < 1.0);
  assert.equal(summary.closestReferenceMatch?.material, 'Bakelite (Phenolic)');

  // Changing slab material after recording keeps Result visible and frozen
  const changedSig = makeDielectricSetupSignature('glass', 'd-12cm');
  const frozen = computeDielectricSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.meanK, summary.meanK);
  assert.equal(frozen.slopeRatioK, summary.slopeRatioK);
});
