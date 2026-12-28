import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GM_TUBES,
  GmReading,
  computeGmLiveState,
  computeGmSummary,
  computeGmTrueRateCpm,
  createGmReading,
  validateGmReading,
} from './gmCounterPlateau';

test('GM Counter starts with HV OFF, zero counts, and refuses OFF readings', () => {
  const live = computeGmLiveState({
    hvOn: false,
    tubeId: 'gm-tube-a',
    sourceIn: true,
    voltageV: 480,
    gateTimeS: 60,
  });
  assert.equal(live.counts, 0);
  assert.equal(live.totalRateCpm, 0);
  const v = validateGmReading(live, []);
  assert.equal(v.ok, false);
  assert.match(v.reason ?? '', /ON/i);
});

test('GM Tube characteristic exhibits zero below start, steep knee, flat plateau, and breakdown surge', () => {
  const tube = GM_TUBES['gm-tube-a'];
  const below = computeGmTrueRateCpm(tube, 320, true);
  const knee = computeGmTrueRateCpm(tube, 360, true);
  const p1 = computeGmTrueRateCpm(tube, 400, true);
  const p2 = computeGmTrueRateCpm(tube, 560, true);
  const breakdown = computeGmTrueRateCpm(tube, 620, true);

  assert.equal(below.rateCpm, 0);
  assert.equal(below.region, 'Below Starting Voltage');
  assert.equal(knee.region, 'Threshold Knee');
  assert.ok(knee.rateCpm > 100 && knee.rateCpm < p1.rateCpm);
  assert.equal(p1.region, 'Geiger Plateau');
  assert.equal(p2.region, 'Geiger Plateau');
  assert.ok(p2.rateCpm > p1.rateCpm);
  assert.equal(breakdown.region, 'Continuous Discharge');
  assert.ok(breakdown.rateCpm > p2.rateCpm * 1.25);
});

test('GM Counter requires background + plateau sweep, detects plateau accurately, and locks on setup change', () => {
  const readings: GmReading[] = [];

  // Background at 480 V
  const bgLive = computeGmLiveState({
    hvOn: true,
    tubeId: 'gm-tube-a',
    sourceIn: false,
    voltageV: 480,
    gateTimeS: 60,
  });
  assert.equal(validateGmReading(bgLive, readings).ok, true);
  readings.push(createGmReading(bgLive));

  // Sweep source across below start, threshold, full plateau, and breakdown
  const voltages = [320, 360, 380, 420, 460, 500, 540, 580, 620];
  for (const voltageV of voltages) {
    const live = computeGmLiveState({
      hvOn: true,
      tubeId: 'gm-tube-a',
      sourceIn: true,
      voltageV,
      gateTimeS: 60,
    });
    assert.equal(validateGmReading(live, readings).ok, true);
    readings.push(createGmReading(live));
  }

  // Duplicate source voltage refused
  const dup = computeGmLiveState({
    hvOn: true,
    tubeId: 'gm-tube-a',
    sourceIn: true,
    voltageV: 460,
    gateTimeS: 60,
  });
  assert.equal(validateGmReading(dup, readings).ok, false);

  const summary = computeGmSummary(readings, 'gm-tube-a', 60);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.measuredVStartV, 360);
  assert.equal(summary.plateauStartV, 380);
  assert.equal(summary.plateauEndV, 580);
  assert.equal(summary.plateauLengthV, 200);
  assert.equal(summary.operatingVoltageV, 480);
  assert.ok(
    summary.plateauSlopePctPer100V !== null &&
      summary.plateauSlopePctPer100V > 2.0 &&
      summary.plateauSlopePctPer100V < 5.0
  );

  // Exact reproduction of slope from displayed V_1, V_2, R_1, R_2
  const r1 = summary.plateauStartNetRateCpm!;
  const r2 = summary.plateauEndNetRateCpm!;
  const rAvg = (r1 + r2) / 2;
  const recomputedSlope = Math.round((((r2 - r1) / rAvg) * (100 / 200) * 100) * 100) / 100;
  assert.equal(summary.plateauSlopePctPer100V, recomputedSlope);

  // Changing gate time keeps Result visible and frozen under recorded setup
  const mismatch = computeGmSummary(readings, 'gm-tube-a', 30);
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.recordedGateTimeS, 60);
  assert.equal(mismatch.plateauLengthV, summary.plateauLengthV);
  assert.equal(mismatch.totalReadings, readings.length);
});
