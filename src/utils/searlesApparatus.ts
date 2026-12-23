/**
 * Pure physics helpers for Searle's Apparatus (Young's Modulus Y).
 * Fixed wire length L = 200 cm (2.00 m), radius r = 0.025 cm (2.5e-4 m).
 * True Young's Modulus Y = 2.0e11 Pa.
 */

export const SEARLES_G = 9.81; // m/s^2
export const SEARLES_L_CM = 200;
export const SEARLES_L_M = 2.0;
export const SEARLES_R_CM = 0.025;
export const SEARLES_R_M = 0.00025;
export const SEARLES_AREA_M2 = Math.PI * SEARLES_R_M * SEARLES_R_M;
export const TRUE_Y_PA = 2.0e11;

/** Initial straightening dead load kept on both wires before zeroing the screw gauge */
export const DEAD_LOAD_KG = 1.0;
/** Added load M (above the 1.0 kg dead load) */
export const MIN_LOAD_KG = 0.5;
export const MAX_LOAD_KG = 5.0;
export const LOAD_STEP_KG = 0.5;
export const ELASTIC_LIMIT_WARN_KG = 4.5;

// Torsion oscillation constants for Rigidity Modulus (η) & Poisson's Ratio (σ) on the same steel wire
export const TRUE_ETA_PA = 0.78e11; // 7.8 × 10^10 Pa (steel)
export const TRUE_POISSON_SIGMA = TRUE_Y_PA / (2 * TRUE_ETA_PA) - 1; // ≈ 0.282
export const TORSION_INERTIA_KGM2 = 5.0e-5; // brass inertia cylinder I = 5.0 × 10^-5 kg·m^2
export const TORSION_LENGTH_OPTIONS_CM = [30, 40, 50, 60] as const;
export const TORSION_OSC_COUNT = 10;

export type LoadCycle = 'loading' | 'unloading';

export interface SearlesReading {
  id: string;
  index: number;
  loadKg: number;
  cycle: LoadCycle;
  extensionMm: number;
  calculatedYPa: number;
  errorMm: number;
}

export interface PairedLoadRow {
  loadKg: number;
  loadingMm: number | null;
  unloadingMm: number | null;
  meanExtensionMm: number;
  calculatedYPa: number;
}

export interface SearlesSummary {
  count: number;
  pairedRows: PairedLoadRow[];
  hasUnloadingReadings: boolean;
  averageYPa: number | null;
  percentError: number | null;
}

export interface TorsionReading {
  id: string;
  index: number;
  lengthCm: number;
  time10s: number;
  periodS: number;
  calculatedEtaPa: number;
}

export interface ElasticConstantsSummary {
  averageEtaPa: number | null;
  etaPercentError: number | null;
  poissonSigma: number | null;
  sigmaPercentError: number | null;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

/**
 * Exact extension e (in millimeters) for added load M (kg) above dead load:
 * e = (M * g * L) / (pi * r^2 * Y)
 */
export function calculateExtensionMm(
  loadKg: number,
  youngModulusPa: number = TRUE_Y_PA
): number {
  const safeM = Math.max(0, loadKg);
  const eMeters = (safeM * SEARLES_G * SEARLES_L_M) / (SEARLES_AREA_M2 * youngModulusPa);
  return eMeters * 1000;
}

/**
 * Calculates Young's modulus Y (in Pa) from added load M (kg) and extension e (mm).
 */
export function calculateYoungModulusPa(
  loadKg: number,
  extensionMm: number
): number {
  const safeEM = Math.max(1e-6, extensionMm / 1000);
  return (loadKg * SEARLES_G * SEARLES_L_M) / (SEARLES_AREA_M2 * safeEM);
}

/**
 * Realistic micrometer screw gauge reading error (±0.005 to ±0.015 mm).
 */
export function sampleExtensionErrorMm(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  return sign * roundTo(0.005 + rng() * 0.01, 3);
}

export function createSearlesReading(
  id: string,
  index: number,
  loadKg: number,
  rng: () => number = Math.random,
  cycle: LoadCycle = 'loading'
): SearlesReading {
  const safeM = clamp(roundTo(loadKg, 1), MIN_LOAD_KG, MAX_LOAD_KG);
  const exactE = calculateExtensionMm(safeM, TRUE_Y_PA);
  const errMm = sampleExtensionErrorMm(rng);
  // Subtle realistic elastic hysteresis bias (+0.003 mm) during unloading
  const hysteresisMm = cycle === 'unloading' ? 0.003 : 0;
  const recEMm = Math.max(0.02, roundTo(exactE + errMm + hysteresisMm, 3));
  const calculatedYPa = calculateYoungModulusPa(safeM, recEMm);

  return {
    id,
    index,
    loadKg: safeM,
    cycle,
    extensionMm: recEMm,
    calculatedYPa,
    errorMm: errMm,
  };
}

export function computeSearlesSummary(
  readings: SearlesReading[],
  trueY: number = TRUE_Y_PA
): SearlesSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      pairedRows: [],
      hasUnloadingReadings: false,
      averageYPa: null,
      percentError: null,
    };
  }

  // Group by load M to compute mean extension from loading + unloading readings
  const byLoad = new Map<number, { loading: number[]; unloading: number[] }>();
  let hasUnloadingReadings = false;
  for (const r of readings) {
    const key = roundTo(r.loadKg, 1);
    const entry = byLoad.get(key) ?? { loading: [], unloading: [] };
    const cycle: LoadCycle = r.cycle ?? 'loading';
    if (cycle === 'unloading') {
      hasUnloadingReadings = true;
      entry.unloading.push(r.extensionMm);
    } else {
      entry.loading.push(r.extensionMm);
    }
    byLoad.set(key, entry);
  }

  const pairedRows: PairedLoadRow[] = Array.from(byLoad.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([loadKg, bucket]) => {
      const loadMean =
        bucket.loading.length > 0
          ? bucket.loading.reduce((a, b) => a + b, 0) / bucket.loading.length
          : null;
      const unloadMean =
        bucket.unloading.length > 0
          ? bucket.unloading.reduce((a, b) => a + b, 0) / bucket.unloading.length
          : null;
      const meanExtensionMm =
        loadMean !== null && unloadMean !== null
          ? roundTo((loadMean + unloadMean) / 2, 3)
          : roundTo(loadMean ?? unloadMean ?? 0.02, 3);
      return {
        loadKg,
        loadingMm: loadMean !== null ? roundTo(loadMean, 3) : null,
        unloadingMm: unloadMean !== null ? roundTo(unloadMean, 3) : null,
        meanExtensionMm,
        calculatedYPa: calculateYoungModulusPa(loadKg, meanExtensionMm),
      };
    });

  // Always average across distinct load settings (pairedRows) so duplicate loads can never double-count
  const avgY =
    pairedRows.reduce((acc, row) => acc + row.calculatedYPa, 0) / pairedRows.length;
  const percentError = (Math.abs(avgY - trueY) / trueY) * 100;
  return {
    count: readings.length,
    pairedRows,
    hasUnloadingReadings,
    averageYPa: avgY,
    percentError: roundTo(percentError, 2),
  };
}

/**
 * Exact torsional oscillation period T (s) for wire length L_t (cm):
 * T = 2*pi * sqrt(2 * I * L_t / (pi * eta * r^4))
 */
export function calculateTorsionPeriodS(
  lengthCm: number,
  etaPa: number = TRUE_ETA_PA
): number {
  const lM = Math.max(0.1, lengthCm / 100);
  const r4 = Math.pow(SEARLES_R_M, 4);
  return 2 * Math.PI * Math.sqrt((2 * TORSION_INERTIA_KGM2 * lM) / (Math.PI * etaPa * r4));
}

/**
 * Calculates Rigidity Modulus eta (Pa) from torsional period T (s) and wire length L_t (cm):
 * eta = (8 * pi * I * L_t) / (r^4 * T^2)
 */
export function calculateRigidityModulusPa(
  lengthCm: number,
  periodS: number
): number {
  const lM = Math.max(0.1, lengthCm / 100);
  const safeT = Math.max(0.05, periodS);
  const r4 = Math.pow(SEARLES_R_M, 4);
  return (8 * Math.PI * TORSION_INERTIA_KGM2 * lM) / (r4 * safeT * safeT);
}

/**
 * Calculates Poisson's ratio sigma from Young's modulus Y and Rigidity modulus eta:
 * sigma = Y / (2 * eta) - 1
 */
export function calculatePoissonRatio(yPa: number, etaPa: number): number {
  if (etaPa <= 0) return 0;
  return yPa / (2 * etaPa) - 1;
}

export function createTorsionReading(
  id: string,
  index: number,
  lengthCm: number,
  rng: () => number = Math.random,
  capturedTime10s?: number | null
): TorsionReading {
  const trueT = calculateTorsionPeriodS(lengthCm, TRUE_ETA_PA);
  const sign = rng() < 0.5 ? -1 : 1;
  const err10s = sign * roundTo(0.02 + rng() * 0.06, 2);
  const time10s =
    capturedTime10s && capturedTime10s > 0
      ? roundTo(capturedTime10s, 2)
      : roundTo(Math.max(1, trueT * TORSION_OSC_COUNT + err10s), 2);
  const periodS = roundTo(time10s / TORSION_OSC_COUNT, 4);
  const calculatedEtaPa = calculateRigidityModulusPa(lengthCm, periodS);
  return {
    id,
    index,
    lengthCm,
    time10s,
    periodS,
    calculatedEtaPa,
  };
}

export function computeElasticConstantsSummary(
  averageYPa: number | null,
  torsionReadings: TorsionReading[]
): ElasticConstantsSummary {
  if (torsionReadings.length === 0) {
    return {
      averageEtaPa: null,
      etaPercentError: null,
      poissonSigma: null,
      sigmaPercentError: null,
    };
  }
  // Group by distinct wire length L_t first so duplicates at the same length never double-count
  const byLength = new Map<number, number[]>();
  for (const r of torsionReadings) {
    const key = Math.round(r.lengthCm);
    const list = byLength.get(key) ?? [];
    list.push(r.calculatedEtaPa);
    byLength.set(key, list);
  }
  const distinctLengthEtas = Array.from(byLength.values()).map(
    (vals) => vals.reduce((a, b) => a + b, 0) / vals.length
  );
  const averageEtaPa =
    distinctLengthEtas.reduce((acc, eta) => acc + eta, 0) /
    distinctLengthEtas.length;
  const etaPercentError = roundTo(
    (Math.abs(averageEtaPa - TRUE_ETA_PA) / TRUE_ETA_PA) * 100,
    2
  );
  if (averageYPa === null) {
    return {
      averageEtaPa,
      etaPercentError,
      poissonSigma: null,
      sigmaPercentError: null,
    };
  }
  const poissonSigma = roundTo(calculatePoissonRatio(averageYPa, averageEtaPa), 3);
  const sigmaPercentError = roundTo(
    (Math.abs(poissonSigma - TRUE_POISSON_SIGMA) / TRUE_POISSON_SIGMA) * 100,
    2
  );
  return {
    averageEtaPa,
    etaPercentError,
    poissonSigma,
    sigmaPercentError,
  };
}

export function formatSciPa(pa: number): string {
  const scaled = pa / 1e11;
  return `${scaled.toFixed(2)} × 10¹¹ Pa`;
}
