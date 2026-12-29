/**
 * Pure physics model & analysis engine for the Beer-Lambert Law Spectrophotometer experiment.
 *
 * Beer-Lambert Law:
 *   T = I / I_0 = 10^(-A)
 *   A = -log10(T) = ε · c · l
 *   where:
 *     A = absorbance (dimensionless)
 *     T = transmittance fraction (0 < T <= 1), T% = 100 * T
 *     ε = molar absorptivity (L·mol^-1·cm^-1)
 *     c = molar concentration (mol/L; displayed in mM = mmol/L = 10^-3 mol/L)
 *     l = optical cuvette path length (cm)
 */

export type SolutionId = 'kmno4' | 'cuso4' | 'cocl2';

export interface SolutionSpec {
  id: SolutionId;
  name: string;
  shortLabel: string;
  formula: string;
  /** Peak absorption wavelength λ_max in nm */
  lambdaMaxNm: number;
  /** Gaussian absorption band half-width σ in nm */
  bandSigmaNm: number;
  /** Peak molar absorptivity ε_max at λ_max in L·mol^-1·cm^-1 */
  epsilonMaxLmolCm: number;
  /** Recommended standard concentration range in mM */
  cMinMm: number;
  cMaxMm: number;
  cStepMm: number;
  quickConcsMm: number[];
  /** Hidden true concentration of the Unknown Sample cuvette in mM */
  unknownConcMm: number;
  /** Visual solution color inside cuvette */
  color: string;
}

export const BL_MIN_READINGS = 3;
export const BL_PATH_LENGTHS_CM = [1.0, 2.0] as const;
export const BL_LAMBDA_MIN_NM = 400;
export const BL_LAMBDA_MAX_NM = 700;

export const SOLUTIONS: Record<SolutionId, SolutionSpec> = {
  kmno4: {
    id: 'kmno4',
    name: 'Potassium Permanganate (KMnO₄)',
    shortLabel: 'KMnO₄',
    formula: 'KMnO₄',
    lambdaMaxNm: 525,
    bandSigmaNm: 48,
    epsilonMaxLmolCm: 2400,
    cMinMm: 0.05,
    cMaxMm: 0.4,
    cStepMm: 0.01,
    quickConcsMm: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35],
    unknownConcMm: 0.225,
    color: '#c026d3',
  },
  cuso4: {
    id: 'cuso4',
    name: 'Copper(II) Sulfate (CuSO₄)',
    shortLabel: 'CuSO₄',
    formula: 'CuSO₄',
    lambdaMaxNm: 635,
    bandSigmaNm: 65,
    epsilonMaxLmolCm: 12.0,
    cMinMm: 10,
    cMaxMm: 80,
    cStepMm: 2,
    quickConcsMm: [10, 20, 30, 40, 50, 60, 70],
    unknownConcMm: 46.0,
    color: '#0284c7',
  },
  cocl2: {
    id: 'cocl2',
    name: 'Cobalt(II) Chloride (CoCl₂)',
    shortLabel: 'CoCl₂',
    formula: 'CoCl₂',
    lambdaMaxNm: 510,
    bandSigmaNm: 52,
    epsilonMaxLmolCm: 4.8,
    cMinMm: 20,
    cMaxMm: 160,
    cStepMm: 5,
    quickConcsMm: [20, 40, 60, 80, 100, 120, 140],
    unknownConcMm: 92.0,
    color: '#f43f5e',
  },
};

export const SOLUTION_LIST: SolutionSpec[] = [
  SOLUTIONS.kmno4,
  SOLUTIONS.cuso4,
  SOLUTIONS.cocl2,
];

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function makeBeerLambertSetupSignature(
  solutionId: SolutionId,
  pathLengthCm: number,
  wavelengthNm: number
): string {
  return `bl|${solutionId}|l=${pathLengthCm.toFixed(1)}|lam=${Math.round(wavelengthNm)}`;
}

/**
 * Effective molar absorptivity ε(λ) in L·mol^-1·cm^-1 at selected wavelength λ.
 */
export function computeEffectiveEpsilon(solutionId: SolutionId, wavelengthNm: number): number {
  const spec = SOLUTIONS[solutionId];
  const d = (wavelengthNm - spec.lambdaMaxNm) / spec.bandSigmaNm;
  return spec.epsilonMaxLmolCm * Math.exp(-0.5 * d * d);
}

/**
 * Computes transmittance fraction T = 10^(-ε * c * l) and absorbance A = -log10(T).
 */
export function computeOpticalResponse(
  solutionId: SolutionId,
  wavelengthNm: number,
  pathLengthCm: number,
  concMm: number
): { absorbance: number; transmittanceFrac: number; transmittancePct: number } {
  const eps = computeEffectiveEpsilon(solutionId, wavelengthNm);
  const concMolL = concMm / 1000;
  const absorbance = Math.max(0, eps * concMolL * pathLengthCm);
  const transmittanceFrac = Math.pow(10, -absorbance);
  return {
    absorbance,
    transmittanceFrac,
    transmittancePct: transmittanceFrac * 100,
  };
}

export type SampleMode = 'standard' | 'unknown';

export interface BeerLambertLiveState {
  powerOn: boolean;
  solutionId: SolutionId;
  pathLengthCm: number;
  wavelengthNm: number;
  sampleMode: SampleMode;
  concMm: number;
  transmittancePct: number | null;
  transmittanceFrac: number | null;
  absorbance: number | null;
  setupSignature: string;
}

export function computeBeerLambertLiveState(params: {
  powerOn: boolean;
  solutionId: SolutionId;
  pathLengthCm: number;
  wavelengthNm: number;
  sampleMode: SampleMode;
  concMm: number;
}): BeerLambertLiveState {
  const spec = SOLUTIONS[params.solutionId];
  const wavelengthNm = Math.round(
    Math.min(BL_LAMBDA_MAX_NM, Math.max(BL_LAMBDA_MIN_NM, params.wavelengthNm))
  );
  const concMm = roundTo(
    Math.min(spec.cMaxMm, Math.max(spec.cMinMm, params.concMm)),
    spec.cStepMm < 1 ? 3 : 1
  );
  const setupSignature = makeBeerLambertSetupSignature(
    params.solutionId,
    params.pathLengthCm,
    wavelengthNm
  );

  if (!params.powerOn) {
    return {
      powerOn: false,
      solutionId: params.solutionId,
      pathLengthCm: params.pathLengthCm,
      wavelengthNm,
      sampleMode: params.sampleMode,
      concMm,
      transmittancePct: null,
      transmittanceFrac: null,
      absorbance: null,
      setupSignature,
    };
  }

  const effectiveConcMm = params.sampleMode === 'unknown' ? spec.unknownConcMm : concMm;
  const resp = computeOpticalResponse(
    params.solutionId,
    wavelengthNm,
    params.pathLengthCm,
    effectiveConcMm
  );

  // Compute absorbance strictly from displayed transmittance fraction so A = -log10(T) is exact
  const transmittancePct = roundTo(resp.transmittancePct, 2);
  const transmittanceFrac = roundTo(transmittancePct / 100, 4);
  const absorbance =
    transmittanceFrac > 0 ? roundTo(-Math.log10(transmittanceFrac), 4) : 4.0;

  return {
    powerOn: true,
    solutionId: params.solutionId,
    pathLengthCm: params.pathLengthCm,
    wavelengthNm,
    sampleMode: params.sampleMode,
    concMm,
    transmittancePct,
    transmittanceFrac,
    absorbance,
    setupSignature,
  };
}

export interface BeerLambertReading {
  id: string;
  solutionId: SolutionId;
  pathLengthCm: number;
  wavelengthNm: number;
  setupSignature: string;
  concMm: number;
  transmittancePct: number;
  transmittanceFrac: number;
  absorbance: number;
  createdAt: number;
}

export interface UnknownCapture {
  setupSignature: string;
  transmittancePct: number;
  absorbance: number;
}

export interface BeerLambertValidation {
  ok: boolean;
  reason?: string;
}

export function validateBeerLambertReading(
  live: BeerLambertLiveState,
  existing: BeerLambertReading[]
): BeerLambertValidation {
  if (!live.powerOn || live.absorbance === null || live.transmittancePct === null) {
    return {
      ok: false,
      reason: 'Switch ON the UV–Vis Spectrophotometer before recording transmittance and absorbance.',
    };
  }
  if (live.sampleMode === 'unknown') {
    return {
      ok: false,
      reason:
        'Unknown sample cuvette is active. Use "Measure Unknown Sample A_x" or switch back to Standard Solution to add calibration rows.',
    };
  }
  if (existing.length > 0 && existing[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'Solution, path length, or wavelength changed after recording. Restore the recorded setup or clear the table first.',
    };
  }
  const dup = existing.some(
    (r) =>
      r.setupSignature === live.setupSignature && Math.abs(r.concMm - live.concMm) < 1e-4
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate concentration c = ${live.concMm} mM already recorded. Select a different standard concentration.`,
    };
  }
  return { ok: true };
}

export function createBeerLambertReading(live: BeerLambertLiveState): BeerLambertReading {
  const transmittancePct = roundTo(live.transmittancePct ?? 100, 2);
  const transmittanceFrac = roundTo(transmittancePct / 100, 4);
  const absorbance =
    transmittanceFrac > 0 ? roundTo(-Math.log10(transmittanceFrac), 4) : 4.0;
  return {
    id: `bl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    solutionId: live.solutionId,
    pathLengthCm: live.pathLengthCm,
    wavelengthNm: live.wavelengthNm,
    setupSignature: live.setupSignature,
    concMm: live.concMm,
    transmittancePct,
    transmittanceFrac,
    absorbance,
    createdAt: Date.now(),
  };
}

export interface BeerLambertFit {
  /** Slope of A vs c(mM) -> ε·l / 1000 */
  slopePerMm: number;
  intercept: number;
  rSquared: number;
}

export interface BeerLambertSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  isUnlocked: boolean;
  unlockReason?: string;
  setupMismatch: boolean;
  recordedSetup: {
    solutionId: SolutionId;
    pathLengthCm: number;
    wavelengthNm: number;
  } | null;
  sortedReadings: BeerLambertReading[];
  fit: BeerLambertFit | null;
  /** Experimental molar absorptivity ε in L·mol^-1·cm^-1 */
  measuredEpsilon: number | null;
  /** Theoretical ε(λ) in L·mol^-1·cm^-1 */
  referenceEpsilon: number | null;
  pctErrorEpsilon: number | null;
  /** Captured unknown absorbance A_x matching the recorded calibration setup */
  unknownAbsorbance: number | null;
  /** Determined unknown concentration c_x in mM = A_x / (ε_exp * l / 1000) */
  measuredUnknownConcMm: number | null;
  referenceUnknownConcMm: number | null;
  pctErrorUnknown: number | null;
}

export function computeBeerLambertSummary(
  readings: BeerLambertReading[],
  currentSetupSignature: string,
  unknownCapture: UnknownCapture | null
): BeerLambertSummary {
  const totalReadings = readings.length;
  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      isUnlocked: false,
      unlockReason: `Record at least ${BL_MIN_READINGS} distinct standard concentrations to verify A = εcl and calculate molar absorptivity ε.`,
      setupMismatch: false,
      recordedSetup: null,
      sortedReadings: [],
      fit: null,
      measuredEpsilon: null,
      referenceEpsilon: null,
      pctErrorEpsilon: null,
      unknownAbsorbance: null,
      measuredUnknownConcMm: null,
      referenceUnknownConcMm: null,
      pctErrorUnknown: null,
    };
  }

  const first = readings[0];
  const setupMismatch = first.setupSignature !== currentSetupSignature;
  const recordedSetup = {
    solutionId: first.solutionId,
    pathLengthCm: first.pathLengthCm,
    wavelengthNm: first.wavelengthNm,
  };
  const sortedReadings = [...readings].sort((a, b) => a.concMm - b.concMm);
  const distinctCount = new Set(sortedReadings.map((r) => r.concMm.toFixed(4))).size;

  const matchingUnknown =
    unknownCapture && unknownCapture.setupSignature === first.setupSignature
      ? unknownCapture
      : null;

  if (distinctCount < BL_MIN_READINGS) {
    return {
      totalReadings,
      distinctReadingsCount: distinctCount,
      isUnlocked: false,
      unlockReason: `Record ${BL_MIN_READINGS - distinctCount} more distinct standard concentration${BL_MIN_READINGS - distinctCount === 1 ? '' : 's'} (${distinctCount}/${BL_MIN_READINGS}) to unlock Beer-Lambert results.`,
      setupMismatch,
      recordedSetup,
      sortedReadings,
      fit: null,
      measuredEpsilon: null,
      referenceEpsilon: null,
      pctErrorEpsilon: null,
      unknownAbsorbance: matchingUnknown?.absorbance ?? null,
      measuredUnknownConcMm: null,
      referenceUnknownConcMm: null,
      pctErrorUnknown: null,
    };
  }

  // OLS fit of y = A against x = c (mM)
  const n = sortedReadings.length;
  const meanX = sortedReadings.reduce((acc, r) => acc + r.concMm, 0) / n;
  const meanY = sortedReadings.reduce((acc, r) => acc + r.absorbance, 0) / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of sortedReadings) {
    const dx = r.concMm - meanX;
    const dy = r.absorbance - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slopePerMm = sxx > 0 ? sxy / sxx : 0;
  const intercept = meanY - slopePerMm * meanX;
  const rSquared = sxx > 0 && syy > 0 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;

  // Since c is in mM = 10^-3 mol/L: A = (ε * l / 1000) * c_mM => ε = (slopePerMm / l) * 1000
  const measuredEpsilon = roundTo((slopePerMm / first.pathLengthCm) * 1000, 2);
  const referenceEpsilon = roundTo(
    computeEffectiveEpsilon(first.solutionId, first.wavelengthNm),
    2
  );
  const pctErrorEpsilon =
    referenceEpsilon > 0
      ? roundTo((Math.abs(measuredEpsilon - referenceEpsilon) / referenceEpsilon) * 100, 2)
      : 0;

  const spec = SOLUTIONS[first.solutionId];
  let measuredUnknownConcMm: number | null = null;
  let pctErrorUnknown: number | null = null;
  if (matchingUnknown && slopePerMm > 0) {
    measuredUnknownConcMm = roundTo(
      matchingUnknown.absorbance / slopePerMm,
      spec.cStepMm < 1 ? 4 : 2
    );
    pctErrorUnknown = roundTo(
      (Math.abs(measuredUnknownConcMm - spec.unknownConcMm) / spec.unknownConcMm) * 100,
      2
    );
  }

  return {
    totalReadings,
    distinctReadingsCount: distinctCount,
    isUnlocked: true,
    setupMismatch,
    recordedSetup,
    sortedReadings,
    fit: {
      slopePerMm: roundTo(slopePerMm, 5),
      intercept: roundTo(intercept, 4),
      rSquared: roundTo(rSquared, 6),
    },
    measuredEpsilon,
    referenceEpsilon,
    pctErrorEpsilon,
    unknownAbsorbance: matchingUnknown?.absorbance ?? null,
    measuredUnknownConcMm,
    referenceUnknownConcMm: matchingUnknown ? spec.unknownConcMm : null,
    pctErrorUnknown,
  };
}
