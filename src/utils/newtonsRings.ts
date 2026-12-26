export type NewtonLensId = 'lens-a' | 'lens-b' | 'lens-c';

export interface NewtonLensSpec {
  id: NewtonLensId;
  label: string;
  shortLabel: string;
  /** True radius of curvature in cm (NEVER displayed before result unlock) */
  trueRadiusCm: number;
  referenceLabel: string;
}

export const SODIUM_WAVELENGTH_NM = 589.0;
export const SODIUM_WAVELENGTH_CM = SODIUM_WAVELENGTH_NM * 1e-7; // 5.89e-5 cm

export const NEWTON_CENTER_X_CM = 5.0;
export const NEWTON_MIN_X_CM = 4.55;
export const NEWTON_MAX_X_CM = 5.45;
export const NEWTON_RING_PRESETS = [2, 4, 6, 8, 10, 12] as const;
export const MIN_NEWTON_RING_READINGS = 3;

export const NEWTON_LENSES: Record<NewtonLensId, NewtonLensSpec> = {
  'lens-a': {
    id: 'lens-a',
    label: 'Plano-Convex Lens A',
    shortLabel: 'Lens A',
    trueRadiusCm: 100.0,
    referenceLabel: 'Spherometer Reference (Lens A)',
  },
  'lens-b': {
    id: 'lens-b',
    label: 'Plano-Convex Lens B',
    shortLabel: 'Lens B',
    trueRadiusCm: 120.0,
    referenceLabel: 'Spherometer Reference (Lens B)',
  },
  'lens-c': {
    id: 'lens-c',
    label: 'Plano-Convex Lens C',
    shortLabel: 'Lens C',
    trueRadiusCm: 80.0,
    referenceLabel: 'Spherometer Reference (Lens C)',
  },
};

export interface NewtonRingReading {
  id: string;
  seq: number;
  /** Lens key for radius mode, or 'known-lens' for wavelength mode */
  lensKey: string;
  ringNumber: number;
  xLeftCm: number;
  xRightCm: number;
  diameterCm: number;
  diameterSqCm2: number;
}

export interface NewtonRingAlignment {
  nearestRing: number;
  side: 'left' | 'right' | 'center';
  aligned: boolean;
  offsetCm: number;
  targetXCm: number;
}

export interface NewtonValidationResult {
  canRecord: boolean;
  reason: string | null;
}

export interface NewtonRadiusSummary {
  activeReadings: NewtonRingReading[];
  distinctRingCount: number;
  unlocked: boolean;
  lockReason: string | null;
  slopeCm2PerRing: number | null;
  interceptCm2: number | null;
  measuredRadiusCm: number | null;
  standardRadiusCm: number;
  percentageError: number | null;
}

export interface NewtonPairwiseSample {
  nLow: number;
  nHigh: number;
  p: number;
  dLowSq: number;
  dHighSq: number;
  lambdaNm: number;
}

export interface NewtonWavelengthSummary {
  activeReadings: NewtonRingReading[];
  distinctRingCount: number;
  knownRadiusCm: number | null;
  knownRadiusValid: boolean;
  completedGates: number;
  totalGates: number;
  unlocked: boolean;
  lockReason: string | null;
  slopeCm2PerRing: number | null;
  interceptCm2: number | null;
  pairwiseSample: NewtonPairwiseSample | null;
  measuredLambdaNm: number | null;
  standardLambdaNm: number;
  percentageError: number | null;
}

export function getNewtonLens(id: NewtonLensId): NewtonLensSpec {
  return NEWTON_LENSES[id] ?? NEWTON_LENSES['lens-a'];
}

/**
 * Computes dark ring diameter D_n (cm) from D_n^2 = 4 n lambda R.
 */
export function computeDarkRingDiameterCm(
  ringNumber: number,
  radiusCm: number,
  wavelengthNm: number = SODIUM_WAVELENGTH_NM
): number {
  if (ringNumber <= 0 || radiusCm <= 0 || wavelengthNm <= 0) return 0;
  const lambdaCm = wavelengthNm * 1e-7;
  return Math.sqrt(4 * ringNumber * lambdaCm * radiusCm);
}

/**
 * Returns the left and right travelling microscope tangent readings (cm) for dark ring n.
 * Includes a tiny deterministic vernier quantization to 0.001 cm.
 */
export function computeRingTangentPositionsCm(
  ringNumber: number,
  radiusCm: number,
  wavelengthNm: number = SODIUM_WAVELENGTH_NM
): { xLeftCm: number; xRightCm: number; diameterCm: number } {
  const rawD = computeDarkRingDiameterCm(ringNumber, radiusCm, wavelengthNm);
  // Subtle deterministic ring-dependent ±0.001 cm vernier realism (keeps error < 0.8%)
  const microOffset = ((ringNumber % 3) - 1) * 0.0004;
  const half = rawD / 2 + microOffset;
  const xLeftCm = Number((NEWTON_CENTER_X_CM - half).toFixed(3));
  const xRightCm = Number((NEWTON_CENTER_X_CM + half).toFixed(3));
  const diameterCm = Number(Math.abs(xRightCm - xLeftCm).toFixed(3));
  return { xLeftCm, xRightCm, diameterCm };
}

/**
 * Evaluates how close the microscope crosshair xCm is to any dark ring tangent (n = 1..15).
 */
export function evaluateMicroscopeRingAlignment(
  xCm: number,
  radiusCm: number,
  wavelengthNm: number = SODIUM_WAVELENGTH_NM
): NewtonRingAlignment {
  const rAbs = Math.abs(xCm - NEWTON_CENTER_X_CM);
  const side: 'left' | 'right' | 'center' =
    rAbs < 0.015 ? 'center' : xCm < NEWTON_CENTER_X_CM ? 'left' : 'right';

  let bestN = 2;
  let bestTarget = NEWTON_CENTER_X_CM;
  let bestDiff = Infinity;

  for (let n = 1; n <= 15; n++) {
    const { xLeftCm, xRightCm } = computeRingTangentPositionsCm(n, radiusCm, wavelengthNm);
    const target = side === 'left' ? xLeftCm : xRightCm;
    const diff = Math.abs(xCm - target);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestN = n;
      bestTarget = target;
    }
  }

  return {
    nearestRing: bestN,
    side,
    aligned: side !== 'center' && bestDiff <= 0.004,
    offsetCm: Number(bestDiff.toFixed(4)),
    targetXCm: bestTarget,
  };
}

/**
 * Validates adding a dark ring diameter reading (requires lamp ON, both left & right tangents
 * captured for the selected ring n, and refuses duplicate ring numbers).
 */
export function validateNewtonRingReading(params: {
  lampOn: boolean;
  ringNumber: number;
  xLeftCm: number | null;
  xRightCm: number | null;
  lensKey: string;
  existingReadings: NewtonRingReading[];
  knownRadiusValid?: boolean;
}): NewtonValidationResult {
  const { lampOn, ringNumber, xLeftCm, xRightCm, lensKey, existingReadings, knownRadiusValid = true } =
    params;

  if (!knownRadiusValid) {
    return {
      canRecord: false,
      reason: 'Enter a valid known lens radius of curvature R (between 40 cm and 250 cm) first.',
    };
  }
  if (!lampOn) {
    return {
      canRecord: false,
      reason: 'Switch ON the sodium lamp before taking microscope readings.',
    };
  }
  if (!Number.isInteger(ringNumber) || ringNumber < 1 || ringNumber > 15) {
    return {
      canRecord: false,
      reason: 'Select a valid dark ring order n (between 1 and 15).',
    };
  }
  if (xLeftCm === null && xRightCm === null) {
    return {
      canRecord: false,
      reason: `Capture both Left (x_L) and Right (x_R) microscope tangent readings for dark ring n = ${ringNumber}.`,
    };
  }
  if (xLeftCm === null) {
    return {
      canRecord: false,
      reason: `Move the microscope to the Left tangent of ring n = ${ringNumber} and capture x_L.`,
    };
  }
  if (xRightCm === null) {
    return {
      canRecord: false,
      reason: `Move the microscope to the Right tangent of ring n = ${ringNumber} and capture x_R.`,
    };
  }
  if (Math.abs(xRightCm - xLeftCm) < 0.02) {
    return {
      canRecord: false,
      reason: 'Left and right tangent readings are too close to form a valid dark ring diameter.',
    };
  }
  const duplicate = existingReadings.some(
    (r) => r.lensKey === lensKey && r.ringNumber === ringNumber
  );
  if (duplicate) {
    return {
      canRecord: false,
      reason: `Dark ring n = ${ringNumber} is already recorded. Select a different ring order.`,
    };
  }
  return { canRecord: true, reason: null };
}

/**
 * Builds a NewtonRingReading whose displayed diameterCm and diameterSqCm2 reproduce the calculation.
 */
export function buildNewtonRingReading(params: {
  id: string;
  seq: number;
  lensKey: string;
  ringNumber: number;
  xLeftCm: number;
  xRightCm: number;
}): NewtonRingReading {
  const xLeftCm = Number(params.xLeftCm.toFixed(3));
  const xRightCm = Number(params.xRightCm.toFixed(3));
  const diameterCm = Number(Math.abs(xRightCm - xLeftCm).toFixed(3));
  const diameterSqCm2 = Number((diameterCm * diameterCm).toFixed(5));
  return {
    id: params.id,
    seq: params.seq,
    lensKey: params.lensKey,
    ringNumber: params.ringNumber,
    xLeftCm,
    xRightCm,
    diameterCm,
    diameterSqCm2,
  };
}

function fitLinearD2VsN(readings: NewtonRingReading[]): {
  slope: number;
  intercept: number;
} | null {
  if (readings.length < 2) return null;
  const nCount = readings.length;
  const meanX = readings.reduce((s, r) => s + r.ringNumber, 0) / nCount;
  const meanY = readings.reduce((s, r) => s + r.diameterSqCm2, 0) / nCount;

  let num = 0;
  let den = 0;
  for (const r of readings) {
    const dx = r.ringNumber - meanX;
    num += dx * (r.diameterSqCm2 - meanY);
    den += dx * dx;
  }
  if (den <= 1e-12) return null;
  const slope = num / den;
  const intercept = meanY - slope * meanX;
  return { slope, intercept };
}

/**
 * Computes Experiment 2 summary: Radius of Curvature R from given sodium lambda = 589 nm.
 */
export function computeNewtonRadiusSummary(params: {
  readings: NewtonRingReading[];
  lensId: NewtonLensId;
}): NewtonRadiusSummary {
  const lens = getNewtonLens(params.lensId);
  const activeReadings = params.readings
    .filter((r) => r.lensKey === params.lensId)
    .sort((a, b) => a.ringNumber - b.ringNumber);

  const distinctRingCount = new Set(activeReadings.map((r) => r.ringNumber)).size;
  const unlocked = distinctRingCount >= MIN_NEWTON_RING_READINGS;

  let lockReason: string | null = null;
  if (!unlocked) {
    const rem = MIN_NEWTON_RING_READINGS - distinctRingCount;
    lockReason = `Record at least ${MIN_NEWTON_RING_READINGS} distinct dark ring diameters (${rem} more needed) to unlock R.`;
  }

  const fit = fitLinearD2VsN(activeReadings);
  if (!unlocked || !fit || fit.slope <= 0) {
    return {
      activeReadings,
      distinctRingCount,
      unlocked: false,
      lockReason: lockReason ?? 'Readings must show increasing D_n² with ring order n.',
      slopeCm2PerRing: fit ? fit.slope : null,
      interceptCm2: fit ? fit.intercept : null,
      measuredRadiusCm: null,
      standardRadiusCm: lens.trueRadiusCm,
      percentageError: null,
    };
  }

  const measuredRadiusCm = fit.slope / (4 * SODIUM_WAVELENGTH_CM);
  const percentageError =
    (Math.abs(measuredRadiusCm - lens.trueRadiusCm) / lens.trueRadiusCm) * 100;

  return {
    activeReadings,
    distinctRingCount,
    unlocked: true,
    lockReason: null,
    slopeCm2PerRing: fit.slope,
    interceptCm2: fit.intercept,
    measuredRadiusCm,
    standardRadiusCm: lens.trueRadiusCm,
    percentageError,
  };
}

/**
 * Validates the student-entered known lens radius R (cm) for Experiment 3.
 */
export function parseKnownRadiusCm(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const val = Number(trimmed);
  if (!Number.isFinite(val) || val < 40 || val > 250) return null;
  return Number(val.toFixed(2));
}

/**
 * Computes Experiment 3 summary: Sodium Wavelength lambda from student-entered known R (cm).
 */
export function computeNewtonWavelengthSummary(params: {
  readings: NewtonRingReading[];
  knownRadiusCm: number | null;
}): NewtonWavelengthSummary {
  const knownRadiusValid =
    params.knownRadiusCm !== null &&
    Number.isFinite(params.knownRadiusCm) &&
    params.knownRadiusCm >= 40 &&
    params.knownRadiusCm <= 250;

  const activeReadings = [...params.readings].sort((a, b) => a.ringNumber - b.ringNumber);
  const distinctRingCount = new Set(activeReadings.map((r) => r.ringNumber)).size;

  const totalGates = MIN_NEWTON_RING_READINGS + 1; // 1 known R + 3 distinct dark rings
  const completedGates =
    (knownRadiusValid ? 1 : 0) + Math.min(MIN_NEWTON_RING_READINGS, distinctRingCount);

  let lockReason: string | null = null;
  if (!knownRadiusValid) {
    lockReason = 'Enter the known plano-convex lens radius R (40–250 cm) before calculating wavelength.';
  } else if (distinctRingCount < MIN_NEWTON_RING_READINGS) {
    const rem = MIN_NEWTON_RING_READINGS - distinctRingCount;
    lockReason = `Record at least ${MIN_NEWTON_RING_READINGS} distinct dark ring diameters (${rem} more needed) to unlock wavelength λ.`;
  }

  const fit = fitLinearD2VsN(activeReadings);
  const unlocked = knownRadiusValid && distinctRingCount >= MIN_NEWTON_RING_READINGS && !!fit && fit.slope > 0;

  if (!unlocked || !fit || params.knownRadiusCm === null) {
    return {
      activeReadings,
      distinctRingCount,
      knownRadiusCm: params.knownRadiusCm,
      knownRadiusValid,
      completedGates,
      totalGates,
      unlocked: false,
      lockReason: lockReason ?? 'Readings must show increasing D_n² with ring order n.',
      slopeCm2PerRing: fit ? fit.slope : null,
      interceptCm2: fit ? fit.intercept : null,
      pairwiseSample: null,
      measuredLambdaNm: null,
      standardLambdaNm: SODIUM_WAVELENGTH_NM,
      percentageError: null,
    };
  }

  const first = activeReadings[0];
  const last = activeReadings[activeReadings.length - 1];
  const p = last.ringNumber - first.ringNumber;
  const pairwiseLambdaCm =
    p > 0 ? (last.diameterSqCm2 - first.diameterSqCm2) / (4 * p * params.knownRadiusCm) : 0;
  const pairwiseSample: NewtonPairwiseSample | null =
    p > 0
      ? {
          nLow: first.ringNumber,
          nHigh: last.ringNumber,
          p,
          dLowSq: first.diameterSqCm2,
          dHighSq: last.diameterSqCm2,
          lambdaNm: pairwiseLambdaCm * 1e7,
        }
      : null;

  const measuredLambdaNm = (fit.slope / (4 * params.knownRadiusCm)) * 1e7;
  const percentageError =
    (Math.abs(measuredLambdaNm - SODIUM_WAVELENGTH_NM) / SODIUM_WAVELENGTH_NM) * 100;

  return {
    activeReadings,
    distinctRingCount,
    knownRadiusCm: params.knownRadiusCm,
    knownRadiusValid,
    completedGates,
    totalGates,
    unlocked: true,
    lockReason: null,
    slopeCm2PerRing: fit.slope,
    interceptCm2: fit.intercept,
    pairwiseSample,
    measuredLambdaNm,
    standardLambdaNm: SODIUM_WAVELENGTH_NM,
    percentageError,
  };
}
