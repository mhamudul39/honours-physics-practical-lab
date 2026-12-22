/**
 * Pure rigid-body compound pendulum calculations for Kater's Pendulum.
 * Two knife edges are fixed at distance L = 100 cm (1.00 m) apart.
 * When T1 = T2 = T (with unequal h1, h2), g = 4 * pi^2 * L / T^2.
 */

export const KATERS_LENGTH_CM = 100;
export const KATERS_LENGTH_M = 1.0;
export const TRUE_G_MS2 = 9.81;
export const KATERS_OSC_COUNT = 20;
/** Maximum allowed |T1 - T2| (s) to consider Kater's pendulum tuned for g calculation */
export const KATERS_MATCH_TOLERANCE_S = 0.015;
export const KATERS_UNMATCHED_WARNING =
  'Match T1 = T2 first — |T₁ − T₂| is too large here to calculate g. Move the adjustable weight until |T₁ − T₂| <= 0.015 s.';

export const MIN_MASS_POS_CM = 10; // distance from knife edge 1
export const MAX_MASS_POS_CM = 90;

// Bar and mass geometry (measured from top end of the 138 cm rod)
// Tuned so T1(x) and T2(x) intersect cleanly at interior points (x ≈ 35.3 cm and x ≈ 64.7 cm)
// with unequal h1 ≠ h2 across the entire adjustable range [10, 90] cm.
const BAR_MASS = 0.8; // kg
const BAR_LEN = 1.38; // m
const BAR_CENTER = 0.69; // m
const KNIFE_1_Y = 0.19; // m
const KNIFE_2_Y = 1.19; // m (L = 1.00 m exact)

export const FIXED_HEAVY_Y_CM = 131;
export const FIXED_TOP_Y_CM = 11;

const FIXED_HEAVY_MASS = 2.8; // kg near knife edge 2
const FIXED_HEAVY_Y = FIXED_HEAVY_Y_CM / 100; // m

const FIXED_TOP_MASS = 0.72; // kg near knife edge 1
const FIXED_TOP_Y = FIXED_TOP_Y_CM / 100; // m

const ADJ_MASS = 1.6; // kg movable mass

export interface KatersReading {
  id: string;
  index: number;
  massPosCm: number;
  t1: number;
  t2: number;
  avgT: number;
  /** Calculated g ONLY when |t1 - t2| <= KATERS_MATCH_TOLERANCE_S; otherwise null */
  calculatedG: number | null;
  isMatched: boolean;
  errorT1: number;
  errorT2: number;
}

export interface KatersSummary {
  count: number;
  matchedCount: number;
  averageG: number | null;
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
 * Computes exact compound pendulum periods T1 (about knife edge 1)
 * and T2 (about knife edge 2) for a movable mass position x (cm from knife edge 1).
 */
export function calculateKatersPeriods(
  massPosCm: number,
  g: number = TRUE_G_MS2
): { t1: number; t2: number; h1: number; h2: number; yCm: number } {
  const safeXCm = clamp(massPosCm, MIN_MASS_POS_CM, MAX_MASS_POS_CM);
  const adjY = KNIFE_1_Y + safeXCm / 100;

  const totalMass = BAR_MASS + FIXED_HEAVY_MASS + FIXED_TOP_MASS + ADJ_MASS;
  const yCm =
    (BAR_MASS * BAR_CENTER +
      FIXED_HEAVY_MASS * FIXED_HEAVY_Y +
      FIXED_TOP_MASS * FIXED_TOP_Y +
      ADJ_MASS * adjY) /
    totalMass;

  // Moment of inertia about center of mass via parallel-axis theorem
  const iBarCm = (BAR_MASS * BAR_LEN * BAR_LEN) / 12;
  const iCm =
    iBarCm +
    BAR_MASS * Math.pow(BAR_CENTER - yCm, 2) +
    FIXED_HEAVY_MASS * Math.pow(FIXED_HEAVY_Y - yCm, 2) +
    FIXED_TOP_MASS * Math.pow(FIXED_TOP_Y - yCm, 2) +
    ADJ_MASS * Math.pow(adjY - yCm, 2);

  const h1 = Math.max(0.05, Math.abs(yCm - KNIFE_1_Y));
  const h2 = Math.max(0.05, Math.abs(yCm - KNIFE_2_Y));

  const i1 = iCm + totalMass * h1 * h1;
  const i2 = iCm + totalMass * h2 * h2;

  const t1 = 2 * Math.PI * Math.sqrt(i1 / (totalMass * g * h1));
  const t2 = 2 * Math.PI * Math.sqrt(i2 / (totalMass * g * h2));

  return { t1, t2, h1, h2, yCm };
}

/**
 * Computes g using Kater's equivalence formula g = 4 * pi^2 * L / T^2
 */
export function calculateGFromPeriod(
  periodS: number,
  lengthM: number = KATERS_LENGTH_M
): number {
  const safeT = Math.max(0.1, periodS);
  return (4 * Math.PI * Math.PI * lengthM) / (safeT * safeT);
}

/**
 * Samples realistic per-period timing jitter from 20 oscillations (±0.001 to ±0.004 s).
 */
export function samplePeriodErrorS(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  const mag = 0.001 + rng() * 0.003;
  return sign * roundTo(mag, 3);
}

export function createKatersReading(
  id: string,
  index: number,
  massPosCm: number,
  rng: () => number = Math.random,
  captured?: { t1?: number | null; t2?: number | null }
): KatersReading {
  const { t1, t2 } = calculateKatersPeriods(massPosCm, TRUE_G_MS2);
  const recT1 =
    captured?.t1 && captured.t1 > 0
      ? roundTo(captured.t1, 3)
      : roundTo(t1 + samplePeriodErrorS(rng), 3);
  const recT2 =
    captured?.t2 && captured.t2 > 0
      ? roundTo(captured.t2, 3)
      : roundTo(t2 + samplePeriodErrorS(rng), 3);
  const errorT1 = roundTo(recT1 - t1, 3);
  const errorT2 = roundTo(recT2 - t2, 3);
  const avgT = roundTo((recT1 + recT2) / 2, 3);
  const isMatched = Math.abs(recT1 - recT2) <= KATERS_MATCH_TOLERANCE_S;
  const calculatedG = isMatched
    ? roundTo(calculateGFromPeriod(avgT, KATERS_LENGTH_M), 3)
    : null;

  return {
    id,
    index,
    massPosCm: roundTo(massPosCm, 1),
    t1: recT1,
    t2: recT2,
    avgT,
    calculatedG,
    isMatched,
    errorT1,
    errorT2,
  };
}

export function computeKatersSummary(
  readings: KatersReading[],
  trueG: number = TRUE_G_MS2
): KatersSummary {
  if (readings.length === 0) {
    return { count: 0, matchedCount: 0, averageG: null, percentError: null };
  }
  const matched = readings.filter(
    (r): r is KatersReading & { calculatedG: number } =>
      r.isMatched && r.calculatedG !== null
  );
  if (matched.length === 0) {
    return { count: readings.length, matchedCount: 0, averageG: null, percentError: null };
  }
  const sum = matched.reduce((acc, r) => acc + r.calculatedG, 0);
  const averageG = sum / matched.length;
  const percentError = (Math.abs(averageG - trueG) / trueG) * 100;
  return {
    count: readings.length,
    matchedCount: matched.length,
    averageG: roundTo(averageG, 3),
    percentError: roundTo(percentError, 2),
  };
}
