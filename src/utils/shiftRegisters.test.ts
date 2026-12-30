import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SHIFT_MODE_SPECS,
  computeExpectedShiftSequence,
  computeTransferTimeUs,
  isDuplicateShiftReading,
  summarizeShiftReadings,
  type ShiftReading,
} from './shiftRegisters';

describe('shiftRegisters SISO/SIPO/PISO/PIPO/Ring/Johnson engine', () => {
  it('verifies SISO 4-pulse load delay and serial emergence for 1011', () => {
    const seq = computeExpectedShiftSequence('siso', '1011');
    assert.equal(seq[0].binaryDisplay, '0000');
    assert.equal(seq[4].binaryDisplay, '1011');
    assert.equal(seq[4].serialOut, 1); // LSB reaches Q3 on pulse 4
    assert.equal(seq[7].serialOut, 1); // MSB reaches Q3 on pulse 7
    assert.equal(seq[8].binaryDisplay, '0000');
  });

  it('verifies SIPO loads full 4-bit parallel word 1011 in exactly 4 clock pulses', () => {
    const seq = computeExpectedShiftSequence('sipo', '1011');
    assert.equal(seq.length, 5); // pulse 0..4
    assert.equal(seq[4].binaryDisplay, '1011');
    assert.equal(seq[4].decimalValue, 11);
  });

  it('verifies PISO parallel loads on pulse 1 and shifts remaining bits out serially', () => {
    const seq = computeExpectedShiftSequence('piso', '1011');
    assert.equal(seq[1].binaryDisplay, '1011');
    assert.equal(seq[1].serialOut, 1);
    assert.equal(seq[2].binaryDisplay, '0101');
    assert.equal(seq[3].binaryDisplay, '0010');
    assert.equal(seq[4].binaryDisplay, '0001');
  });

  it('verifies PIPO transfers 4-bit word in 1 clock pulse', () => {
    const seq = computeExpectedShiftSequence('pipo', '1011');
    assert.equal(seq[1].binaryDisplay, '1011');
    assert.equal(computeTransferTimeUs(1, 100), 10); // 1 / 100 kHz = 10 us
    assert.equal(computeTransferTimeUs(4, 100), 40);
  });

  it('verifies Ring counter has exactly n = 4 states and Johnson counter has 2n = 8 states', () => {
    const ring = computeExpectedShiftSequence('ring', '1011');
    const ringUnique = new Set(ring.slice(0, 4).map((s) => s.binaryDisplay));
    assert.equal(ringUnique.size, 4);
    assert.equal(ring[4].binaryDisplay, ring[0].binaryDisplay);

    const johnson = computeExpectedShiftSequence('johnson', '1011');
    const johnsonUnique = new Set(johnson.slice(0, 8).map((s) => s.binaryDisplay));
    assert.equal(johnsonUnique.size, 8);
    assert.equal(johnson[8].binaryDisplay, johnson[0].binaryDisplay);
  });

  it('refuses duplicates, unlocks at >= 3 readings, and freezes on dataWord/clock change', () => {
    const setup = { dataWord: '1011', clockFreqKHz: 100 };
    const siso4 = computeExpectedShiftSequence('siso', '1011')[4];
    const sipo4 = computeExpectedShiftSequence('sipo', '1011')[4];
    const piso1 = computeExpectedShiftSequence('piso', '1011')[1];
    const readings: ShiftReading[] = [
      {
        id: 'sr-1',
        readingKey: 'siso:4',
        mode: 'siso',
        modeShortName: SHIFT_MODE_SPECS.siso.shortName,
        pulse: 4,
        serialIn: siso4.serialIn,
        observedBinary: siso4.binaryDisplay,
        expectedBinary: siso4.binaryDisplay,
        decimalValue: siso4.decimalValue,
        serialOut: siso4.serialOut,
        parallelPulsesNeeded: 4,
        serialPulsesNeeded: 7,
        transferTimeUs: 40,
        matched: true,
        setup,
      },
      {
        id: 'sr-2',
        readingKey: 'sipo:4',
        mode: 'sipo',
        modeShortName: SHIFT_MODE_SPECS.sipo.shortName,
        pulse: 4,
        serialIn: sipo4.serialIn,
        observedBinary: sipo4.binaryDisplay,
        expectedBinary: sipo4.binaryDisplay,
        decimalValue: sipo4.decimalValue,
        serialOut: sipo4.serialOut,
        parallelPulsesNeeded: 4,
        serialPulsesNeeded: null,
        transferTimeUs: 40,
        matched: true,
        setup,
      },
      {
        id: 'sr-3',
        readingKey: 'piso:1',
        mode: 'piso',
        modeShortName: SHIFT_MODE_SPECS.piso.shortName,
        pulse: 1,
        serialIn: piso1.serialIn,
        observedBinary: piso1.binaryDisplay,
        expectedBinary: piso1.binaryDisplay,
        decimalValue: piso1.decimalValue,
        serialOut: piso1.serialOut,
        parallelPulsesNeeded: 1,
        serialPulsesNeeded: 4,
        transferTimeUs: 10,
        matched: true,
        setup,
      },
    ];

    assert.equal(isDuplicateShiftReading(readings, 'sipo:4'), true);
    assert.equal(isDuplicateShiftReading(readings, 'pipo:1'), false);
    assert.equal(summarizeShiftReadings(readings.slice(0, 2), setup).unlocked, false);

    const unlocked = summarizeShiftReadings(readings, setup);
    assert.equal(unlocked.unlocked, true);
    assert.equal(unlocked.distinctModes, 3);
    assert.equal(unlocked.correctPct, 100);
    assert.equal(unlocked.setupMismatch, false);

    const mismatch = summarizeShiftReadings(readings, { dataWord: '1101', clockFreqKHz: 100 });
    assert.equal(mismatch.setupMismatch, true);
    assert.equal(mismatch.recordedSetup.dataWord, '1011');
  });
});
