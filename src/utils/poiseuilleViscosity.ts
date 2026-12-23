export const GRAVITY_MS2 = 9.81;

/** Minimum collection time (s) for accurate stopwatch & measuring cylinder reading. */
export const MIN_COLLECTION_TIME_S = 10;

/** Critical Reynolds number threshold above which Poiseuille laminar flow breaks down. */
export const REYNOLDS_LAMINAR_MAX = 2000;

/** Warning Reynolds number threshold approaching turbulence. */
export const REYNOLDS_WARNING_MIN = 1200;

/** Disclosed realistic volume measurement noise in the graduated cylinder (±0.15 mL). */
export const CYLINDER_JITTER_ML = 0.15;

export const TEMPERATURE_LIMITS = {
  min: 10,
  max: 40,
  step: 1,
  default: 20,
} as const;

export const TEMPERATURE_PRESETS = [15, 20, 25, 30, 35, 40] as const;

export const RADIUS_LIMITS_MM = {
  min: 0.4,
  max: 0.85,
  step: 0.05,
  default: 0.55,
} as const;

export const LENGTH_LIMITS_CM = {
  min: 15,
  max: 35,
  step: 5,
  default: 25,
} as const;

export const HEAD_LIMITS_CM = {
  min: 5,
  max: 50,
  step: 5,
  default: 20,
} as const;

/**
 * Standard IAPWS handbook values for pure water dynamic viscosity η₀ (Pa·s)
 * and density ρ (kg/m³) from 10°C to 40°C.
 * At 20°C: η₀ = 0.001002 Pa·s (≈ 0.001 Pa·s), ρ = 998.2 kg/m³.
 */
const WATER_VISCOSITY_TABLE: ReadonlyArray<{
  tempC: number;
  viscosityPaS: number;
  densityKgM3: number;
}> = [
  { tempC: 10, viscosityPaS: 0.001307, densityKgM3: 999.7 },
  { tempC: 15, viscosityPaS: 0.001138, densityKgM3: 999.1 },
  { tempC: 20, viscosityPaS: 0.001002, densityKgM3: 998.2 },
  { tempC: 25, viscosityPaS: 0.00089, densityKgM3: 997.0 },
  { tempC: 30, viscosityPaS: 0.000797, densityKgM3: 995.7 },
  { tempC: 35, viscosityPaS: 0.000719, densityKgM3: 994.0 },
  { tempC: 40, viscosityPaS: 0.000653, densityKgM3: 992.2 },
];

export interface PoiseuilleConfig {
  radiusMm: number;
  lengthCm: number;
  temperatureC: number;
}

export interface PoiseuilleReading {
  id: string;
  index: number;
  /** Capillary inner radius r in mm */
  radiusMm: number;
  /** Capillary length l in cm */
  lengthCm: number;
  /** Water temperature in °C */
  temperatureC: number;
  /** Water density ρ in kg/m³ */
  densityKgM3: number;
  /** Constant pressure head h in cm */
  headCm: number;
  /** Collection time t in seconds */
  timeS: number;
  /** Volume V collected in measuring cylinder in mL (= cm³) */
  volumeMl: number;
  /** Volumetric flow rate Q = V / t in mL/s */
  flowRateMlPerS: number;
  /** Single-reading viscosity η = (π r⁴ ρ g h t) / (8 V l) in Pa·s */
  calculatedEtaPaS: number;
}

export interface FlowRegimeStatus {
  level: 'laminar' | 'warning' | 'turbulent';
  reynoldsNumber: number;
  message: string | null;
}

export interface PoiseuilleValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface PoiseuilleSummary {
  config: PoiseuilleConfig;
  densityKgM3: number;
  /** Standard water viscosity η₀ at config.temperatureC (used ONLY when resultUnlocked) */
  standardEtaPaS: number;
  /** OLS slope d(V/t)/dh in mL/(s·cm) */
  slopeMlPerSCm: number | null;
  /** OLS slope dQ/dh in SI units (m²/s = slopeMlPerSCm × 10⁻⁴) */
  slopeM2PerS: number | null;
  /** OLS intercept in mL/s */
  interceptMlPerS: number | null;
  /** Coefficient of viscosity η derived from V/t vs h slope in Pa·s */
  slopeEtaPaS: number | null;
  /** Mean η across individual readings in Pa·s */
  averageEtaPaS: number | null;
  /** Percentage error of slope-derived η against standard η₀ */
  percentError: number | null;
  /** Number of distinct head heights h recorded */
  distinctHeadCount: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function interpolateWaterTable(
  tempC: number,
  key: 'viscosityPaS' | 'densityKgM3'
): number {
  const clamped = clamp(tempC, TEMPERATURE_LIMITS.min, TEMPERATURE_LIMITS.max);
  for (let i = 0; i < WATER_VISCOSITY_TABLE.length - 1; i++) {
    const a = WATER_VISCOSITY_TABLE[i];
    const b = WATER_VISCOSITY_TABLE[i + 1];
    if (clamped >= a.tempC && clamped <= b.tempC) {
      const frac = (clamped - a.tempC) / (b.tempC - a.tempC);
      return a[key] + frac * (b[key] - a[key]);
    }
  }
  return WATER_VISCOSITY_TABLE[WATER_VISCOSITY_TABLE.length - 1][key];
}

/**
 * Standard dynamic viscosity η₀ (Pa·s) of pure water at temperature tempC (°C).
 * At 20°C this equals 0.001002 Pa·s (≈ 0.001 Pa·s).
 */
export function getWaterViscosityPaS(tempC: number): number {
  return roundTo(interpolateWaterTable(tempC, 'viscosityPaS'), 6);
}

/**
 * Standard density ρ (kg/m³) of pure water at temperature tempC (°C).
 */
export function getWaterDensityKgM3(tempC: number): number {
  return roundTo(interpolateWaterTable(tempC, 'densityKgM3'), 1);
}

/**
 * Volumetric flow rate Q = V/t (in mL/s = cm³/s) from Poiseuille's law:
 * Q = (π r⁴ ρ g h) / (8 η l)
 */
export function calculateFlowRateMlPerS(
  headCm: number,
  config: PoiseuilleConfig,
  overrideEtaPaS?: number
): number {
  if (headCm <= 0 || config.radiusMm <= 0 || config.lengthCm <= 0) return 0;
  const rM = config.radiusMm / 1000;
  const lM = config.lengthCm / 100;
  const hM = headCm / 100;
  const rho = getWaterDensityKgM3(config.temperatureC);
  const eta = overrideEtaPaS ?? getWaterViscosityPaS(config.temperatureC);
  if (eta <= 0) return 0;
  const qM3PerS = (Math.PI * Math.pow(rM, 4) * rho * GRAVITY_MS2 * hM) / (8 * eta * lM);
  return qM3PerS * 1e6; // 1 m³ = 10⁶ mL
}

/**
 * Evaluates Reynolds number Re = 2 ρ Q / (π r η) to check whether flow stays
 * inside the steady laminar regime required by Poiseuille's equation.
 */
export function evaluateFlowRegime(
  headCm: number,
  config: PoiseuilleConfig
): FlowRegimeStatus {
  const qMlPerS = calculateFlowRateMlPerS(headCm, config);
  const qM3PerS = qMlPerS * 1e-6;
  const rM = config.radiusMm / 1000;
  const rho = getWaterDensityKgM3(config.temperatureC);
  const eta = getWaterViscosityPaS(config.temperatureC);
  const re =
    rM > 0 && eta > 0 ? (2 * rho * qM3PerS) / (Math.PI * rM * eta) : 0;

  if (re > REYNOLDS_LAMINAR_MAX) {
    return {
      level: 'turbulent',
      reynoldsNumber: re,
      message:
        'Turbulent Flow Warning: The flow velocity exceeds the laminar limit (Re > 2000), so Poiseuille’s formula no longer applies. Reduce the pressure head h or use a narrower/longer capillary tube.',
    };
  }
  if (re >= REYNOLDS_WARNING_MIN) {
    return {
      level: 'warning',
      reynoldsNumber: re,
      message:
        'Approaching Turbulent Limit: Flow rate is high. Lower the pressure head h slightly to ensure strictly steady laminar flow.',
    };
  }
  return {
    level: 'laminar',
    reynoldsNumber: re,
    message: null,
  };
}

/**
 * Computes coefficient of viscosity η (Pa·s) from a single (h, V, t) reading:
 * η = (π r⁴ ρ g h t) / (8 V l)
 */
export function calculateSingleEtaPaS(
  headCm: number,
  volumeMl: number,
  timeS: number,
  config: PoiseuilleConfig
): number {
  if (
    headCm <= 0 ||
    volumeMl <= 0 ||
    timeS <= 0 ||
    config.radiusMm <= 0 ||
    config.lengthCm <= 0
  ) {
    return 0;
  }
  const rM = config.radiusMm / 1000;
  const lM = config.lengthCm / 100;
  const hM = headCm / 100;
  const vM3 = volumeMl * 1e-6;
  const rho = getWaterDensityKgM3(config.temperatureC);
  return (Math.PI * Math.pow(rM, 4) * rho * GRAVITY_MS2 * hM * timeS) / (8 * vM3 * lM);
}

/**
 * Computes coefficient of viscosity η (Pa·s) from the V/t vs h graph slope:
 * slopeM2PerS = dQ/dh [m²/s] => η = (π r⁴ ρ g) / (8 l · slopeM2PerS)
 */
export function calculateEtaFromSlope(
  slopeM2PerS: number,
  config: PoiseuilleConfig
): number {
  if (slopeM2PerS <= 0 || config.radiusMm <= 0 || config.lengthCm <= 0) {
    return 0;
  }
  const rM = config.radiusMm / 1000;
  const lM = config.lengthCm / 100;
  const rho = getWaterDensityKgM3(config.temperatureC);
  return (Math.PI * Math.pow(rM, 4) * rho * GRAVITY_MS2) / (8 * lM * slopeM2PerS);
}

export function isSamePoiseuilleConfig(
  reading: Pick<PoiseuilleReading, 'radiusMm' | 'lengthCm' | 'temperatureC'>,
  config: PoiseuilleConfig
): boolean {
  return (
    Math.abs(reading.radiusMm - config.radiusMm) < 0.005 &&
    Math.abs(reading.lengthCm - config.lengthCm) < 0.1 &&
    Math.abs(reading.temperatureC - config.temperatureC) < 0.5
  );
}

export function validatePoiseuilleReading(
  headCm: number,
  timeS: number,
  volumeMl: number,
  isRunning: boolean,
  config: PoiseuilleConfig,
  existingReadings: PoiseuilleReading[]
): PoiseuilleValidationResult {
  if (headCm <= 0) {
    return {
      allowed: false,
      warning: 'Invalid pressure head: set a positive head height h before collecting water.',
      isDuplicate: false,
    };
  }

  const regime = evaluateFlowRegime(headCm, config);
  if (regime.level === 'turbulent') {
    return {
      allowed: false,
      warning:
        'Invalid reading: flow is turbulent (Re > 2000). Poiseuille’s equation holds only for steady laminar flow. Lower the head height h or choose a narrower/longer capillary tube.',
      isDuplicate: false,
    };
  }

  if (isRunning) {
    return {
      allowed: false,
      warning:
        'Stopwatch is still running. Click Stop Flow first so time t and collected volume V are steady before recording.',
      isDuplicate: false,
    };
  }

  if (timeS < MIN_COLLECTION_TIME_S || volumeMl <= 0.1) {
    return {
      allowed: false,
      warning: `Invalid reading: collect water for at least ${MIN_COLLECTION_TIME_S} s using the stopwatch and measuring cylinder before adding a reading.`,
      isDuplicate: false,
    };
  }

  if (
    existingReadings.length > 0 &&
    !isSamePoiseuilleConfig(existingReadings[0], config)
  ) {
    const first = existingReadings[0];
    return {
      allowed: false,
      warning: `Apparatus settings changed (r = ${first.radiusMm.toFixed(2)} mm, ℓ = ${first.lengthCm} cm, Temp = ${first.temperatureC}°C in table). Restore those settings or clear the table before recording new readings.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) => Math.abs(r.headCm - headCm) < 0.5
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A reading at pressure head h = ${headCm} cm is already recorded. Change the head height h to a different laminar value before adding another reading.`,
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
 * Records a simulated measuring-cylinder observation with small disclosed reading
 * noise (±0.15 mL) around the collected volume V = Q · t.
 */
export function createPoiseuilleReading(
  id: string,
  index: number,
  headCm: number,
  timeS: number,
  config: PoiseuilleConfig,
  rng: () => number = Math.random
): PoiseuilleReading {
  const exactQ = calculateFlowRateMlPerS(headCm, config);
  const exactVolMl = exactQ * timeS;
  const maxJitter = Math.min(CYLINDER_JITTER_ML, exactVolMl * 0.025);
  const noiseMl = (rng() * 2 - 1) * maxJitter;
  const recordedVolMl = Math.max(0.2, roundTo(exactVolMl + noiseMl, 2));
  const roundedTimeS = roundTo(timeS, 1);
  const flowRateMlPerS = roundTo(recordedVolMl / roundedTimeS, 4);
  const densityKgM3 = getWaterDensityKgM3(config.temperatureC);
  const calculatedEtaPaS = roundTo(
    calculateSingleEtaPaS(headCm, recordedVolMl, roundedTimeS, config),
    6
  );

  return {
    id,
    index,
    radiusMm: roundTo(config.radiusMm, 2),
    lengthCm: roundTo(config.lengthCm, 1),
    temperatureC: roundTo(config.temperatureC, 1),
    densityKgM3,
    headCm: roundTo(headCm, 1),
    timeS: roundedTimeS,
    volumeMl: recordedVolMl,
    flowRateMlPerS,
    calculatedEtaPaS,
  };
}

/**
 * Computes OLS slope d(V/t)/dh from actual student readings, derives η from the slope,
 * mean η across rows, and percentage error vs standard water viscosity η₀(tempC).
 */
export function computePoiseuilleSummary(
  readings: PoiseuilleReading[],
  fallbackConfig: PoiseuilleConfig
): PoiseuilleSummary {
  const activeConfig: PoiseuilleConfig =
    readings.length > 0
      ? {
          radiusMm: readings[0].radiusMm,
          lengthCm: readings[0].lengthCm,
          temperatureC: readings[0].temperatureC,
        }
      : fallbackConfig;

  const densityKgM3 = getWaterDensityKgM3(activeConfig.temperatureC);
  const standardEtaPaS = getWaterViscosityPaS(activeConfig.temperatureC);

  if (readings.length === 0) {
    return {
      config: activeConfig,
      densityKgM3,
      standardEtaPaS,
      slopeMlPerSCm: null,
      slopeM2PerS: null,
      interceptMlPerS: null,
      slopeEtaPaS: null,
      averageEtaPaS: null,
      percentError: null,
      distinctHeadCount: 0,
    };
  }

  const uniqueHeads = new Set(readings.map((r) => roundTo(r.headCm, 1)));
  const distinctHeadCount = uniqueHeads.size;

  let slopeMlPerSCm: number | null = null;
  let slopeM2PerS: number | null = null;
  let interceptMlPerS: number | null = null;
  let slopeEtaPaS: number | null = null;

  if (distinctHeadCount >= 2 && readings.length >= 2) {
    const n = readings.length;
    const meanX = readings.reduce((s, r) => s + r.headCm, 0) / n;
    const meanY = readings.reduce((s, r) => s + r.flowRateMlPerS, 0) / n;
    let num = 0;
    let den = 0;
    for (const r of readings) {
      const dx = r.headCm - meanX;
      num += dx * (r.flowRateMlPerS - meanY);
      den += dx * dx;
    }
    if (den > 1e-9 && num > 0) {
      slopeMlPerSCm = num / den;
      // Convert (mL/s) / cm = (10⁻⁶ m³/s) / (10⁻² m) = 10⁻⁴ m²/s
      slopeM2PerS = slopeMlPerSCm * 1e-4;
      interceptMlPerS = meanY - slopeMlPerSCm * meanX;
      slopeEtaPaS = calculateEtaFromSlope(slopeM2PerS, activeConfig);
    }
  }

  const averageEtaPaS =
    readings.reduce((s, r) => s + r.calculatedEtaPaS, 0) / readings.length;

  const refEstimate = slopeEtaPaS ?? averageEtaPaS;
  const percentError =
    refEstimate !== null && standardEtaPaS > 0
      ? (Math.abs(refEstimate - standardEtaPaS) / standardEtaPaS) * 100
      : null;

  return {
    config: activeConfig,
    densityKgM3,
    standardEtaPaS,
    slopeMlPerSCm,
    slopeM2PerS,
    interceptMlPerS,
    slopeEtaPaS,
    averageEtaPaS,
    percentError,
    distinctHeadCount,
  };
}

export function formatViscosityPaS(valuePaS: number): string {
  if (!Number.isFinite(valuePaS) || valuePaS <= 0) return '—';
  return `${valuePaS.toFixed(5)} Pa·s`;
}

export function formatViscosityMPaS(valuePaS: number): string {
  if (!Number.isFinite(valuePaS) || valuePaS <= 0) return '—';
  return `${(valuePaS * 1000).toFixed(3)} mPa·s`;
}
