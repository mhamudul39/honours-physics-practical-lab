import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HALL_MIN_READINGS,
  HallReading,
  computeHallLiveState,
  computeHallSummary,
  createHallReading,
  validateHallReading,
} from './hallEffect';

test('hall effect starts OFF and refuses recording while OFF', () => {
  const off = computeHallLiveState({
    powerOn: false,
    slabId: 'slab-a',
    probeCurrentMa: 4.0,
    magneticFieldT: 0.3,
  });
  assert.equal(off.hallVoltageMv, 0);
  assert.equal(validateHallReading(off, []).ok, false);
});

test('hall effect identifies n-type for Slab A and p-type for Slab B and freezes on setup change', () => {
  const rowsA: HallReading[] = [];
  for (const b of [0.1, 0.3, 0.5, 0.6]) {
    const live = computeHallLiveState({
      powerOn: true,
      slabId: 'slab-a',
      probeCurrentMa: 4.0,
      magneticFieldT: b,
    });
    assert.equal(validateHallReading(live, rowsA).ok, true);
    rowsA.push(createHallReading(live));
  }
  const sumA = computeHallSummary(rowsA, 'slab-a', 4.0);
  assert.equal(sumA.isUnlocked, true);
  assert.equal(sumA.totalReadings, 4);
  assert.ok(sumA.totalReadings > HALL_MIN_READINGS);
  assert.equal(sumA.measuredCarrierType, 'n-type (Electrons)');
  assert.ok(sumA.measuredRh1e3! < -3.5 && sumA.measuredRh1e3! > -4.1);
  assert.ok(sumA.carrierConcentrationM3! > 1e21 && sumA.carrierConcentrationM3! < 2.5e21);

  // Setup change keeps Result visible and frozen
  const mismatch = computeHallSummary(rowsA, 'slab-b', 6.0);
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.measuredRh1e3, sumA.measuredRh1e3);

  // Slab B gives positive R_H and p-type
  const rowsB: HallReading[] = [];
  for (const b of [0.2, 0.4, 0.6]) {
    const live = computeHallLiveState({
      powerOn: true,
      slabId: 'slab-b',
      probeCurrentMa: 4.0,
      magneticFieldT: b,
    });
    rowsB.push(createHallReading(live));
  }
  const sumB = computeHallSummary(rowsB, 'slab-b', 4.0);
  assert.equal(sumB.isUnlocked, true);
  assert.equal(sumB.measuredCarrierType, 'p-type (Holes)');
  assert.ok(sumB.measuredRh1e3! > 4.2 && sumB.measuredRh1e3! < 5.0);
});
