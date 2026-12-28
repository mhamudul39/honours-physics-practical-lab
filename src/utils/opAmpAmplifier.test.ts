import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  OpAmpAmpReading,
  computeOpAmpAmpLiveState,
  computeOpAmpAmpSummary,
  createOpAmpAmpReading,
  validateOpAmpAmpReading,
} from './opAmpAmplifier';

describe('Op-Amp Inverting and Non-Inverting Amplifier physics', () => {
  it('computes inverting gain -Rf/R1 with 180° phase inversion and non-inverting gain 1 + Rf/R1 with 0° phase', () => {
    const inv = computeOpAmpAmpLiveState({
      powerOn: true,
      mode: 'inverting',
      r1Kohm: 1.0,
      rfKohm: 4.7,
      vInPeak: 1.0,
    });
    assert.equal(inv.phaseDeg, 180);
    assert.ok(inv.vOutSigned < 0);
    assert.ok(Math.abs(inv.measuredGainSigned - -4.7) < 0.05);
    assert.equal(inv.measuredGainSigned, Number((inv.vOutSigned / inv.vInPeak).toFixed(4)));

    const nonInv = computeOpAmpAmpLiveState({
      powerOn: true,
      mode: 'non-inverting',
      r1Kohm: 1.0,
      rfKohm: 4.7,
      vInPeak: 1.0,
    });
    assert.equal(nonInv.phaseDeg, 0);
    assert.ok(nonInv.vOutSigned > 0);
    assert.ok(Math.abs(nonInv.measuredGainSigned - 5.7) < 0.05);
  });

  it('refuses recording when Power is OFF, when output saturates, or on duplicate (mode, Rf)', () => {
    const off = computeOpAmpAmpLiveState({
      powerOn: false,
      mode: 'inverting',
      r1Kohm: 1.0,
      rfKohm: 2.0,
      vInPeak: 1.0,
    });
    assert.equal(validateOpAmpAmpReading(off, []).ok, false);

    // Saturation check: 2.0 V * 10 = 20 V > 13.5 V rail
    const sat = computeOpAmpAmpLiveState({
      powerOn: true,
      mode: 'inverting',
      r1Kohm: 1.0,
      rfKohm: 10.0,
      vInPeak: 2.0,
    });
    assert.equal(sat.isSaturated, true);
    assert.equal(validateOpAmpAmpReading(sat, []).ok, false);

    const ok = computeOpAmpAmpLiveState({
      powerOn: true,
      mode: 'inverting',
      r1Kohm: 1.0,
      rfKohm: 2.0,
      vInPeak: 1.0,
    });
    const r0 = createOpAmpAmpReading(ok);
    assert.equal(validateOpAmpAmpReading(ok, [r0]).ok, false);
  });

  it('unlocks Result at 3 distinct readings across both modes and stays frozen on R1 change', () => {
    const rows: OpAmpAmpReading[] = [];
    for (const rf of [1.0, 3.3, 6.8]) {
      rows.push(
        createOpAmpAmpReading(
          computeOpAmpAmpLiveState({
            powerOn: true,
            mode: 'inverting',
            r1Kohm: 1.0,
            rfKohm: rf,
            vInPeak: 1.0,
          })
        )
      );
    }
    for (const rf of [1.0, 3.3]) {
      rows.push(
        createOpAmpAmpReading(
          computeOpAmpAmpLiveState({
            powerOn: true,
            mode: 'non-inverting',
            r1Kohm: 1.0,
            rfKohm: rf,
            vInPeak: 1.0,
          })
        )
      );
    }

    const summary = computeOpAmpAmpSummary(rows, 1.0);
    assert.equal(summary.isUnlocked, true);
    assert.equal(summary.totalReadings, 5);
    assert.equal(summary.phaseInversionObserved, true);
    assert.equal(summary.nonInvertingPhaseObserved, true);
    assert.ok((summary.meanErrorPct ?? 99) < 1.0);
    assert.ok(summary.invertingStats !== null && summary.invertingStats.slope !== null && Math.abs(summary.invertingStats.slope - 1.0) < 0.03);
    assert.ok(summary.nonInvertingStats !== null && summary.nonInvertingStats.intercept !== null && Math.abs(summary.nonInvertingStats.intercept - 1.0) < 0.05);

    // Changing R1 freezes Result without hiding it
    const frozen = computeOpAmpAmpSummary(rows, 2.0);
    assert.equal(frozen.isUnlocked, true);
    assert.equal(frozen.setupMismatch, true);
    assert.equal(frozen.recordedR1Kohm, 1.0);
  });
});
