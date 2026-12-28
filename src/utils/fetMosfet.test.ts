import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FET_DEVICES,
  FetReading,
  computeFetLiveState,
  computeFetSummary,
  createFetReading,
  validateFetReading,
} from './fetMosfet';

describe('fetMosfet characteristics and parameter extraction', () => {
  it('keeps drain current zeroed when DC supplies are OFF and blocks recording', () => {
    const live = computeFetLiveState({
      powerOn: false,
      deviceId: 'jfet-bfw10',
      mode: 'drain',
      vgsV: -1.0,
      vdsV: 8.0,
    });
    assert.equal(live.idMa, 0);
    assert.equal(live.region, 'Power OFF');
    assert.equal(validateFetReading(live, []).ok, false);
  });

  it('accurately extracts g_m, r_d, and pinch-off V_P for N-channel JFET', () => {
    const readings: FetReading[] = [];
    // Drain saturation readings at V_GS = -1.0 V
    for (const vds of [6.0, 8.0, 10.0, 12.0]) {
      const live = computeFetLiveState({
        powerOn: true,
        deviceId: 'jfet-bfw10',
        mode: 'drain',
        vgsV: -1.0,
        vdsV: vds,
      });
      assert.equal(live.region, 'Saturation');
      assert.equal(validateFetReading(live, readings).ok, true);
      readings.push(createFetReading(live));
    }

    // Still locked before transfer readings
    assert.equal(computeFetSummary(readings, 'jfet-bfw10').isUnlocked, false);

    // Transfer active saturation readings at V_DS = 8.0 V
    for (const vgs of [0.0, -1.0, -2.0, -3.0]) {
      const live = computeFetLiveState({
        powerOn: true,
        deviceId: 'jfet-bfw10',
        mode: 'transfer',
        vgsV: vgs,
        vdsV: 8.0,
      });
      assert.equal(validateFetReading(live, readings).ok, true);
      readings.push(createFetReading(live));
    }

    // Duplicate transfer reading refused
    const dupLive = computeFetLiveState({
      powerOn: true,
      deviceId: 'jfet-bfw10',
      mode: 'transfer',
      vgsV: -1.0,
      vdsV: 8.0,
    });
    assert.equal(validateFetReading(dupLive, readings).ok, false);

    const summary = computeFetSummary(readings, 'jfet-bfw10');
    assert.equal(summary.isUnlocked, true);
    assert.ok(summary.measuredVpOrThV !== null);
    assert.ok(Math.abs(summary.measuredVpOrThV! - -4.0) < 0.08);
    assert.ok(summary.gmErrorPct !== null && summary.gmErrorPct < 5);
    assert.ok(summary.rdErrorPct !== null && summary.rdErrorPct < 6);

    // Device mismatch keeps Result visible and frozen under recorded device
    const mismatch = computeFetSummary(readings, 'mosfet-2n7000');
    assert.equal(mismatch.deviceMismatch, true);
    assert.equal(mismatch.isUnlocked, true);
    assert.equal(mismatch.recordedDeviceId, 'jfet-bfw10');
    assert.equal(mismatch.measuredVpOrThV, summary.measuredVpOrThV);
  });

  it('accurately extracts g_m, r_d, and threshold V_th for Enhancement MOSFET', () => {
    const readings: FetReading[] = [];
    for (const vds of [6.0, 8.0, 10.0, 12.0]) {
      const live = computeFetLiveState({
        powerOn: true,
        deviceId: 'mosfet-2n7000',
        mode: 'drain',
        vgsV: 3.5,
        vdsV: vds,
      });
      readings.push(createFetReading(live));
    }
    for (const vgs of [2.5, 3.0, 3.5, 4.0]) {
      const live = computeFetLiveState({
        powerOn: true,
        deviceId: 'mosfet-2n7000',
        mode: 'transfer',
        vgsV: vgs,
        vdsV: 8.0,
      });
      readings.push(createFetReading(live));
    }
    const summary = computeFetSummary(readings, 'mosfet-2n7000');
    assert.equal(summary.isUnlocked, true);
    assert.ok(summary.measuredVpOrThV !== null);
    assert.ok(Math.abs(summary.measuredVpOrThV! - 2.0) < 0.08);
    assert.ok(summary.gmErrorPct !== null && summary.gmErrorPct < 5);
    assert.ok(summary.rdErrorPct !== null && summary.rdErrorPct < 6);
  });

  it('keeps pre-measurement device labels free of hidden target parameters', () => {
    for (const dev of Object.values(FET_DEVICES)) {
      assert.ok(!dev.safeLabel.includes('10.0'));
      assert.ok(!dev.safeLabel.includes('4.00'));
      assert.ok(!dev.safeLabel.includes('2.00'));
      assert.ok(!dev.safeLabel.includes('1.60'));
    }
  });
});
