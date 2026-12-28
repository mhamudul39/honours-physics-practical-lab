import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TRANSMITTER_BENCHES,
  TransmitterReading,
  computeModIndexFromEnvelope,
  computeTransmitterLiveState,
  computeTransmitterSummary,
  createTransmitterReading,
  validateTransmitterReading,
} from './radioTransmitter';

describe('radioTransmitter physics and validation', () => {
  it('keeps outputs zeroed when +12 V DC supply is OFF and blocks recording', () => {
    const live = computeTransmitterLiveState({
      powerOn: false,
      benchId: 'tx-mw',
      modFreqKhz: 1.0,
      modAmpV: 1.0,
    });
    assert.equal(live.carrierFreqKhz, 0);
    assert.equal(live.aMaxV, 0);
    assert.equal(live.aMinV, 0);
    const val = validateTransmitterReading(live, []);
    assert.equal(val.ok, false);
    assert.ok(val.reason && val.reason.includes('ON'));
  });

  it('reproduces modulation index m identically from displayed rounded A_max and A_min', () => {
    const live = computeTransmitterLiveState({
      powerOn: true,
      benchId: 'tx-mw',
      modFreqKhz: 2.0,
      modAmpV: 1.5,
    });
    const expectedM = computeModIndexFromEnvelope(live.aMaxV, live.aMinV);
    assert.ok(Math.abs(live.modIndex - expectedM) < 1e-4);
    assert.equal(live.lsbKhz, 998);
    assert.equal(live.usbKhz, 1002);
    assert.equal(live.amBandwidthKhz, 4);
  });

  it('refuses duplicates, locks until 3 distinct V_m values, and computes OLS sensitivity accurately', () => {
    const readings: TransmitterReading[] = [];
    for (const vm of [0.5, 1.0, 1.5, 2.0]) {
      const live = computeTransmitterLiveState({
        powerOn: true,
        benchId: 'tx-mw',
        modFreqKhz: 1.0,
        modAmpV: vm,
      });
      assert.equal(validateTransmitterReading(live, readings).ok, true);
      readings.push(createTransmitterReading(live));
    }

    // Duplicate refused
    const dupLive = computeTransmitterLiveState({
      powerOn: true,
      benchId: 'tx-mw',
      modFreqKhz: 1.0,
      modAmpV: 1.0,
    });
    assert.equal(validateTransmitterReading(dupLive, readings).ok, false);

    // Locked with only 2 readings
    const locked = computeTransmitterSummary(readings.slice(0, 2), 'tx-mw');
    assert.equal(locked.isUnlocked, false);

    // Unlocked with 4 readings
    const summary = computeTransmitterSummary(readings, 'tx-mw');
    assert.equal(summary.isUnlocked, true);
    assert.equal(summary.carrierFreqKhz, 1000);
    assert.equal(summary.latestLsbKhz, 999);
    assert.equal(summary.latestUsbKhz, 1001);
    assert.ok(summary.olsSlopePerV !== null);
    assert.ok(Math.abs(summary.olsSlopePerV! - 0.4) < 0.02);
    assert.ok(summary.sensitivityErrorPct !== null && summary.sensitivityErrorPct < 5);

    // Bench mismatch keeps Result visible and frozen under recorded module
    const mismatch = computeTransmitterSummary(readings, 'tx-sw');
    assert.equal(mismatch.benchMismatch, true);
    assert.equal(mismatch.isUnlocked, true);
    assert.equal(mismatch.recordedBenchId, 'tx-mw');
    assert.equal(mismatch.olsSlopePerV, summary.olsSlopePerV);
  });

  it('ensures safe pre-measurement labels do not leak carrier frequency or sensitivity', () => {
    for (const bench of Object.values(TRANSMITTER_BENCHES)) {
      assert.ok(!bench.safeLabel.includes('1000'));
      assert.ok(!bench.safeLabel.includes('1500'));
      assert.ok(!bench.safeLabel.includes('0.40'));
      assert.ok(!bench.safeLabel.includes('0.50'));
    }
  });
});
