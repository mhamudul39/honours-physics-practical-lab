import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBhLiveState,
  computeBhSummary,
  createBhReading,
  evaluateBranchB,
  getCoreReferenceMetrics,
  makeBhSetupSignature,
  validateBhReading,
} from './bhHysteresis';

test('closed B-H hysteresis branches close symmetrically at saturation and distinguish soft iron vs hard steel', () => {
  const softRef = getCoreReferenceMetrics('soft-iron');
  const hardRef = getCoreReferenceMetrics('hard-steel');

  assert.ok(softRef.remanenceBTesla > 0.8 && softRef.remanenceBTesla < 1.0);
  assert.ok(Math.abs(softRef.coercivityHAm - 120) < 2.0);
  assert.ok(softRef.energyLossJm3 > 400 && softRef.energyLossJm3 < 1000);
  assert.ok(hardRef.energyLossJm3 > softRef.energyLossJm3 * 2);

  // Exact closure at positive and negative saturation tips
  const posUp = evaluateBranchB('soft-iron', 800, 'upper');
  const posDn = evaluateBranchB('soft-iron', 800, 'lower');
  assert.ok(Math.abs(posUp - posDn) < 1e-12);
});

test('AC supply starts Power OFF, hides H/B/Vx/Vy, and blocks recording', () => {
  const liveOff = computeBhLiveState({
    powerOn: false,
    coreId: 'soft-iron',
    integratorId: 'rc-100ms',
    acFreqHz: 50,
    phaseDeg: 90,
  });
  assert.equal(liveOff.hAm, null);
  assert.equal(liveOff.bTesla, null);
  assert.equal(liveOff.vXVolts, null);
  assert.equal(liveOff.vYMv, null);

  const val = validateBhReading(liveOff, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /power|on/i);
});

test('loop points compute Shoelace energy loss, remanence, coercivity, refuse duplicates, and freeze on core change', () => {
  const readings = [];
  const phases = [0, 60, 80, 90, 99, 110, 125, 180, 240, 260, 270, 279, 290, 305];

  for (const phaseDeg of phases) {
    const live = computeBhLiveState({
      powerOn: true,
      coreId: 'soft-iron',
      integratorId: 'rc-100ms',
      acFreqHz: 50,
      phaseDeg,
    });
    const val = validateBhReading(live, readings);
    assert.equal(val.ok, true);
    readings.push(createBhReading(live));
  }

  // Duplicate phase must be refused
  const dupLive = computeBhLiveState({
    powerOn: true,
    coreId: 'soft-iron',
    integratorId: 'rc-100ms',
    acFreqHz: 50,
    phaseDeg: 90,
  });
  const dupVal = validateBhReading(dupLive, readings);
  assert.equal(dupVal.ok, false);
  assert.match(dupVal.reason ?? '', /duplicate/i);

  const sig = makeBhSetupSignature('soft-iron', 'rc-100ms', 50);
  const summary = computeBhSummary(readings, sig);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.distinctReadingsCount, phases.length);
  assert.ok(summary.measuredBrTesla !== null && Math.abs(summary.measuredBrTesla - 0.889) < 0.02);
  assert.ok(summary.measuredHcAm !== null && Math.abs(summary.measuredHcAm - 120) < 10);
  assert.ok(summary.energyLossJm3 !== null && summary.pctErrorLoss !== null && summary.pctErrorLoss < 5);

  // Changing core after recording keeps Result visible and frozen
  const changedSig = makeBhSetupSignature('hard-steel', 'rc-100ms', 50);
  const frozen = computeBhSummary(readings, changedSig);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.energyLossJm3, summary.energyLossJm3);
  assert.equal(frozen.measuredBrTesla, summary.measuredBrTesla);
});

test('B-H curve requires >= 8 points covering both upper descending and lower ascending branches', () => {
  const mk = (phaseDeg: number) =>
    createBhReading(
      computeBhLiveState({
        powerOn: true,
        coreId: 'soft-iron',
        integratorId: 'rc-100ms',
        acFreqHz: 50,
        phaseDeg,
      })
    );
  const sig = makeBhSetupSignature('soft-iron', 'rc-100ms', 50);

  // 7 points across both branches -> still locked (< 8)
  const seven = [0, 60, 90, 120, 180, 270, 300].map(mk);
  const s7 = computeBhSummary(seven, sig);
  assert.equal(s7.isUnlocked, false);
  assert.match(s7.unlockReason ?? '', /8/);

  // 8 points on upper branch only -> still locked (needs lower branch)
  const upperOnly = [10, 30, 50, 70, 90, 110, 130, 150].map(mk);
  const sUpper = computeBhSummary(upperOnly, sig);
  assert.equal(sUpper.isUnlocked, false);
  assert.match(sUpper.unlockReason ?? '', /lower/i);
});
