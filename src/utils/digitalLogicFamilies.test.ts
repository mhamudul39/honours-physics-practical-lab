import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFamilyComparisonRows,
  evaluateLogicFamily,
  getFamilyThresholds,
  isDuplicateLogicReading,
  summarizeLogicReadings,
  type LogicFamilyReading,
} from './digitalLogicFamilies';

test('Power OFF returns null across TTL, CMOS, and ECL to prevent answer leakage', () => {
  for (const [family, supplyVoltage, vin] of [
    ['ttl', 5.0, 0.2],
    ['cmos', 5.0, 0.2],
    ['ecl', -5.2, -1.8],
  ] as const) {
    assert.equal(
      evaluateLogicFamily({ powerOn: false, family, supplyVoltage, vin }),
      null
    );
  }
});

test('Exact noise margin formulas NM_H = V_OH,min - V_IH,min and NM_L = V_IL,max - V_OL,max hold for TTL, CMOS, ECL', () => {
  const ttl = getFamilyThresholds('ttl', 5.0);
  assert.equal(ttl.vOHmin, 2.7);
  assert.equal(ttl.vIHmin, 2.0);
  assert.equal(ttl.vILmax, 0.8);
  assert.equal(ttl.vOLmax, 0.4);
  assert.equal(ttl.nmH, Number((ttl.vOHmin - ttl.vIHmin).toFixed(2)));
  assert.equal(ttl.nmL, Number((ttl.vILmax - ttl.vOLmax).toFixed(2)));
  assert.equal(ttl.nmH, 0.7);
  assert.equal(ttl.nmL, 0.4);

  const cmos = getFamilyThresholds('cmos', 5.0);
  assert.equal(cmos.nmH, 1.0);
  assert.equal(cmos.nmL, 1.0);
  assert.ok(cmos.powerMw < ttl.powerMw, 'Static CMOS power must be much smaller than TTL');

  const ecl = getFamilyThresholds('ecl', -5.2);
  assert.equal(ecl.nmH, Number((ecl.vOHmin - ecl.vIHmin).toFixed(2)));
  assert.equal(ecl.nmL, Number((ecl.vILmax - ecl.vOLmax).toFixed(2)));
  assert.equal(ecl.nmH, 0.14);
  assert.equal(ecl.nmL, 0.17);
  assert.ok(ecl.delayNs < ttl.delayNs && ecl.delayNs < cmos.delayNs, 'ECL must be fastest');
});

test('VTC sweeps invert monotonically from HIGH to LOW output across TTL, CMOS, and ECL', () => {
  const ttlLow = evaluateLogicFamily({ powerOn: true, family: 'ttl', supplyVoltage: 5.0, vin: 0.2 })!;
  const ttlHigh = evaluateLogicFamily({ powerOn: true, family: 'ttl', supplyVoltage: 5.0, vin: 4.0 })!;
  assert.ok(ttlLow.voutMeasured > 3.0 && ttlHigh.voutMeasured < 0.4);

  const cmosLow = evaluateLogicFamily({ powerOn: true, family: 'cmos', supplyVoltage: 5.0, vin: 0.2 })!;
  const cmosHigh = evaluateLogicFamily({ powerOn: true, family: 'cmos', supplyVoltage: 5.0, vin: 4.8 })!;
  assert.ok(cmosLow.voutMeasured > 4.7 && cmosHigh.voutMeasured < 0.3);

  const eclLow = evaluateLogicFamily({ powerOn: true, family: 'ecl', supplyVoltage: -5.2, vin: -1.8 })!;
  const eclHigh = evaluateLogicFamily({ powerOn: true, family: 'ecl', supplyVoltage: -5.2, vin: -0.8 })!;
  assert.ok(eclLow.voutMeasured > -1.0 && eclHigh.voutMeasured < -1.65);
});

test('Duplicate refusal, >=3 unlock threshold, frozen recordedSetup on family switch, and 3-family comparison table', () => {
  const vins = [0.2, 1.4, 4.0];
  const readings: LogicFamilyReading[] = vins.map((vin, i) => {
    const m = evaluateLogicFamily({
      powerOn: true,
      family: 'ttl',
      supplyVoltage: 5.0,
      vin,
    })!;
    return {
      id: `dlf-${i}`,
      family: m.family,
      supplyVoltage: m.supplyVoltage,
      vin: m.vin,
      voutMeasured: m.voutMeasured,
      voutTheoretical: m.voutTheoretical,
      percentError: m.percentError,
      logicRegion: m.logicRegion,
      ...m.thresholds,
    };
  });

  assert.equal(isDuplicateLogicReading(readings, { family: 'ttl', supplyVoltage: 5.0, vin: 1.4 }), true);
  assert.equal(isDuplicateLogicReading(readings, { family: 'ttl', supplyVoltage: 5.0, vin: 2.0 }), false);

  assert.equal(
    summarizeLogicReadings(readings.slice(0, 2), { family: 'ttl', supplyVoltage: 5.0 }).unlocked,
    false
  );

  const summary = summarizeLogicReadings(readings, { family: 'ecl', supplyVoltage: -5.2 });
  assert.equal(summary.unlocked, true);
  assert.equal(summary.recordedSetup.family, 'ttl');
  assert.equal(summary.recordedSetup.supplyVoltage, 5.0);

  const table = buildFamilyComparisonRows('ttl', 5.0);
  assert.equal(table.length, 3);
  assert.deepEqual(
    table.map((r) => r.family),
    ['ttl', 'cmos', 'ecl']
  );
});
