/**
 * Pure physics, micrometer measurement, displacement method, validation,
 * and OLS calculation engine for Fresnel Biprism Wavelength experiment.
 *
 * Setup:
 * - Optical bench (0 – 150 cm): Slit at x_s = 10.0 cm, Biprism at x_b = 35.0 cm,
 *   Eyepiece micrometer at selectable x_e (90.0 – 130.0 cm), so D = x_e - x_s.
 * - Convex lens (f = 20.0 cm) inserted between biprism and eyepiece during
 *   the displacement method to locate two conjugate sharp image positions
 *   with virtual-source image separations d_1 (magnified) and d_2 (diminished):
 *       d = sqrt(d_1 * d_2)
 * - Fringe width beta = lambda * D / d
 * - OLS slope of fringe position x_n (mm) vs fringe number n gives beta (mm/fringe).
 * - Wavelength lambda = (beta * d / D) * 1e6 nm.
 */

export type BiprismSourceId = 'sodium' | 'mercury-green' | 'helium-red';

export interface BiprismSourceSpec {
  id: BiprismSourceId;
  name: string;
  shortLabel: string;
  hexColor: string;
  /** Standard reference wavelength in nm (used ONLY after result unlocks) */
  standardWavelengthNm: number;
  referenceLabel: string;
}

export const BIPRISM_SOURCES: Record<BiprismSourceId, BiprismSourceSpec> = {
  sodium: {
    id: 'sodium',
    name: 'Sodium Vapour Lamp (D-line)',
    shortLabel: 'Sodium (Yellow)',
    hexColor: '#fbbf24',
    standardWavelengthNm: 589.0,
    referenceLabel: 'Sodium D-line (589.0 nm)',
  },
  'mercury-green': {
    id: 'mercury-green',
    name: 'Mercury Lamp (Green Filter)',
    shortLabel: 'Mercury (Green)',
    hexColor: '#34d399',
    standardWavelengthNm: 546.1,
    referenceLabel: 'Mercury green line (546.1 nm)',
  },
  'helium-red': {
    id: 'helium-red',
    name: 'Helium Discharge Tube (Red Filter)',
    shortLabel: 'Helium (Red)',
    hexColor: '#f87171',
    standardWavelengthNm: 667.8,
    referenceLabel: 'Helium red line (667.8 nm)',
  },
};

export const BIPRISM_SLIT_POS_CM = 10.0;
export const BIPRISM_PRISM_POS_CM = 35.0;
export const BIPRISM_LENS_FOCAL_CM = 20.0;
/** True virtual source separation d (mm) for standard glass Fresnel biprism */
export const BIPRISM_TRUE_D_MM = 2.4;
/** Eyepiece micrometer base offset for central bright fringe n = 0 (mm) */
export const BIPRISM_ZERO_POS_MM = 12.0;
export const BIPRISM_MICROMETER_LC_MM = 0.01;
export const MIN_BIPRISM_FRINGE_READINGS = 3;

export type BiprismLabStep = 'fringe-width' | 'displacement';

export interface BiprismFringeReading {
  id: string;
  seq: number;
  sourceId: BiprismSourceId;
  fringeNumber: number;
  positionMm: number;
  distanceDCm: number;
}

export interface BiprismDisplacementRecord {
  distanceDCm: number;
  d1Mm: number;
  d2Mm: number;
  dMm: number;
}

export interface BiprismConjugatePositions {
  u1Cm: number;
  v1Cm: number;
  lensPos1Cm: number;
  d1Mm: number;
  u2Cm: number;
  v2Cm: number;
  lensPos2Cm: number;
  d2Mm: number;
}

export function getBiprismSource(id: BiprismSourceId): BiprismSourceSpec {
  return BIPRISM_SOURCES[id] ?? BIPRISM_SOURCES.sodium;
}

/**
 * Exact theoretical fringe width beta (mm) for a given source and slit-to-eyepiece distance D (cm).
 */
export function computeTrueFringeWidthMm(
  sourceId: BiprismSourceId,
  distanceDCm: number
): number {
  const lambdaMm = getBiprismSource(sourceId).standardWavelengthNm * 1e-6;
  const dMm = BIPRISM_TRUE_D_MM;
  const DMm = distanceDCm * 10;
  return (lambdaMm * DMm) / dMm;
}

/**
 * Micrometer position x_n (mm) for the n-th bright fringe, rounded to 0.01 mm least count
 * with tiny deterministic micro-drift simulating real micrometer reading precision.
 */
export function computeFringePositionMm(
  sourceId: BiprismSourceId,
  distanceDCm: number,
  fringeNumber: number
): number {
  const beta = computeTrueFringeWidthMm(sourceId, distanceDCm);
  const microJitter = ((fringeNumber * 7) % 3 - 1) * 0.004;
  const raw = BIPRISM_ZERO_POS_MM + fringeNumber * beta + microJitter;
  return Math.round(raw * 100) / 100;
}

/**
 * Computes the two conjugate sharp-focus lens positions for the displacement method
 * (requires D > 4f = 80 cm).
 *
 * Solving u * (D - u) = f * D gives:
 *   u1 = (D - sqrt(D^2 - 4fD)) / 2  (magnified image, lens near slit)
 *   u2 = (D + sqrt(D^2 - 4fD)) / 2  (diminished image, lens near eyepiece)
 */
export function computeConjugateLensPositions(
  distanceDCm: number
): BiprismConjugatePositions {
  const f = BIPRISM_LENS_FOCAL_CM;
  const D = Math.max(4 * f + 5, distanceDCm);
  const disc = Math.sqrt(D * D - 4 * f * D);
  const u1 = (D - disc) / 2;
  const v1 = D - u1;
  const u2 = (D + disc) / 2;
  const v2 = D - u2;

  const d1 = Math.round(BIPRISM_TRUE_D_MM * (v1 / u1) * 100) / 100;
  const d2 = Math.round(BIPRISM_TRUE_D_MM * (u1 / v1) * 100) / 100;

  return {
    u1Cm: Math.round(u1 * 10) / 10,
    v1Cm: Math.round(v1 * 10) / 10,
    lensPos1Cm: Math.round((BIPRISM_SLIT_POS_CM + u1) * 10) / 10,
    d1Mm: d1,
    u2Cm: Math.round(u2 * 10) / 10,
    v2Cm: Math.round(v2 * 10) / 10,
    lensPos2Cm: Math.round((BIPRISM_SLIT_POS_CM + u2) * 10) / 10,
    d2Mm: d2,
  };
}

/**
 * Evaluates image sharpness (0 = blurred, 1 = crisp focus) at a given convex lens bench position.
 */
export function evaluateLensFocusState(
  lensPosCm: number,
  distanceDCm: number
): {
  conjugates: BiprismConjugatePositions;
  nearPos1: boolean;
  nearPos2: boolean;
  sharpness: number;
  visibleSeparationMm: number | null;
} {
  const conjugates = computeConjugateLensPositions(distanceDCm);
  const err1 = Math.abs(lensPosCm - conjugates.lensPos1Cm);
  const err2 = Math.abs(lensPosCm - conjugates.lensPos2Cm);
  const nearPos1 = err1 <= 0.8;
  const nearPos2 = err2 <= 0.8;
  const minErr = Math.min(err1, err2);
  const sharpness = Math.max(0, Math.exp(-(minErr * minErr) / 9));

  let visibleSeparationMm: number | null = null;
  if (nearPos1) visibleSeparationMm = conjugates.d1Mm;
  else if (nearPos2) visibleSeparationMm = conjugates.d2Mm;

  return {
    conjugates,
    nearPos1,
    nearPos2,
    sharpness,
    visibleSeparationMm,
  };
}

/**
 * Evaluates eyepiece micrometer alignment relative to the selected target fringe.
 */
export function evaluateMicrometerAlignment(
  micrometerMm: number,
  sourceId: BiprismSourceId,
  distanceDCm: number
): {
  nearestFringe: number;
  nearestPosMm: number;
  offsetMm: number;
  aligned: boolean;
  betaTrueMm: number;
} {
  const betaTrueMm = computeTrueFringeWidthMm(sourceId, distanceDCm);
  const approxN = Math.round((micrometerMm - BIPRISM_ZERO_POS_MM) / betaTrueMm);
  const clampedN = Math.max(0, Math.min(20, approxN));
  const nearestPosMm = computeFringePositionMm(sourceId, distanceDCm, clampedN);
  const offsetMm = Math.round((micrometerMm - nearestPosMm) * 1000) / 1000;
  const aligned = Math.abs(offsetMm) <= 0.025;
  return {
    nearestFringe: clampedN,
    nearestPosMm,
    offsetMm,
    aligned,
    betaTrueMm,
  };
}

export interface BiprismValidationResult {
  canRecord: boolean;
  reason: string | null;
}

export function validateBiprismFringeReading(params: {
  lampOn: boolean;
  slitAligned: boolean;
  alignedToFringe: boolean;
  fringeNumber: number;
  sourceId: BiprismSourceId;
  distanceDCm: number;
  existingReadings: BiprismFringeReading[];
}): BiprismValidationResult {
  const {
    lampOn,
    slitAligned,
    alignedToFringe,
    fringeNumber,
    sourceId,
    distanceDCm,
    existingReadings,
  } = params;

  if (!lampOn) {
    return {
      canRecord: false,
      reason: 'Switch ON the monochromatic light source first.',
    };
  }
  if (!slitAligned) {
    return {
      canRecord: false,
      reason: 'Make the slit parallel to the biprism refracting edge to see sharp fringes.',
    };
  }
  if (!alignedToFringe) {
    return {
      canRecord: false,
      reason: 'Align the eyepiece vertical cross-wire onto a bright fringe centre before recording.',
    };
  }

  const sameSetup = existingReadings.filter(
    (r) => r.sourceId === sourceId && Math.abs(r.distanceDCm - distanceDCm) < 0.05
  );
  if (sameSetup.some((r) => r.fringeNumber === fringeNumber)) {
    return {
      canRecord: false,
      reason: `Fringe n = ${fringeNumber} is already recorded. Move the micrometer to a different fringe.`,
    };
  }

  return { canRecord: true, reason: null };
}

export interface BiprismSummary {
  activeReadings: BiprismFringeReading[];
  distinctFringes: number;
  hasD1: boolean;
  hasD2: boolean;
  d1Mm: number | null;
  d2Mm: number | null;
  dMm: number | null;
  distanceDCm: number;
  slopeBetaMm: number | null;
  interceptMm: number | null;
  measuredLambdaNm: number | null;
  standardLambdaNm: number;
  percentageError: number | null;
  completedGates: number;
  totalGates: number;
  unlocked: boolean;
  lockReason: string | null;
}

/**
 * Computes OLS slope (fringe width beta) from fringe positions x_n vs n,
 * virtual source separation d = sqrt(d_1 * d_2), and wavelength lambda = beta * d / D.
 * Strictly refuses to unlock before >= 3 distinct fringe numbers AND both d_1 and d_2.
 */
export function computeBiprismSummary(params: {
  readings: BiprismFringeReading[];
  sourceId: BiprismSourceId;
  distanceDCm: number;
  d1Mm: number | null;
  d2Mm: number | null;
}): BiprismSummary {
  const { readings, sourceId, distanceDCm, d1Mm, d2Mm } = params;
  const source = getBiprismSource(sourceId);
  const activeReadings = readings
    .filter((r) => r.sourceId === sourceId && Math.abs(r.distanceDCm - distanceDCm) < 0.05)
    .sort((a, b) => a.fringeNumber - b.fringeNumber);

  const distinctSet = new Set(activeReadings.map((r) => r.fringeNumber));
  const distinctFringes = distinctSet.size;
  const hasD1 = d1Mm !== null && d1Mm > 0;
  const hasD2 = d2Mm !== null && d2Mm > 0;
  const dMm = hasD1 && hasD2 ? Math.sqrt(d1Mm * d2Mm) : null;

  const totalGates = MIN_BIPRISM_FRINGE_READINGS + 2; // 3 fringes + d1 + d2
  const completedGates =
    Math.min(distinctFringes, MIN_BIPRISM_FRINGE_READINGS) +
    (hasD1 ? 1 : 0) +
    (hasD2 ? 1 : 0);

  let slopeBetaMm: number | null = null;
  let interceptMm: number | null = null;

  if (distinctFringes >= MIN_BIPRISM_FRINGE_READINGS) {
    const n = activeReadings.length;
    const meanX = activeReadings.reduce((acc, r) => acc + r.fringeNumber, 0) / n;
    const meanY = activeReadings.reduce((acc, r) => acc + r.positionMm, 0) / n;
    let sxx = 0;
    let sxy = 0;
    for (const r of activeReadings) {
      const dx = r.fringeNumber - meanX;
      sxx += dx * dx;
      sxy += dx * (r.positionMm - meanY);
    }
    if (sxx > 0) {
      slopeBetaMm = sxy / sxx;
      interceptMm = meanY - slopeBetaMm * meanX;
    }
  }

  const unlocked =
    distinctFringes >= MIN_BIPRISM_FRINGE_READINGS &&
    slopeBetaMm !== null &&
    slopeBetaMm > 0 &&
    dMm !== null &&
    dMm > 0;

  let lockReason: string | null = null;
  if (!unlocked) {
    const missing: string[] = [];
    if (distinctFringes < MIN_BIPRISM_FRINGE_READINGS) {
      const rem = MIN_BIPRISM_FRINGE_READINGS - distinctFringes;
      missing.push(`${rem} more distinct fringe position${rem > 1 ? 's' : ''}`);
    }
    if (!hasD1) missing.push('magnified separation d₁ (Lens Position 1)');
    if (!hasD2) missing.push('diminished separation d₂ (Lens Position 2)');
    lockReason = `Still needed to unlock result: ${missing.join(', ')}.`;
  }

  let measuredLambdaNm: number | null = null;
  let percentageError: number | null = null;
  if (unlocked && slopeBetaMm !== null && dMm !== null) {
    const DMm = distanceDCm * 10;
    measuredLambdaNm = ((slopeBetaMm * dMm) / DMm) * 1e6;
    percentageError =
      (Math.abs(measuredLambdaNm - source.standardWavelengthNm) /
        source.standardWavelengthNm) *
      100;
  }

  return {
    activeReadings,
    distinctFringes,
    hasD1,
    hasD2,
    d1Mm,
    d2Mm,
    dMm,
    distanceDCm,
    slopeBetaMm,
    interceptMm,
    measuredLambdaNm,
    standardLambdaNm: source.standardWavelengthNm,
    percentageError,
    completedGates,
    totalGates,
    unlocked,
    lockReason,
  };
}
