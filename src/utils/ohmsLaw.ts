/**
 * Pure physics, validation, and data analysis utilities for
 * Verification of Ohm's Law (V = I · R).
 *
 * Circuit model:
 *   DC Battery (E = 6.0 V, small internal resistance r_int = 0.2 Ω)
 *   → Plug Key (K)
 *   → Ammeter (A, in series, small internal resistance r_A = 0.05 Ω)
 *   → Test Resistor (R, selectable Coil A / B / C / D) with Voltmeter (V) in parallel
 *   → Variable Rheostat (R_h, 0–60 Ω)
 *
 *   I = E / (R + R_h + r_int + r_A)
 *   V = I · R
 *   Graph: V (y-axis) vs I (x-axis) is a straight line through the origin (0, 0)
 *   with slope R = Σ(I · V) / Σ(I²).
 */

export type OhmResistorId = 'coil-a' | 'coil-b' | 'coil-c' | 'coil-d';

export interface OhmResistorSpec {
  id: OhmResistorId;
  label: string;
  shortLabel: string;
  wireNote: string;
  /** True standard resistance R₀ in ohms (hidden from student until >= 3 distinct readings). */
  standardResistanceOhm: number;
  /** Colour band accents rendered on the schematic resistor body (no numeric value leaked). */
  bandColors: [string, string, string];
}

export const OHM_RESISTORS: Record<OhmResistorId, OhmResistorSpec> = {
  'coil-a': {
    id: 'coil-a',
    label: 'Resistor Coil A',
    shortLabel: 'Coil A',
    wireNote: 'Short nichrome wire coil',
    standardResistanceOhm: 5.0,
    bandColors: ['#22c55e', '#111827', '#b45309'],
  },
  'coil-b': {
    id: 'coil-b',
    label: 'Resistor Coil B',
    shortLabel: 'Coil B',
    wireNote: 'Medium constantan coil',
    standardResistanceOhm: 10.0,
    bandColors: ['#b45309', '#111827', '#111827'],
  },
  'coil-c': {
    id: 'coil-c',
    label: 'Resistor Coil C',
    shortLabel: 'Coil C',
    wireNote: 'Standard manganin coil',
    standardResistanceOhm: 15.0,
    bandColors: ['#b45309', '#22c55e', '#111827'],
  },
  'coil-d': {
    id: 'coil-d',
    label: 'Resistor Coil D',
    shortLabel: 'Coil D',
    wireNote: 'Long constantan coil',
    standardResistanceOhm: 20.0,
    bandColors: ['#ef4444', '#111827', '#111827'],
  },
};

export const OHM_RESISTOR_LIST: OhmResistorSpec[] = [
  OHM_RESISTORS['coil-a'],
  OHM_RESISTORS['coil-b'],
  OHM_RESISTORS['coil-c'],
  OHM_RESISTORS['coil-d'],
];

/** DC Battery supply EMF in volts (4-cell lab battery eliminator). */
export const BATTERY_EMF_V = 6.0;

/** Combined internal resistance of battery + series ammeter in ohms. */
export const CIRCUIT_INTERNAL_OHM = 0.25;

/** Rheostat variable resistance limits in ohms. */
export const RHEOSTAT_LIMITS_OHM = {
  min: 0,
  max: 60,
  step: 1,
  default: 20,
} as const;

export const RHEOSTAT_PRESETS_OHM = [4, 12, 20, 32, 45, 58] as const;

/** Minimum distinct readings required to unlock final resistance, slope, and error. */
export const MIN_READINGS_FOR_OHMS_LAW = 3;

/** Disclosed minor analog meter scatter (±0.015 V voltmeter, ±0.002 A ammeter). */
export const VOLTMETER_NOISE_V = 0.015;
export const AMMETER_NOISE_A = 0.002;

/** High-current / Joule-heating warning thresholds (P = V·I >= 2.2 W or I >= 0.70 A). */
export const HIGH_CURRENT_THRESHOLD_A = 0.7;
export const HIGH_POWER_THRESHOLD_W = 2.2;

export interface OhmCircuitState {
  resistorId: OhmResistorId;
  rheostatOhm: number;
  keyClosed: boolean;
  currentA: number;
  voltageV: number;
  powerW: number;
  isHighCurrentHeating: boolean;
  /** Normalized rheostat wiper fraction in [0, 1] (0 = min R_h / max current, 1 = max R_h / min current). */
  wiperFraction: number;
}

export interface OhmReading {
  id: string;
  index: number;
  resistorId: OhmResistorId;
  rheostatOhm: number;
  currentA: number;
  voltageV: number;
  calculatedROhm: number;
}

export interface OhmValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface OhmSummary {
  count: number;
  distinctCount: number;
  resistorId: OhmResistorId | null;
  hasSingleResistor: boolean;
  meanROhm: number | null;
  slopeROhm: number | null;
  standardROhm: number | null;
  percentErrorMean: number | null;
  percentErrorSlope: number | null;
  rSquared: number | null;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Evaluates live Ohm's law circuit quantities for the current plug key,
 * resistor coil, and rheostat slider setting.
 */
export function evaluateOhmCircuitState(
  resistorId: OhmResistorId,
  rheostatOhm: number,
  keyClosed: boolean
): OhmCircuitState {
  const safeRh = clamp(rheostatOhm, RHEOSTAT_LIMITS_OHM.min, RHEOSTAT_LIMITS_OHM.max);
  const wiperFraction =
    (safeRh - RHEOSTAT_LIMITS_OHM.min) /
    (RHEOSTAT_LIMITS_OHM.max - RHEOSTAT_LIMITS_OHM.min);

  if (!keyClosed) {
    return {
      resistorId,
      rheostatOhm: safeRh,
      keyClosed: false,
      currentA: 0,
      voltageV: 0,
      powerW: 0,
      isHighCurrentHeating: false,
      wiperFraction,
    };
  }

  const rTrue = OHM_RESISTORS[resistorId].standardResistanceOhm;
  const totalR = rTrue + safeRh + CIRCUIT_INTERNAL_OHM;
  const currentA = BATTERY_EMF_V / totalR;
  const voltageV = currentA * rTrue;
  const powerW = voltageV * currentA;
  const isHighCurrentHeating =
    currentA >= HIGH_CURRENT_THRESHOLD_A || powerW >= HIGH_POWER_THRESHOLD_W;

  return {
    resistorId,
    rheostatOhm: safeRh,
    keyClosed: true,
    currentA: roundTo(currentA, 3),
    voltageV: roundTo(voltageV, 2),
    powerW: roundTo(powerW, 2),
    isHighCurrentHeating,
    wiperFraction,
  };
}

/**
 * Validates whether the current circuit state can be added to the observation table:
 * - Refuses when Plug Key is OPEN (zero current/voltage).
 * - Refuses mixing two different resistor coils in the same observation table.
 * - Refuses duplicate settings (same rheostat position within 2 Ω, or nearly identical V and I).
 */
export function validateOhmReading(
  state: OhmCircuitState,
  existingReadings: OhmReading[]
): OhmValidationResult {
  if (!state.keyClosed || state.currentA <= 0.001 || state.voltageV <= 0.005) {
    return {
      allowed: false,
      warning:
        'Circuit key is open (I = 0 A, V = 0 V). Close the Plug Key first so current flows through the circuit before recording a reading.',
      isDuplicate: false,
    };
  }

  if (
    existingReadings.length > 0 &&
    existingReadings[0].resistorId !== state.resistorId
  ) {
    const existingLabel = OHM_RESISTORS[existingReadings[0].resistorId].label;
    const activeLabel = OHM_RESISTORS[state.resistorId].label;
    return {
      allowed: false,
      warning: `Your table already holds readings for ${existingLabel}. Switch back to ${existingLabel} or clear the table before measuring ${activeLabel}.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) =>
      Math.abs(r.rheostatOhm - state.rheostatOhm) < 2 ||
      (Math.abs(r.voltageV - state.voltageV) < 0.08 &&
        Math.abs(r.currentA - state.currentA) < 0.006)
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A reading at this rheostat setting (R_h ≈ ${state.rheostatOhm.toFixed(0)} Ω) is already recorded. Move the rheostat slider to a different position before adding another reading.`,
      isDuplicate: true,
    };
  }

  return {
    allowed: true,
    warning: null,
    isDuplicate: false,
  };
}

/**
 * Creates a recorded Ohm's law reading with tiny disclosed meter reading scatter.
 */
export function createOhmReading(
  id: string,
  index: number,
  resistorId: OhmResistorId,
  rheostatOhm: number,
  rng: () => number = Math.random
): OhmReading {
  const safeRh = roundTo(
    clamp(rheostatOhm, RHEOSTAT_LIMITS_OHM.min, RHEOSTAT_LIMITS_OHM.max),
    0
  );
  const rTrue = OHM_RESISTORS[resistorId].standardResistanceOhm;
  const idealI = BATTERY_EMF_V / (rTrue + safeRh + CIRCUIT_INTERNAL_OHM);
  const idealV = idealI * rTrue;

  const vJitter = (rng() * 2 - 1) * VOLTMETER_NOISE_V;
  const iJitter = (rng() * 2 - 1) * AMMETER_NOISE_A;

  const measuredI = roundTo(Math.max(0.01, idealI + iJitter), 3);
  const measuredV = roundTo(Math.max(0.05, idealV + vJitter), 2);
  const calculatedROhm = roundTo(measuredV / measuredI, 2);

  return {
    id,
    index,
    resistorId,
    rheostatOhm: safeRh,
    currentA: measuredI,
    voltageV: measuredV,
    calculatedROhm,
  };
}

/**
 * Counts distinct rheostat/current settings in the table (never double-counting duplicates).
 */
export function countDistinctOhmSettings(readings: OhmReading[]): number {
  const keys = new Set(
    readings.map((r) => `${r.resistorId}:${Math.round(r.rheostatOhm)}`)
  );
  return keys.size;
}

/**
 * Computes mean resistance R = mean(V/I), zero-intercept OLS slope R_slope = Σ(I·V) / Σ(I²),
 * linearity R², and percentage error against the selected coil's standard resistance R₀.
 * Groups by distinct setting so duplicate entries cannot bias the mean.
 */
export function computeOhmSummary(readings: OhmReading[]): OhmSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      distinctCount: 0,
      resistorId: null,
      hasSingleResistor: true,
      meanROhm: null,
      slopeROhm: null,
      standardROhm: null,
      percentErrorMean: null,
      percentErrorSlope: null,
      rSquared: null,
    };
  }

  const firstRes = readings[0].resistorId;
  const hasSingleResistor = readings.every((r) => r.resistorId === firstRes);
  const distinctCount = countDistinctOhmSettings(readings);

  // Deduplicate by setting key so mean & slope never double-count duplicates
  const grouped = new Map<string, OhmReading[]>();
  for (const r of readings) {
    const key = `${r.resistorId}:${Math.round(r.rheostatOhm)}`;
    const list = grouped.get(key) ?? [];
    list.push(r);
    grouped.set(key, list);
  }

  const distinctPoints = Array.from(grouped.values()).map((group) => {
    const avgI = group.reduce((a, r) => a + r.currentA, 0) / group.length;
    const avgV = group.reduce((a, r) => a + r.voltageV, 0) / group.length;
    const avgR = group.reduce((a, r) => a + r.calculatedROhm, 0) / group.length;
    return { currentA: avgI, voltageV: avgV, calculatedROhm: avgR };
  });

  if (!hasSingleResistor) {
    return {
      count: readings.length,
      distinctCount,
      resistorId: null,
      hasSingleResistor: false,
      meanROhm: null,
      slopeROhm: null,
      standardROhm: null,
      percentErrorMean: null,
      percentErrorSlope: null,
      rSquared: null,
    };
  }

  const meanROhm = roundTo(
    distinctPoints.reduce((acc, p) => acc + p.calculatedROhm, 0) /
      distinctPoints.length,
    3
  );

  // Straight-line fit through origin (0, 0): V = R_slope * I => R_slope = sum(I * V) / sum(I^2)
  const sumIV = distinctPoints.reduce(
    (acc, p) => acc + p.currentA * p.voltageV,
    0
  );
  const sumI2 = distinctPoints.reduce(
    (acc, p) => acc + p.currentA * p.currentA,
    0
  );
  const slopeROhm = sumI2 > 0 ? roundTo(sumIV / sumI2, 3) : null;

  let rSquared: number | null = null;
  if (slopeROhm !== null && distinctPoints.length >= 2) {
    const meanV =
      distinctPoints.reduce((acc, p) => acc + p.voltageV, 0) /
      distinctPoints.length;
    const ssTot = distinctPoints.reduce(
      (acc, p) => acc + Math.pow(p.voltageV - meanV, 2),
      0
    );
    const ssRes = distinctPoints.reduce(
      (acc, p) => acc + Math.pow(p.voltageV - slopeROhm * p.currentA, 2),
      0
    );
    rSquared = ssTot > 1e-9 ? roundTo(clamp(1 - ssRes / ssTot, 0, 1), 4) : 1;
  }

  const standardROhm = OHM_RESISTORS[firstRes].standardResistanceOhm;
  const percentErrorMean = roundTo(
    (Math.abs(meanROhm - standardROhm) / standardROhm) * 100,
    2
  );
  const percentErrorSlope =
    slopeROhm !== null
      ? roundTo((Math.abs(slopeROhm - standardROhm) / standardROhm) * 100, 2)
      : null;

  return {
    count: readings.length,
    distinctCount,
    resistorId: firstRes,
    hasSingleResistor: true,
    meanROhm,
    slopeROhm,
    standardROhm,
    percentErrorMean,
    percentErrorSlope,
    rSquared,
  };
}

export function isOhmResultUnlocked(summary: OhmSummary): boolean {
  return (
    summary.hasSingleResistor &&
    summary.distinctCount >= MIN_READINGS_FOR_OHMS_LAW &&
    summary.meanROhm !== null &&
    summary.slopeROhm !== null
  );
}

export function formatResistanceOhm(val: number): string {
  return `${val.toFixed(2)} Ω`;
}

export function formatVoltageV(val: number): string {
  return `${val.toFixed(2)} V`;
}

export function formatCurrentA(val: number): string {
  return `${val.toFixed(3)} A`;
}
