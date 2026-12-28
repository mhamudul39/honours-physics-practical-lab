import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CsrBits,
  CsrReading,
  bitsToDecimal,
  computeCsrLiveState,
  computeCsrSummary,
  createCsrReading,
  decimalToBits,
  stepCsrState,
  validateCsrReading,
} from './counterShiftRegister';

test('Counter & Shift Register: starts Power OFF and blocks recording until Power ON', () => {
  const off = computeCsrLiveState({
    powerOn: false,
    mode: 'counter',
    clockPulse: 0,
    serialIn: 0,
    bits: decimalToBits(5),
  });
  assert.equal(off.powerOn, false);
  assert.equal(off.decimalVal, 0);
  const v = validateCsrReading(off, []);
  assert.equal(v.ok, false);
  assert.match(v.reason ?? '', /Power ON/i);
});

test('Counter & Shift Register: Mod-16 counter counts 0..15 and rolls over to 0', () => {
  let bits: CsrBits = decimalToBits(0);
  const rows: CsrReading[] = [];
  for (let clk = 0; clk <= 16; clk++) {
    const live = computeCsrLiveState({
      powerOn: true,
      mode: 'counter',
      clockPulse: clk,
      serialIn: 0,
      bits,
    });
    assert.equal(live.decimalVal, clk % 16);
    rows.push(createCsrReading(live));
    bits = stepCsrState('counter', bits, 0);
  }

  // Duplicate clock pulse refused
  const dup = validateCsrReading(
    computeCsrLiveState({
      powerOn: true,
      mode: 'counter',
      clockPulse: 5,
      serialIn: 0,
      bits: decimalToBits(5),
    }),
    rows
  );
  assert.equal(dup.ok, false);
  assert.match(dup.reason ?? '', /Duplicate/i);

  const summary = computeCsrSummary(rows, 'counter');
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.fullMod16Observed, true);
  assert.equal(summary.rolloverObserved, true);
  assert.equal(summary.bitErrorPct, 0);

  // Mode change keeps result visible & frozen under recorded mode
  const frozen = computeCsrSummary(rows, 'shift-right');
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.recordedMode, 'counter');
  assert.equal(frozen.fullMod16Observed, true);
});

test('Counter & Shift Register: shift-right and shift-left move serial bits accurately', () => {
  // Shift right: enter 1, 0, 1, 1 -> Q3 Q2 Q1 Q0 progresses 0000 -> 1000 -> 0100 -> 1010 -> 1101
  let bits: CsrBits = decimalToBits(0);
  const seq: (0 | 1)[] = [1, 0, 1, 1];
  const expected = [8, 4, 10, 13];
  const rows: CsrReading[] = [];
  seq.forEach((bit, idx) => {
    bits = stepCsrState('shift-right', bits, bit);
    assert.equal(bitsToDecimal(bits), expected[idx]);
    rows.push(
      createCsrReading(
        computeCsrLiveState({
          powerOn: true,
          mode: 'shift-right',
          clockPulse: idx + 1,
          serialIn: bit,
          bits,
        })
      )
    );
  });
  const sumR = computeCsrSummary(rows, 'shift-right');
  assert.equal(sumR.isUnlocked, true);
  assert.equal(sumR.bitErrorPct, 0);

  // Shift left: enter 1, 0, 1 -> 0000 -> 0001 -> 0010 -> 0101 (dec 5)
  let bitsL: CsrBits = decimalToBits(0);
  bitsL = stepCsrState('shift-left', bitsL, 1);
  assert.equal(bitsToDecimal(bitsL), 1);
  bitsL = stepCsrState('shift-left', bitsL, 0);
  assert.equal(bitsToDecimal(bitsL), 2);
  bitsL = stepCsrState('shift-left', bitsL, 1);
  assert.equal(bitsToDecimal(bitsL), 5);
});
