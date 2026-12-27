export type SingleSlitSourceId = 'red-laser' | 'green-laser' | 'sodium-lamp';

export interface SingleSlitSourceSpec {
  id: SingleSlitSourceId;
  /** Safe pre-measurement label (never leaks wavelength in nm) */
  label: string;
  /** Revealed only after result unlock */
  revealedName: string;
  /** True wavelength in nm (internal physics only until unlocked) */
  wavelengthNm: number;
  /** Visual beam hex color */
  hex: string;
  glowHex: string;
}

export const SINGLE_SLIT_SOURCES: Record<SingleSlitSourceId, SingleSlitSourceSpec> = {
  'red-laser': {
    id: 'red-laser',
    label: 'Monochromatic Source A (Red He–Ne Laser)',
    revealedName: 'He–Ne Red Laser',
    wavelengthNm: 632.8,
    hex: '#f87171',
    glowHex: '#ef4444',
  },
  'green-laser': {
    id: 'green-laser',
    label: 'Monochromatic Source B (Green Diode Laser)',
    revealedName: 'Green Diode Laser',
    wavelengthNm: 532.0,
    hex: '#4ade80',
    glowHex: '#22c55e',
  },
  'sodium-lamp': {
    id: 'sodium-lamp',
    label: 'Monochromatic Source C (Sodium Yellow Lamp)',
    revealedName: 'Sodium Vapour Lamp',
    wavelengthNm: 589.3,
    hex: '#facc15',
    glowHex: '#eab308',
  },
};

export const SINGLE_SLIT_SOURCE_LIST: SingleSlitSourceSpec[] = [
  SINGLE_SLIT_SOURCES['red-laser'],
  SINGLE_SLIT_SOURCES['green-laser'],
  SINGLE_SLIT_SOURCES['sodium-lamp'],
];

export const SINGLE_SLIT_A_MIN_MM = 0.1;
export const SINGLE_SLIT_A_MAX_MM = 0.6;
export const SINGLE_SLIT_DEFAULT_A_MM = 0.25;

export const SINGLE_SLIT_D_MIN_M = 0.5;
export const SINGLE_SLIT_D_MAX_M = 2.0;
export const SINGLE_SLIT_DEFAULT_D_M = 1.2;

export const SINGLE_SLIT_MAX_ORDER = 5;
export const SINGLE_SLIT_MIN_READINGS = 3;
export const SINGLE_SLIT_SCREEN_HALF_MM = 22;

export interface SingleSlitReading {
  id: string;
  sourceId: SingleSlitSourceId;
  /** Frozen slit width a in mm at time of recording */
  slitWidthMm: number;
  /** Frozen screen distance D in m at time of recording */
  screenDistanceM: number;
  /** Dark minimum order m (1..5) */
  order: number;
  /** Left-side dark minimum position x_L in mm (negative) */
  xLeftMm: number;
  /** Right-side dark minimum position x_R in mm (positive) */
  xRightMm: number;
  /** Mean half-distance x_m = (x_R - x_L) / 2 in mm */
  xMeanMm: number;
  /** Exact sin(theta) = x_m / sqrt(D^2 + x_m^2) */
  sinTheta: number;
}

export interface SingleSlitLiveState {
  powerOn: boolean;
  sourceId: SingleSlitSourceId;
  slitWidthMm: number;
  screenDistanceM: number;
  eyepiecePosMm: number;
  /** Relative Fraunhofer intensity I / I_0 at current eyepiece position (0..1) */
  intensityAtCrosshair: number;
  /** Nearest dark minimum order m if crosshair sits squarely on a dark minimum */
  alignedMinimumOrder: number | null;
  /** Signed side of screen crosshair is currently on */
  alignedSide: 'left' | 'right' | null;
  /** Exact theoretical symmetric dark minimum half-distance x_m (mm) for aligned order */
  alignedXMeanMm: number | null;
  /** List of dark minimum positions (mm) for orders 1..5 on screen */
  minimaPositionsMm: Array<{ order: number; xMm: number; inScreen: boolean }>;
}

export interface SingleSlitFitResult {
  slopeMmPerOrder: number;
  interceptMm: number;
  minOrder: number;
  maxOrder: number;
  rSquared: number;
}

export interface SingleSlitSummary {
  totalReadings: number;
  distinctOrderCount: number;
  minReadingsRequired: number;
  isUnlocked: boolean;
  hasSetupMismatch: boolean;
  recordedSourceId: SingleSlitSourceId | null;
  recordedSlitWidthMm: number | null;
  recordedScreenDistanceM: number | null;
  unlockReason: string | null;
  /** OLS fit of displayed xMeanMm vs order m */
  fit: SingleSlitFitResult | null;
  /** Wavelength in nm computed directly from displayed table OLS slope: lambda = slope * a / D */
  lambdaSlopeNm: number | null;
  /** Mean wavelength in nm from row-by-row a * sin(theta) / m */
  lambdaRowMeanNm: number | null;
  /** Standard wavelength (internal reference, exposed only when unlocked) */
  standardLambdaNm: number | null;
  /** Percentage error of lambdaSlopeNm vs standard */
  percentError: number | null;
  /** Angular half-width of central bright maximum in mrad (from measured lambda) */
  centralMaxHalfWidthMm: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clampSlitWidthMm(value: number): number {
  if (!Number.isFinite(value)) return SINGLE_SLIT_DEFAULT_A_MM;
  return roundTo(Math.max(SINGLE_SLIT_A_MIN_MM, Math.min(SINGLE_SLIT_A_MAX_MM, value)), 2);
}

export function clampScreenDistanceM(value: number): number {
  if (!Number.isFinite(value)) return SINGLE_SLIT_DEFAULT_D_M;
  return roundTo(Math.max(SINGLE_SLIT_D_MIN_M, Math.min(SINGLE_SLIT_D_MAX_M, value)), 2);
}

/**
 * Exact dark minimum position x_m (in mm) for order m from a * sin(theta) = m * lambda,
 * x_m = D * tan(theta). Returns null if m * lambda / a >= 1.
 */
export function computeMinimumPositionMm(
  order: number,
  sourceId: SingleSlitSourceId,
  slitWidthMm: number,
  screenDistanceM: number
): number | null {
  const lambdaM = SINGLE_SLIT_SOURCES[sourceId].wavelengthNm * 1e-9;
  const aM = slitWidthMm * 1e-3;
  const sinTheta = (order * lambdaM) / aM;
  if (sinTheta <= 0 || sinTheta >= 0.995) return null;
  const tanTheta = sinTheta / Math.sqrt(1 - sinTheta * sinTheta);
  return screenDistanceM * tanTheta * 1e3;
}

/**
 * Single-slit Fraunhofer normalized intensity I(x) / I_0 = (sin(beta) / beta)^2
 * where beta = (pi * a / lambda) * sin(theta).
 */
export function computeSingleSlitIntensity(
  xMm: number,
  sourceId: SingleSlitSourceId,
  slitWidthMm: number,
  screenDistanceM: number
): number {
  const lambdaM = SINGLE_SLIT_SOURCES[sourceId].wavelengthNm * 1e-9;
  const aM = slitWidthMm * 1e-3;
  const xM = xMm * 1e-3;
  const sinTheta = xM / Math.hypot(screenDistanceM, xM);
  const beta = (Math.PI * aM * sinTheta) / lambdaM;
  if (Math.abs(beta) < 1e-9) return 1;
  const sinc = Math.sin(beta) / beta;
  return sinc * sinc;
}

export function computeSingleSlitLiveState(
  powerOn: boolean,
  sourceId: SingleSlitSourceId,
  slitWidthMm: number,
  screenDistanceM: number,
  eyepiecePosMm: number
): SingleSlitLiveState {
  const a = clampSlitWidthMm(slitWidthMm);
  const D = clampScreenDistanceM(screenDistanceM);
  const pos = roundTo(
    Math.max(-SINGLE_SLIT_SCREEN_HALF_MM, Math.min(SINGLE_SLIT_SCREEN_HALF_MM, eyepiecePosMm)),
    2
  );

  const minimaPositionsMm: Array<{ order: number; xMm: number; inScreen: boolean }> = [];
  for (let m = 1; m <= SINGLE_SLIT_MAX_ORDER; m++) {
    const xMm = computeMinimumPositionMm(m, sourceId, a, D);
    if (xMm !== null) {
      minimaPositionsMm.push({
        order: m,
        xMm,
        inScreen: xMm <= SINGLE_SLIT_SCREEN_HALF_MM,
      });
    }
  }

  const intensityAtCrosshair = powerOn
    ? computeSingleSlitIntensity(pos, sourceId, a, D)
    : 0;

  let alignedMinimumOrder: number | null = null;
  let alignedSide: 'left' | 'right' | null = null;
  let alignedXMeanMm: number | null = null;

  if (powerOn) {
    const absPos = Math.abs(pos);
    let bestErr = Infinity;
    for (const item of minimaPositionsMm) {
      if (!item.inScreen) continue;
      const tol = Math.max(0.14, item.xMm * 0.025);
      const err = Math.abs(absPos - item.xMm);
      if (err <= tol && err < bestErr) {
        bestErr = err;
        alignedMinimumOrder = item.order;
        alignedSide = pos < 0 ? 'left' : 'right';
        alignedXMeanMm = item.xMm;
      }
    }
  }

  return {
    powerOn,
    sourceId,
    slitWidthMm: a,
    screenDistanceM: D,
    eyepiecePosMm: pos,
    intensityAtCrosshair,
    alignedMinimumOrder,
    alignedSide,
    alignedXMeanMm,
    minimaPositionsMm,
  };
}

export interface SingleSlitValidationResult {
  ok: boolean;
  reason?: string;
}

export function validateSingleSlitReading(
  live: SingleSlitLiveState,
  existing: SingleSlitReading[]
): SingleSlitValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the monochromatic light source first to project the diffraction pattern.',
    };
  }
  if (live.alignedMinimumOrder === null || live.alignedXMeanMm === null) {
    return {
      ok: false,
      reason:
        'Crosshair is not on a dark diffraction minimum. Move the eyepiece onto dark minimum m = 1, 2, 3... first.',
    };
  }
  if (existing.length > 0) {
    const base = existing[0];
    if (
      base.sourceId !== live.sourceId ||
      Math.abs(base.slitWidthMm - live.slitWidthMm) > 1e-6 ||
      Math.abs(base.screenDistanceM - live.screenDistanceM) > 1e-6
    ) {
      return {
        ok: false,
        reason: `Setup changed from recorded configuration (a = ${base.slitWidthMm.toFixed(2)} mm, D = ${base.screenDistanceM.toFixed(2)} m). Restore the recorded setup or clear readings first.`,
      };
    }
  }
  const duplicate = existing.some((r) => r.order === live.alignedMinimumOrder);
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: dark minimum order m = ${live.alignedMinimumOrder} is already recorded. Select a different order.`,
    };
  }
  return { ok: true };
}

/**
 * Creates a deterministic symmetric dark-minimum reading (left -x_m and right +x_m)
 * with tiny realistic micrometer reading scatter (<= 0.01 mm) such that displayed
 * x_L, x_R, and x_m = (x_R - x_L) / 2 are internally exact.
 */
export function buildSingleSlitReading(live: SingleSlitLiveState): SingleSlitReading | null {
  if (live.alignedMinimumOrder === null || live.alignedXMeanMm === null) return null;
  const m = live.alignedMinimumOrder;
  // Deterministic tiny asymmetric zero-offset (~0.01 mm) that cancels in (x_R - x_L)/2
  const shiftMm = ((m % 2 === 0 ? 1 : -1) * 0.01);
  const xRightMm = roundTo(live.alignedXMeanMm + shiftMm, 2);
  const xLeftMm = roundTo(-live.alignedXMeanMm + shiftMm, 2);
  const xMeanMm = roundTo((xRightMm - xLeftMm) / 2, 2);
  const xM = xMeanMm * 1e-3;
  const sinTheta = roundTo(xM / Math.hypot(live.screenDistanceM, xM), 6);

  return {
    id: `ssd-m${m}-${Date.now()}`,
    sourceId: live.sourceId,
    slitWidthMm: live.slitWidthMm,
    screenDistanceM: live.screenDistanceM,
    order: m,
    xLeftMm,
    xRightMm,
    xMeanMm,
    sinTheta,
  };
}

export function fitSingleSlitLinear(
  points: Array<{ x: number; y: number }>
): SingleSlitFitResult | null {
  if (points.length < 2) return null;
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }
  if (den <= 1e-12) return null;
  const slope = num / den;
  const intercept = meanY - slope * meanX;
  let ssTot = 0;
  let ssRes = 0;
  for (const p of points) {
    const pred = intercept + slope * p.x;
    ssTot += (p.y - meanY) ** 2;
    ssRes += (p.y - pred) ** 2;
  }
  const rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;
  const xs = points.map((p) => p.x);
  return {
    slopeMmPerOrder: slope,
    interceptMm: intercept,
    minOrder: Math.min(...xs),
    maxOrder: Math.max(...xs),
    rSquared,
  };
}

export function computeSingleSlitSummary(
  readings: SingleSlitReading[],
  currentSourceId: SingleSlitSourceId,
  currentSlitWidthMm: number,
  currentScreenDistanceM: number
): SingleSlitSummary {
  const totalReadings = readings.length;
  const distinctOrders = new Set(readings.map((r) => r.order));
  const distinctOrderCount = distinctOrders.size;

  const base = readings[0] ?? null;
  const recordedSourceId = base ? base.sourceId : null;
  const recordedSlitWidthMm = base ? base.slitWidthMm : null;
  const recordedScreenDistanceM = base ? base.screenDistanceM : null;

  const hasSetupMismatch =
    base !== null &&
    (base.sourceId !== currentSourceId ||
      Math.abs(base.slitWidthMm - currentSlitWidthMm) > 1e-6 ||
      Math.abs(base.screenDistanceM - currentScreenDistanceM) > 1e-6);

  const hasEnough = distinctOrderCount >= SINGLE_SLIT_MIN_READINGS;
  const isUnlocked = hasEnough && !hasSetupMismatch;

  let unlockReason: string | null = null;
  if (hasSetupMismatch && base) {
    unlockReason = `Apparatus constants changed from recorded setup (a = ${base.slitWidthMm.toFixed(2)} mm, D = ${base.screenDistanceM.toFixed(2)} m). Restore the recorded setup or clear readings to unlock results.`;
  } else if (!hasEnough) {
    const rem = SINGLE_SLIT_MIN_READINGS - distinctOrderCount;
    unlockReason = `Record at least ${SINGLE_SLIT_MIN_READINGS} distinct dark minimum orders (${rem} more required) to compute wavelength λ.`;
  }

  const fit =
    readings.length >= 2
      ? fitSingleSlitLinear(readings.map((r) => ({ x: r.order, y: r.xMeanMm })))
      : null;

  if (!isUnlocked || !fit || !base) {
    return {
      totalReadings,
      distinctOrderCount,
      minReadingsRequired: SINGLE_SLIT_MIN_READINGS,
      isUnlocked: false,
      hasSetupMismatch,
      recordedSourceId,
      recordedSlitWidthMm,
      recordedScreenDistanceM,
      unlockReason,
      fit,
      lambdaSlopeNm: null,
      lambdaRowMeanNm: null,
      standardLambdaNm: null,
      percentError: null,
      centralMaxHalfWidthMm: null,
    };
  }

  // Exact calculation from displayed table slope (mm/order) and frozen constants a (mm), D (m):
  // x_m = m * (lambda * D / a)  =>  lambda (m) = (slope_mm * 1e-3) * (a_mm * 1e-3) / D_m
  // => lambda (nm) = slope_mm * a_mm * 1e3 / D_m
  const lambdaSlopeNm = (fit.slopeMmPerOrder * base.slitWidthMm * 1e3) / base.screenDistanceM;

  // Row-by-row mean using exact a * sin(theta) / m
  const rowLambdas = readings.map(
    (r) => ((r.slitWidthMm * 1e-3 * r.sinTheta) / r.order) * 1e9
  );
  const lambdaRowMeanNm = rowLambdas.reduce((s, v) => s + v, 0) / rowLambdas.length;

  const standardLambdaNm = SINGLE_SLIT_SOURCES[base.sourceId].wavelengthNm;
  const percentError = (Math.abs(lambdaSlopeNm - standardLambdaNm) / standardLambdaNm) * 100;
  const centralMaxHalfWidthMm = fit.slopeMmPerOrder;

  return {
    totalReadings,
    distinctOrderCount,
    minReadingsRequired: SINGLE_SLIT_MIN_READINGS,
    isUnlocked: true,
    hasSetupMismatch: false,
    recordedSourceId,
    recordedSlitWidthMm,
    recordedScreenDistanceM,
    unlockReason: null,
    fit,
    lambdaSlopeNm,
    lambdaRowMeanNm,
    standardLambdaNm,
    percentError,
    centralMaxHalfWidthMm,
  };
}
