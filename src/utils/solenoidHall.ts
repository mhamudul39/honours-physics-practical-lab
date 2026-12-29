/**
 * Pure physics simulation and data analysis engine for:
 * Magnetic Field of Solenoid by Hall Probe
 *
 * Physics:
 *   Turn density: n = N / L   (turns per metre)
 *   Infinite solenoid centre field: B_centre = μ₀ n I
 *   Exact finite solenoid axial field at displacement x from centre:
 *     B(x) = (μ₀ n I / 2) * [ (x + L/2) / sqrt((x + L/2)² + R²)
 *                            - (x - L/2) / sqrt((x - L/2)² + R²) ]
 *   Supports two measurement series:
 *     1. Axial profile: B vs x at fixed current I
 *     2. Current sweep: B vs I at solenoid centre (x = 0)
 */

export const MU_0 = 4 * Math.PI * 1e-7; // T·m/A

export const SOLENOID_MIN_TURNS = 50;
export const SOLENOID_MAX_TURNS = 2000;
export const SOLENOID_TURNS_PRESETS = [400, 600, 800, 1000] as const;

export const SOLENOID_MIN_LENGTH_CM = 10;
export const SOLENOID_MAX_LENGTH_CM = 80;
export const SOLENOID_LENGTH_PRESETS_CM = [20, 30, 40] as const;

export const SOLENOID_MIN_RADIUS_CM = 1.0;
export const SOLENOID_MAX_RADIUS_CM = 8.0;
export const SOLENOID_RADIUS_PRESETS_CM = [2.0, 2.5, 3.5] as const;

export const SOLENOID_MIN_CURRENT_A = 0.25;
export const SOLENOID_MAX_CURRENT_A = 5.0;

export const SOLENOID_MIN_POS_CM = -25.0;
export const SOLENOID_MAX_POS_CM = 25.0;

export const SOLENOID_MIN_READINGS = 3;

export type SolenoidSweepMode = 'axial' | 'current';

export interface SolenoidCoilSetup {
  turnsN: number;
  lengthCm: number;
  radiusCm: number;
}

export interface SolenoidAxialReading {
  id: string;
  positionCm: number;
  currentA: number;
  fieldMt: number;
  theoreticalFiniteMt: number;
  turnsN: number;
  lengthCm: number;
  radiusCm: number;
}

export interface SolenoidCurrentReading {
  id: string;
  currentA: number;
  positionCm: number; // recorded near centre x = 0
  fieldMt: number;
  theoreticalInfiniteMt: number;
  theoreticalFiniteMt: number;
  turnsN: number;
  lengthCm: number;
  radiusCm: number;
}

export interface SolenoidLiveState {
  powerOn: boolean;
  mode: SolenoidSweepMode;
  coil: SolenoidCoilSetup;
  turnDensityPerM: number;
  currentA: number;
  positionCm: number;
  measuredFieldMt: number;
  measuredFieldGauss: number;
  theoreticalFiniteMt: number;
  theoreticalInfiniteCentreMt: number;
  isAtCentre: boolean;
}

export interface LinearFit {
  slope: number; // mT / A
  intercept: number; // mT
  rSquared: number;
}

export interface SolenoidSummary {
  sortedAxial: SolenoidAxialReading[];
  sortedCurrent: SolenoidCurrentReading[];
  axialCount: number;
  currentCount: number;
  totalReadings: number;
  recordedCoil: SolenoidCoilSetup | null;
  recordedAxialCurrentA: number | null;
  coilMismatch: boolean;
  axialCurrentMismatch: boolean;
  currentFit: LinearFit | null;
  /** Primary centre field measurement (mT) from centre axial point or current sweep slope */
  measuredCentreMt: number | null;
  /** Reference current A at which centre field comparison is reported */
  comparisonCurrentA: number | null;
  theoreticalInfiniteCentreMt: number | null;
  theoreticalFiniteCentreMt: number | null;
  pctErrorVsFinite: number | null;
  pctErrorVsInfinite: number | null;
  measuredSlopeMtPerA: number | null;
  theoreticalSlopeMtPerA: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clampTurns(n: number): number {
  if (!Number.isFinite(n)) return 600;
  return Math.round(Math.min(SOLENOID_MAX_TURNS, Math.max(SOLENOID_MIN_TURNS, n)));
}

export function clampLengthCm(l: number): number {
  if (!Number.isFinite(l)) return 30;
  return roundTo(Math.min(SOLENOID_MAX_LENGTH_CM, Math.max(SOLENOID_MIN_LENGTH_CM, l)), 1);
}

export function clampRadiusCm(r: number): number {
  if (!Number.isFinite(r)) return 2.5;
  return roundTo(Math.min(SOLENOID_MAX_RADIUS_CM, Math.max(SOLENOID_MIN_RADIUS_CM, r)), 1);
}

export function clampCurrentA(i: number): number {
  if (!Number.isFinite(i)) return 2.0;
  return roundTo(Math.min(SOLENOID_MAX_CURRENT_A, Math.max(SOLENOID_MIN_CURRENT_A, i)), 2);
}

export function clampPositionCm(x: number): number {
  if (!Number.isFinite(x)) return 0;
  return roundTo(Math.min(SOLENOID_MAX_POS_CM, Math.max(SOLENOID_MIN_POS_CM, x)), 1);
}

export function computeTurnDensityPerM(coil: SolenoidCoilSetup): number {
  return coil.turnsN / (coil.lengthCm / 100);
}

/**
 * Infinite-solenoid centre magnetic field B = μ₀ n I in milliTesla (mT).
 */
export function computeInfiniteCentreFieldMt(coil: SolenoidCoilSetup, currentA: number): number {
  const n = computeTurnDensityPerM(coil);
  return MU_0 * n * currentA * 1000;
}

/**
 * Exact finite-solenoid axial magnetic field B(x) in milliTesla (mT).
 */
export function computeFiniteAxialFieldMt(
  coil: SolenoidCoilSetup,
  currentA: number,
  positionCm: number
): number {
  const n = computeTurnDensityPerM(coil);
  const halfL = coil.lengthCm / 2;
  const r = coil.radiusCm;
  const a = positionCm + halfL;
  const b = positionCm - halfL;
  const geomFactor = 0.5 * (a / Math.hypot(a, r) - b / Math.hypot(b, r));
  return MU_0 * n * currentA * geomFactor * 1000;
}

/**
 * Simulated Hall probe Gaussmeter reading with realistic ±0.4% sensor calibration variance.
 */
export function computeMeasuredHallFieldMt(
  coil: SolenoidCoilSetup,
  currentA: number,
  positionCm: number,
  powerOn: boolean
): number {
  if (!powerOn) return 0;
  const exact = computeFiniteAxialFieldMt(coil, currentA, positionCm);
  // Subtle deterministic Hall-element calibration drift (±0.45%)
  const drift = 1 + 0.0042 * Math.sin(positionCm * 0.43 + currentA * 1.15 + coil.turnsN * 0.01);
  return roundTo(Math.max(0, exact * drift), 3);
}

export function computeSolenoidLiveState(
  powerOn: boolean,
  mode: SolenoidSweepMode,
  coil: SolenoidCoilSetup,
  currentA: number,
  positionCm: number
): SolenoidLiveState {
  const cleanCoil: SolenoidCoilSetup = {
    turnsN: clampTurns(coil.turnsN),
    lengthCm: clampLengthCm(coil.lengthCm),
    radiusCm: clampRadiusCm(coil.radiusCm),
  };
  const cleanI = clampCurrentA(currentA);
  const cleanX = clampPositionCm(positionCm);

  const turnDensityPerM = computeTurnDensityPerM(cleanCoil);
  const theoreticalFiniteMt = roundTo(computeFiniteAxialFieldMt(cleanCoil, cleanI, cleanX), 3);
  const theoreticalInfiniteCentreMt = roundTo(computeInfiniteCentreFieldMt(cleanCoil, cleanI), 3);
  const measuredFieldMt = computeMeasuredHallFieldMt(cleanCoil, cleanI, cleanX, powerOn);

  return {
    powerOn,
    mode,
    coil: cleanCoil,
    turnDensityPerM,
    currentA: cleanI,
    positionCm: cleanX,
    measuredFieldMt,
    measuredFieldGauss: roundTo(measuredFieldMt * 10, 2),
    theoreticalFiniteMt,
    theoreticalInfiniteCentreMt,
    isAtCentre: Math.abs(cleanX) <= 0.05,
  };
}

export function sameCoil(a: SolenoidCoilSetup, b: SolenoidCoilSetup): boolean {
  return (
    a.turnsN === b.turnsN &&
    Math.abs(a.lengthCm - b.lengthCm) < 1e-6 &&
    Math.abs(a.radiusCm - b.radiusCm) < 1e-6
  );
}

export function validateAxialRecord(
  live: SolenoidLiveState,
  axialReadings: SolenoidAxialReading[],
  recordedCoil: SolenoidCoilSetup | null
): { ok: boolean; reason?: string } {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the DC Solenoid Power Supply ON before recording Hall probe readings.',
    };
  }
  if (recordedCoil && !sameCoil(recordedCoil, live.coil)) {
    return {
      ok: false,
      reason:
        'Solenoid geometry (N, L, or R) changed after recording. Restore the recorded coil or clear the tables first.',
    };
  }
  if (axialReadings.length > 0 && Math.abs(axialReadings[0].currentA - live.currentA) > 1e-6) {
    return {
      ok: false,
      reason: `Axial profile is locked at I = ${axialReadings[0].currentA.toFixed(2)} A. Restore I = ${axialReadings[0].currentA.toFixed(2)} A or clear the axial table.`,
    };
  }
  if (axialReadings.some((r) => Math.abs(r.positionCm - live.positionCm) < 0.05)) {
    return {
      ok: false,
      reason: `Position x = ${live.positionCm.toFixed(1)} cm is already recorded. Move the Hall probe to a new position.`,
    };
  }
  return { ok: true };
}

export function validateCurrentRecord(
  live: SolenoidLiveState,
  currentReadings: SolenoidCurrentReading[],
  recordedCoil: SolenoidCoilSetup | null
): { ok: boolean; reason?: string } {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the DC Solenoid Power Supply ON before recording centre-field current readings.',
    };
  }
  if (!live.isAtCentre) {
    return {
      ok: false,
      reason: 'Center the Hall probe at x = 0.0 cm to record the B vs I centre-field sweep.',
    };
  }
  if (recordedCoil && !sameCoil(recordedCoil, live.coil)) {
    return {
      ok: false,
      reason:
        'Solenoid geometry (N, L, or R) changed after recording. Restore the recorded coil or clear the tables first.',
    };
  }
  if (currentReadings.some((r) => Math.abs(r.currentA - live.currentA) < 0.01)) {
    return {
      ok: false,
      reason: `Current I = ${live.currentA.toFixed(2)} A is already recorded. Select a different current value.`,
    };
  }
  return { ok: true };
}

export function createAxialReading(live: SolenoidLiveState): SolenoidAxialReading {
  return {
    id: `sol-ax-${live.positionCm}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    positionCm: live.positionCm,
    currentA: live.currentA,
    fieldMt: live.measuredFieldMt,
    theoreticalFiniteMt: live.theoreticalFiniteMt,
    turnsN: live.coil.turnsN,
    lengthCm: live.coil.lengthCm,
    radiusCm: live.coil.radiusCm,
  };
}

export function createCurrentReading(live: SolenoidLiveState): SolenoidCurrentReading {
  return {
    id: `sol-cur-${live.currentA}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    currentA: live.currentA,
    positionCm: 0,
    fieldMt: live.measuredFieldMt,
    theoreticalInfiniteMt: live.theoreticalInfiniteCentreMt,
    theoreticalFiniteMt: live.theoreticalFiniteMt,
    turnsN: live.coil.turnsN,
    lengthCm: live.coil.lengthCm,
    radiusCm: live.coil.radiusCm,
  };
}

export function getSuggestedAxialPositions(lengthCm: number): number[] {
  const halfL = lengthCm / 2;
  const step = Math.max(2.5, roundTo(halfL / 3, 1));
  const raw = [-halfL - step, -halfL, -halfL / 2, 0, halfL / 2, halfL, halfL + step];
  return Array.from(new Set(raw.map((v) => clampPositionCm(roundTo(v, 1))))).sort((a, b) => a - b);
}

export const SUGGESTED_CURRENTS_A = [0.5, 1.0, 2.0, 3.0, 4.0, 5.0] as const;

export function buildTheoreticalAxialCurve(
  coil: SolenoidCoilSetup,
  currentA: number,
  minXCm: number,
  maxXCm: number,
  samples = 120
): Array<{ x: number; y: number }> {
  if (maxXCm <= minXCm) return [];
  const pts: Array<{ x: number; y: number }> = [];
  const count = Math.max(30, samples);
  for (let i = 0; i <= count; i++) {
    const x = minXCm + ((maxXCm - minXCm) * i) / count;
    const y = computeFiniteAxialFieldMt(coil, currentA, x);
    pts.push({ x, y });
  }
  return pts;
}

export function summarizeSolenoid(
  axialReadings: SolenoidAxialReading[],
  currentReadings: SolenoidCurrentReading[],
  currentCoil: SolenoidCoilSetup,
  currentLiveI: number
): SolenoidSummary {
  const sortedAxial = [...axialReadings].sort((a, b) => a.positionCm - b.positionCm);
  const sortedCurrent = [...currentReadings].sort((a, b) => a.currentA - b.currentA);
  const axialCount = sortedAxial.length;
  const currentCount = sortedCurrent.length;
  const totalReadings = axialCount + currentCount;

  const firstRef = sortedAxial[0] ?? sortedCurrent[0] ?? null;
  const recordedCoil: SolenoidCoilSetup | null = firstRef
    ? {
        turnsN: firstRef.turnsN,
        lengthCm: firstRef.lengthCm,
        radiusCm: firstRef.radiusCm,
      }
    : null;

  const recordedAxialCurrentA = sortedAxial.length > 0 ? sortedAxial[0].currentA : null;

  const coilMismatch = recordedCoil !== null && !sameCoil(recordedCoil, currentCoil);
  const axialCurrentMismatch =
    recordedAxialCurrentA !== null && Math.abs(recordedAxialCurrentA - currentLiveI) > 1e-6;

  // OLS fit for B vs I (current sweep)
  let currentFit: LinearFit | null = null;
  if (sortedCurrent.length >= 2) {
    const n = sortedCurrent.length;
    const meanI = sortedCurrent.reduce((s, r) => s + r.currentA, 0) / n;
    const meanB = sortedCurrent.reduce((s, r) => s + r.fieldMt, 0) / n;
    let sxx = 0;
    let sxy = 0;
    for (const r of sortedCurrent) {
      const di = r.currentA - meanI;
      const db = r.fieldMt - meanB;
      sxx += di * di;
      sxy += di * db;
    }
    if (sxx > 1e-9) {
      const slope = sxy / sxx;
      const intercept = meanB - slope * meanI;
      let ssTot = 0;
      let ssRes = 0;
      for (const r of sortedCurrent) {
        const pred = slope * r.currentA + intercept;
        ssRes += (r.fieldMt - pred) ** 2;
        ssTot += (r.fieldMt - meanB) ** 2;
      }
      const rSquared = ssTot > 1e-12 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 1;
      currentFit = { slope, intercept, rSquared };
    }
  }

  const isUnlocked = axialCount >= SOLENOID_MIN_READINGS || currentCount >= SOLENOID_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${SOLENOID_MIN_READINGS} distinct readings in either Axial Profile (B vs x) or Current Sweep (B vs I) to unlock centre-field analysis.`;

  if (!isUnlocked || !recordedCoil) {
    return {
      sortedAxial,
      sortedCurrent,
      axialCount,
      currentCount,
      totalReadings,
      recordedCoil,
      recordedAxialCurrentA,
      coilMismatch,
      axialCurrentMismatch,
      currentFit,
      measuredCentreMt: null,
      comparisonCurrentA: null,
      theoreticalInfiniteCentreMt: null,
      theoreticalFiniteCentreMt: null,
      pctErrorVsFinite: null,
      pctErrorVsInfinite: null,
      measuredSlopeMtPerA: currentFit ? roundTo(currentFit.slope, 4) : null,
      theoreticalSlopeMtPerA: recordedCoil
        ? roundTo(computeFiniteAxialFieldMt(recordedCoil, 1.0, 0), 4)
        : null,
      isUnlocked: false,
      unlockReason,
    };
  }

  // Pick best measured centre field & comparison current:
  // If we have an axial point near x = 0 (within 0.5 cm), use that at recordedAxialCurrentA;
  // else if we have a current sweep fit, evaluate at highest recorded I (or 2.0 A);
  // else use maximum recorded axial field.
  const centreAxialPoint = sortedAxial.find((r) => Math.abs(r.positionCm) <= 0.5) ?? null;
  let comparisonCurrentA: number;
  let measuredCentreMt: number;

  if (centreAxialPoint) {
    comparisonCurrentA = centreAxialPoint.currentA;
    measuredCentreMt = centreAxialPoint.fieldMt;
  } else if (currentFit && sortedCurrent.length >= SOLENOID_MIN_READINGS) {
    const refPoint = sortedCurrent[sortedCurrent.length - 1];
    comparisonCurrentA = refPoint.currentA;
    measuredCentreMt = roundTo(currentFit.slope * comparisonCurrentA + currentFit.intercept, 3);
  } else {
    const peakAxial = sortedAxial.reduce((best, r) => (r.fieldMt > best.fieldMt ? r : best), sortedAxial[0]);
    comparisonCurrentA = peakAxial.currentA;
    measuredCentreMt = peakAxial.fieldMt;
  }

  const theoreticalInfiniteCentreMt = roundTo(
    computeInfiniteCentreFieldMt(recordedCoil, comparisonCurrentA),
    3
  );
  const theoreticalFiniteCentreMt = roundTo(
    computeFiniteAxialFieldMt(recordedCoil, comparisonCurrentA, 0),
    3
  );

  const pctErrorVsFinite =
    theoreticalFiniteCentreMt > 1e-9
      ? roundTo((Math.abs(measuredCentreMt - theoreticalFiniteCentreMt) / theoreticalFiniteCentreMt) * 100, 2)
      : null;
  const pctErrorVsInfinite =
    theoreticalInfiniteCentreMt > 1e-9
      ? roundTo(
          (Math.abs(measuredCentreMt - theoreticalInfiniteCentreMt) / theoreticalInfiniteCentreMt) * 100,
          2
        )
      : null;

  return {
    sortedAxial,
    sortedCurrent,
    axialCount,
    currentCount,
    totalReadings,
    recordedCoil,
    recordedAxialCurrentA,
    coilMismatch,
    axialCurrentMismatch,
    currentFit,
    measuredCentreMt,
    comparisonCurrentA,
    theoreticalInfiniteCentreMt,
    theoreticalFiniteCentreMt,
    pctErrorVsFinite,
    pctErrorVsInfinite,
    measuredSlopeMtPerA: currentFit ? roundTo(currentFit.slope, 4) : null,
    theoreticalSlopeMtPerA: roundTo(computeFiniteAxialFieldMt(recordedCoil, 1.0, 0), 4),
    isUnlocked: true,
    unlockReason: null,
  };
}
