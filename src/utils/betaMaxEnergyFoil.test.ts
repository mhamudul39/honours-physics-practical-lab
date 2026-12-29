import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BetaFoilReading,
  BetaFoilSetup,
  computeBetaFoilLiveState,
  computeBetaFoilSummary,
  computeEmaxFromRangeFeather,
  createBetaFoilReading,
  validateBetaFoilReading,
} from './betaMaxEnergyFoil';

const DEFAULT_SETUP: BetaFoilSetup = {
  sourceId: 'p32-a',
  gateTimeS: 60,
};

test('Beta foil bench starts EHT OFF with zero counts and refuses recording', () => {
  const liveOff = computeBetaFoilLiveState({
    hvOn: false,
    setup: DEFAULT_SETUP,
    sourceIn: true,
    thicknessMgCm2: 150,
  });
  assert.equal(liveOff.counts, 0);
  assert.equal(liveOff.totalRateCpm, 0);

  const check = validateBetaFoilReading(liveOff, []);
  assert.equal(check.ok, false);
  assert.match(check.reason ?? '', /EHT|ON/i);
});

test('Feather range-energy relation reproduces exact P-32 energy from reference range', () => {
  const emax = computeEmaxFromRangeFeather(793.8);
  assert.ok(Math.abs(emax - 1.71) < 0.001);
});

test('recording background plus Al foil stack recovers P-32 range (~794 mg/cm^2) and E_max (~1.71 MeV) within 1%', () => {
  const readings: BetaFoilReading[] = [];

  // Background reading
  const bgLive = computeBetaFoilLiveState({
    hvOn: true,
    setup: DEFAULT_SETUP,
    sourceIn: false,
    thicknessMgCm2: 0,
  });
  assert.equal(validateBetaFoilReading(bgLive, readings).ok, true);
  readings.push(createBetaFoilReading(bgLive));

  // Foil thickness sweep including one point past range (900 mg/cm^2)
  for (const x of [0, 150, 300, 450, 600, 900]) {
    const live = computeBetaFoilLiveState({
      hvOn: true,
      setup: DEFAULT_SETUP,
      sourceIn: true,
      thicknessMgCm2: x,
    });
    assert.equal(validateBetaFoilReading(live, readings).ok, true);
    readings.push(createBetaFoilReading(live));
  }

  const summary = computeBetaFoilSummary(readings, DEFAULT_SETUP);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.totalReadings, 7);
  assert.equal(summary.activeBetaReadings.length, 5); // 900 mg/cm^2 is at background floor
  assert.ok(summary.measuredRangeMgCm2 !== null);
  assert.ok(Math.abs(summary.measuredRangeMgCm2 - 793.8) < 8);
  assert.ok(summary.measuredEmaxMeV !== null);
  assert.ok(Math.abs(summary.measuredEmaxMeV - 1.71) < 0.02);
  assert.ok(summary.emaxPctError !== null && summary.emaxPctError < 1.2);

  // Displayed values reproduce Feather formula exactly
  const reproducedEmax = Math.round(((summary.measuredRangeMgCm2 + 133) / 542) * 1000) / 1000;
  assert.equal(summary.measuredEmaxMeV, reproducedEmax);
});

test('duplicate foil thickness is refused and changing source keeps result visible and frozen', () => {
  const readings: BetaFoilReading[] = [];
  readings.push(
    createBetaFoilReading(
      computeBetaFoilLiveState({ hvOn: true, setup: DEFAULT_SETUP, sourceIn: false, thicknessMgCm2: 0 })
    )
  );
  for (const x of [0, 150, 300, 450]) {
    readings.push(
      createBetaFoilReading(
        computeBetaFoilLiveState({ hvOn: true, setup: DEFAULT_SETUP, sourceIn: true, thicknessMgCm2: x })
      )
    );
  }

  const dupLive = computeBetaFoilLiveState({
    hvOn: true,
    setup: DEFAULT_SETUP,
    sourceIn: true,
    thicknessMgCm2: 300,
  });
  const dupCheck = validateBetaFoilReading(dupLive, readings);
  assert.equal(dupCheck.ok, false);
  assert.match(dupCheck.reason ?? '', /Duplicate/i);

  const changedSetup: BetaFoilSetup = { sourceId: 'sr90-b', gateTimeS: 60 };
  const frozen = computeBetaFoilSummary(readings, changedSetup);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.recordedSetup?.sourceId, 'p32-a');

  const mismatchLive = computeBetaFoilLiveState({
    hvOn: true,
    setup: changedSetup,
    sourceIn: true,
    thicknessMgCm2: 600,
  });
  assert.equal(validateBetaFoilReading(mismatchLive, readings).ok, false);
});
