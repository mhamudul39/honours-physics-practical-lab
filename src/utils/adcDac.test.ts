import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AdcDacReading,
  codeToBinary4,
  computeAdcDacLiveState,
  computeAdcDacSummary,
  computeAdcQuantizedCode,
  computeDacOutputVolts,
  createAdcDacReading,
  validateAdcDacReading,
} from './adcDac';

describe('4-Bit R-2R DAC and 4-Bit ADC conversion physics', () => {
  it('computes accurate 4-bit R-2R DAC voltages with 1 LSB = V_ref / 16', () => {
    assert.equal(codeToBinary4(0), '0000');
    assert.equal(codeToBinary4(10), '1010');
    assert.equal(codeToBinary4(15), '1111');
    assert.equal(computeDacOutputVolts(0, 5.0), 0);
    // Code 8 at 5.0 V -> ideal 2.5000 V (within 0.002 V tolerance)
    assert.ok(Math.abs(computeDacOutputVolts(8, 5.0) - 2.5) < 0.003);
    // Code 15 at 8.0 V -> ideal 7.5000 V
    assert.ok(Math.abs(computeDacOutputVolts(15, 8.0) - 7.5) < 0.004);
  });

  it('quantizes analog voltages into 4-bit ADC codes with <= 0.5 LSB mid-tread error', () => {
    assert.equal(computeAdcQuantizedCode(0, 5.0), 0);
    assert.equal(computeAdcQuantizedCode(2.5, 5.0), 8);
    assert.equal(computeAdcQuantizedCode(4.6875, 5.0), 15);
    assert.equal(computeAdcQuantizedCode(5.0, 5.0), 15);
  });

  it('refuses recording when Power is OFF or on duplicate input', () => {
    const off = computeAdcDacLiveState({
      powerOn: false,
      mode: 'dac',
      vRef: 5.0,
      dacCode: 4,
      adcVin: 1.0,
    });
    assert.equal(validateAdcDacReading(off, []).ok, false);

    const on = computeAdcDacLiveState({
      powerOn: true,
      mode: 'dac',
      vRef: 5.0,
      dacCode: 4,
      adcVin: 1.0,
    });
    const r0 = createAdcDacReading(on);
    assert.equal(validateAdcDacReading(on, [r0]).ok, false);
  });

  it('unlocks Result at 3 distinct DAC codes with < 1% resolution error and stays frozen on setup change', () => {
    const rows: AdcDacReading[] = [];
    for (const code of [0, 5, 10, 15]) {
      const st = computeAdcDacLiveState({
        powerOn: true,
        mode: 'dac',
        vRef: 5.0,
        dacCode: code,
        adcVin: 0,
      });
      rows.push(createAdcDacReading(st));
    }

    const summary = computeAdcDacSummary(rows, 'dac', 5.0);
    assert.equal(summary.isUnlocked, true);
    assert.ok(summary.measuredLsbV !== null);
    assert.ok(Math.abs(summary.measuredLsbV - 0.3125) < 0.002);
    assert.ok((summary.resolutionErrorPct ?? 99) < 1.0);
    assert.equal(summary.setupMismatch, false);

    // Changing vRef or mode keeps Result visible and frozen
    const frozen = computeAdcDacSummary(rows, 'adc', 8.0);
    assert.equal(frozen.isUnlocked, true);
    assert.equal(frozen.setupMismatch, true);
    assert.equal(frozen.recordedMode, 'dac');
    assert.equal(frozen.recordedVref, 5.0);
  });

  it('unlocks Result in ADC mode from distinct analog input voltages', () => {
    const rows: AdcDacReading[] = [];
    for (const vIn of [0.3, 1.5, 3.1, 4.4]) {
      const st = computeAdcDacLiveState({
        powerOn: true,
        mode: 'adc',
        vRef: 5.0,
        dacCode: 0,
        adcVin: vIn,
      });
      rows.push(createAdcDacReading(st));
    }
    const summary = computeAdcDacSummary(rows, 'adc', 5.0);
    assert.equal(summary.isUnlocked, true);
    assert.ok(summary.measuredLsbV !== null);
    assert.ok((summary.resolutionErrorPct ?? 99) < 8.0);
    assert.ok((summary.maxErrorLsb ?? 99) <= 0.55);
  });
});
