export const SUCROSE_STANDARD_SPECIFIC_ROTATION = 66.5; // deg dm^-1 (g/mL)^-1 at 20°C (Na D-line)
export const POLARIMETER_BLANK_ANGLE_DEG = 12.4;
export const POLARIMETER_HALF_SHADE_EPS_DEG = 4.0;
export const POLARIMETER_MIN_ANGLE_DEG = 0;
export const POLARIMETER_MAX_ANGLE_DEG = 55;
export const MIN_POLARIMETER_SOLUTIONS = 3;

export const POLARIMETER_TUBE_LENGTHS_DM = [2.0, 1.0] as const;
export type PolarimeterTubeLengthDm = (typeof POLARIMETER_TUBE_LENGTHS_DM)[number];

export const POLARIMETER_CONCENTRATIONS_GML = [0.05, 0.1, 0.15, 0.2, 0.25] as const;

export interface PolarimeterReading {
  id: string;
  seq: number;
  tubeLengthDm: number;
  concentrationGml: number;
  analyzerAngleDeg: number;
}

export interface HalfShadeFieldState {
  targetAngleDeg: number;
  deltaDeg: number;
  matched: boolean;
  /** Visual brightness 0..1 for left and right semicircles of Laurent half-shade plate */
  leftBrightness: number;
  rightBrightness: number;
  statusLabel: string;
}

export interface PolarimeterValidationResult {
  canRecord: boolean;
  reason: string | null;
}

export interface PolarimeterComputedRow extends PolarimeterReading {
  rotationDeg: number;
  specificRotation: number;
}

export interface PolarimeterSummary {
  blankAngleDeg: number | null;
  tubeLengthDm: number;
  activeRows: PolarimeterComputedRow[];
  distinctConcCount: number;
  completedGates: number;
  totalGates: number;
  unlocked: boolean;
  lockReason: string | null;
  slopeDegPerGml: number | null;
  interceptDeg: number | null;
  measuredSpecificRotation: number | null;
  meanIndividualSpecificRotation: number | null;
  standardSpecificRotation: number;
  percentageError: number | null;
}

/**
 * Computes the true matching analyzer angle (deg) for water blank (c = 0) or sugar solution.
 */
export function computeMatchingAnalyzerAngleDeg(
  concentrationGml: number,
  tubeLengthDm: number
): number {
  if (concentrationGml <= 0) {
    return POLARIMETER_BLANK_ANGLE_DEG;
  }
  const trueRotation = SUCROSE_STANDARD_SPECIFIC_ROTATION * tubeLengthDm * concentrationGml;
  // Subtle deterministic vernier rounding to 0.1 deg (LC = 0.1°)
  return Number((POLARIMETER_BLANK_ANGLE_DEG + trueRotation).toFixed(1));
}

/**
 * Evaluates the Laurent half-shade split-field brightness at the current analyzer angle.
 */
export function evaluateHalfShadeField(
  analyzerDeg: number,
  concentrationGml: number,
  tubeLengthDm: number
): HalfShadeFieldState {
  const targetAngleDeg = computeMatchingAnalyzerAngleDeg(concentrationGml, tubeLengthDm);
  const deltaDeg = Number((analyzerDeg - targetAngleDeg).toFixed(2));
  const absDelta = Math.abs(deltaDeg);
  const matched = absDelta <= 0.16;

  // Map angular deviation into clean visual brightness contrast for the two half-shade semicircles
  const epsRad = (POLARIMETER_HALF_SHADE_EPS_DEG * Math.PI) / 180;
  const clampedDeltaRad = (Math.max(-22, Math.min(22, deltaDeg)) * Math.PI) / 180;

  const sinLeft = Math.sin(clampedDeltaRad + epsRad);
  const sinRight = Math.sin(clampedDeltaRad - epsRad);
  // Amplify subtle low-angle contrast so students clearly see left vs right imbalance
  const scale = 6.5;
  const leftBrightness = Math.min(1, Math.max(0.08, 0.12 + sinLeft * sinLeft * scale));
  const rightBrightness = Math.min(1, Math.max(0.08, 0.12 + sinRight * sinRight * scale));

  let statusLabel: string;
  if (matched) {
    statusLabel = 'Equal Dim Field (Matched ✓)';
  } else if (deltaDeg < 0) {
    statusLabel = 'Right Half Brighter — Rotate Clockwise (+)';
  } else {
    statusLabel = 'Left Half Brighter — Rotate Counter-Clockwise (−)';
  }

  return {
    targetAngleDeg,
    deltaDeg,
    matched,
    leftBrightness,
    rightBrightness,
    statusLabel,
  };
}

/**
 * Validates recording a sugar solution reading (or water blank).
 */
export function validatePolarimeterReading(params: {
  lampOn: boolean;
  isWaterBlank: boolean;
  matched: boolean;
  blankAngleDeg: number | null;
  tubeLengthDm: number;
  concentrationGml: number;
  existingReadings: PolarimeterReading[];
}): PolarimeterValidationResult {
  const {
    lampOn,
    isWaterBlank,
    matched,
    blankAngleDeg,
    tubeLengthDm,
    concentrationGml,
    existingReadings,
  } = params;

  if (!lampOn) {
    return {
      canRecord: false,
      reason: 'Switch ON the sodium lamp before matching the half-shade field.',
    };
  }
  if (!matched) {
    return {
      canRecord: false,
      reason: 'Rotate the analyzer until both halves of the half-shade field appear equally dim.',
    };
  }
  if (isWaterBlank) {
    return { canRecord: true, reason: null };
  }
  if (blankAngleDeg === null) {
    return {
      canRecord: false,
      reason: 'Measure and record the Distilled Water Blank (θ₀) before recording sugar solutions.',
    };
  }
  if (concentrationGml <= 0) {
    return {
      canRecord: false,
      reason: 'Select a non-zero sugar concentration c (g/mL).',
    };
  }
  const duplicate = existingReadings.some(
    (r) =>
      Math.abs(r.tubeLengthDm - tubeLengthDm) < 0.01 &&
      Math.abs(r.concentrationGml - concentrationGml) < 0.001
  );
  if (duplicate) {
    return {
      canRecord: false,
      reason: `Concentration c = ${concentrationGml.toFixed(2)} g/mL is already recorded for l = ${tubeLengthDm.toFixed(1)} dm.`,
    };
  }
  return { canRecord: true, reason: null };
}

/**
 * Computes optical rotation θ = θ_read - θ_0, OLS slope of θ vs c, and specific rotation [α].
 */
export function computePolarimeterSummary(params: {
  readings: PolarimeterReading[];
  blankAngleDeg: number | null;
  tubeLengthDm: number;
}): PolarimeterSummary {
  const { readings, blankAngleDeg, tubeLengthDm } = params;
  const filtered = readings
    .filter((r) => Math.abs(r.tubeLengthDm - tubeLengthDm) < 0.01 && r.concentrationGml > 0)
    .sort((a, b) => a.concentrationGml - b.concentrationGml);

  const activeRows: PolarimeterComputedRow[] = filtered.map((r) => {
    const rotationDeg =
      blankAngleDeg !== null ? Number((r.analyzerAngleDeg - blankAngleDeg).toFixed(2)) : 0;
    const specificRotation =
      blankAngleDeg !== null && r.concentrationGml > 0 && r.tubeLengthDm > 0
        ? Number((rotationDeg / (r.tubeLengthDm * r.concentrationGml)).toFixed(2))
        : 0;
    return {
      ...r,
      rotationDeg,
      specificRotation,
    };
  });

  const distinctConcCount = new Set(activeRows.map((r) => r.concentrationGml.toFixed(3))).size;
  const hasBlank = blankAngleDeg !== null;
  const totalGates = MIN_POLARIMETER_SOLUTIONS + 1;
  const completedGates = (hasBlank ? 1 : 0) + Math.min(MIN_POLARIMETER_SOLUTIONS, distinctConcCount);

  let lockReason: string | null = null;
  if (!hasBlank) {
    lockReason = 'Record the Distilled Water Blank angle θ₀ first, then record at least 3 distinct sugar concentrations.';
  } else if (distinctConcCount < MIN_POLARIMETER_SOLUTIONS) {
    const rem = MIN_POLARIMETER_SOLUTIONS - distinctConcCount;
    lockReason = `Record at least ${MIN_POLARIMETER_SOLUTIONS} distinct sugar concentrations (${rem} more needed) to unlock [α].`;
  }

  let slopeDegPerGml: number | null = null;
  let interceptDeg: number | null = null;

  if (hasBlank && activeRows.length >= 2) {
    const n = activeRows.length;
    const meanX = activeRows.reduce((s, r) => s + r.concentrationGml, 0) / n;
    const meanY = activeRows.reduce((s, r) => s + r.rotationDeg, 0) / n;
    let num = 0;
    let den = 0;
    for (const r of activeRows) {
      const dx = r.concentrationGml - meanX;
      num += dx * (r.rotationDeg - meanY);
      den += dx * dx;
    }
    if (den > 1e-12) {
      slopeDegPerGml = num / den;
      interceptDeg = meanY - slopeDegPerGml * meanX;
    }
  }

  const unlocked =
    hasBlank &&
    distinctConcCount >= MIN_POLARIMETER_SOLUTIONS &&
    slopeDegPerGml !== null &&
    slopeDegPerGml > 0;

  if (!unlocked || slopeDegPerGml === null) {
    return {
      blankAngleDeg,
      tubeLengthDm,
      activeRows,
      distinctConcCount,
      completedGates,
      totalGates,
      unlocked: false,
      lockReason: lockReason ?? 'Readings must show increasing optical rotation with concentration.',
      slopeDegPerGml,
      interceptDeg,
      measuredSpecificRotation: null,
      meanIndividualSpecificRotation: null,
      standardSpecificRotation: SUCROSE_STANDARD_SPECIFIC_ROTATION,
      percentageError: null,
    };
  }

  const measuredSpecificRotation = slopeDegPerGml / tubeLengthDm;
  const meanIndividualSpecificRotation =
    activeRows.reduce((s, r) => s + r.specificRotation, 0) / activeRows.length;
  const percentageError =
    (Math.abs(measuredSpecificRotation - SUCROSE_STANDARD_SPECIFIC_ROTATION) /
      SUCROSE_STANDARD_SPECIFIC_ROTATION) *
    100;

  return {
    blankAngleDeg,
    tubeLengthDm,
    activeRows,
    distinctConcCount,
    completedGates,
    totalGates,
    unlocked: true,
    lockReason: null,
    slopeDegPerGml,
    interceptDeg,
    measuredSpecificRotation,
    meanIndividualSpecificRotation,
    standardSpecificRotation: SUCROSE_STANDARD_SPECIFIC_ROTATION,
    percentageError,
  };
}
