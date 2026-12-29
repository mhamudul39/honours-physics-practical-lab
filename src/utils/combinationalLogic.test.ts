import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMB_MIN_READINGS,
  DEFAULT_COMB_INPUTS,
  evaluateCombinational,
  isDuplicateCombReading,
  summarizeCombReadings,
  type CombReading,
} from './combinationalLogic';

test('Power OFF returns null across all 4 combinational circuits to prevent answer leakage', () => {
  for (const circuit of ['full-adder', 'full-subtractor', 'mux-4to1', 'encoder-4to2'] as const) {
    const res = evaluateCombinational({
      powerOn: false,
      circuit,
      inputs: DEFAULT_COMB_INPUTS,
    });
    assert.equal(res, null);
  }
});

test('Full Adder and Full Subtractor satisfy exact Boolean sum/carry and diff/borrow identities', () => {
  // Full Adder 1 + 1 + 1 -> S = 1, Cout = 1
  const fa111 = evaluateCombinational({
    powerOn: true,
    circuit: 'full-adder',
    inputs: { ...DEFAULT_COMB_INPUTS, a: 1, b: 1, cIn: 1 },
  });
  assert.ok(fa111);
  assert.equal(fa111.outputs[0].value, 1);
  assert.equal(fa111.outputs[1].value, 1);
  assert.equal(fa111.percentError, 0);

  // Full Adder 1 + 1 + 0 -> S = 0, Cout = 1
  const fa110 = evaluateCombinational({
    powerOn: true,
    circuit: 'full-adder',
    inputs: { ...DEFAULT_COMB_INPUTS, a: 1, b: 1, cIn: 0 },
  });
  assert.ok(fa110);
  assert.equal(fa110.outputs[0].value, 0);
  assert.equal(fa110.outputs[1].value, 1);

  // Full Subtractor A=0, B=1, Bin=1 -> D = 0, Bout = 1
  const fs011 = evaluateCombinational({
    powerOn: true,
    circuit: 'full-subtractor',
    inputs: { ...DEFAULT_COMB_INPUTS, a: 0, b: 1, cIn: 1 },
  });
  assert.ok(fs011);
  assert.equal(fs011.outputs[0].value, 0);
  assert.equal(fs011.outputs[1].value, 1);
});

test('4-to-1 Multiplexer routes selected channel and 4-to-2 Priority Encoder enforces I3 > I2 > I1 > I0', () => {
  const mux = evaluateCombinational({
    powerOn: true,
    circuit: 'mux-4to1',
    inputs: { ...DEFAULT_COMB_INPUTS, s1: 1, s0: 0, d0: 0, d1: 0, d2: 1, d3: 0 },
  });
  assert.ok(mux);
  assert.equal(mux.outputs[0].value, 1);
  assert.equal(mux.canonicalRowIndex, 5); // S=10 (ch=2), D2=1 -> 2*2 + 1 = 5

  // Encoder priority override: I3=1 and I1=1 -> Y1=1, Y0=1, V=1
  const enc = evaluateCombinational({
    powerOn: true,
    circuit: 'encoder-4to2',
    inputs: { ...DEFAULT_COMB_INPUTS, i3: 1, i2: 0, i1: 1, i0: 0 },
  });
  assert.ok(enc);
  assert.equal(enc.outputs[0].value, 1); // Y1
  assert.equal(enc.outputs[1].value, 1); // Y0
  assert.equal(enc.outputs[2].value, 1); // V
});

test('Duplicate refusal, >=3 unlock, coverage calculation, and frozen recordedSetup on circuit switch', () => {
  const combos: Array<[0 | 1, 0 | 1, 0 | 1]> = [
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
  ];
  const readings: CombReading[] = combos.map(([a, b, cIn], idx) => {
    const ev = evaluateCombinational({
      powerOn: true,
      circuit: 'full-adder',
      inputs: { ...DEFAULT_COMB_INPUTS, a, b, cIn },
    })!;
    return {
      id: `c-${idx}`,
      circuit: ev.circuit,
      inputSignature: ev.inputSignature,
      inputLabel: ev.inputLabel,
      canonicalRowIndex: ev.canonicalRowIndex,
      outputLabel: ev.outputLabel,
      expectedOutputLabel: ev.expectedOutputLabel,
      booleanTrace: ev.booleanTrace,
      outputs: ev.outputs,
      matchesTheory: ev.matchesTheory,
      percentError: ev.percentError,
    };
  });

  assert.equal(isDuplicateCombReading(readings, 'full-adder', 'FA:011'), true);
  assert.equal(isDuplicateCombReading(readings, 'full-adder', 'FA:100'), false);

  const locked = summarizeCombReadings(readings.slice(0, 2), { circuit: 'full-adder' });
  assert.equal(locked.unlocked, false);
  assert.equal(COMB_MIN_READINGS, 3);

  // Switch active setup to mux-4to1: recordedSetup MUST stay frozen to full-adder
  const switched = summarizeCombReadings(readings, { circuit: 'mux-4to1' });
  assert.equal(switched.unlocked, true);
  assert.equal(switched.recordedSetup.circuit, 'full-adder');
  assert.equal(switched.uniqueCanonicalCovered, 4);
  assert.equal(switched.totalCanonicalRows, 8);
  assert.equal(switched.coveragePct, 50);
  assert.equal(switched.meanPercentError, 0);
});
