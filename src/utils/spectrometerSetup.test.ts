import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FOCUS_TARGETS,
  SPECTROMETER_CHALLENGES,
  checkVernierInput,
  computeSpectrometerSummary,
  evaluateSpectrometerAlignment,
  validateSpectrometerRecord,
} from './spectrometerSetup';

test('spectrometer challenges map MSR (0.5 deg step) + VSR (1 arcmin) exactly to true angles', () => {
  for (const ch of SPECTROMETER_CHALLENGES) {
    const reconstructed = ch.msrDeg + ch.vsrDiv / 60;
    assert.ok(
      Math.abs(reconstructed - ch.trueAngleDeg) < 1e-4,
      `Mismatch on ${ch.id}: ${reconstructed} vs ${ch.trueAngleDeg}`
    );
  }
});

test('lamp OFF, unaligned focus, unlevelled table, unchecked answer, and duplicates are refused', () => {
  const ch = SPECTROMETER_CHALLENGES[0];
  const offAlign = evaluateSpectrometerAlignment({
    lampOn: false,
    eyepieceFocus: FOCUS_TARGETS.eyepiece,
    telescopeFocus: FOCUS_TARGETS.telescope,
    collimatorFocus: FOCUS_TARGETS.collimator,
    levelX: 0,
    levelY: 0,
  });
  assert.equal(
    validateSpectrometerRecord({ alignment: offAlign, challenge: ch, checked: true, existingReadings: [] })
      .allowed,
    false
  );

  const tiltedAlign = evaluateSpectrometerAlignment({
    lampOn: true,
    eyepieceFocus: FOCUS_TARGETS.eyepiece,
    telescopeFocus: FOCUS_TARGETS.telescope,
    collimatorFocus: FOCUS_TARGETS.collimator,
    levelX: 4,
    levelY: -3,
  });
  const tiltRes = validateSpectrometerRecord({
    alignment: tiltedAlign,
    challenge: ch,
    checked: true,
    existingReadings: [],
  });
  assert.equal(tiltRes.allowed, false);
  assert.match(tiltRes.reason ?? '', /level/i);

  const readyAlign = evaluateSpectrometerAlignment({
    lampOn: true,
    eyepieceFocus: FOCUS_TARGETS.eyepiece,
    telescopeFocus: FOCUS_TARGETS.telescope,
    collimatorFocus: FOCUS_TARGETS.collimator,
    levelX: 0,
    levelY: 0,
  });
  assert.equal(readyAlign.readyToMeasure, true);

  const uncheckedRes = validateSpectrometerRecord({
    alignment: readyAlign,
    challenge: ch,
    checked: false,
    existingReadings: [],
  });
  assert.equal(uncheckedRes.allowed, false);
  assert.match(uncheckedRes.reason ?? '', /check/i);

  const dupRes = validateSpectrometerRecord({
    alignment: readyAlign,
    challenge: ch,
    checked: true,
    existingReadings: [
      {
        id: 1,
        challengeId: ch.id,
        challengeLabel: ch.label,
        studentDeg: ch.trueDeg,
        studentMin: ch.trueMin,
        studentAngleDeg: ch.trueAngleDeg,
        trueDeg: ch.trueDeg,
        trueMin: ch.trueMin,
        trueAngleDeg: ch.trueAngleDeg,
        errorArcmin: 0,
        withinTolerance: true,
      },
    ],
  });
  assert.equal(dupRes.allowed, false);
  assert.match(dupRes.reason ?? '', /duplicate/i);
});

test('results remain locked before 3 distinct practice angles and compute mean arcmin error after 3', () => {
  const sample = SPECTROMETER_CHALLENGES.slice(0, 3).map((ch, idx) => {
    const check = checkVernierInput(ch, ch.trueDeg, ch.trueMin + (idx === 1 ? 1 : 0));
    return {
      id: idx + 1,
      challengeId: ch.id,
      challengeLabel: ch.label,
      studentDeg: ch.trueDeg,
      studentMin: ch.trueMin + (idx === 1 ? 1 : 0),
      studentAngleDeg: check.studentAngleDeg,
      trueDeg: ch.trueDeg,
      trueMin: ch.trueMin,
      trueAngleDeg: ch.trueAngleDeg,
      errorArcmin: check.errorArcmin,
      withinTolerance: check.withinTolerance,
    };
  });

  assert.equal(computeSpectrometerSummary(sample.slice(0, 2)).unlocked, false);
  const unlocked = computeSpectrometerSummary(sample);
  assert.equal(unlocked.unlocked, true);
  assert.equal(unlocked.accuracyPct, 100);
  assert.ok(unlocked.meanAbsErrorArcmin !== null && unlocked.meanAbsErrorArcmin <= 0.4);
});
