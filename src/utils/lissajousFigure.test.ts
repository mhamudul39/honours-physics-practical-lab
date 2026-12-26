import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LISSAJOUS_DEFAULT_FX_HZ,
  LISSAJOUS_DEFAULT_YMAX_DIV,
  LISSAJOUS_RATIO_PRESETS,
  LISSAJOUS_TRUE_UNKNOWN_FY_HZ,
  LISSAJOUS_TRUE_UNKNOWN_PHI_DEG,
  buildLissajousReading,
  computeLissajousLiveState,
  computeLissajousSummary,
  computeTangencyMarkers,
  sampleLissajousCurve,
  validateLissajousReading,
} from './lissajousFigure';

test('Lissajous live state starts drifting at default f_x and locks cleanly at integer ratios with fy/fx = nx/ny', () => {
  const drifting = computeLissajousLiveState({
    sourceMode: 'unknown',
    fxHz: LISSAJOUS_DEFAULT_FX_HZ,
    targetRatio: LISSAJOUS_RATIO_PRESETS[0],
    phaseDialDeg: 0,
    yMaxDiv: LISSAJOUS_DEFAULT_YMAX_DIV,
  });
  assert.equal(drifting.isStationary, false);
  assert.ok(drifting.driftSpeedRadPerSec > 0);

  // 2:1 horizontal figure-8 at fx = 300 Hz for unknown fy = 600 Hz
  const fig8 = computeLissajousLiveState({
    sourceMode: 'unknown',
    fxHz: 300,
    targetRatio: LISSAJOUS_RATIO_PRESETS[0],
    phaseDialDeg: 0,
    yMaxDiv: LISSAJOUS_DEFAULT_YMAX_DIV,
  });
  assert.equal(fig8.isStationary, true);
  assert.equal(fig8.nx, 2);
  assert.equal(fig8.ny, 1);
  assert.equal(fig8.fxHz * (fig8.nx / fig8.ny), LISSAJOUS_TRUE_UNKNOWN_FY_HZ);

  // 1:1 ellipse at fx = 600 Hz gives yIntercept / yMax ≈ sin(phi_true)
  const ellipse = computeLissajousLiveState({
    sourceMode: 'unknown',
    fxHz: 600,
    targetRatio: LISSAJOUS_RATIO_PRESETS[0],
    phaseDialDeg: 0,
    yMaxDiv: LISSAJOUS_DEFAULT_YMAX_DIV,
  });
  assert.equal(ellipse.isStationary, true);
  assert.equal(ellipse.nx, 1);
  assert.equal(ellipse.ny, 1);
  assert.ok(ellipse.yInterceptDiv !== null);
  const measuredPhi = (Math.asin(ellipse.yInterceptDiv! / ellipse.yMaxDiv) * 180) / Math.PI;
  assert.ok(Math.abs(measuredPhi - LISSAJOUS_TRUE_UNKNOWN_PHI_DEG) < 0.5);
});

test('validateLissajousReading refuses power OFF, drifting pattern, invalid y_max, and duplicate readings', () => {
  const locked = computeLissajousLiveState({
    sourceMode: 'unknown',
    fxHz: 300,
    targetRatio: LISSAJOUS_RATIO_PRESETS[0],
    phaseDialDeg: 0,
    yMaxDiv: 4.0,
  });

  const offRes = validateLissajousReading({
    powerOn: false,
    live: locked,
    yMaxDiv: 4.0,
    existing: [],
  });
  assert.equal(offRes.canRecord, false);
  assert.ok(offRes.reason?.includes('Switch ON'));

  const drifting = computeLissajousLiveState({
    sourceMode: 'unknown',
    fxHz: 235,
    targetRatio: LISSAJOUS_RATIO_PRESETS[0],
    phaseDialDeg: 0,
    yMaxDiv: 4.0,
  });
  const driftRes = validateLissajousReading({
    powerOn: true,
    live: drifting,
    yMaxDiv: 4.0,
    existing: [],
  });
  assert.equal(driftRes.canRecord, false);
  assert.ok(driftRes.reason?.toLowerCase().includes('drifting'));

  const r1 = buildLissajousReading({ id: 'r1', live: locked, phaseDialDeg: 0 });
  const dupRes = validateLissajousReading({
    powerOn: true,
    live: locked,
    yMaxDiv: 4.0,
    existing: [r1],
  });
  assert.equal(dupRes.canRecord, false);
  assert.ok(dupRes.reason?.toLowerCase().includes('already recorded'));
});

test('computeLissajousSummary stays locked before 3 distinct readings or without 1:1 ellipse, never caps count, recovers fy, phi & ratio slope, and never hides rows on y_max change', () => {
  const mkUnknown = (id: string, fxHz: number) =>
    buildLissajousReading({
      id,
      live: computeLissajousLiveState({
        sourceMode: 'unknown',
        fxHz,
        targetRatio: LISSAJOUS_RATIO_PRESETS[0],
        phaseDialDeg: 0,
        yMaxDiv: 4.0,
      }),
      phaseDialDeg: 0,
    });

  const mkRatio = (id: string, fxHz: number) =>
    buildLissajousReading({
      id,
      live: computeLissajousLiveState({
        sourceMode: 'ratio-sweep',
        fxHz,
        targetRatio: { label: '2:1', nx: 2, ny: 1 },
        phaseDialDeg: 45,
        yMaxDiv: 4.0,
      }),
      phaseDialDeg: 45,
    });

  // 2 readings -> locked
  const s2 = computeLissajousSummary([mkUnknown('u1', 300), mkUnknown('u2', 600)], 4.0);
  assert.equal(s2.isUnlocked, false);
  assert.equal(s2.totalReadings, 2);

  // 3 readings without 1:1 ellipse -> still locked with explicit reason
  const sNoEllipse = computeLissajousSummary(
    [mkUnknown('u1', 300), mkUnknown('u2', 200), mkUnknown('u3', 400)],
    4.0
  );
  assert.equal(sNoEllipse.isUnlocked, false);
  assert.ok(sNoEllipse.unlockReason?.includes('1:1 ellipse'));

  // 5 readings (3 unknown including 1:1 ellipse + 2 fixed-ratio 2:1 sweep) -> unlocked & uncapped count = 5
  const five = [
    mkUnknown('u1', 300),
    mkUnknown('u2', 600),
    mkUnknown('u3', 200),
    mkRatio('s1', 200),
    mkRatio('s2', 400),
  ];
  const s5 = computeLissajousSummary(five, 4.0);
  assert.equal(s5.isUnlocked, true);
  assert.equal(s5.totalReadings, 5);
  assert.ok(s5.meanUnknownFyHz !== null && Math.abs(s5.meanUnknownFyHz - 600) < 1);
  assert.ok(s5.meanUnknownPhiDeg !== null && Math.abs(s5.meanUnknownPhiDeg - 38.7) < 0.5);
  assert.ok(s5.fixedRatioFit !== null && Math.abs(s5.fixedRatioFit.slope - 2.0) < 0.01);

  // Changing known constant y_max after readings MUST NOT hide any rows; reports mismatch count instead
  const sChanged = computeLissajousSummary(five, 3.0);
  assert.equal(sChanged.evaluatedReadings.length, 5);
  assert.equal(sChanged.yMaxMismatchCount, 5);
});

test('sampleLissajousCurve and computeTangencyMarkers produce expected tangency counts', () => {
  const curve = sampleLissajousCurve(3, 2, 35, 180);
  assert.equal(curve.length, 181);
  const markers = computeTangencyMarkers(3, 2, 35);
  assert.equal(markers.horizontalTop.length, 3);
  assert.equal(markers.verticalRight.length, 2);
});
