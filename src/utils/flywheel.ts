export const TRUE_I_KGM2 = 0.045;
export const AXLE_RADIUS_M = 0.015; // 1.5 cm fixed
export const FALL_HEIGHT_M = 1.0; // 100 cm fixed
export const GRAVITY_MS2 = 9.81;
// Aerodynamic/velocity-dependent drag + bearing friction parameters matching
// real laboratory flywheel spin-down (n2 grows gently from ~23 revs at 0.2 kg
// to ~54 revs at 20 kg while keeping the standard energy-balance formula exact).
export const N2_DRAG_BASE_REVS = 20;
export const N2_DRAG_LOG_SCALE = 9.2;
export const N2_DRAG_REF_MASS_KG = 0.5;

export const MASS_OPTIONS_KG = [0.5, 1, 1.5, 2, 2.5] as const;
export const MIN_MASS_KG = 0.2;
export const MAX_MASS_KG = 20;

export interface FlywheelPhysicsRun {
  massKg: number;
  effectiveFrictionTorqueNm: number;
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
 * Parses and validates a user-entered custom hanging mass (kg).
 * Accepts numbers in [MIN_MASS_KG, MAX_MASS_KG] rounded to 3 decimal places.
 */
export function parseCustomMassKg(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  if (parsed < MIN_MASS_KG || parsed > MAX_MASS_KG) return null;
  return roundTo(parsed, 3);
}

/**
 * Formats mass values cleanly: keeps 1 decimal for standard tenths (e.g. 1.0, 2.5)
 * and shows up to 3 trimmed decimals for finer custom values (e.g. 1.25, 0.375).
 */
export function formatMassKg(massKg: number): string {
  const rounded = roundTo(massKg, 3);
  if (Math.abs(rounded * 10 - Math.round(rounded * 10)) < 1e-6) {
    return rounded.toFixed(1);
  }
  return rounded.toFixed(3).replace(/0+$/, '');
}

/**
 * Effective combined bearing + velocity-dependent air-drag friction torque (N·m)
 * for a given hanging mass m and moment of inertia I.
 *
 * Real aerodynamic drag produces logarithmic growth of coasting revolutions n2
 * with kinetic energy (hence with mass m), keeping n2 within ~23–54 revolutions
 * across 0.2–20 kg instead of exploding to hundreds/thousands at heavy loads.
 */
export function computeEffectiveFrictionTorqueNm(
  massKg: number,
  momentOfInertiaKgM2: number = TRUE_I_KGM2
): number {
  const safeMass = clamp(massKg, MIN_MASS_KG, MAX_MASS_KG);
  const n1Revs = FALL_HEIGHT_M / (2 * Math.PI * AXLE_RADIUS_M);
  const targetN2Revs =
    N2_DRAG_BASE_REVS + N2_DRAG_LOG_SCALE * Math.log(1 + safeMass / N2_DRAG_REF_MASS_KG);
  const inertiaRatio = 1 + (safeMass * AXLE_RADIUS_M * AXLE_RADIUS_M) / momentOfInertiaKgM2;
  return (safeMass * GRAVITY_MS2 * FALL_HEIGHT_M) / (2 * Math.PI * (n1Revs + targetN2Revs * inertiaRatio));
}

/**
 * Computes consistent flywheel kinematics for any hanging mass m (0.2–20 kg)
 * using effective combined bearing + velocity-dependent drag torque tau_eff(m).
 *
 * Falling phase:
 *   (I + m r^2) * alpha1 = m g r - tau_eff
 *   a = alpha1 * r,  t = sqrt(2 h / a),  omega_max = alpha1 * t,  n1 = h / (2 pi r)
 *
 * Coasting phase:
 *   I * alpha2 = tau_eff
 *   t_coast = omega_max / alpha2,  n2 = omega_max^2 / (4 pi alpha2)
 *
 * By conservation of energy, I = m r^2 (g t^2 / (2 h) - 1) * n2 / (n1 + n2)
 * recovers TRUE_I_KGM2 identically for every mass m in [0.2, 20] kg, while n2
 * remains realistically in the 20–60 revolution range.
 */
export function simulateFlywheelRun(
  massKg: number,
  momentOfInertiaKgM2: number = TRUE_I_KGM2,
  frictionTorqueNm?: number
): FlywheelPhysicsRun {
  const safeMass = clamp(massKg, MIN_MASS_KG, MAX_MASS_KG);
  const effectiveFrictionTorqueNm =
    frictionTorqueNm ?? computeEffectiveFrictionTorqueNm(safeMass, momentOfInertiaKgM2);
  const netTorque = safeMass * GRAVITY_MS2 * AXLE_RADIUS_M - effectiveFrictionTorqueNm;
  const effInertia = momentOfInertiaKgM2 + safeMass * AXLE_RADIUS_M * AXLE_RADIUS_M;
  const alpha1RadS2 = netTorque / effInertia;
  const linearAccel = alpha1RadS2 * AXLE_RADIUS_M;

  const trueFallTimeS = Math.sqrt((2 * FALL_HEIGHT_M) / linearAccel);
  const omegaMaxRadS = alpha1RadS2 * trueFallTimeS;
  const n1Revs = FALL_HEIGHT_M / (2 * Math.PI * AXLE_RADIUS_M);

  const alpha2RadS2 = effectiveFrictionTorqueNm / momentOfInertiaKgM2;
  const coastTimeS = omegaMaxRadS / alpha2RadS2;
  const n2Revs = (omegaMaxRadS * omegaMaxRadS) / (4 * Math.PI * alpha2RadS2);

  return {
    massKg: safeMass,
    effectiveFrictionTorqueNm,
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
 * Samples random stopwatch timing error scaled relative to fall time t
 * (0.2%–0.65% of t, capped at 0.15 s, and guarded so the 0.01 s-rounded
 * measurement never exceeds 0.8% of t). Keeps calculated I within 2% of 0.045
 * even for heavy masses with short fall times (t ≈ 1.5 s at 20 kg).
 */
export function sampleFallTimeErrorS(
  trueFallTimeS: number = 6,
  rng: () => number = Math.random
): number {
  const safeT = Math.max(0.5, trueFallTimeS);
  const sign = rng() < 0.5 ? -1 : 1;
  const relMag = 0.002 + rng() * 0.0045;
  const rawErr = sign * Math.min(0.15, safeT * relMag);
  let measuredT = roundTo(safeT + rawErr, 2);
  const maxAbsDelta = safeT * 0.008;
  if (Math.abs(measuredT - safeT) > maxAbsDelta) {
    measuredT = roundTo(measuredT - Math.sign(measuredT - safeT) * 0.01, 2);
  }
  return roundTo(measuredT - safeT, 4);
}

/**
 * Samples small proportional random counting variation in coasting revolutions n2
 * while ensuring its contribution to calculated I stays below 0.2% across all masses.
 */
export function sampleN2ErrorRevs(
  n2Revs: number = 30,
  rng: () => number = Math.random
): number {
  const n1Revs = FALL_HEIGHT_M / (2 * Math.PI * AXLE_RADIUS_M);
  const maxByErrorBudget = (0.0018 * n2Revs * (n1Revs + n2Revs)) / n1Revs;
  const maxErr = Math.min(3.0, n2Revs * 0.01, maxByErrorBudget);
  if (maxErr < 0.1) return 0;
  const sign = rng() < 0.5 ? -1 : 1;
  const minErr = Math.min(0.1, maxErr);
  const mag = minErr + rng() * (maxErr - minErr);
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
  const n2 = roundTo(Math.max(0.5, n2Revs), 1);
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
