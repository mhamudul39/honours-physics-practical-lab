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

export const MIN_LOAD_KG = 0.5;
export const MAX_LOAD_KG = 5.0;
export const LOAD_STEP_KG = 0.5;

export interface SearlesReading {
  id: string;
  index: number;
  loadKg: number;
  extensionMm: number;
  calculatedYPa: number;
  errorMm: number;
}

export interface SearlesSummary {
  count: number;
  averageYPa: number | null;
  percentError: number | null;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

/**
 * Exact extension e (in millimeters) for load M (kg):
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
 * Calculates Young's modulus Y (in Pa) from load M (kg) and extension e (mm).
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
  rng: () => number = Math.random
): SearlesReading {
  const safeM = clamp(roundTo(loadKg, 1), MIN_LOAD_KG, MAX_LOAD_KG);
  const exactE = calculateExtensionMm(safeM, TRUE_Y_PA);
  const errMm = sampleExtensionErrorMm(rng);
  const recEMm = Math.max(0.02, roundTo(exactE + errMm, 3));
  const calculatedYPa = calculateYoungModulusPa(safeM, recEMm);

  return {
    id,
    index,
    loadKg: safeM,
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
    return { count: 0, averageYPa: null, percentError: null };
  }
  const sumY = readings.reduce((acc, r) => acc + r.calculatedYPa, 0);
  const avgY = sumY / readings.length;
  const percentError = (Math.abs(avgY - trueY) / trueY) * 100;
  return {
    count: readings.length,
    averageYPa: avgY,
    percentError: roundTo(percentError, 2),
  };
}

export function formatSciPa(pa: number): string {
  const scaled = pa / 1e11;
  return `${scaled.toFixed(2)} × 10¹¹ Pa`;
}
