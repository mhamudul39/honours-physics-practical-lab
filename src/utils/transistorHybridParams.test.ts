import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HYBRID_TRANSISTORS,
  buildHybridReading,
  computeCollectorCurrentMa,
  computeHybridLiveState,
  computeHybridSummary,
  computeIbForVbe,
  validateHybridReading,
} from './transistorHybridParams';

test('CE transistor model reproduces active forward gain h_fe, output conductance h_oe, and input impedance h_ie', () => {
  const ic20 = computeCollectorCurrentMa(20, 6.0, 'bc547b');
  const ic60 = computeCollectorCurrentMa(60, 6.0, 'bc547b');
  const hfe = (ic60 - ic20) / ((60 - 20) / 1000);
  assert.ok(Math.abs(hfe - HYBRID_TRANSISTORS.bc547b.hfeStd) < 1.5);

  const icLowV = computeCollectorCurrentMa(40, 2.0, 'bc547b');
  const icHighV = computeCollectorCurrentMa(40, 10.0, 'bc547b');
  const hoeMicroS = ((icHighV - icLowV) * 1e-3 / 8.0) * 1e6;
  assert.ok(Math.abs(hoeMicroS - HYBRID_TRANSISTORS.bc547b.hoeStdMicroS) < 2.5);

  const ib1 = computeIbForVbe(0.656, 6.0, 'bc547b');
  const ib2 = computeIbForVbe(0.704, 6.0, 'bc547b');
  const hie = (0.704 - 0.656) / ((ib2 - ib1) * 1e-6);
  assert.ok(Math.abs(hie - HYBRID_TRANSISTORS.bc547b.hieStdOhm) < 15);
});

test('validateHybridReading refuses power OFF, duplicates, and specimen mismatch', () => {
  const off = computeHybridLiveState(false, 'bc547b', 'output', 40, 6.0, 0.68);
  assert.equal(validateHybridReading(off, []).ok, false);

  const on = computeHybridLiveState(true, 'bc547b', 'output', 40, 6.0, 0.68);
  assert.equal(validateHybridReading(on, []).ok, true);
  const r1 = buildHybridReading(on)!;
  assert.equal(validateHybridReading(on, [r1]).ok, false);

  const other = computeHybridLiveState(true, '2n2222a', 'output', 20, 6.0, 0.68);
  assert.equal(validateHybridReading(other, [r1]).ok, false);
});

test('computeHybridSummary stays locked until output and input curves allow extracting h_fe, h_ie, h_oe, and gates on specimen change', () => {
  const outPoints = [
    [20, 6.0],
    [40, 2.0],
    [40, 6.0],
    [40, 10.0],
    [60, 6.0],
  ].map(([ib, vce]) =>
    buildHybridReading(computeHybridLiveState(true, 'bc547b', 'output', ib, vce, 0.68))!
  );

  // Only output readings -> still locked because h_ie needs input curve
  const onlyOut = computeHybridSummary(outPoints, 'bc547b');
  assert.equal(onlyOut.isUnlocked, false);
  assert.equal(onlyOut.hfe, null);

  const inPoints = [0.656, 0.68, 0.704].map((vbe) =>
    buildHybridReading(computeHybridLiveState(true, 'bc547b', 'input', 40, 6.0, vbe))!
  );

  const all = [...outPoints, ...inPoints];
  const unlocked = computeHybridSummary(all, 'bc547b');
  assert.equal(unlocked.isUnlocked, true);
  assert.equal(unlocked.totalReadings, 8);
  assert.ok(unlocked.hfe !== null && Math.abs(unlocked.hfe - 120) < 1.5);
  assert.ok(unlocked.hieOhm !== null && Math.abs(unlocked.hieOhm - 1200) < 20);
  assert.ok(unlocked.hoeMicroS !== null && Math.abs(unlocked.hoeMicroS - 40) < 2.5);

  // Changing specimen keeps Result visible and frozen under recorded transistor
  const mismatch = computeHybridSummary(all, '2n2222a');
  assert.equal(mismatch.hasSetupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.recordedTransistorId, 'bc547b');
  assert.equal(mismatch.hfe, unlocked.hfe);
  assert.equal(mismatch.totalReadings, 8);
});
