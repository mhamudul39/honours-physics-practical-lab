import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MELDE_TRUE_FORK_FREQ_HZ,
  MELDE_TRUE_MU_KG_PER_M,
  buildMeldeReading,
  computeMeldeFrequencyHz,
  computeMeldeSummary,
  computePhysicalLoopLengthCm,
  evaluateMeldeResonance,
  findNearestMeldeResonanceLengthCm,
  parseMeldeMuKgPerM,
  validateMeldeReading,
} from './meldesExperiment';

test('Melde longitudinal loop length is exactly twice transverse loop length for identical mass', () => {
  const lTrans = computePhysicalLoopLengthCm('transverse', 50);
  const lLong = computePhysicalLoopLengthCm('longitudinal', 50);
  assert.ok(Math.abs(lLong - 2 * lTrans) < 1e-9);
});

test('Melde transverse and longitudinal formulas recover 100 Hz fork frequency accurately', () => {
  const tRes = findNearestMeldeResonanceLengthCm('transverse', 50, 70);
  const fTrans = computeMeldeFrequencyHz({
    mode: 'transverse',
    massG: 50,
    loopsP: tRes.loopsP,
    lengthCm: tRes.lengthCm,
    muKgPerM: MELDE_TRUE_MU_KG_PER_M,
  });
  assert.ok(Math.abs(fTrans - MELDE_TRUE_FORK_FREQ_HZ) < 1.0, `Expected ~100 Hz, got ${fTrans}`);

  const lRes = findNearestMeldeResonanceLengthCm('longitudinal', 40, 94);
  const fLong = computeMeldeFrequencyHz({
    mode: 'longitudinal',
    massG: 40,
    loopsP: lRes.loopsP,
    lengthCm: lRes.lengthCm,
    muKgPerM: MELDE_TRUE_MU_KG_PER_M,
  });
  assert.ok(Math.abs(fLong - MELDE_TRUE_FORK_FREQ_HZ) < 1.0, `Expected ~100 Hz, got ${fLong}`);
});

test('validateMeldeReading blocks power OFF, off-resonance length, invalid mu, and duplicates', () => {
  const near = findNearestMeldeResonanceLengthCm('transverse', 50, 70);
  const res = evaluateMeldeResonance('transverse', 50, near.lengthCm);
  assert.equal(res.isResonant, true);

  const offPower = validateMeldeReading({
    powerOn: false,
    mode: 'transverse',
    massG: 50,
    lengthCm: near.lengthCm,
    muKgPerM: MELDE_TRUE_MU_KG_PER_M,
    resonance: res,
    existingReadings: [],
  });
  assert.equal(offPower.canRecord, false);
  assert.match(offPower.reason ?? '', /power/i);

  const offRes = evaluateMeldeResonance('transverse', 50, near.lengthCm + 4.5);
  assert.equal(offRes.isResonant, false);
  const offResCheck = validateMeldeReading({
    powerOn: true,
    mode: 'transverse',
    massG: 50,
    lengthCm: near.lengthCm + 4.5,
    muKgPerM: MELDE_TRUE_MU_KG_PER_M,
    resonance: offRes,
    existingReadings: [],
  });
  assert.equal(offResCheck.canRecord, false);

  const existing = [
    buildMeldeReading({
      id: 'm1',
      seq: 1,
      mode: 'transverse',
      massG: 50,
      loopsP: near.loopsP,
      lengthCm: near.lengthCm,
      recordedMuKgPerM: MELDE_TRUE_MU_KG_PER_M,
    }),
  ];
  const dup = validateMeldeReading({
    powerOn: true,
    mode: 'transverse',
    massG: 50,
    lengthCm: near.lengthCm,
    muKgPerM: MELDE_TRUE_MU_KG_PER_M,
    resonance: res,
    existingReadings: existing,
  });
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /duplicate/i);
});

test('computeMeldeSummary keeps all readings visible and warns (never hides) when mu changes after readings', () => {
  const masses = [40, 60, 80, 100];
  const readings = masses.map((m, idx) => {
    const targetL = 4 * computePhysicalLoopLengthCm('transverse', m);
    const tuned = findNearestMeldeResonanceLengthCm('transverse', m, targetL);
    return buildMeldeReading({
      id: `r-${idx}`,
      seq: idx + 1,
      mode: 'transverse',
      massG: m,
      loopsP: tuned.loopsP,
      lengthCm: tuned.lengthCm,
      recordedMuKgPerM: MELDE_TRUE_MU_KG_PER_M,
    });
  });

  // Fewer than 3 readings stays locked
  const lockedSummary = computeMeldeSummary({
    readings: readings.slice(0, 2),
    currentMuKgPerM: MELDE_TRUE_MU_KG_PER_M,
  });
  assert.equal(lockedSummary.unlocked, false);
  assert.equal(lockedSummary.totalCount, 2);

  // 4 readings unlocks and reports exact uncapped count (4) + accurate f (~100 Hz)
  const unlocked = computeMeldeSummary({
    readings,
    currentMuKgPerM: MELDE_TRUE_MU_KG_PER_M,
  });
  assert.equal(unlocked.unlocked, true);
  assert.equal(unlocked.totalCount, 4);
  assert.equal(unlocked.muChangedAfterReadings, false);
  assert.ok(unlocked.meanFreqHz !== null && Math.abs(unlocked.meanFreqHz - 100) < 1.0);
  assert.ok(unlocked.l2VsMFit !== null && Math.abs(unlocked.l2VsMFit.freqFromSlopeHz - 100) < 1.5);

  // Changing mu after readings MUST NOT hide readings and MUST set muChangedAfterReadings = true
  const changedMu = parseMeldeMuKgPerM('0.00050');
  assert.equal(changedMu, 0.0005);
  const afterMuChange = computeMeldeSummary({
    readings,
    currentMuKgPerM: changedMu,
  });
  assert.equal(afterMuChange.evaluatedReadings.length, 4);
  assert.equal(afterMuChange.totalCount, 4);
  assert.equal(afterMuChange.muChangedAfterReadings, true);
  assert.ok(afterMuChange.meanFreqHz !== null && afterMuChange.meanFreqHz < unlocked.meanFreqHz!);
});
