import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAlignedAxis } from './graphAxis';

test('buildAlignedAxis produces equal-step ticks covering full [min, max] with zero skips', () => {
  const cases: Array<[number, number, number]> = [
    [1.42, 1.97, 5],
    [0, 55, 5],
    [53, 88, 5],
    [0.038, 0.056, 5],
    [120, 580, 5],
    [24, 35.5, 5],
  ];

  for (const [lo, hi, segs] of cases) {
    const axis = buildAlignedAxis(lo, hi, segs, { clampMinZero: lo >= 0 });
    assert.ok(axis.min <= lo + 1e-9, `min ${axis.min} should cover lo ${lo}`);
    assert.ok(axis.max >= hi - 1e-9, `max ${axis.max} should cover hi ${hi}`);
    assert.equal(axis.ticks[0], axis.min);
    assert.equal(axis.ticks[axis.ticks.length - 1], axis.max);
    assert.ok(axis.ticks.length >= 2);
    for (let i = 1; i < axis.ticks.length; i++) {
      const diff = Number((axis.ticks[i] - axis.ticks[i - 1]).toFixed(6));
      assert.ok(
        Math.abs(diff - axis.step) < 1e-5,
        `Non-uniform step ${diff} vs ${axis.step} in ticks [${axis.ticks.join(', ')}]`
      );
    }
  }
});
