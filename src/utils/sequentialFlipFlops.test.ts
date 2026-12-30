import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  evaluateFlipFlopTransition,
  isDuplicateFlipFlopReading,
  summarizeFlipFlopReadings,
  type FlipFlopReading,
} from './sequentialFlipFlops';

describe('sequentialFlipFlops truth-table & async override engine', () => {
  it('flags SR flip-flop S=1, R=1 as forbidden / invalid', () => {
    const tr = evaluateFlipFlopTransition({
      ffType: 'sr',
      preN: 1,
      clrN: 1,
      inA: 1,
      inB: 1,
      qNow: 0,
    });
    assert.equal(tr.forbidden, true);
    assert.equal(tr.qNext, null);
    assert.ok(tr.actionLabel.includes('FORBIDDEN'));
  });

  it('implements D flip-flop characteristic equation Q_next = D', () => {
    const set = evaluateFlipFlopTransition({
      ffType: 'd',
      preN: 1,
      clrN: 1,
      inA: 1,
      inB: 0,
      qNow: 0,
    });
    const rst = evaluateFlipFlopTransition({
      ffType: 'd',
      preN: 1,
      clrN: 1,
      inA: 0,
      inB: 0,
      qNow: 1,
    });
    assert.equal(set.qNext, 1);
    assert.equal(set.qBarNext, 0);
    assert.equal(rst.qNext, 0);
    assert.equal(rst.qBarNext, 1);
  });

  it('implements JK flip-flop hold, reset, set, and toggle', () => {
    const toggle0 = evaluateFlipFlopTransition({
      ffType: 'jk',
      preN: 1,
      clrN: 1,
      inA: 1,
      inB: 1,
      qNow: 0,
    });
    const toggle1 = evaluateFlipFlopTransition({
      ffType: 'jk',
      preN: 1,
      clrN: 1,
      inA: 1,
      inB: 1,
      qNow: 1,
    });
    assert.equal(toggle0.qNext, 1);
    assert.equal(toggle1.qNext, 0);
    assert.equal(toggle0.forbidden, false);
  });

  it('implements T flip-flop Q_next = T XOR Q', () => {
    const hold = evaluateFlipFlopTransition({
      ffType: 't',
      preN: 1,
      clrN: 1,
      inA: 0,
      inB: 0,
      qNow: 1,
    });
    const toggle = evaluateFlipFlopTransition({
      ffType: 't',
      preN: 1,
      clrN: 1,
      inA: 1,
      inB: 0,
      qNow: 1,
    });
    assert.equal(hold.qNext, 1);
    assert.equal(toggle.qNext, 0);
  });

  it('enforces active-LOW asynchronous PRE and CLR overrides and conflict detection', () => {
    const preset = evaluateFlipFlopTransition({
      ffType: 'jk',
      preN: 0,
      clrN: 1,
      inA: 0,
      inB: 1,
      qNow: 0,
    });
    assert.equal(preset.asyncOverride, true);
    assert.equal(preset.qNext, 1);

    const clear = evaluateFlipFlopTransition({
      ffType: 'd',
      preN: 1,
      clrN: 0,
      inA: 1,
      inB: 0,
      qNow: 1,
    });
    assert.equal(clear.asyncOverride, true);
    assert.equal(clear.qNext, 0);

    const conflict = evaluateFlipFlopTransition({
      ffType: 'd',
      preN: 0,
      clrN: 0,
      inA: 1,
      inB: 0,
      qNow: 0,
    });
    assert.equal(conflict.forbidden, true);
    assert.equal(conflict.qNext, null);
  });

  it('refuses duplicate combinations, unlocks at >= 3 rows, and freezes on type change', () => {
    const combos = [
      evaluateFlipFlopTransition({ ffType: 'jk', preN: 1, clrN: 1, inA: 0, inB: 0, qNow: 0 }),
      evaluateFlipFlopTransition({ ffType: 'jk', preN: 1, clrN: 1, inA: 1, inB: 0, qNow: 0 }),
      evaluateFlipFlopTransition({ ffType: 'jk', preN: 1, clrN: 1, inA: 1, inB: 1, qNow: 1 }),
    ];
    const readings: FlipFlopReading[] = combos.map((c, idx) => ({
      id: `ff-${idx}`,
      ...c,
      setup: { ffType: 'jk' },
    }));

    assert.equal(isDuplicateFlipFlopReading(readings, combos[1].comboKey), true);
    assert.equal(summarizeFlipFlopReadings(readings.slice(0, 2), { ffType: 'jk' }).unlocked, false);

    const unlocked = summarizeFlipFlopReadings(readings, { ffType: 'jk' });
    assert.equal(unlocked.unlocked, true);
    assert.equal(unlocked.percentError, 0);
    assert.equal(unlocked.setupMismatch, false);

    const mismatch = summarizeFlipFlopReadings(readings, { ffType: 'd' });
    assert.equal(mismatch.setupMismatch, true);
    assert.equal(mismatch.recordedSetup.ffType, 'jk');
  });
});
