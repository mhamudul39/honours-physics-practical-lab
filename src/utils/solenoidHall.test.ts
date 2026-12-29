import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MU_0,
  SolenoidAxialReading,
  SolenoidCoilSetup,
  SolenoidCurrentReading,
  buildTheoreticalAxialCurve,
  computeFiniteAxialFieldMt,
  computeInfiniteCentreFieldMt,
  computeSolenoidLiveState,
  createAxialReading,
  createCurrentReading,
  summarizeSolenoid,
  validateAxialRecord,
  validateCurrentRecord,
} from './solenoidHall';

test('Power OFF returns zero magnetic field and blocks recording', () => {
  const coil: SolenoidCoilSetup = { turnsN: 600, lengthCm: 30, radiusCm: 2.5 };
  const liveOff = computeSolenoidLiveState(false, 'axial', coil, 2.0, 0);

  assert.equal(liveOff.measuredFieldMt, 0);
  assert.equal(liveOff.measuredFieldGauss, 0);
  assert.equal(validateAxialRecord(liveOff, [], null).ok, false);
  assert.equal(validateCurrentRecord(liveOff, [], null).ok, false);
});

test('Finite solenoid B(x) equals ~B_centre at x=0 and drops to ~half at x = ±L/2', () => {
  const coil: SolenoidCoilSetup = { turnsN: 600, lengthCm: 30, radiusCm: 2.5 };
  const bInf = computeInfiniteCentreFieldMt(coil, 2.0);
  const expectedInf = MU_0 * (600 / 0.3) * 2.0 * 1000; // ~5.0265 mT
  assert.ok(Math.abs(bInf - expectedInf) < 1e-6);

  const bCentre = computeFiniteAxialFieldMt(coil, 2.0, 0);
  const bEnd = computeFiniteAxialFieldMt(coil, 2.0, 15);
  const bSym = computeFiniteAxialFieldMt(coil, 2.0, -15);

  assert.ok(bCentre < bInf && bCentre > bInf * 0.98, 'Finite centre should be slightly below infinite B_centre');
  assert.ok(Math.abs(bEnd - bSym) < 1e-9, 'Field must be symmetric in x');
  assert.ok(Math.abs(bEnd / bCentre - 0.5) < 0.02, 'Field at solenoid end should be ~half of centre field');
});

test('Recording axial profile and current sweep unlocks centre field comparison with < 1% finite error', () => {
  const coil: SolenoidCoilSetup = { turnsN: 600, lengthCm: 30, radiusCm: 2.5 };
  const axial: SolenoidAxialReading[] = [];
  const currents: SolenoidCurrentReading[] = [];

  for (const x of [-15, -7.5, 0, 7.5, 15]) {
    const live = computeSolenoidLiveState(true, 'axial', coil, 2.0, x);
    assert.equal(validateAxialRecord(live, axial, axial[0] ? coil : null).ok, true);
    axial.push(createAxialReading(live));
  }

  // Duplicate position rejected
  const dupLive = computeSolenoidLiveState(true, 'axial', coil, 2.0, 0);
  assert.equal(validateAxialRecord(dupLive, axial, coil).ok, false);

  // Current sweep at centre x = 0
  for (const curr of [1.0, 2.0, 3.0, 4.0]) {
    const live = computeSolenoidLiveState(true, 'current', coil, curr, 0);
    assert.equal(validateCurrentRecord(live, currents, coil).ok, true);
    currents.push(createCurrentReading(live));
  }

  // Non-zero x rejected in current sweep
  const offCentre = computeSolenoidLiveState(true, 'current', coil, 4.5, 5.0);
  assert.equal(validateCurrentRecord(offCentre, currents, coil).ok, false);

  const summary = summarizeSolenoid(axial, currents, coil, 2.0);
  assert.equal(summary.isUnlocked, true);
  assert.equal(summary.axialCount, 5);
  assert.equal(summary.currentCount, 4);
  assert.ok(summary.pctErrorVsFinite !== null && summary.pctErrorVsFinite < 1.0);
  assert.ok(summary.currentFit !== null && summary.currentFit.rSquared > 0.999);

  // Changing coil turns flags coilMismatch without altering recorded summary values
  const changedCoil: SolenoidCoilSetup = { turnsN: 800, lengthCm: 30, radiusCm: 2.5 };
  const frozen = summarizeSolenoid(axial, currents, changedCoil, 2.0);
  assert.equal(frozen.coilMismatch, true);
  assert.equal(frozen.theoreticalFiniteCentreMt, summary.theoreticalFiniteCentreMt);

  // Theoretical curve strictly bounded to [minX, maxX]
  const curve = buildTheoreticalAxialCurve(coil, 2.0, -15, 15, 60);
  assert.equal(curve[0].x, -15);
  assert.equal(curve[curve.length - 1].x, 15);
});
