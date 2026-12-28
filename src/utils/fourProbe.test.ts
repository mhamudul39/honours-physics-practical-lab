import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WAFER_SAMPLES,
  computeFourProbeLiveState,
  computeFourProbeSummary,
  computeThicknessCorrectionFactor,
  createFourProbeReading,
  makeFourProbeSetupSignature,
  validateFourProbeReading,
} from './fourProbe';

test('Valdes thickness correction approaches pi/ln(2) thin-wafer limit and 1.0 bulk limit', () => {
  // Thin wafer: W = 0.50 mm (0.05 cm), s = 0.20 cm -> W/s = 0.25
  const thin = computeThicknessCorrectionFactor(0.5, 0.2);
  assert.ok(Math.abs(thin.wOverS - 0.25) < 1e-9);
  const effectiveFactor = 2 * Math.PI * 0.2 * thin.correctionFactor;
  const thinSheetAsymptote = (Math.PI / Math.LN2) * 0.05;
  assert.ok(
    Math.abs(effectiveFactor - thinSheetAsymptote) < 0.0005,
    `Expected ${effectiveFactor} near thin-sheet limit ${thinSheetAsymptote}`
  );

  // Thick bulk sample: W = 10.0 mm (1.0 cm), s = 0.10 cm -> W/s = 10 -> F(W/s) ~ 1.000
  const bulk = computeThicknessCorrectionFactor(10.0, 0.1);
  assert.ok(bulk.correctionFactor > 0.998 && bulk.correctionFactor <= 1.0);
});

test('Constant current supply starts Power OFF, hides voltage, and blocks recording', () => {
  const liveOff = computeFourProbeLiveState({
    powerOn: false,
    sampleId: 'si-n',
    probeSpacingCm: 0.2,
    thicknessMm: 0.5,
    currentMa: 5.0,
  });
  assert.equal(liveOff.voltageMv, null);
  const val = validateFourProbeReading(liveOff, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /power|on/i);
});

test('duplicates are refused, 3 distinct currents unlock resistivity & conductivity, and setup change keeps Result frozen', () => {
  const readings = [];
  const currents = [2.0, 6.0, 10.0];

  for (const currentMa of currents) {
    const live = computeFourProbeLiveState({
      powerOn: true,
      sampleId: 'si-n',
      probeSpacingCm: 0.2,
      thicknessMm: 0.5,
      currentMa,
    });
    assert.ok(live.voltageMv !== null && live.voltageMv > 0);
    const val = validateFourProbeReading(live, readings);
    assert.equal(val.ok, true);
    readings.push(createFourProbeReading(live));
  }

  // Duplicate current must be refused
  const dupLive = computeFourProbeLiveState({
    powerOn: true,
    sampleId: 'si-n',
    probeSpacingCm: 0.2,
    thicknessMm: 0.5,
    currentMa: 6.0,
  });
  const dupVal = validateFourProbeReading(dupLive, readings);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /duplicate/i);

  const recordedSig = makeFourProbeSetupSignature('si-n', 0.2, 0.5);
  const summary = computeFourProbeSummary(readings, recordedSig);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.distinctReadingsCount, 3);
  assert.ok(summary.slopeOhm !== null && summary.slopeOhm > 0);
  assert.ok(summary.rhoFromSlopeOhmCm !== null);
  assert.ok(summary.conductivitySCm !== null);
  assert.ok(
    Math.abs(summary.rhoFromSlopeOhmCm! - WAFER_SAMPLES['si-n'].referenceRhoOhmCm) < 0.05
  );
  assert.ok(
    Math.abs(summary.conductivitySCm! - 1 / summary.rhoFromSlopeOhmCm!) < 1e-9
  );
  assert.ok(summary.pctError !== null && summary.pctError < 1.0);

  // Changing wafer sample or thickness after recording freezes Result visibly
  const changedSig = makeFourProbeSetupSignature('ge-n', 0.2, 1.0);
  const frozen = computeFourProbeSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.rhoFromSlopeOhmCm, summary.rhoFromSlopeOhmCm);
  assert.equal(frozen.conductivitySCm, summary.conductivitySCm);
});
