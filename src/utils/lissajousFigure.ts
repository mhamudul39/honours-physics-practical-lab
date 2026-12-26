export type LissajousSourceMode = 'unknown' | 'ratio-sweep';

export interface LissajousRatioPreset {
  label: string;
  nx: number;
  ny: number;
}

export const LISSAJOUS_RATIO_PRESETS: LissajousRatioPreset[] = [
  { label: '1:1', nx: 1, ny: 1 },
  { label: '2:1', nx: 2, ny: 1 },
  { label: '3:1', nx: 3, ny: 1 },
  { label: '3:2', nx: 3, ny: 2 },
  { label: '1:2', nx: 1, ny: 2 },
  { label: '2:3', nx: 2, ny: 3 },
  { label: '4:1', nx: 4, ny: 1 },
  { label: '4:3', nx: 4, ny: 3 },
];

/** Internal reference values for the sealed unknown Channel Y source (never shown before unlock) */
export const LISSAJOUS_TRUE_UNKNOWN_FY_HZ = 600.0;
export const LISSAJOUS_TRUE_UNKNOWN_PHI_DEG = 38.7; // sin(38.7°) ≈ 0.6252 -> y_0 = 2.50 div at y_max = 4.0 div

export const LISSAJOUS_MIN_FX_HZ = 100;
export const LISSAJOUS_MAX_FX_HZ = 1200;
export const LISSAJOUS_DEFAULT_FX_HZ = 235; // Deliberately drifting until tuned
export const LISSAJOUS_DEFAULT_YMAX_DIV = 4.0;
export const LISSAJOUS_MIN_YMAX_DIV = 2.0;
export const LISSAJOUS_MAX_YMAX_DIV = 5.0;
export const LISSAJOUS_MIN_READINGS = 3;

export interface LissajousReading {
  id: string;
  sourceMode: LissajousSourceMode;
  fxHz: number;
  nx: number;
  ny: number;
  /** Phase dial setting in degrees (0° calibrated reference in unknown mode) */
  phaseDialDeg: number;
  /** Measured y-intercept on CRO graticule in divisions (only defined for 1:1 ratio) */
  yInterceptDiv: number | null;
  /** Calibrated vertical half-amplitude y_max in divisions at time of reading */
  yMaxDiv: number;
  figureShape: string;
  /** Recorded fy = fx * (nx / ny) in Hz */
  fyMeasuredHz: number;
  /** Recorded phase difference in degrees for 1:1 ellipse (from arcsin(y0/ymax)), else null */
  phiMeasuredDeg: number | null;
}

export interface LissajousEvaluatedReading extends LissajousReading {
  seq: number;
  ratioValue: number;
  ratioLabel: string;
  sinPhi: number | null;
}

export interface LissajousLiveState {
  sourceMode: LissajousSourceMode;
  fxHz: number;
  /** Actual Channel Y frequency driving the CRT electron beam */
  fyActualHz: number;
  /** Effective phase difference (degrees) driving the CRT trace */
  phiEffectiveDeg: number;
  /** Nearest low-order integer tangency counts */
  nx: number;
  ny: number;
  ratioLabel: string;
  /** Exact known f_x needed to lock this stationary pattern in unknown mode */
  nearestLockFxHz: number;
  /** Fractional detuning from exact stationary lock (0 = perfectly stationary) */
  detuneFraction: number;
  /** True when the figure is stationary enough to count tangencies accurately */
  isStationary: boolean;
  /** Visual phase drift speed (rad/s) when slightly detuned */
  driftSpeedRadPerSec: number;
  figureShape: string;
  /** Observed y-intercept (divisions) on the 8x8 CRO graticule when 1:1, else null */
  yInterceptDiv: number | null;
  yMaxDiv: number;
}

export interface LissajousValidation {
  canRecord: boolean;
  reason: string | null;
}

export interface LissajousFixedRatioFit {
  ratioLabel: string;
  nx: number;
  ny: number;
  expectedRatio: number;
  slope: number;
  pointCount: number;
}

export interface LissajousSummary {
  totalReadings: number;
  minReadingsRequired: number;
  unknownReadingsCount: number;
  ellipsePhaseCount: number;
  hasFixedRatioSweep: boolean;
  evaluatedReadings: LissajousEvaluatedReading[];
  meanUnknownFyHz: number | null;
  fyPercentError: number | null;
  meanUnknownPhiDeg: number | null;
  phiPercentError: number | null;
  fixedRatioFit: LissajousFixedRatioFit | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** True when current yMaxDiv differs from any stored reading's yMaxDiv */
  yMaxMismatchCount: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function normalizeRatio(nx: number, ny: number): { nx: number; ny: number } {
  const g = gcd(nx, ny);
  return { nx: Math.max(1, Math.round(nx / g)), ny: Math.max(1, Math.round(ny / g)) };
}

/** Deterministic subtle ±0.2% measurement scatter so recorded lab values feel authentic */
function deterministicJitter(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  const frac = s - Math.floor(s); // 0..1
  return (frac - 0.5) * 0.004; // ±0.2%
}

export function classifyLissajousShape(nx: number, ny: number, phiDeg: number): string {
  const norm = normalizeRatio(nx, ny);
  const modPhi = ((phiDeg % 180) + 180) % 180;
  if (norm.nx === 1 && norm.ny === 1) {
    if (modPhi <= 3 || modPhi >= 177) return 'Straight Line (1:1)';
    if (Math.abs(modPhi - 90) <= 3) return 'Circle (1:1)';
    return 'Tilted Ellipse (1:1)';
  }
  if (norm.nx === 2 && norm.ny === 1) return 'Horizontal Figure-8 (2:1)';
  if (norm.nx === 1 && norm.ny === 2) return 'Vertical Figure-8 (1:2)';
  return `${norm.nx}:${norm.ny} Multi-Lobe Pattern`;
}

export function computeLissajousLiveState(params: {
  sourceMode: LissajousSourceMode;
  fxHz: number;
  targetRatio: LissajousRatioPreset;
  phaseDialDeg: number;
  yMaxDiv: number;
}): LissajousLiveState {
  const { sourceMode, fxHz, targetRatio, phaseDialDeg, yMaxDiv } = params;
  const clampedFx = Math.max(LISSAJOUS_MIN_FX_HZ, Math.min(LISSAJOUS_MAX_FX_HZ, fxHz));
  const clampedYMax = Math.max(LISSAJOUS_MIN_YMAX_DIV, Math.min(LISSAJOUS_MAX_YMAX_DIV, yMaxDiv));

  if (sourceMode === 'ratio-sweep') {
    const norm = normalizeRatio(targetRatio.nx, targetRatio.ny);
    const fyActualHz = clampedFx * (norm.nx / norm.ny);
    const phiEffectiveDeg = ((phaseDialDeg % 360) + 360) % 360;
    const isOneToOne = norm.nx === 1 && norm.ny === 1;
    const yInterceptDiv = isOneToOne
      ? Number((clampedYMax * Math.abs(Math.sin((phiEffectiveDeg * Math.PI) / 180))).toFixed(2))
      : null;

    return {
      sourceMode,
      fxHz: clampedFx,
      fyActualHz,
      phiEffectiveDeg,
      nx: norm.nx,
      ny: norm.ny,
      ratioLabel: `${norm.nx}:${norm.ny}`,
      nearestLockFxHz: clampedFx,
      detuneFraction: 0,
      isStationary: true,
      driftSpeedRadPerSec: 0,
      figureShape: classifyLissajousShape(norm.nx, norm.ny, phiEffectiveDeg),
      yInterceptDiv,
      yMaxDiv: clampedYMax,
    };
  }

  // Unknown source mode: find closest canonical low-order rational ratio nx:ny to fy_true / fx
  let best = LISSAJOUS_RATIO_PRESETS[0];
  let bestLockFx = LISSAJOUS_TRUE_UNKNOWN_FY_HZ;
  let bestDetune = Number.POSITIVE_INFINITY;

  for (const preset of LISSAJOUS_RATIO_PRESETS) {
    const lockFx = (LISSAJOUS_TRUE_UNKNOWN_FY_HZ * preset.ny) / preset.nx;
    if (lockFx < LISSAJOUS_MIN_FX_HZ || lockFx > LISSAJOUS_MAX_FX_HZ) continue;
    const detune = Math.abs(clampedFx - lockFx) / lockFx;
    if (detune < bestDetune) {
      bestDetune = detune;
      best = preset;
      bestLockFx = lockFx;
    }
  }

  const isStationary = bestDetune <= 0.012;
  const phiEffectiveDeg = ((LISSAJOUS_TRUE_UNKNOWN_PHI_DEG + phaseDialDeg) % 360 + 360) % 360;
  const isOneToOne = best.nx === 1 && best.ny === 1;

  // Add subtle realistic graticule reading jitter (±0.01 div) for 1:1 ellipse
  const rawY0 = clampedYMax * Math.abs(Math.sin((phiEffectiveDeg * Math.PI) / 180));
  const yInterceptDiv =
    isOneToOne && isStationary
      ? Number(
          Math.max(0, Math.min(clampedYMax, rawY0 * (1 + deterministicJitter(clampedFx + clampedYMax * 10)))).toFixed(2)
        )
      : null;

  const driftSpeedRadPerSec = isStationary ? 0 : Math.min(4.5, Math.max(0.55, bestDetune * 28));

  return {
    sourceMode,
    fxHz: clampedFx,
    fyActualHz: LISSAJOUS_TRUE_UNKNOWN_FY_HZ,
    phiEffectiveDeg,
    nx: best.nx,
    ny: best.ny,
    ratioLabel: `${best.nx}:${best.ny}`,
    nearestLockFxHz: Math.round(bestLockFx),
    detuneFraction: bestDetune,
    isStationary,
    driftSpeedRadPerSec,
    figureShape: isStationary
      ? classifyLissajousShape(best.nx, best.ny, phiEffectiveDeg)
      : 'Drifting Pattern (Tune f_x)',
    yInterceptDiv,
    yMaxDiv: clampedYMax,
  };
}

/** Sample parametric Lissajous curve points x(t) = sin(ny*t), y(t) = sin(nx*t + phi) in [-1, 1] */
export function sampleLissajousCurve(
  nx: number,
  ny: number,
  phiDeg: number,
  samples = 360
): Array<{ x: number; y: number }> {
  const phiRad = (phiDeg * Math.PI) / 180;
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    pts.push({
      x: Math.sin(ny * t),
      y: Math.sin(nx * t + phiRad),
    });
  }
  return pts;
}

/** Find approximate tangency points on top horizontal tangent (y = +1) and right vertical tangent (x = +1) */
export function computeTangencyMarkers(
  nx: number,
  ny: number,
  phiDeg: number
): {
  horizontalTop: Array<{ x: number; y: number }>;
  verticalRight: Array<{ x: number; y: number }>;
} {
  const phiRad = (phiDeg * Math.PI) / 180;
  const horizontalTop: Array<{ x: number; y: number }> = [];
  const verticalRight: Array<{ x: number; y: number }> = [];

  // y = sin(nx*t + phi) = 1 => nx*t + phi = pi/2 + 2*k*pi
  for (let k = 0; k < nx; k++) {
    const t = (Math.PI / 2 - phiRad + 2 * Math.PI * k) / nx;
    const x = Math.sin(ny * t);
    if (!horizontalTop.some((p) => Math.abs(p.x - x) < 0.04)) {
      horizontalTop.push({ x, y: 1 });
    }
  }

  // x = sin(ny*t) = 1 => ny*t = pi/2 + 2*k*pi
  for (let k = 0; k < ny; k++) {
    const t = (Math.PI / 2 + 2 * Math.PI * k) / ny;
    const y = Math.sin(nx * t + phiRad);
    if (!verticalRight.some((p) => Math.abs(p.y - y) < 0.04)) {
      verticalRight.push({ x: 1, y });
    }
  }

  return { horizontalTop, verticalRight };
}

export function validateLissajousReading(params: {
  powerOn: boolean;
  live: LissajousLiveState;
  yMaxDiv: number | null;
  existing: LissajousReading[];
}): LissajousValidation {
  const { powerOn, live, yMaxDiv, existing } = params;

  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch ON the CRO & Function Generators power before recording a reading.',
    };
  }

  if (yMaxDiv === null || !Number.isFinite(yMaxDiv) || yMaxDiv < LISSAJOUS_MIN_YMAX_DIV || yMaxDiv > LISSAJOUS_MAX_YMAX_DIV) {
    return {
      canRecord: false,
      reason: `Enter a valid vertical half-amplitude y_max between ${LISSAJOUS_MIN_YMAX_DIV.toFixed(1)} and ${LISSAJOUS_MAX_YMAX_DIV.toFixed(1)} div.`,
    };
  }

  if (!live.isStationary) {
    return {
      canRecord: false,
      reason: 'Lissajous pattern is still drifting. Tune known frequency f_x until a stationary figure locks.',
    };
  }

  const isDuplicate = existing.some(
    (r) =>
      r.sourceMode === live.sourceMode &&
      Math.abs(r.fxHz - live.fxHz) <= 2 &&
      r.nx === live.nx &&
      r.ny === live.ny &&
      Math.abs(r.phaseDialDeg - (live.sourceMode === 'unknown' ? Math.round((live.phiEffectiveDeg - LISSAJOUS_TRUE_UNKNOWN_PHI_DEG + 360) % 360) : Math.round(live.phiEffectiveDeg))) <= 1
  );

  if (isDuplicate) {
    return {
      canRecord: false,
      reason: `A reading at f_x = ${live.fxHz.toFixed(0)} Hz (${live.ratioLabel}) is already recorded. Tune to a different frequency or ratio.`,
    };
  }

  return { canRecord: true, reason: null };
}

export function buildLissajousReading(params: {
  id: string;
  live: LissajousLiveState;
  phaseDialDeg: number;
}): LissajousReading {
  const { id, live, phaseDialDeg } = params;
  const fyMeasuredHz = Number((live.fxHz * (live.nx / live.ny)).toFixed(1));

  let phiMeasuredDeg: number | null = null;
  if (live.nx === 1 && live.ny === 1 && live.yInterceptDiv !== null && live.yMaxDiv > 0) {
    const ratio = Math.max(0, Math.min(1, live.yInterceptDiv / live.yMaxDiv));
    phiMeasuredDeg = Number(((Math.asin(ratio) * 180) / Math.PI).toFixed(1));
  }

  return {
    id,
    sourceMode: live.sourceMode,
    fxHz: Number(live.fxHz.toFixed(1)),
    nx: live.nx,
    ny: live.ny,
    phaseDialDeg: Math.round(phaseDialDeg),
    yInterceptDiv: live.yInterceptDiv,
    yMaxDiv: Number(live.yMaxDiv.toFixed(2)),
    figureShape: live.figureShape,
    fyMeasuredHz,
    phiMeasuredDeg,
  };
}

export function computeLissajousSummary(
  readings: LissajousReading[],
  currentYMaxDiv: number | null
): LissajousSummary {
  const evaluatedReadings: LissajousEvaluatedReading[] = readings.map((r, idx) => {
    const sinPhi =
      r.yInterceptDiv !== null && r.yMaxDiv > 0
        ? Math.max(0, Math.min(1, r.yInterceptDiv / r.yMaxDiv))
        : null;
    return {
      ...r,
      seq: idx + 1,
      ratioValue: r.nx / r.ny,
      ratioLabel: `${r.nx}:${r.ny}`,
      sinPhi,
    };
  });

  const unknownReadings = evaluatedReadings.filter((r) => r.sourceMode === 'unknown');
  const ellipsePhaseReadings = unknownReadings.filter(
    (r) => r.nx === 1 && r.ny === 1 && r.phaseDialDeg === 0 && r.phiMeasuredDeg !== null
  );

  // Also allow phase determination from any 1:1 reading if unknown 0° exists, otherwise strictly from unknown 1:1
  const meanUnknownFyHz =
    unknownReadings.length > 0
      ? unknownReadings.reduce((acc, r) => acc + r.fyMeasuredHz, 0) / unknownReadings.length
      : null;

  const fyPercentError =
    meanUnknownFyHz !== null
      ? (Math.abs(meanUnknownFyHz - LISSAJOUS_TRUE_UNKNOWN_FY_HZ) / LISSAJOUS_TRUE_UNKNOWN_FY_HZ) * 100
      : null;

  const meanUnknownPhiDeg =
    ellipsePhaseReadings.length > 0
      ? ellipsePhaseReadings.reduce((acc, r) => acc + (r.phiMeasuredDeg ?? 0), 0) / ellipsePhaseReadings.length
      : null;

  const phiPercentError =
    meanUnknownPhiDeg !== null
      ? (Math.abs(meanUnknownPhiDeg - LISSAJOUS_TRUE_UNKNOWN_PHI_DEG) / LISSAJOUS_TRUE_UNKNOWN_PHI_DEG) * 100
      : null;

  // Find largest fixed-ratio group with >= 2 distinct f_x values for OLS through origin: f_y = slope * f_x
  const groups = new Map<string, LissajousEvaluatedReading[]>();
  for (const r of evaluatedReadings) {
    const list = groups.get(r.ratioLabel) ?? [];
    list.push(r);
    groups.set(r.ratioLabel, list);
  }

  let fixedRatioFit: LissajousFixedRatioFit | null = null;
  let bestCount = 1;
  for (const [ratioLabel, list] of groups.entries()) {
    const distinctFx = new Set(list.map((r) => Math.round(r.fxHz)));
    if (distinctFx.size >= 2 && list.length > bestCount) {
      const sumXY = list.reduce((acc, r) => acc + r.fxHz * r.fyMeasuredHz, 0);
      const sumXX = list.reduce((acc, r) => acc + r.fxHz * r.fxHz, 0);
      if (sumXX > 0) {
        bestCount = list.length;
        fixedRatioFit = {
          ratioLabel,
          nx: list[0].nx,
          ny: list[0].ny,
          expectedRatio: list[0].nx / list[0].ny,
          slope: sumXY / sumXX,
          pointCount: list.length,
        };
      }
    }
  }

  const totalReadings = evaluatedReadings.length;
  let unlockReason: string | null = null;
  if (totalReadings < LISSAJOUS_MIN_READINGS) {
    unlockReason = `Record at least ${LISSAJOUS_MIN_READINGS} distinct readings (including a 1:1 ellipse in Unknown Source mode) to unlock the result. (${totalReadings} recorded so far)`;
  } else if (unknownReadings.length === 0) {
    unlockReason =
      'Switch to Unknown Source mode and record at least one reading (including a 1:1 ellipse) to determine the unknown frequency f_y and phase φ.';
  } else if (ellipsePhaseReadings.length === 0) {
    unlockReason =
      'Record a 1:1 ellipse reading (nx = 1, ny = 1 at 0° dial) in Unknown Source mode to measure phase difference φ and unlock the full result.';
  }

  const isUnlocked = unlockReason === null;

  const yMaxMismatchCount =
    currentYMaxDiv !== null && Number.isFinite(currentYMaxDiv)
      ? evaluatedReadings.filter((r) => Math.abs(r.yMaxDiv - currentYMaxDiv) > 0.05).length
      : 0;

  return {
    totalReadings,
    minReadingsRequired: LISSAJOUS_MIN_READINGS,
    unknownReadingsCount: unknownReadings.length,
    ellipsePhaseCount: ellipsePhaseReadings.length,
    hasFixedRatioSweep: fixedRatioFit !== null,
    evaluatedReadings,
    meanUnknownFyHz,
    fyPercentError,
    meanUnknownPhiDeg,
    phiPercentError,
    fixedRatioFit,
    isUnlocked,
    unlockReason,
    yMaxMismatchCount,
  };
}
