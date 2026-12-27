import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRATING_REQUIRED_R_SODIUM,
  GRATING_SODIUM_D1_NM,
  GRATING_SODIUM_D2_NM,
  computeEyepieceDoubletIntensity,
  computeGratingOrderPhysics,
  computeGratingSummary,
  computeMaxObservableOrder,
  evaluateGratingLiveState,
  validateGratingReading,
  type GratingReading,
} from './resolvingPowerGrating';

test('grating equation (a+b) sin theta = m lambda and Rayleigh resolving power R = m * N * W work accurately', () => {
  const N = 5000;
  const W = 0.3; // N_total = 1500
  assert.equal(computeMaxObservableOrder(N), 3);

  const m1 = computeGratingOrderPhysics(1, N, W);
  assert.equal(m1.observable, true);
  assert.equal(m1.totalLines, 1500);
  assert.equal(m1.resolvingPower, 1500);
  assert.equal(m1.isResolved, true);
  assert.ok(m1.thetaD2Deg !== null && m1.thetaD1Deg !== null);
  assert.ok(m1.thetaD1Deg > m1.thetaD2Deg);

  // Narrow width W = 0.10 cm => N_total = 500 => m=1 has R=500 < 982 (unresolved), m=2 has R=1000 >= 982 (resolved!)
  const m1Narrow = computeGratingOrderPhysics(1, N, 0.1);
  const m2Narrow = computeGratingOrderPhysics(2, N, 0.1);
  assert.equal(m1Narrow.isResolved, false);
  assert.equal(m1Narrow.thetaD1Deg, m1Narrow.thetaD2Deg); // merged band
  assert.equal(m2Narrow.isResolved, true);
  assert.ok((m2Narrow.thetaD1Deg ?? 0) > (m2Narrow.thetaD2Deg ?? 0));

  // Eyepiece intensity dip check: unresolved has central peak ~1, well-resolved has central dip < 0.85
  const centerUnresolved = computeEyepieceDoubletIntensity(0, GRATING_REQUIRED_R_SODIUM * 0.5);
  const centerResolved = computeEyepieceDoubletIntensity(0, GRATING_REQUIRED_R_SODIUM * 1.5);
  assert.ok(centerUnresolved > 0.95);
  assert.ok(centerResolved < 0.35);
});

test('validateGratingReading refuses power OFF, misaligned telescope, duplicate orders, and setup mismatch', () => {
  const m1 = computeGratingOrderPhysics(1, 5000, 0.3);
  const center1 = m1.thetaCenterDeg ?? 17.136;

  // Power OFF refused
  const offLive = evaluateGratingLiveState({
    powerOn: false,
    linesPerCm: 5000,
    widthCm: 0.3,
    telescopeAngleDeg: center1,
  });
  const offCheck = validateGratingReading({
    live: offLive,
    isNValid: true,
    isWValid: true,
    hasSetupMismatch: false,
    existingReadings: [],
  });
  assert.equal(offCheck.ok, false);
  assert.match(offCheck.reason ?? '', /Switch ON/i);

  // Off-order angle (e.g. 25 deg) refused
  const offOrderLive = evaluateGratingLiveState({
    powerOn: true,
    linesPerCm: 5000,
    widthCm: 0.3,
    telescopeAngleDeg: 25.0,
  });
  const offOrderCheck = validateGratingReading({
    live: offOrderLive,
    isNValid: true,
    isWValid: true,
    hasSetupMismatch: false,
    existingReadings: [],
  });
  assert.equal(offOrderCheck.ok, false);
  assert.match(offOrderCheck.reason ?? '', /not aligned/i);

  // Aligned on m = 1 accepted
  const onLive = evaluateGratingLiveState({
    powerOn: true,
    linesPerCm: 5000,
    widthCm: 0.3,
    telescopeAngleDeg: center1,
  });
  assert.equal(
    validateGratingReading({
      live: onLive,
      isNValid: true,
      isWValid: true,
      hasSetupMismatch: false,
      existingReadings: [],
    }).ok,
    true
  );

  // Duplicate order m = 1 refused
  const existing: GratingReading[] = [
    {
      id: 'g1',
      linesPerCm: 5000,
      widthCm: 0.3,
      order: 1,
      thetaD2Deg: m1.thetaD2Deg!,
      thetaD1Deg: m1.thetaD1Deg!,
      sinThetaD2: m1.sinThetaD2!,
      sinThetaD1: m1.sinThetaD1!,
      resolvedInOrder: m1.isResolved,
    },
  ];
  const dupCheck = validateGratingReading({
    live: onLive,
    isNValid: true,
    isWValid: true,
    hasSetupMismatch: false,
    existingReadings: existing,
  });
  assert.equal(dupCheck.ok, false);
  assert.match(dupCheck.reason ?? '', /duplicate|already recorded/i);
});

test('computeGratingSummary locks below 3 distinct orders, recovers sodium doublet & R accurately, never caps count, and freezes/gates result on constant change', () => {
  const N = 4000; // allows orders m = 1, 2, 3, 4
  const W = 0.35; // N_total = 1400
  const mkReading = (order: number): GratingReading => {
    const p = computeGratingOrderPhysics(order, N, W);
    return {
      id: `g-${order}`,
      linesPerCm: N,
      widthCm: W,
      order,
      thetaD2Deg: p.thetaD2Deg!,
      thetaD1Deg: p.thetaD1Deg!,
      sinThetaD2: p.sinThetaD2!,
      sinThetaD1: p.sinThetaD1!,
      resolvedInOrder: p.isResolved,
    };
  };

  // 2 readings -> strictly locked
  const s2 = computeGratingSummary([mkReading(1), mkReading(2)], {
    linesPerCm: N,
    widthCm: W,
  });
  assert.equal(s2.isUnlocked, false);
  assert.equal(s2.lambdaD2Nm, null);
  assert.equal(s2.totalReadings, 2);

  // 4 readings -> unlocked, uncapped count = 4, recovers 589.0 & 589.6 nm and R
  const fourReadings = [1, 2, 3, 4].map(mkReading);
  const s4 = computeGratingSummary(fourReadings, { linesPerCm: N, widthCm: W });
  assert.equal(s4.isUnlocked, true);
  assert.equal(s4.totalReadings, 4);
  assert.equal(s4.distinctOrders, 4);
  assert.ok(s4.fitD2 !== null && s4.fitD1 !== null);
  assert.equal(s4.fitD2.minOrder, 1);
  assert.equal(s4.fitD2.maxOrder, 4);
  assert.ok(Math.abs((s4.lambdaD2Nm ?? 0) - GRATING_SODIUM_D2_NM) < 0.2);
  assert.ok(Math.abs((s4.lambdaD1Nm ?? 0) - GRATING_SODIUM_D1_NM) < 0.2);
  assert.ok(Math.abs((s4.measuredDeltaLambdaNm ?? 0) - 0.6) < 0.15);
  assert.equal(s4.firstOrderR, 1400);
  assert.equal(s4.highestOrderR, 5600);
  assert.equal(s4.isDoubletResolvedFirstOrder, true);
  assert.equal(s4.isDoubletResolvedHighestOrder, true);

  // Changing N after readings MUST NOT hide or recompute rows, AND must warn + gate result until restored or cleared!
  const sChanged = computeGratingSummary(fourReadings, { linesPerCm: 5000, widthCm: W });
  assert.equal(sChanged.totalReadings, 4);
  assert.equal(sChanged.evaluatedReadings.length, 4);
  assert.equal(sChanged.evaluatedReadings[0].linesPerCm, 4000); // frozen, NOT recomputed!
  assert.equal(sChanged.hasSetupMismatch, true);
  assert.equal(sChanged.isUnlocked, false); // gated until restore or clear!
  assert.equal(sChanged.lambdaD2Nm, null);
  assert.match(sChanged.unlockReason ?? '', /restore|clear/i);
});
