export const TRUE_I_KGM2 = 0.045;
export const AXLE_RADIUS_M = 0.015; // 1.5 cm fixed
export const FALL_HEIGHT_M = 1.0; // 100 cm fixed
export const GRAVITY_MS2 = 9.81;
export const FRICTION_TORQUE_NM = 0.012; // realistic bearing friction

export const MASS_OPTIONS_KG = [0.5, 1, 1.5, 2, 2.5] as const;

export interface FlywheelPhysicsRun {
  massKg: number;
  alpha1RadS2: number;
  alpha2RadS2: number;
  omegaMaxRadS: number;
  trueFallTimeS: number;
  coastTimeS: number;
  n1Revs: number;
  n2Revs: number;
}

export interface FlywheelReading {
  id: string;
  index: number;
  massKg: number;
  fallTimeS: number;
  n1: number;
  n2: number;
  calculatedI: number;
}

export interface FlywheelSummary {
  count: number;
  averageI: number | null;
  percentError: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Realistic load-dependent bearing friction torque (N·m) calibrated so that
 * coasting revolutions n2 stay strictly between 20 and 40 across all lab masses
 * (≈25 rev at 0.5 kg up to ≈37 rev at 2.5 kg), while remaining 100% consistent
 * with TRUE_I_KGM2 = 0.045 kg·m² under the standard Flywheel energy balance.
 */
export function computeBearingFrictionTorqueNm(massKg: number): number {
  const n1Revs = FALL_HEIGHT_M / (2 * Math.PI * AXLE_RADIUS_M);
  const targetN2Revs = 22 + 6 * massKg;
  const weightTorque = massKg * GRAVITY_MS2 * AXLE_RADIUS_M;
  return (weightTorque * n1Revs) / (n1Revs + targetN2Revs);
}

/**
 * Computes exact, energy-consistent flywheel kinematics for a given hanging mass m.
 */
export function simulateFlywheelRun(
  massKg: number,
  momentOfInertiaKgM2: number = TRUE_I_KGM2,
  frictionTorqueNm: number = computeBearingFrictionTorqueNm(massKg)
): FlywheelPhysicsRun {
  const netTorque = massKg * GRAVITY_MS2 * AXLE_RADIUS_M - frictionTorqueNm;
  const effInertia = momentOfInertiaKgM2 + massKg * AXLE_RADIUS_M * AXLE_RADIUS_M;
  const alpha1RadS2 = netTorque / effInertia;
  const linearAccel = alpha1RadS2 * AXLE_RADIUS_M;

  const trueFallTimeS = Math.sqrt((2 * FALL_HEIGHT_M) / linearAccel);
  const omegaMaxRadS = alpha1RadS2 * trueFallTimeS;
  const n1Revs = FALL_HEIGHT_M / (2 * Math.PI * AXLE_RADIUS_M);

  const alpha2RadS2 = frictionTorqueNm / momentOfInertiaKgM2;
  const coastTimeS = omegaMaxRadS / alpha2RadS2;
  const n2Revs = (omegaMaxRadS * omegaMaxRadS) / (4 * Math.PI * alpha2RadS2);

  return {
    massKg,
    alpha1RadS2,
    alpha2RadS2,
    omegaMaxRadS,
    trueFallTimeS,
    coastTimeS,
    n1Revs,
    n2Revs,
  };
}

/**
 * Standard Honours lab formula:
 * I = m * r^2 * (g * t^2 / (2 * h) - 1) * (n2 / (n1 + n2))
 */
export function calculateMomentOfInertia(
  massKg: number,
  fallTimeS: number,
  n1: number,
  n2: number
): number {
  if (massKg <= 0 || fallTimeS <= 0 || n1 + n2 <= 0) return 0;
  const term = (GRAVITY_MS2 * fallTimeS * fallTimeS) / (2 * FALL_HEIGHT_M) - 1;
  return massKg * AXLE_RADIUS_M * AXLE_RADIUS_M * term * (n2 / (n1 + n2));
}

/**
 * Samples random stopwatch error (±0.10 to ±0.20 s) per trial.
 */
export function sampleFallTimeErrorS(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  const mag = 0.1 + rng() * 0.1;
  return roundTo(sign * mag, 2);
}

/**
 * Samples small random variation in coasting revolutions n2 (±0.4 to ±1.2 rev)
 * so repeated runs with the same mass yield realistically distinct readings.
 */
export function sampleN2ErrorRevs(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  const mag = 0.4 + rng() * 0.8;
  return roundTo(sign * mag, 1);
}

export function createFlywheelReading(
  id: string,
  index: number,
  massKg: number,
  measuredFallTimeS: number,
  n1Revs: number,
  n2Revs: number
): FlywheelReading {
  const t = roundTo(Math.max(0.5, measuredFallTimeS), 2);
  const n1 = roundTo(n1Revs, 2);
  const n2 = roundTo(n2Revs, 1);
  const calculatedI = calculateMomentOfInertia(massKg, t, n1, n2);
  return {
    id,
    index,
    massKg,
    fallTimeS: t,
    n1,
    n2,
    calculatedI,
  };
}

export function computeFlywheelSummary(
  readings: FlywheelReading[],
  trueI: number = TRUE_I_KGM2
): FlywheelSummary {
  if (readings.length === 0) {
    return { count: 0, averageI: null, percentError: null };
  }
  const sum = readings.reduce((acc, r) => acc + r.calculatedI, 0);
  const averageI = sum / readings.length;
  const percentError = (Math.abs(averageI - trueI) / trueI) * 100;
  return { count: readings.length, averageI, percentError };
}
