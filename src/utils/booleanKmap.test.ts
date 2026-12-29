import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KMAP_MIN_READINGS,
  evaluateBooleanKmap,
  formatMintermSum,
  isDuplicateKmapReading,
  summarizeKmapReadings,
  type KmapReading,
} from './booleanKmap';

test('Power OFF returns null to prevent answer leakage before measurement', () => {
  const off3 = evaluateBooleanKmap({
    powerOn: false,
    numVars: 3,
    minterms: [0, 2, 4, 5, 6],
  });
  const off4 = evaluateBooleanKmap({
    powerOn: false,
    numVars: 4,
    minterms: [0, 2, 8, 10],
  });
  assert.equal(off3, null);
  assert.equal(off4, null);
});

test('3-variable K-map minimizes wrap-around quad and pair and verifies all 8 truth-table rows', () => {
  // F(A,B,C) = Σm(0,2,4,5,6) -> C' + AB'
  const res = evaluateBooleanKmap({
    powerOn: true,
    numVars: 3,
    minterms: [0, 2, 4, 5, 6],
  });
  assert.ok(res);
  assert.equal(res.totalRows, 8);
  assert.equal(res.verifiedRows, 8);
  assert.equal(res.mismatchedRows, 0);
  assert.equal(res.verificationErrorPct, 0);
  assert.equal(res.groups.length, 2);
  // Expect a 4-cell wrap-around quad for C' and a 2-cell pair for AB'
  const quad = res.groups.find((g) => g.size === 4);
  const pair = res.groups.find((g) => g.size === 2);
  assert.ok(quad);
  assert.ok(pair);
  assert.equal(quad.term, "C'");
  assert.equal(quad.wrapsCol, true);
  assert.equal(pair.term, "AB'");
  assert.equal(res.canonicalLiterals, 15);
  assert.equal(res.minimizedLiterals, 3);
  const expectedReduction = Math.round(((15 - 3) / 15) * 10000) / 100;
  assert.equal(res.literalReductionPct, expectedReduction);
});

test('4-variable K-map detects 4-corner wrap-around quad Σm(0,2,8,10) = B\'D\' and tautology F = 1', () => {
  const corners = evaluateBooleanKmap({
    powerOn: true,
    numVars: 4,
    minterms: [0, 2, 8, 10],
  });
  assert.ok(corners);
  assert.equal(corners.totalRows, 16);
  assert.equal(corners.verifiedRows, 16);
  assert.equal(corners.verificationErrorPct, 0);
  assert.equal(corners.groups.length, 1);
  assert.equal(corners.groups[0].term, "B'D'");
  assert.equal(corners.groups[0].wrapsRow, true);
  assert.equal(corners.groups[0].wrapsCol, true);
  assert.equal(corners.groups[0].boxes.length, 4);

  const allOnes = evaluateBooleanKmap({
    powerOn: true,
    numVars: 4,
    minterms: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  });
  assert.ok(allOnes);
  assert.equal(allOnes.minimizedSop, '1');
  assert.equal(allOnes.minimizedLiterals, 0);
  assert.equal(allOnes.literalReductionPct, 100);
  assert.equal(allOnes.verifiedRows, 16);
});

test('Duplicate refusal, >=3 unlock, and frozen recordedSetup on variable mode switch', () => {
  const presets: number[][] = [
    [0, 2, 4, 5, 6],
    [1, 3, 5, 7],
    [0, 1, 2, 5, 7],
  ];

  const readings: KmapReading[] = presets.map((ms, i) => {
    const ev = evaluateBooleanKmap({ powerOn: true, numVars: 3, minterms: ms })!;
    return {
      id: `r-${i}`,
      numVars: 3,
      minterms: ev.minterms,
      mintermsLabel: formatMintermSum(ev.minterms),
      groupCount: ev.groups.length,
      groupSizesLabel: ev.groups.map((g) => `${g.size}`).join(', '),
      minimizedSop: ev.minimizedSop,
      canonicalLiterals: ev.canonicalLiterals,
      minimizedLiterals: ev.minimizedLiterals,
      literalReductionPct: ev.literalReductionPct,
      verifiedRows: ev.verifiedRows,
      totalRows: ev.totalRows,
      verificationErrorPct: ev.verificationErrorPct,
      groups: ev.groups,
    };
  });

  // Duplicate check
  assert.equal(isDuplicateKmapReading(readings, 3, [6, 4, 2, 0, 5]), true);
  assert.equal(isDuplicateKmapReading(readings, 3, [0, 1, 3]), false);

  // Locked with 2 readings
  const s2 = summarizeKmapReadings(readings.slice(0, 2), { numVars: 3 });
  assert.equal(s2.unlocked, false);
  assert.equal(KMAP_MIN_READINGS, 3);

  // Unlocked with 3 readings; switching currentSetup to 4 keeps recordedSetup frozen at 3
  const s3Switched = summarizeKmapReadings(readings, { numVars: 4 });
  assert.equal(s3Switched.unlocked, true);
  assert.equal(s3Switched.recordedSetup.numVars, 3);
  assert.equal(s3Switched.meanVerificationErrorPct, 0);
  assert.equal(s3Switched.totalVerifiedRows, 24);
  assert.equal(s3Switched.totalCheckedRows, 24);
});
