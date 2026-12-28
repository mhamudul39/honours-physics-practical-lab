import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HCO_THEORETICAL_CONST,
  computeHcoLiveState,
  computeHcoSummary,
  computeHcoTheoreticalKhz,
  createHcoReading,
  validateHcoReading,
} from './hartleyColpitts';

test('Hartley and Colpitts oscillators obey f = 1/(2 pi sqrt(L_eq C_eq)) and reproduce f = 1/T exactly', () => {
  // Hartley: L1=0.4 mH, L2=0.6 mH -> L_eq=1.0 mH, C=10 nF -> f = 50.33 kHz
  const fTh = computeHcoTheoreticalKhz(1.0, 10.0);
  assert.ok(Math.abs(fTh - 50.33) < 0.05);

  const hartley = computeHcoLiveState({
    powerOn: true,
    benchId: 'air-core',
    mode: 'hartley',
    l1Mh: 0.4,
    l2Mh: 0.6,
    cTankNf: 10.0,
    lTankMh: 1.0,
    c1Nf: 20.0,
    c2Nf: 20.0,
  });
  assert.equal(hartley.lEqMh, 1.0);
  assert.equal(hartley.cEqNf, 10.0);
  assert.equal(hartley.measuredFreqKhz, Number((1000 / hartley.periodUs).toFixed(2)));
  assert.ok(Math.abs(hartley.measuredFreqKhz - fTh) / fTh < 0.015);

  // Colpitts: L=1.0 mH, C1=20 nF, C2=20 nF -> C_eq = 10 nF -> same f = 50.33 kHz
  const colpitts = computeHcoLiveState({
    powerOn: true,
    benchId: 'air-core',
    mode: 'colpitts',
    l1Mh: 0.4,
    l2Mh: 0.6,
    cTankNf: 10.0,
    lTankMh: 1.0,
    c1Nf: 20.0,
    c2Nf: 20.0,
  });
  assert.equal(colpitts.lEqMh, 1.0);
  assert.equal(colpitts.cEqNf, 10.0);
  assert.equal(colpitts.measuredFreqKhz, Number((1000 / colpitts.periodUs).toFixed(2)));
});

test('validateHcoReading refuses power OFF, invalid inputs, duplicate mode settings, and bench mismatch', () => {
  const off = computeHcoLiveState({
    powerOn: false,
    benchId: 'air-core',
    mode: 'hartley',
    l1Mh: 0.4,
    l2Mh: 0.6,
    cTankNf: 10.0,
    lTankMh: 1.0,
    c1Nf: 20.0,
    c2Nf: 20.0,
  });
  assert.equal(validateHcoReading(off, []).ok, false);

  const onH = computeHcoLiveState({
    powerOn: true,
    benchId: 'air-core',
    mode: 'hartley',
    l1Mh: 0.4,
    l2Mh: 0.6,
    cTankNf: 10.0,
    lTankMh: 1.0,
    c1Nf: 20.0,
    c2Nf: 20.0,
  });
  assert.equal(validateHcoReading(onH, []).ok, true);
  const r1 = createHcoReading(onH);
  assert.equal(validateHcoReading(onH, [r1]).ok, false);

  // Same L_eq*C_eq in Colpitts mode is allowed because mode differs!
  const onC = computeHcoLiveState({
    powerOn: true,
    benchId: 'air-core',
    mode: 'colpitts',
    l1Mh: 0.4,
    l2Mh: 0.6,
    cTankNf: 10.0,
    lTankMh: 1.0,
    c1Nf: 20.0,
    c2Nf: 20.0,
  });
  assert.equal(validateHcoReading(onC, [r1]).ok, true);

  // Bench mismatch refused
  const otherBench = computeHcoLiveState({
    powerOn: true,
    benchId: 'ferrite-core',
    mode: 'colpitts',
    l1Mh: 0.4,
    l2Mh: 0.6,
    cTankNf: 10.0,
    lTankMh: 1.0,
    c1Nf: 20.0,
    c2Nf: 20.0,
  });
  assert.equal(validateHcoReading(otherBench, [r1]).ok, false);
});

test('computeHcoSummary requires 3 Hartley and 3 Colpitts points, recovers slope 1/(2 pi), and gates on bench change', () => {
  const mkH = (l1: number, l2: number, c: number) =>
    createHcoReading(
      computeHcoLiveState({
        powerOn: true,
        benchId: 'air-core',
        mode: 'hartley',
        l1Mh: l1,
        l2Mh: l2,
        cTankNf: c,
        lTankMh: 1.0,
        c1Nf: 20.0,
        c2Nf: 20.0,
      })
    );
  const mkC = (l: number, c1: number, c2: number) =>
    createHcoReading(
      computeHcoLiveState({
        powerOn: true,
        benchId: 'air-core',
        mode: 'colpitts',
        l1Mh: 0.4,
        l2Mh: 0.6,
        cTankNf: 10.0,
        lTankMh: l,
        c1Nf: c1,
        c2Nf: c2,
      })
    );

  const hRows = [mkH(0.2, 0.3, 5), mkH(0.4, 0.6, 10), mkH(1.0, 1.5, 22)];
  const lockedHalf = computeHcoSummary(hRows, 'air-core');
  assert.equal(lockedHalf.isUnlocked, false);
  assert.equal(lockedHalf.hartleyCount, 3);
  assert.equal(lockedHalf.colpittsCount, 0);

  const cRows = [mkC(0.5, 10, 10), mkC(1.0, 20, 20), mkC(2.2, 47, 47)];
  const all = [...hRows, ...cRows];
  const unlocked = computeHcoSummary(all, 'air-core');
  assert.equal(unlocked.isUnlocked, true);
  assert.equal(unlocked.totalReadings, 6);
  assert.ok(
    Math.abs(unlocked.hartleyFit!.experimentalConst - HCO_THEORETICAL_CONST) / HCO_THEORETICAL_CONST < 0.02
  );
  assert.ok(
    Math.abs(unlocked.colpittsFit!.experimentalConst - HCO_THEORETICAL_CONST) / HCO_THEORETICAL_CONST < 0.02
  );

  // Changing bench keeps rows and Result visible and frozen under recorded bench
  const mismatch = computeHcoSummary(all, 'ferrite-core');
  assert.equal(mismatch.benchMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.recordedBenchId, 'air-core');
  assert.equal(mismatch.hartleyFit?.experimentalConst, unlocked.hartleyFit?.experimentalConst);
  assert.equal(mismatch.totalReadings, 6);
});
