/**
 * Pure physics model & analysis engine for the Thermistor Temperature Coefficient experiment.
 *
 * NTC Thermistor Exponential Law (Beta Parameter Model):
 *   R(T) = R_0 * exp[ B * (1/T - 1/T_0) ]
 *   ln(R) = B * (1/T) + (ln R_0 - B / T_0)
 *   Temperature coefficient of resistance:
 *     α(T) = (1/R) * (dR/dT) = -B / T^2   (in K^-1, or %/K when multiplied by 100)
 */

export type ThermistorTypeId = 'ntc-10k' | 'ntc-4k7' | 'ntc-47k';

export interface ThermistorSpec {
  id: ThermistorTypeId;
  name: string;
  shortLabel: string;
  /** Nominal resistance R_0 at T_0 = 298.15 K (25 °C) in Ohms */
  r0Ohm: number;
  /** Reference temperature T_0 in Kelvin */
  t0K: number;
  /** Material constant B in Kelvin */
  betaK: number;
  /** Reference temperature coefficient α at 298.15 K in K^-1 */
  alphaRefPerK: number;
  color: string;
}

export const THERM_T0_K = 298.15;
export const THERM_MIN_READINGS = 3;
export const THERM_TEMP_MIN_C = 25;
export const THERM_TEMP_MAX_C = 95;

export const THERMISTOR_TYPES: Record<ThermistorTypeId, ThermistorSpec> = {
  'ntc-10k': {
    id: 'ntc-10k',
    name: '10 kΩ NTC Bead Thermistor (B = 3950 K)',
    shortLabel: '10 kΩ NTC',
    r0Ohm: 10000,
    t0K: THERM_T0_K,
    betaK: 3950,
    alphaRefPerK: -3950 / (THERM_T0_K * THERM_T0_K),
    color: '#059669',
  },
  'ntc-4k7': {
    id: 'ntc-4k7',
    name: '4.7 kΩ NTC Disc Thermistor (B = 3435 K)',
    shortLabel: '4.7 kΩ NTC',
    r0Ohm: 4700,
    t0K: THERM_T0_K,
    betaK: 3435,
    alphaRefPerK: -3435 / (THERM_T0_K * THERM_T0_K),
    color: '#0284c7',
  },
  'ntc-47k': {
    id: 'ntc-47k',
    name: '47 kΩ Glass-Encapsulated NTC (B = 4150 K)',
    shortLabel: '47 kΩ NTC',
    r0Ohm: 47000,
    t0K: THERM_T0_K,
    betaK: 4150,
    alphaRefPerK: -4150 / (THERM_T0_K * THERM_T0_K),
    color: '#d97706',
  },
};

export const THERMISTOR_LIST: ThermistorSpec[] = [
  THERMISTOR_TYPES['ntc-10k'],
  THERMISTOR_TYPES['ntc-4k7'],
  THERMISTOR_TYPES['ntc-47k'],
];

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function makeThermistorSetupSignature(thermistorId: ThermistorTypeId): string {
  return `therm|${thermistorId}`;
}

export function computeThermistorResistanceOhm(
  thermistorId: ThermistorTypeId,
  tempC: number
): number {
  const spec = THERMISTOR_TYPES[thermistorId];
  const tempK = tempC + 273.15;
  return spec.r0Ohm * Math.exp(spec.betaK * (1 / tempK - 1 / spec.t0K));
}

export interface ThermistorLiveState {
  powerOn: boolean;
  thermistorId: ThermistorTypeId;
  tempC: number;
  tempK: number;
  invT1000: number;
  resistanceOhm: number | null;
  lnR: number | null;
  setupSignature: string;
}

export function computeThermistorLiveState(params: {
  powerOn: boolean;
  thermistorId: ThermistorTypeId;
  tempC: number;
}): ThermistorLiveState {
  const tempC = roundTo(
    Math.min(THERM_TEMP_MAX_C, Math.max(THERM_TEMP_MIN_C, params.tempC)),
    1
  );
  const tempK = roundTo(tempC + 273.15, 2);
  const invT1000 = roundTo(1000 / tempK, 4);
  const setupSignature = makeThermistorSetupSignature(params.thermistorId);

  if (!params.powerOn) {
    return {
      powerOn: false,
      thermistorId: params.thermistorId,
      tempC,
      tempK,
      invT1000,
      resistanceOhm: null,
      lnR: null,
      setupSignature,
    };
  }

  const resistanceOhm = roundTo(computeThermistorResistanceOhm(params.thermistorId, tempC), 1);
  const lnR = roundTo(Math.log(resistanceOhm), 4);

  return {
    powerOn: true,
    thermistorId: params.thermistorId,
    tempC,
    tempK,
    invT1000,
    resistanceOhm,
    lnR,
    setupSignature,
  };
}

export interface ThermistorReading {
  id: string;
  thermistorId: ThermistorTypeId;
  setupSignature: string;
  tempC: number;
  tempK: number;
  /** 1000 / T in K^-1 (convenient readable axis) */
  invT1000: number;
  /** 1 / T in K^-1 */
  invTPerK: number;
  resistanceOhm: number;
  lnR: number;
  createdAt: number;
}

export interface ThermistorValidation {
  ok: boolean;
  reason?: string;
}

export function validateThermistorReading(
  live: ThermistorLiveState,
  existing: ThermistorReading[]
): ThermistorValidation {
  if (!live.powerOn || live.resistanceOhm === null || live.lnR === null) {
    return {
      ok: false,
      reason: 'Switch ON the Water Bath Heater & Digital Ohmmeter before recording readings.',
    };
  }
  if (existing.length > 0 && existing[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'Thermistor probe changed after recording. Restore the recorded thermistor or clear the table first.',
    };
  }
  const dup = existing.some(
    (r) =>
      r.setupSignature === live.setupSignature && Math.abs(r.tempC - live.tempC) < 0.05
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate temperature T = ${live.tempC.toFixed(1)} °C already recorded. Heat the bath to a new temperature.`,
    };
  }
  return { ok: true };
}

export function createThermistorReading(live: ThermistorLiveState): ThermistorReading {
  const tempC = roundTo(live.tempC, 1);
  const tempK = roundTo(tempC + 273.15, 2);
  const invTPerK = roundTo(1 / tempK, 6);
  const invT1000 = roundTo(1000 / tempK, 4);
  const resistanceOhm = roundTo(live.resistanceOhm ?? 1, 1);
  const lnR = roundTo(Math.log(resistanceOhm), 4);
  return {
    id: `th-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    thermistorId: live.thermistorId,
    setupSignature: live.setupSignature,
    tempC,
    tempK,
    invT1000,
    invTPerK,
    resistanceOhm,
    lnR,
    createdAt: Date.now(),
  };
}

export interface ThermistorLinearFit {
  /** Slope of ln(R) vs (1000/T) -> B = slope * 1000 */
  slopePer1000K: number;
  intercept: number;
  rSquared: number;
}

export interface ThermistorSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  isUnlocked: boolean;
  unlockReason?: string;
  setupMismatch: boolean;
  recordedThermistorId: ThermistorTypeId | null;
  sortedReadings: ThermistorReading[];
  fit: ThermistorLinearFit | null;
  /** Material constant B in K computed directly from OLS slope of displayed (invT1000, lnR) */
  measuredBetaK: number | null;
  /** Temperature coefficient α = -B / T_ref^2 at T_ref = 298.15 K (in K^-1) */
  measuredAlphaRefPerK: number | null;
  /** α expressed in %/K */
  measuredAlphaRefPctPerK: number | null;
  /** Reference B in K */
  referenceBetaK: number | null;
  /** Reference α at 298.15 K in K^-1 */
  referenceAlphaRefPerK: number | null;
  pctErrorBeta: number | null;
}

export function computeThermistorSummary(
  readings: ThermistorReading[],
  currentSetupSignature: string
): ThermistorSummary {
  const totalReadings = readings.length;
  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      isUnlocked: false,
      unlockReason: `Record at least ${THERM_MIN_READINGS} distinct water-bath temperatures to fit ln(R) vs 1000/T and compute B and α.`,
      setupMismatch: false,
      recordedThermistorId: null,
      sortedReadings: [],
      fit: null,
      measuredBetaK: null,
      measuredAlphaRefPerK: null,
      measuredAlphaRefPctPerK: null,
      referenceBetaK: null,
      referenceAlphaRefPerK: null,
      pctErrorBeta: null,
    };
  }

  const first = readings[0];
  const setupMismatch = first.setupSignature !== currentSetupSignature;
  const recordedThermistorId = first.thermistorId;
  const sortedReadings = [...readings].sort((a, b) => a.tempC - b.tempC);
  const distinctTemps = new Set(sortedReadings.map((r) => r.tempC.toFixed(1)));
  const distinctReadingsCount = distinctTemps.size;

  if (distinctReadingsCount < THERM_MIN_READINGS) {
    return {
      totalReadings,
      distinctReadingsCount,
      isUnlocked: false,
      unlockReason: `Record ${THERM_MIN_READINGS - distinctReadingsCount} more distinct temperature${THERM_MIN_READINGS - distinctReadingsCount === 1 ? '' : 's'} (${distinctReadingsCount}/${THERM_MIN_READINGS}) to unlock B and α.`,
      setupMismatch,
      recordedThermistorId,
      sortedReadings,
      fit: null,
      measuredBetaK: null,
      measuredAlphaRefPerK: null,
      measuredAlphaRefPctPerK: null,
      referenceBetaK: null,
      referenceAlphaRefPerK: null,
      pctErrorBeta: null,
    };
  }

  // OLS fit of y = lnR against x = invT1000 (= 1000/T)
  const n = sortedReadings.length;
  const sumX = sortedReadings.reduce((acc, r) => acc + r.invT1000, 0);
  const sumY = sortedReadings.reduce((acc, r) => acc + r.lnR, 0);
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of sortedReadings) {
    const dx = r.invT1000 - meanX;
    const dy = r.lnR - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slopePer1000K = sxx > 0 ? sxy / sxx : 0;
  const intercept = meanY - slopePer1000K * meanX;
  const rSquared = sxx > 0 && syy > 0 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;

  const measuredBetaK = roundTo(slopePer1000K * 1000, 1);
  const measuredAlphaRefPerK = roundTo(-measuredBetaK / (THERM_T0_K * THERM_T0_K), 5);
  const measuredAlphaRefPctPerK = roundTo(measuredAlphaRefPerK * 100, 3);

  const spec = THERMISTOR_TYPES[recordedThermistorId];
  const referenceBetaK = spec.betaK;
  const referenceAlphaRefPerK = roundTo(spec.alphaRefPerK, 5);
  const pctErrorBeta = roundTo(
    (Math.abs(measuredBetaK - referenceBetaK) / referenceBetaK) * 100,
    2
  );

  return {
    totalReadings,
    distinctReadingsCount,
    isUnlocked: true,
    setupMismatch,
    recordedThermistorId,
    sortedReadings,
    fit: {
      slopePer1000K: roundTo(slopePer1000K, 5),
      intercept: roundTo(intercept, 4),
      rSquared: roundTo(rSquared, 6),
    },
    measuredBetaK,
    measuredAlphaRefPerK,
    measuredAlphaRefPctPerK,
    referenceBetaK,
    referenceAlphaRefPerK,
    pctErrorBeta,
  };
}
