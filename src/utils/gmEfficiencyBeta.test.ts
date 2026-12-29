import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BQ_PER_MICROCURIE,
  GM_BETA_WINDOW_RADIUS_CM,
  GmBetaReading,
  GmBetaSetup,
  computeGmBetaLiveState,
  computeGmBetaSummary,
  computeSolidAngleFraction,
  createGmBetaReading,
  validateGmBetaReading,
} from './gmEfficiencyBeta';

const DEFAULT_SETUP: GmBetaSetup = {
  sourceId: 'sr90-a',
  activityMicroCi: 1.0,
  gateTimeS: 60,
};

test('G-M beta efficiency bench starts Power OFF with zero counts and refuses recording', () => {
  const liveOff = computeGmBetaLiveState({
    hvOn: false,
    setup: DEFAULT_SETUP,
    sourceIn: true,
    distanceCm: 6,
  });
  assert.equal(liveOff.counts, 0);
  assert.equal(liveOff.totalRateCps, 0);

  const check = validateGmBetaReading(liveOff, []);
  assert.equal(check.ok, false);
  assert.match(check.reason ?? '', /EHT|ON/i);
});

test('solid-angle fraction matches exact circular aperture geometry and approaches a^2/(4 d^2)', () => {
  const d = 10;
  const exact = computeSolidAngleFraction(d, GM_BETA_WINDOW_RADIUS_CM);
  const smallAngle = (GM_BETA_WINDOW_RADIUS_CM * GM_BETA_WINDOW_RADIUS_CM) / (4 * d * d);
  assert.ok(exact > 0 && exact < smallAngle);
  assert.ok(Math.abs(exact - smallAngle) / smallAngle < 0.02);
});

test('recording background plus 3+ distances recovers reference intrinsic efficiency within 1% and reproduces formulas exactly', () => {
  const readings: GmBetaReading[] = [];

  // Background reading (Source OUT)
  const bgLive = computeGmBetaLiveState({
    hvOn: true,
    setup: DEFAULT_SETUP,
    sourceIn: false,
    distanceCm: 6,
  });
  assert.equal(validateGmBetaReading(bgLive, readings).ok, true);
  readings.push(createGmBetaReading(bgLive));

  // Four distinct source distances
  for (const d of [5, 8, 10, 15]) {
    const live = computeGmBetaLiveState({
      hvOn: true,
      setup: DEFAULT_SETUP,
      sourceIn: true,
      distanceCm: d,
    });
    assert.equal(validateGmBetaReading(live, readings).ok, true);
    readings.push(createGmBetaReading(live));
  }

  const summary = computeGmBetaSummary(readings, DEFAULT_SETUP);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.totalReadings, 5);
  assert.equal(summary.emissionRateBq, BQ_PER_MICROCURIE);
  assert.ok(summary.meanIntrinsicEffPct !== null);
  assert.ok(Math.abs(summary.meanIntrinsicEffPct - 68.0) < 0.8);
  assert.ok(summary.pctError !== null && summary.pctError < 1.2);
  assert.ok(summary.fitR2 !== null && summary.fitR2 > 0.998);

  // Exact reproduction check for first source row
  const row0 = summary.sourceReadings[0];
  const expectedNet = Math.round((row0.totalRateCps - summary.meanBgRateCps!) * 100) / 100;
  assert.equal(row0.netRateCps, expectedNet);
  const expectedEff = Math.round((row0.netRateCps / row0.incidentRateBq) * 10000) / 100;
  assert.equal(row0.intrinsicEfficiencyPct, expectedEff);
});

test('duplicate distance is refused and setup change keeps result visible and frozen', () => {
  const readings: GmBetaReading[] = [];
  readings.push(
    createGmBetaReading(
      computeGmBetaLiveState({ hvOn: true, setup: DEFAULT_SETUP, sourceIn: false, distanceCm: 5 })
    )
  );
  for (const d of [5, 8, 12]) {
    readings.push(
      createGmBetaReading(
        computeGmBetaLiveState({ hvOn: true, setup: DEFAULT_SETUP, sourceIn: true, distanceCm: d })
      )
    );
  }

  // Duplicate distance refused
  const dupLive = computeGmBetaLiveState({
    hvOn: true,
    setup: DEFAULT_SETUP,
    sourceIn: true,
    distanceCm: 8,
  });
  const dupCheck = validateGmBetaReading(dupLive, readings);
  assert.equal(dupCheck.ok, false);
  assert.match(dupCheck.reason ?? '', /Duplicate/i);

  // Changing activity keeps summary unlocked & frozen with setupMismatch = true
  const changedSetup: GmBetaSetup = { ...DEFAULT_SETUP, activityMicroCi: 2.0 };
  const frozenSummary = computeGmBetaSummary(readings, changedSetup);
  assert.equal(frozenSummary.setupMismatch, true);
  assert.equal(frozenSummary.isUnlocked, true);
  assert.equal(frozenSummary.recordedSetup?.activityMicroCi, 1.0);

  const mismatchLive = computeGmBetaLiveState({
    hvOn: true,
    setup: changedSetup,
    sourceIn: true,
    distanceCm: 15,
  });
  assert.equal(validateGmBetaReading(mismatchLive, readings).ok, false);
});
