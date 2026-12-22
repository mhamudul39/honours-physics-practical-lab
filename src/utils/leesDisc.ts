/**
 * Pure thermodynamics calculations for Lee's Disc thermal conductivity apparatus.
 * Formula: K = (m * s * |dT/dt| * d) / (A * (T1 - T2))
 */

export const LEES_DISC_MASS_KG = 0.85; // heavy brass disc mass
export const LEES_BRASS_SPEC_HEAT = 380; // J/(kg*K)
export const LEES_RADIUS_M = 0.05; // 10 cm diameter disc
export const LEES_AREA_M2 = Math.PI * LEES_RADIUS_M * LEES_RADIUS_M;
export const LEES_SAMPLE_THICKNESS_M = 0.003; // 3.0 mm ebonite disc
export const TRUE_K_WMK = 0.16; // W/(m*K) ebonite insulator

export const STEADY_T1_C = 98.0;
export const STEADY_T2_C = 72.0;
export const ROOM_TEMP_C = 26.0;
export const COOLING_START_TEMP_C = 82.0;

// Derived cooling constant so exact tangent slope at T2 = 72 C gives TRUE_K = 0.16
export const EXACT_SLOPE_AT_T2 =
  (TRUE_K_WMK * LEES_AREA_M2 * (STEADY_T1_C - STEADY_T2_C)) /
  (LEES_DISC_MASS_KG * LEES_BRASS_SPEC_HEAT * LEES_SAMPLE_THICKNESS_M); // °C/s
export const COOLING_RATE_CONSTANT =
  EXACT_SLOPE_AT_T2 / (STEADY_T2_C - ROOM_TEMP_C);

export interface LeesCoolingReading {
  id: string;
  index: number;
  timeSec: number;
  temperatureC: number;
  errorC: number;
}

export interface LeesSummary {
  count: number;
  uniqueTimeCount: number;
  slopeCPerSec: number | null;
  calculatedK: number | null;
  percentError: number | null;
}

export interface DeduplicatedCoolingPoint {
  timeSec: number;
  temperatureC: number;
  sampleCount: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

/**
 * Newton's Law of Cooling curve:
 * T(t) = T_room + (T_start - T_room) * exp(-k * t)
 */
export function calculateCoolingTemperatureC(timeSec: number): number {
  const safeT = Math.max(0, timeSec);
  return (
    ROOM_TEMP_C +
    (COOLING_START_TEMP_C - ROOM_TEMP_C) * Math.exp(-COOLING_RATE_CONSTANT * safeT)
  );
}

/**
 * Calculates thermal conductivity K in W/(m*K) from cooling slope |dT/dt| in °C/s.
 */
export function calculateThermalConductivityK(
  slopeAbsCPerSec: number,
  t1: number = STEADY_T1_C,
  t2: number = STEADY_T2_C
): number {
  const deltaT = Math.max(1, t1 - t2);
  return (
    (LEES_DISC_MASS_KG *
      LEES_BRASS_SPEC_HEAT *
      Math.max(0.0001, slopeAbsCPerSec) *
      LEES_SAMPLE_THICKNESS_M) /
    (LEES_AREA_M2 * deltaT)
  );
}

/**
 * Averages readings taken at identical timestamps so duplicate timestamps
 * are never double-weighted in cooling-slope regression.
 */
export function deduplicateCoolingReadings(
  readings: LeesCoolingReading[]
): DeduplicatedCoolingPoint[] {
  const grouped = new Map<number, { sumTemp: number; count: number }>();
  for (const r of readings) {
    const tKey = Math.round(r.timeSec);
    const existing = grouped.get(tKey);
    if (existing) {
      existing.sumTemp += r.temperatureC;
      existing.count += 1;
    } else {
      grouped.set(tKey, { sumTemp: r.temperatureC, count: 1 });
    }
  }
  return Array.from(grouped.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([timeSec, agg]) => ({
      timeSec,
      temperatureC: roundTo(agg.sumTemp / agg.count, 2),
      sampleCount: agg.count,
    }));
}

/**
 * Estimates magnitude of cooling slope |dT/dt| near T2 from deduplicated recorded points
 * using least-squares linear fit over points closest to T2 (or all unique points if <= 4).
 */
export function estimateCoolingSlopeCPerSec(
  readings: LeesCoolingReading[],
  targetTempC: number = STEADY_T2_C
): number | null {
  const uniquePoints = deduplicateCoolingReadings(readings);
  if (uniquePoints.length < 2) return null;

  // Prefer points within ±10 °C of T2 for accurate local tangent slope
  const local = uniquePoints.filter((r) => Math.abs(r.temperatureC - targetTempC) <= 10);
  const pool = local.length >= 2 ? local : uniquePoints;

  const n = pool.length;
  const meanX = pool.reduce((s, p) => s + p.timeSec, 0) / n;
  const meanY = pool.reduce((s, p) => s + p.temperatureC, 0) / n;

  let num = 0;
  let den = 0;
  for (const p of pool) {
    const dx = p.timeSec - meanX;
    num += dx * (p.temperatureC - meanY);
    den += dx * dx;
  }
  if (den <= 0) return null;
  const slope = num / den;
  return slope < 0 ? Math.abs(slope) : null;
}

export function sampleTempErrorC(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  return sign * roundTo(0.1 + rng() * 0.1, 2);
}

export function createLeesReading(
  id: string,
  index: number,
  timeSec: number,
  rawTempC: number,
  rng: () => number = Math.random
): LeesCoolingReading {
  const errC = sampleTempErrorC(rng);
  return {
    id,
    index,
    timeSec: Math.round(timeSec),
    temperatureC: roundTo(rawTempC + errC, 1),
    errorC: errC,
  };
}

export function computeLeesSummary(
  readings: LeesCoolingReading[],
  trueK: number = TRUE_K_WMK
): LeesSummary {
  const uniquePoints = deduplicateCoolingReadings(readings);
  const slope = estimateCoolingSlopeCPerSec(readings, STEADY_T2_C);
  if (slope === null) {
    return {
      count: readings.length,
      uniqueTimeCount: uniquePoints.length,
      slopeCPerSec: null,
      calculatedK: null,
      percentError: null,
    };
  }
  const k = calculateThermalConductivityK(slope, STEADY_T1_C, STEADY_T2_C);
  const percentError = (Math.abs(k - trueK) / trueK) * 100;
  return {
    count: readings.length,
    uniqueTimeCount: uniquePoints.length,
    slopeCPerSec: roundTo(slope, 5),
    calculatedK: roundTo(k, 4),
    percentError: roundTo(percentError, 2),
  };
}
