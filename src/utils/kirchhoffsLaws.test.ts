import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BATTERY_E1_OPTIONS_V,
  BATTERY_E2_OPTIONS_V,
  RESISTOR_R1_OPTIONS_OHM,
  RESISTOR_R2_OPTIONS_OHM,
  RESISTOR_R3_OPTIONS_OHM,
  computeKirchhoffSummary,
  createKirchhoffReading,
  evaluateKirchhoffCircuit,
  isKirchhoffResultUnlocked,
  validateKirchhoffReading,
} from './kirchhoffsLaws';

test('all 243 selectable two-loop configurations obey KCL (I1 = I2 + I3 > 0) and KVL (sum V = 0) exactly', () => {
  for (const e1V of BATTERY_E1_OPTIONS_V) {
    for (const e2V of BATTERY_E2_OPTIONS_V) {
      for (const r1Ohm of RESISTOR_R1_OPTIONS_OHM) {
        for (const r2Ohm of RESISTOR_R2_OPTIONS_OHM) {
          for (const r3Ohm of RESISTOR_R3_OPTIONS_OHM) {
            const st = evaluateKirchhoffCircuit({
              e1V,
              e2V,
              r1Ohm,
              r2Ohm,
              r3Ohm,
              keyClosed: true,
            });
            assert.ok(st.i1A > 0.05, `I1 must be positive, got ${st.i1A}`);
            assert.ok(st.i2A > 0.05, `I2 must be positive, got ${st.i2A}`);
            assert.ok(st.i3A > 0.02, `I3 must be positive, got ${st.i3A}`);
            assert.ok(
              Math.abs(st.i1A - (st.i2A + st.i3A)) <= 0.002,
              `KCL failed for ${e1V},${e2V},${r1Ohm},${r2Ohm},${r3Ohm}: ${st.i1A} vs ${st.i2A + st.i3A}`
            );
            assert.ok(
              Math.abs(e1V - st.vR1V - st.vR2V) <= 0.03,
              `Loop 1 KVL failed: ${e1V} - ${st.vR1V} - ${st.vR2V}`
            );
            assert.ok(
              Math.abs(st.vR2V - st.vR3V - e2V) <= 0.03,
              `Loop 2 KVL failed: ${st.vR2V} - ${st.vR3V} - ${e2V}`
            );
          }
        }
      }
    }
  }
});

test('open circuit key yields zero currents and refuses adding a reading with clear reason', () => {
  const openState = evaluateKirchhoffCircuit({
    e1V: 10,
    e2V: 2,
    r1Ohm: 10,
    r2Ohm: 20,
    r3Ohm: 15,
    keyClosed: false,
  });
  assert.equal(openState.i1A, 0);
  assert.equal(openState.i2A, 0);
  assert.equal(openState.i3A, 0);

  const check = validateKirchhoffReading(openState, []);
  assert.equal(check.allowed, false);
  assert.match(check.warning ?? '', /open/i);
});

test('duplicate circuit setting is refused and result unlocks only at >= 3 distinct settings', () => {
  const cfg1 = { e1V: 10, e2V: 2, r1Ohm: 10, r2Ohm: 20, r3Ohm: 15 };
  const cfg2 = { e1V: 12, e2V: 1.5, r1Ohm: 10, r2Ohm: 30, r3Ohm: 25 };
  const cfg3 = { e1V: 8, e2V: 3, r1Ohm: 20, r2Ohm: 40, r3Ohm: 35 };

  const r1 = createKirchhoffReading('k1', 1, cfg1, () => 0.5);
  const dupCheck = validateKirchhoffReading(
    evaluateKirchhoffCircuit({ ...cfg1, keyClosed: true }),
    [r1]
  );
  assert.equal(dupCheck.allowed, false);
  assert.equal(dupCheck.isDuplicate, true);

  const r2 = createKirchhoffReading('k2', 2, cfg2, () => 0.5);
  const r3 = createKirchhoffReading('k3', 3, cfg3, () => 0.5);

  assert.equal(isKirchhoffResultUnlocked(computeKirchhoffSummary([r1])), false);
  assert.equal(isKirchhoffResultUnlocked(computeKirchhoffSummary([r1, r2])), false);

  // Even 3 rows with duplicate setting remains locked
  const r1Dup = { ...r1, id: 'k1d', index: 3 };
  const sumDup = computeKirchhoffSummary([r1, r1Dup, r2]);
  assert.equal(sumDup.distinctCount, 2);
  assert.equal(isKirchhoffResultUnlocked(sumDup), false);

  const sum3 = computeKirchhoffSummary([r1, r2, r3]);
  assert.equal(isKirchhoffResultUnlocked(sum3), true);
  assert.ok((sum3.meanKclPercentDiff ?? 99) < 1.5);
  assert.ok((sum3.meanOverallKvlPercentDiff ?? 99) < 1.5);
});
