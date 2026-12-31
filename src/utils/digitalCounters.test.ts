import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  COUNTER_SPECS,
  countToBits,
  evaluateCounter,
  isDuplicateCounterReading,
  nextCounterState,
  requiredFlipFlops,
  summarizeCounterReadings,
  type CounterReading,
} from './digitalCounters';

describe('digitalCounters frequency-division & propagation-delay engine', () => {
  it('returns null when trainer power is OFF', () => {
    const res = evaluateCounter({
      powerOn: false,
      counterId: 'decade-mod10-7490',
      clockFreqKHz: 100,
    });
    assert.equal(res, null);
  });

  it('computes required flip-flops 2^n >= N and clean wrap-around from maxCount to 0', () => {
    assert.equal(requiredFlipFlops(6), 3);
    assert.equal(requiredFlipFlops(10), 4);
    assert.equal(requiredFlipFlops(16), 4);

    const wrap10 = nextCounterState(9, 10);
    assert.equal(wrap10.nextCount, 0);
    assert.equal(wrap10.wrapped, true);

    const mid = nextCounterState(5, 10);
    assert.equal(mid.nextCount, 6);
    assert.equal(mid.wrapped, false);

    assert.deepEqual(countToBits(10), [0, 1, 0, 1]);
  });

  it('computes f_out = f_clock / N and contrasts ripple n*t_pd vs synchronous 1*t_pd delay', () => {
    const ripple = evaluateCounter({
      powerOn: true,
      counterId: 'ripple-4bit-7493',
      clockFreqKHz: 100,
    });
    const sync = evaluateCounter({
      powerOn: true,
      counterId: 'sync-4bit-jk',
      clockFreqKHz: 100,
    });
    const decade = evaluateCounter({
      powerOn: true,
      counterId: 'decade-mod10-7490',
      clockFreqKHz: 100,
    });

    assert.ok(ripple && sync && decade);
    assert.equal(ripple.fOutTheoryKHz, 6.25);
    assert.equal(decade.fOutTheoryKHz, 10);
    assert.equal(ripple.totalDelayNs, 60);
    assert.equal(sync.totalDelayNs, 15);
    assert.ok(sync.fMaxMHz > ripple.fMaxMHz);
    assert.ok(decade.percentError < 1.0);
  });

  it('refuses duplicate counter architectures, unlocks at >= 3, and freezes on clock setup change', () => {
    const ids = ['ripple-4bit-7493', 'decade-mod10-7490', 'sync-4bit-jk'] as const;
    const readings: CounterReading[] = ids.map((id, idx) => {
      const m = evaluateCounter({ powerOn: true, counterId: id, clockFreqKHz: 100 })!;
      return {
        id: `cnt-${idx}`,
        counterId: id,
        shortName: COUNTER_SPECS[id].shortName,
        architecture: m.architecture,
        flipFlops: m.flipFlops,
        modulus: m.modulus,
        maxCount: m.maxCount,
        fOutTheoryKHz: m.fOutTheoryKHz,
        fOutMeasuredKHz: m.fOutMeasuredKHz,
        percentError: m.percentError,
        totalDelayNs: m.totalDelayNs,
        fMaxMHz: m.fMaxMHz,
        wrapVerified: true,
        setup: { clockFreqKHz: 100 },
      };
    });

    assert.equal(isDuplicateCounterReading(readings, 'decade-mod10-7490'), true);
    assert.equal(isDuplicateCounterReading(readings, 'mod6-ripple-7493'), false);

    assert.equal(summarizeCounterReadings(readings.slice(0, 2), { clockFreqKHz: 100 }).unlocked, false);

    const unlocked = summarizeCounterReadings(readings, { clockFreqKHz: 100 });
    assert.equal(unlocked.unlocked, true);
    assert.equal(unlocked.setupMismatch, false);
    assert.equal(unlocked.fastestSyncDelayNs, 15);
    assert.equal(unlocked.slowestRippleDelayNs, 60);

    const mismatch = summarizeCounterReadings(readings, { clockFreqKHz: 500 });
    assert.equal(mismatch.setupMismatch, true);
    assert.equal(mismatch.recordedSetup.clockFreqKHz, 100);

    // 3 ripple/truncated counters without any synchronous counter must remain locked
    const noSyncIds = ['ripple-4bit-7493', 'decade-mod10-7490', 'mod6-ripple-7493'] as const;
    const noSyncReadings: CounterReading[] = noSyncIds.map((id, idx) => {
      const m = evaluateCounter({ powerOn: true, counterId: id, clockFreqKHz: 100 })!;
      return {
        id: `ns-${idx}`,
        counterId: id,
        shortName: COUNTER_SPECS[id].shortName,
        architecture: m.architecture,
        flipFlops: m.flipFlops,
        modulus: m.modulus,
        maxCount: m.maxCount,
        fOutTheoryKHz: m.fOutTheoryKHz,
        fOutMeasuredKHz: m.fOutMeasuredKHz,
        percentError: m.percentError,
        totalDelayNs: m.totalDelayNs,
        fMaxMHz: m.fMaxMHz,
        wrapVerified: true,
        setup: { clockFreqKHz: 100 },
      };
    });
    const noSyncSummary = summarizeCounterReadings(noSyncReadings, { clockFreqKHz: 100 });
    assert.equal(noSyncSummary.unlocked, false);
    assert.match(noSyncSummary.unlockReason ?? '', /synchronous/i);
  });
});
