/**
 * Pure physics, validation, OLS slope fitting, and summary calculations
 * for Resolving Power of a Plane Diffraction Grating (Sodium Doublet).
 *
 * Grating equation: (a + b) sin(θ) = m λ, where (a + b) = 1 / N (cm).
 * Resolving power:  R = λ / Δλ = m · N_total, where N_total = N · W.
 */

/** True physical wavelengths of the Sodium D doublet (internal only — never shown before unlock) */
export const GRATING_SODIUM_D2_NM = 589.0;
export const GRATING_SODIUM_D1_NM = 589.6;
export const GRATING_SODIUM_MEAN_NM = 589.3;
export const GRATING_SODIUM_DOUBLET_DELTA_NM = 0.6;
/** Rayleigh criterion resolving power required to resolve the Sodium doublet */
export const GRATING_REQUIRED_R_SODIUM = GRATING_SODIUM_MEAN_NM / GRATING_SODIUM_DOUBLET_DELTA_NM;

export const GRATING_DEFAULT_LINES_PER_CM = 5000;
export const GRATING_MIN_LINES_PER_CM = 2000;
/** Capped at 5500 lines/cm so at least 3 diffraction orders (m = 1, 2, 3) always exist */
export const GRATING_MAX_LINES_PER_CM = 5500;

export const GRATING_DEFAULT_WIDTH_CM = 0.3;
export const GRATING_MIN_WIDTH_CM = 0.05;
export const GRATING_MAX_WIDTH_CM = 1.0;

export const GRATING_MIN_READINGS = 3;

export interface GratingOrderPhysics {
  order: number;
  observable: boolean;
  /** True diffraction angle of shorter-wavelength line D2 (deg) */
  thetaD2Deg: number | null;
  /** True diffraction angle of longer-wavelength line D1 (deg) */
  thetaD1Deg: number | null;
  /** Mean center angle of the doublet in order m (deg) */
  thetaCenterDeg: number | null;
  /** Angular separation θ_D1 − θ_D2 in degrees */
  angularSepDeg: number | null;
  sinThetaD2: number | null;
  sinThetaD1: number | null;
  /** Total illuminated rulings N_total = N · W */
  totalLines: number;
  /** Theoretical resolving power in this order R = m · N_total */
  resolvingPower: number;
  /** Minimum resolvable wavelength separation Δλ_min = λ / R (nm) */
  minResolvableDeltaNm: number;
  /** True when R >= λ_mean / Δλ_doublet (Rayleigh criterion satisfied) */
  isResolved: boolean;
}

export interface GratingLiveState {
  powerOn: boolean;
  linesPerCm: number;
  widthCm: number;
  /** Grating element (a + b) = 1 / N in cm */
  gratingElementCm: number;
  /** Total illuminated lines N_total = N · W */
  totalLines: number;
  /** Maximum physically observable diffraction order m_max */
  maxObservableOrder: number;
  /** Current spectrometer telescope angle θ in degrees */
  telescopeAngleDeg: number;
  /** Nearest observable order whose doublet lies within telescope capture window, or null */
  alignedOrder: GratingOrderPhysics | null;
  /** Whether telescope cross-wire is accurately positioned on an observable order */
  isAlignedOnOrder: boolean;
  /** Angle error from the aligned order's center in degrees */
  alignmentOffsetDeg: number | null;
}

export interface GratingReading {
  id: string;
  /** Frozen grating lines/cm N at time of recording */
  linesPerCm: number;
  /** Frozen illuminated width W (cm) at time of recording */
  widthCm: number;
  /** Diffraction order m (1, 2, 3, ...) */
  order: number;
  /** Measured diffraction angle for D2 (shorter-wavelength line) in degrees (0.001° resolution) */
  thetaD2Deg: number;
  /** Measured diffraction angle for D1 (longer-wavelength line) in degrees (0.001° resolution) */
  thetaD1Deg: number;
  /** Frozen sin(θ_D2) computed from displayed thetaD2Deg */
  sinThetaD2: number;
  /** Frozen sin(θ_D1) computed from displayed thetaD1Deg */
  sinThetaD1: number;
  /** Frozen Rayleigh resolution status at time of recording */
  resolvedInOrder: boolean;
}

export interface GratingEvaluatedReading extends GratingReading {
  seq: number;
  /** Frozen N_total = N · W for this reading */
  totalLines: number;
  /** Frozen R = m · N_total for this reading */
  resolvingPower: number;
  /** Angular separation θ_D1 − θ_D2 in arcminutes */
  deltaThetaArcmin: number;
  /** Difference sin(θ_D1) − sin(θ_D2) */
  deltaSinTheta: number;
}

export interface GratingValidationResult {
  ok: boolean;
  reason?: string;
}

export interface GratingLineFit {
  slope: number;
  intercept: number;
  rSquared: number;
  minOrder: number;
  maxOrder: number;
  pointCount: number;
}

export interface GratingSummary {
  totalReadings: number;
  distinctOrders: number;
  minReadingsRequired: number;
  isUnlocked: boolean;
  unlockReason: string | null;
  evaluatedReadings: GratingEvaluatedReading[];
  /** True when current setup (N or W) differs from the frozen setup of recorded readings */
  hasSetupMismatch: boolean;
  mismatchDetails: string[];
  /** Frozen setup of the recorded dataset (used by Restore Recorded Setup) */
  recordedLinesPerCm: number | null;
  recordedWidthCm: number | null;
  /** OLS fit of sin(θ_D2) vs order m (strictly bounded [minOrder, maxOrder]) */
  fitD2: GratingLineFit | null;
  /** OLS fit of sin(θ_D1) vs order m (strictly bounded [minOrder, maxOrder]) */
  fitD1: GratingLineFit | null;
  /** OLS fit of Δ(sin θ) vs order m */
  fitDeltaSin: GratingLineFit | null;
  /** Determined wavelengths in nm from slopes λ = (a + b) · slope */
  lambdaD2Nm: number | null;
  lambdaD1Nm: number | null;
  meanLambdaNm: number | null;
  measuredDeltaLambdaNm: number | null;
  /** Resolving power metrics from recorded setup (first order and highest recorded order) */
  totalLines: number | null;
  firstOrderR: number | null;
  highestOrder: number | null;
  highestOrderR: number | null;
  minResolvableDeltaFirstNm: number | null;
  minResolvableDeltaHighestNm: number | null;
  isDoubletResolvedFirstOrder: boolean | null;
  isDoubletResolvedHighestOrder: boolean | null;
  /** Percentage errors vs Sodium D2 (589.0 nm) and D1 (589.6 nm) standards */
  percentErrorD2: number | null;
  percentErrorD1: number | null;
  percentErrorMean: number | null;
}

export function roundAngleDeg(deg: number): number {
  return Math.round(deg * 1000) / 1000;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function computeMaxObservableOrder(linesPerCm: number): number {
  if (!Number.isFinite(linesPerCm) || linesPerCm <= 0) return 0;
  const lambdaMaxCm = GRATING_SODIUM_D1_NM * 1e-7;
  // Require sin(θ) <= 0.985 so the line is comfortably viewable on the spectrometer circle
  return Math.max(0, Math.floor(0.985 / (linesPerCm * lambdaMaxCm)));
}

export function computeGratingOrderPhysics(
  order: number,
  linesPerCm: number,
  widthCm: number
): GratingOrderPhysics {
  const totalLines = Math.round(linesPerCm * widthCm);
  const resolvingPower = order * totalLines;
  const minResolvableDeltaNm =
    resolvingPower > 0 ? GRATING_SODIUM_MEAN_NM / resolvingPower : Number.POSITIVE_INFINITY;
  const isResolved = resolvingPower >= GRATING_REQUIRED_R_SODIUM;

  const sinD2Raw = order * linesPerCm * (GRATING_SODIUM_D2_NM * 1e-7);
  const sinD1Raw = order * linesPerCm * (GRATING_SODIUM_D1_NM * 1e-7);

  if (order < 1 || sinD1Raw >= 0.99) {
    return {
      order,
      observable: false,
      thetaD2Deg: null,
      thetaD1Deg: null,
      thetaCenterDeg: null,
      angularSepDeg: null,
      sinThetaD2: null,
      sinThetaD1: null,
      totalLines,
      resolvingPower,
      minResolvableDeltaNm,
      isResolved,
    };
  }

  const exactD2 = radToDeg(Math.asin(sinD2Raw));
  const exactD1 = radToDeg(Math.asin(sinD1Raw));
  const center = (exactD2 + exactD1) / 2;

  // When Rayleigh criterion is not met, the two lines merge into a single unresolved band at center
  const thetaD2Deg = roundAngleDeg(isResolved ? exactD2 : center);
  const thetaD1Deg = roundAngleDeg(isResolved ? exactD1 : center);

  return {
    order,
    observable: true,
    thetaD2Deg,
    thetaD1Deg,
    thetaCenterDeg: roundAngleDeg(center),
    angularSepDeg: roundAngleDeg(thetaD1Deg - thetaD2Deg),
    sinThetaD2: Math.sin(degToRad(thetaD2Deg)),
    sinThetaD1: Math.sin(degToRad(thetaD1Deg)),
    totalLines,
    resolvingPower,
    minResolvableDeltaNm,
    isResolved,
  };
}

/**
 * Evaluates normalized diffraction intensity [0..1] in the zoomed telescope eyepiece
 * around the doublet center for a given order, showing either two distinct Rayleigh-resolved
 * peaks or one merged unresolved band depending on R = m · N_total.
 */
export function computeEyepieceDoubletIntensity(
  relativeOffsetHalfWidths: number,
  resolvingPower: number
): number {
  const ratio = Math.max(0.15, resolvingPower / GRATING_REQUIRED_R_SODIUM);
  // Separation in units of Rayleigh first-zero half-widths equals ratio (ratio = 1 => exact Rayleigh criterion!)
  const halfSep = ratio * 0.5;
  const sincSq = (u: number) => {
    const arg = Math.PI * u;
    if (Math.abs(arg) < 1e-6) return 1;
    const s = Math.sin(arg) / arg;
    return s * s;
  };
  const iD2 = sincSq(relativeOffsetHalfWidths + halfSep);
  const iD1 = sincSq(relativeOffsetHalfWidths - halfSep);
  // Normalize peak cleanly to [0..1]
  const raw = iD2 + iD1;
  const peakNorm = Math.max(1, sincSq(0) + sincSq(ratio));
  return Math.max(0, Math.min(1, raw / peakNorm));
}

/**
 * Evaluates the live spectrometer + diffraction grating state.
 */
export function evaluateGratingLiveState(params: {
  powerOn: boolean;
  linesPerCm: number;
  widthCm: number;
  telescopeAngleDeg: number;
}): GratingLiveState {
  const { powerOn, linesPerCm, widthCm, telescopeAngleDeg } = params;
  const safeN = Math.max(GRATING_MIN_LINES_PER_CM, Math.min(GRATING_MAX_LINES_PER_CM, linesPerCm));
  const safeW = Math.max(GRATING_MIN_WIDTH_CM, Math.min(GRATING_MAX_WIDTH_CM, widthCm));
  const gratingElementCm = 1 / safeN;
  const totalLines = Math.round(safeN * safeW);
  const maxObservableOrder = computeMaxObservableOrder(safeN);

  let alignedOrder: GratingOrderPhysics | null = null;
  let alignmentOffsetDeg: number | null = null;

  for (let m = 1; m <= maxObservableOrder; m++) {
    const info = computeGratingOrderPhysics(m, safeN, safeW);
    if (!info.observable || info.thetaCenterDeg === null) continue;
    const diff = telescopeAngleDeg - info.thetaCenterDeg;
    if (Math.abs(diff) <= 0.45) {
      alignedOrder = info;
      alignmentOffsetDeg = diff;
      break;
    }
  }

  const isAlignedOnOrder = powerOn && alignedOrder !== null;

  return {
    powerOn,
    linesPerCm: safeN,
    widthCm: safeW,
    gratingElementCm,
    totalLines,
    maxObservableOrder,
    telescopeAngleDeg: roundAngleDeg(telescopeAngleDeg),
    alignedOrder,
    isAlignedOnOrder,
    alignmentOffsetDeg,
  };
}

/**
 * Validates whether the current spectrometer alignment can be recorded.
 */
export function validateGratingReading(params: {
  live: GratingLiveState;
  isNValid: boolean;
  isWValid: boolean;
  hasSetupMismatch: boolean;
  existingReadings: GratingReading[];
}): GratingValidationResult {
  const { live, isNValid, isWValid, hasSetupMismatch, existingReadings } = params;

  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the sodium vapour lamp first to illuminate the collimator slit and grating.',
    };
  }
  if (!isNValid) {
    return {
      ok: false,
      reason: `Enter a valid grating ruling density N between ${GRATING_MIN_LINES_PER_CM} and ${GRATING_MAX_LINES_PER_CM} lines/cm.`,
    };
  }
  if (!isWValid) {
    return {
      ok: false,
      reason: `Set illuminated grating width W between ${GRATING_MIN_WIDTH_CM.toFixed(2)} cm and ${GRATING_MAX_WIDTH_CM.toFixed(2)} cm.`,
    };
  }
  if (hasSetupMismatch) {
    return {
      ok: false,
      reason:
        'Setup constant (N or W) was changed after recording readings. Restore the recorded setup or clear existing readings before recording more.',
    };
  }
  if (!live.isAlignedOnOrder || !live.alignedOrder) {
    return {
      ok: false,
      reason:
        'Telescope cross-wire is not aligned on a diffraction order. Rotate the telescope onto an observable order (m = 1, 2, 3...) first.',
    };
  }

  const order = live.alignedOrder.order;
  const isDuplicate = existingReadings.some((r) => r.order === order);
  if (isDuplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: diffraction order m = ${order} is already recorded. Rotate the telescope to another order.`,
    };
  }

  return { ok: true };
}

/**
 * Computes Ordinary Least Squares fit y = intercept + slope · m,
 * recording minOrder and maxOrder so the graph NEVER extrapolates past data.
 */
export function fitLinearVsOrder(
  points: { order: number; y: number }[]
): GratingLineFit | null {
  if (points.length < 2) return null;
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.order, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;

  let sxx = 0;
  let sxy = 0;
  for (const p of points) {
    const dx = p.order - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
  }
  if (sxx <= 1e-12) return null;

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;

  let ssTot = 0;
  let ssRes = 0;
  for (const p of points) {
    const pred = intercept + slope * p.order;
    ssTot += (p.y - meanY) ** 2;
    ssRes += (p.y - pred) ** 2;
  }
  const rSquared = ssTot > 1e-15 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 1;

  return {
    slope,
    intercept,
    rSquared,
    minOrder: Math.min(...points.map((p) => p.order)),
    maxOrder: Math.max(...points.map((p) => p.order)),
    pointCount: n,
  };
}

/**
 * Computes the complete observation summary, OLS slopes, wavelengths, resolving power R,
 * and minimum resolvable Δλ.
 *
 * CRITICAL RULE: Changing N or W after readings MUST NOT hide or recompute recorded readings.
 * Instead it flags `hasSetupMismatch = true` and gates (locks) the final result until the
 * student restores the recorded setup or clears readings.
 */
export function computeGratingSummary(
  readings: GratingReading[],
  currentSetup: {
    linesPerCm: number;
    widthCm: number;
  }
): GratingSummary {
  const totalReadings = readings.length;
  const distinctOrders = new Set(readings.map((r) => r.order)).size;

  // Preserve frozen per-reading values (NEVER recompute recorded rows when current N or W changes)
  const evaluatedReadings: GratingEvaluatedReading[] = readings.map((r, idx) => {
    const rowTotalLines = Math.round(r.linesPerCm * r.widthCm);
    return {
      ...r,
      seq: idx + 1,
      totalLines: rowTotalLines,
      resolvingPower: r.order * rowTotalLines,
      deltaThetaArcmin: (r.thetaD1Deg - r.thetaD2Deg) * 60,
      deltaSinTheta: r.sinThetaD1 - r.sinThetaD2,
    };
  });

  const first = readings[0] ?? null;
  const recordedLinesPerCm = first ? first.linesPerCm : null;
  const recordedWidthCm = first ? first.widthCm : null;

  const mismatchDetails: string[] = [];
  if (readings.length > 0 && recordedLinesPerCm !== null && recordedWidthCm !== null) {
    if (Math.abs(currentSetup.linesPerCm - recordedLinesPerCm) >= 1) {
      mismatchDetails.push(
        `grating lines/cm N (current ${currentSetup.linesPerCm} vs recorded ${recordedLinesPerCm})`
      );
    }
    if (Math.abs(currentSetup.widthCm - recordedWidthCm) >= 0.005) {
      mismatchDetails.push(
        `illuminated width W (current ${currentSetup.widthCm.toFixed(2)} cm vs recorded ${recordedWidthCm.toFixed(2)} cm)`
      );
    }
  }
  const hasSetupMismatch = mismatchDetails.length > 0;

  const fitD2 = fitLinearVsOrder(
    evaluatedReadings.map((r) => ({ order: r.order, y: r.sinThetaD2 }))
  );
  const fitD1 = fitLinearVsOrder(
    evaluatedReadings.map((r) => ({ order: r.order, y: r.sinThetaD1 }))
  );
  const fitDeltaSin = fitLinearVsOrder(
    evaluatedReadings.map((r) => ({ order: r.order, y: r.deltaSinTheta }))
  );

  // Gate final result if fewer than 3 distinct orders OR if setup constants were changed
  const hasEnoughOrders =
    totalReadings >= GRATING_MIN_READINGS &&
    distinctOrders >= GRATING_MIN_READINGS &&
    fitD2 !== null &&
    fitD1 !== null;

  const isUnlocked = hasEnoughOrders && !hasSetupMismatch;

  let unlockReason: string | null = null;
  if (hasSetupMismatch) {
    unlockReason =
      'Setup constant (N or W) was modified after recording readings. Restore the recorded setup or clear readings to unlock the final result.';
  } else if (!hasEnoughOrders) {
    unlockReason = `Record at least ${GRATING_MIN_READINGS} distinct diffraction orders (e.g. m = 1, 2, 3) to unlock resolving power and wavelength results (current: ${distinctOrders}/${GRATING_MIN_READINGS}).`;
  }

  // Always compute physical quantities from the FROZEN recorded setup (never mixed)
  const gratingElementNm =
    recordedLinesPerCm !== null && recordedLinesPerCm > 0 ? 1e7 / recordedLinesPerCm : null;

  const lambdaD2Nm =
    isUnlocked && fitD2 && gratingElementNm !== null ? fitD2.slope * gratingElementNm : null;
  const lambdaD1Nm =
    isUnlocked && fitD1 && gratingElementNm !== null ? fitD1.slope * gratingElementNm : null;
  const meanLambdaNm =
    lambdaD2Nm !== null && lambdaD1Nm !== null ? (lambdaD2Nm + lambdaD1Nm) / 2 : null;
  const measuredDeltaLambdaNm =
    lambdaD2Nm !== null && lambdaD1Nm !== null ? Math.max(0, lambdaD1Nm - lambdaD2Nm) : null;

  const frozenTotalLines =
    isUnlocked && recordedLinesPerCm !== null && recordedWidthCm !== null
      ? Math.round(recordedLinesPerCm * recordedWidthCm)
      : null;
  const highestOrder =
    isUnlocked && evaluatedReadings.length > 0
      ? Math.max(...evaluatedReadings.map((r) => r.order))
      : null;

  const firstOrderR = frozenTotalLines !== null ? 1 * frozenTotalLines : null;
  const highestOrderR =
    frozenTotalLines !== null && highestOrder !== null ? highestOrder * frozenTotalLines : null;

  const minResolvableDeltaFirstNm =
    meanLambdaNm !== null && firstOrderR !== null && firstOrderR > 0
      ? meanLambdaNm / firstOrderR
      : null;
  const minResolvableDeltaHighestNm =
    meanLambdaNm !== null && highestOrderR !== null && highestOrderR > 0
      ? meanLambdaNm / highestOrderR
      : null;

  const isDoubletResolvedFirstOrder =
    firstOrderR !== null ? firstOrderR >= GRATING_REQUIRED_R_SODIUM : null;
  const isDoubletResolvedHighestOrder =
    highestOrderR !== null ? highestOrderR >= GRATING_REQUIRED_R_SODIUM : null;

  const percentErrorD2 =
    lambdaD2Nm !== null
      ? (Math.abs(lambdaD2Nm - GRATING_SODIUM_D2_NM) / GRATING_SODIUM_D2_NM) * 100
      : null;
  const percentErrorD1 =
    lambdaD1Nm !== null
      ? (Math.abs(lambdaD1Nm - GRATING_SODIUM_D1_NM) / GRATING_SODIUM_D1_NM) * 100
      : null;
  const percentErrorMean =
    meanLambdaNm !== null
      ? (Math.abs(meanLambdaNm - GRATING_SODIUM_MEAN_NM) / GRATING_SODIUM_MEAN_NM) * 100
      : null;

  return {
    totalReadings,
    distinctOrders,
    minReadingsRequired: GRATING_MIN_READINGS,
    isUnlocked,
    unlockReason,
    evaluatedReadings,
    hasSetupMismatch,
    mismatchDetails,
    recordedLinesPerCm,
    recordedWidthCm,
    fitD2,
    fitD1,
    fitDeltaSin,
    lambdaD2Nm,
    lambdaD1Nm,
    meanLambdaNm,
    measuredDeltaLambdaNm,
    totalLines: frozenTotalLines,
    firstOrderR,
    highestOrder,
    highestOrderR,
    minResolvableDeltaFirstNm,
    minResolvableDeltaHighestNm,
    isDoubletResolvedFirstOrder,
    isDoubletResolvedHighestOrder,
    percentErrorD2,
    percentErrorD1,
    percentErrorMean,
  };
}
