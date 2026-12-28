import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MuxInputs,
  MuxReading,
  computeMuxLiveState,
  computeMuxSummary,
  createMuxReading,
  evaluateDemux1to4,
  evaluateMux4to1,
  validateMuxReading,
} from './muxDemux';

const SAMPLE_INPUTS: MuxInputs = { i0: 1, i1: 0, i2: 1, i3: 0 };

describe('4-to-1 Multiplexer & 1-to-4 Demultiplexer logic', () => {
  it('routes exact selected input I0..I3 to Y in 4:1 MUX mode', () => {
    assert.equal(evaluateMux4to1(0, 0, SAMPLE_INPUTS), 1);
    assert.equal(evaluateMux4to1(0, 1, SAMPLE_INPUTS), 0);
    assert.equal(evaluateMux4to1(1, 0, SAMPLE_INPUTS), 1);
    assert.equal(evaluateMux4to1(1, 1, SAMPLE_INPUTS), 0);
  });

  it('routes D_in to active output Yk while keeping unselected outputs LOW in 1:4 DEMUX mode', () => {
    assert.deepEqual(evaluateDemux1to4(0, 0, 1), { y0: 1, y1: 0, y2: 0, y3: 0 });
    assert.deepEqual(evaluateDemux1to4(0, 1, 1), { y0: 0, y1: 1, y2: 0, y3: 0 });
    assert.deepEqual(evaluateDemux1to4(1, 0, 1), { y0: 0, y1: 0, y2: 1, y3: 0 });
    assert.deepEqual(evaluateDemux1to4(1, 1, 1), { y0: 0, y1: 0, y2: 0, y3: 1 });
    assert.deepEqual(evaluateDemux1to4(1, 0, 0), { y0: 0, y1: 0, y2: 0, y3: 0 });
  });

  it('refuses recording when Power is OFF or on duplicate (select, routedInput)', () => {
    const offState = computeMuxLiveState({
      powerOn: false,
      mode: 'mux',
      s1: 0,
      s0: 0,
      muxInputs: SAMPLE_INPUTS,
      dIn: 1,
    });
    assert.equal(validateMuxReading(offState, []).ok, false);

    const onState = computeMuxLiveState({
      powerOn: true,
      mode: 'mux',
      s1: 0,
      s0: 0,
      muxInputs: SAMPLE_INPUTS,
      dIn: 1,
    });
    const r0 = createMuxReading(onState);
    assert.equal(validateMuxReading(onState, [r0]).ok, false);
  });

  it('unlocks Result at 3 distinct select combinations and keeps Result frozen on mode switch', () => {
    const rows: MuxReading[] = [];
    const pairs: Array<[0 | 1, 0 | 1]> = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
    for (let i = 0; i < 3; i++) {
      const [s1, s0] = pairs[i];
      const st = computeMuxLiveState({
        powerOn: true,
        mode: 'mux',
        s1,
        s0,
        muxInputs: SAMPLE_INPUTS,
        dIn: 1,
      });
      rows.push(createMuxReading(st));
    }

    const summarySame = computeMuxSummary(rows, 'mux');
    assert.equal(summarySame.isUnlocked, true);
    assert.equal(summarySame.distinctSelectCount, 3);
    assert.equal(summarySame.logicErrorPct, 0);
    assert.equal(summarySame.setupMismatch, false);

    // Switching mode keeps Result unlocked and frozen under recorded mode
    const summarySwitched = computeMuxSummary(rows, 'demux');
    assert.equal(summarySwitched.isUnlocked, true);
    assert.equal(summarySwitched.setupMismatch, true);
    assert.equal(summarySwitched.recordedMode, 'mux');
  });
});
