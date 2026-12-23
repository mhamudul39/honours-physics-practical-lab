/** Standard handbook thermal conductivity of pure copper at ~60–80°C: ~400 W/(m·K). */
export const STANDARD_COPPER_K = 400;

/** Specific heat capacity of pure water s = 4186 J/(kg·K). */
export const WATER_SPECIFIC_HEAT = 4186;

/** Steam chamber temperature at standard atmospheric pressure (°C). */
export const STEAM_TEMP_C = 100.0;

/** Cooling water inlet temperature θ₁ (°C). */
export const INLET_WATER_TEMP_C = 20.0;

/** Fixed separation L between thermometer wells T₁ and T₂ on Searle's copper bar (cm). */
export const BAR_WELL_SPACING_CM = 10.0;

/** Minimum water collection duration t (s) for accurate mass & timing reading. */
export const MIN_COLLECTION_TIME_S = 20;

/** Disclosed small realistic thermometer & balance reading noise. */
export const TEMP_JITTER_C = 0.08;
export const MASS_JITTER_G = 0.2;

export const DIAMETER_LIMITS_CM = {
  min: 2.5,
  max: 4.0,
  step: 0.5,
  default: 3.0,
} as const;

export const DIAMETER_PRESETS_CM = [2.5, 3.0, 3.5, 4.0] as const;

export const FLOW_RATE_LIMITS_GS = {
  min: 1.0,
  max: 4.0,
  step: 0.25,
  default: 2.0,
} as const;

export const FLOW_RATE_PRESETS_GS = [1.0, 1.5, 2.0, 2.5, 3.0, 4.0] as const;

export interface SearleSteadyState {
  diameterCm: number;
  areaM2: number;
  lengthCm: number;
  flowRateGs: number;
  heatRateW: number;
  t1C: number;
  t2C: number;
  barDeltaTC: number;
  theta1C: number;
  theta2C: number;
  waterDeltaThetaC: number;
}

export interface SearleCopperReading {
  id: string;
  index: number;
  /** Copper bar diameter d in cm */
  diameterCm: number;
  /** Cross-sectional area A in m² */
  areaM2: number;
  /** Distance L between T₁ and T₂ wells in cm */
  lengthCm: number;
  /** Target / measured cooling water mass flow rate m/t in g/s */
  flowRateGs: number;
  /** Mass of water m collected in grams */
  massG: number;
  /** Collection duration t in seconds */
  timeS: number;
  /** Steady hot-side copper bar temperature T₁ (°C) */
  t1C: number;
  /** Steady cold-side copper bar temperature T₂ (°C) */
  t2C: number;
  /** Cooling water inlet temperature θ₁ (°C) */
  theta1C: number;
  /** Cooling water outlet temperature θ₂ (°C) */
  theta2C: number;
  /** Water temperature rise Δθ = θ₂ − θ₁ (°C) */
  waterDeltaThetaC: number;
  /** Heat transfer rate Q̇ = (m/t)·s·(θ₂ − θ₁) in Watts */
  heatRateW: number;
  /** Calculated thermal conductivity K in W/(m·K) */
  calculatedK: number;
}

export interface SearleCopperValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface SearleCopperSummary {
  diameterCm: number;
  areaM2: number;
  lengthCm: number;
  /** Standard thermal conductivity of pure copper K₀ (used ONLY when resultUnlocked) */
  standardK: number;
  /** Mean measured thermal conductivity K across recorded readings in W/(m·K) */
  meanK: number | null;
  /** Mean steady heat transfer rate Q̇ across readings in Watts */
  meanHeatRateW: number | null;
  /** Least-squares fitted heat rate Q_fit (W) for the Δθ vs flow rate curve */
  fittedHeatRateW: number | null;
  /** Percentage error against standard K₀ = 400 W/(m·K) */
  percentError: number | null;
  /** Number of distinct water flow rates recorded */
  distinctFlowCount: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Cross-sectional area A = π d² / 4 in m² for copper bar diameter d (cm).
 */
export function calculateCrossSectionAreaM2(diameterCm: number): number {
  if (diameterCm <= 0) return 0;
  const rM = diameterCm / 200;
  return Math.PI * rM * rM;
}

/**
 * Computes exact steady-state thermal equilibrium for Searle's lagged copper bar
 * heated by 100°C steam at one end and cooled by water at flow rate m/t (g/s)
 * entering at θ₁ = 20°C at the other end.
 *
 * Guarantees exact energy conservation:
 *   Q̇ = K · A · (T₁ − T₂) / L = (m/t) · s · (θ₂ − θ₁)
 */
export function calculateSteadyState(
  diameterCm: number,
  flowRateGs: number,
  lengthCm: number = BAR_WELL_SPACING_CM,
  kOverride: number = STANDARD_COPPER_K
): SearleSteadyState {
  const areaM2 = calculateCrossSectionAreaM2(diameterCm);
  const refAreaM2 = calculateCrossSectionAreaM2(DIAMETER_LIMITS_CM.default);
  const lM = lengthCm / 100;
  const rBar = lM / (kOverride * areaM2);
  const rHot = 0.18 * (refAreaM2 / areaM2);
  const rCoil = 0.2 * (refAreaM2 / areaM2);

  const mDotKgS = Math.max(0.0001, flowRateGs / 1000);
  const cFlow = mDotKgS * WATER_SPECIFIC_HEAT;
  const rTotal = rHot + rBar + rCoil + 1 / (2 * cFlow);

  const heatRateW = (STEAM_TEMP_C - INLET_WATER_TEMP_C) / rTotal;
  const t1C = STEAM_TEMP_C - heatRateW * rHot;
  const t2C = t1C - heatRateW * rBar;
  const theta1C = INLET_WATER_TEMP_C;
  const waterDeltaThetaC = heatRateW / cFlow;
  const theta2C = theta1C + waterDeltaThetaC;

  return {
    diameterCm,
    areaM2,
    lengthCm,
    flowRateGs,
    heatRateW,
    t1C,
    t2C,
    barDeltaTC: t1C - t2C,
    theta1C,
    theta2C,
    waterDeltaThetaC,
  };
}

/**
 * Interpolates live thermometer temperatures during transient steam warm-up
 * from room temperature (20°C, progress = 0) to steady state (progress = 1).
 */
export function interpolateHeatingTemps(
  steady: SearleSteadyState,
  heatingProgress: number
): { t1C: number; t2C: number; theta1C: number; theta2C: number } {
  const p = clamp(heatingProgress, 0, 1);
  if (p <= 0) {
    return {
      t1C: INLET_WATER_TEMP_C,
      t2C: INLET_WATER_TEMP_C,
      theta1C: steady.theta1C,
      theta2C: INLET_WATER_TEMP_C,
    };
  }
  if (p >= 1) {
    return {
      t1C: steady.t1C,
      t2C: steady.t2C,
      theta1C: steady.theta1C,
      theta2C: steady.theta2C,
    };
  }
  const norm = 1 - Math.exp(-4.2);
  const f = (1 - Math.exp(-4.2 * p)) / norm;
  // Cold end lags slightly behind hot end during warm-up
  const fLag = (1 - Math.exp(-3.2 * p)) / (1 - Math.exp(-3.2));
  return {
    t1C: INLET_WATER_TEMP_C + (steady.t1C - INLET_WATER_TEMP_C) * f,
    t2C: INLET_WATER_TEMP_C + (steady.t2C - INLET_WATER_TEMP_C) * fLag,
    theta1C: steady.theta1C,
    theta2C: INLET_WATER_TEMP_C + (steady.theta2C - INLET_WATER_TEMP_C) * fLag,
  };
}

/**
 * Computes thermal conductivity K (W/(m·K)) using Searle's steady-state formula:
 *   K = [m · s · (θ₂ − θ₁) · L] / [A · (T₁ − T₂) · t]
 */
export function calculateCopperK(
  massG: number,
  timeS: number,
  theta1C: number,
  theta2C: number,
  t1C: number,
  t2C: number,
  diameterCm: number,
  lengthCm: number = BAR_WELL_SPACING_CM
): number {
  const areaM2 = calculateCrossSectionAreaM2(diameterCm);
  const barDrop = t1C - t2C;
  const waterRise = theta2C - theta1C;
  if (
    massG <= 0 ||
    timeS <= 0 ||
    areaM2 <= 0 ||
    barDrop <= 0 ||
    waterRise <= 0 ||
    lengthCm <= 0
  ) {
    return 0;
  }
  const massKg = massG / 1000;
  const lM = lengthCm / 100;
  return (massKg * WATER_SPECIFIC_HEAT * waterRise * lM) / (areaM2 * barDrop * timeS);
}

export function validateSearleCopperReading(
  diameterCm: number,
  flowRateGs: number,
  isSteadyState: boolean,
  isCollecting: boolean,
  timeS: number,
  massG: number,
  existingReadings: SearleCopperReading[]
): SearleCopperValidationResult {
  if (!isSteadyState) {
    return {
      allowed: false,
      warning:
        'Invalid reading: Steam heating has not reached thermal steady state yet. Wait until T₁, T₂, θ₁, and θ₂ settle at constant values before collecting water.',
      isDuplicate: false,
    };
  }

  if (isCollecting) {
    return {
      allowed: false,
      warning:
        'Water collection is still running. Click Stop Collection first so mass m and time t are fixed before recording.',
      isDuplicate: false,
    };
  }

  if (timeS < MIN_COLLECTION_TIME_S || massG <= 1) {
    return {
      allowed: false,
      warning: `Invalid reading: Collect cooling water for at least ${MIN_COLLECTION_TIME_S} s at steady state before adding a reading.`,
      isDuplicate: false,
    };
  }

  if (
    existingReadings.length > 0 &&
    Math.abs(existingReadings[0].diameterCm - diameterCm) >= 0.05
  ) {
    return {
      allowed: false,
      warning: `Copper bar diameter changed (table currently holds d = ${existingReadings[0].diameterCm.toFixed(1)} cm). Restore d = ${existingReadings[0].diameterCm.toFixed(1)} cm or clear the table to start a fresh run.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) => Math.abs(r.flowRateGs - flowRateGs) < 0.08
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A reading near flow rate ${flowRateGs.toFixed(2)} g/s is already recorded. Change the cooling water flow rate to a different value and reach steady state before adding another reading.`,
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
 * Records a steady-state Searle's copper bar reading with disclosed minor
 * thermometer (±0.08°C) and balance (±0.2 g) measurement scatter.
 */
export function createSearleCopperReading(
  id: string,
  index: number,
  diameterCm: number,
  flowRateGs: number,
  timeS: number,
  lengthCm: number = BAR_WELL_SPACING_CM,
  rng: () => number = Math.random
): SearleCopperReading {
  const steady = calculateSteadyState(diameterCm, flowRateGs, lengthCm);
  const jitterT = () => (rng() * 2 - 1) * TEMP_JITTER_C;
  const jitterM = (rng() * 2 - 1) * MASS_JITTER_G;

  const t1C = roundTo(steady.t1C + jitterT(), 2);
  const t2C = roundTo(steady.t2C + jitterT(), 2);
  const theta1C = roundTo(steady.theta1C + jitterT() * 0.5, 2);
  const theta2C = roundTo(steady.theta2C + jitterT(), 2);
  const waterDeltaThetaC = roundTo(Math.max(0.5, theta2C - theta1C), 2);

  const roundedTimeS = roundTo(timeS, 1);
  const massG = roundTo(Math.max(1, flowRateGs * roundedTimeS + jitterM), 1);
  const measuredFlowGs = roundTo(massG / roundedTimeS, 3);
  const heatRateW = roundTo(
    (massG / 1000 / roundedTimeS) * WATER_SPECIFIC_HEAT * waterDeltaThetaC,
    2
  );
  const calculatedK = roundTo(
    calculateCopperK(
      massG,
      roundedTimeS,
      theta1C,
      theta2C,
      t1C,
      t2C,
      diameterCm,
      lengthCm
    ),
    1
  );

  return {
    id,
    index,
    diameterCm: roundTo(diameterCm, 1),
    areaM2: steady.areaM2,
    lengthCm,
    flowRateGs: measuredFlowGs,
    massG,
    timeS: roundedTimeS,
    t1C,
    t2C,
    theta1C,
    theta2C,
    waterDeltaThetaC,
    heatRateW,
    calculatedK,
  };
}

/**
 * Summarizes recorded readings: mean thermal conductivity K, mean heat flow Q̇,
 * inverse-curve fit Q_fit for Δθ = Q_fit / (s · ṁ), and percentage error vs K₀ = 400 W/(m·K).
 */
export function computeSearleCopperSummary(
  readings: SearleCopperReading[],
  fallbackDiameterCm: number,
  lengthCm: number = BAR_WELL_SPACING_CM
): SearleCopperSummary {
  const activeDiameter =
    readings.length > 0 ? readings[0].diameterCm : fallbackDiameterCm;
  const areaM2 = calculateCrossSectionAreaM2(activeDiameter);

  if (readings.length === 0) {
    return {
      diameterCm: activeDiameter,
      areaM2,
      lengthCm,
      standardK: STANDARD_COPPER_K,
      meanK: null,
      meanHeatRateW: null,
      fittedHeatRateW: null,
      percentError: null,
      distinctFlowCount: 0,
    };
  }

  const distinctFlows = new Set(readings.map((r) => roundTo(r.flowRateGs, 1)));
  const distinctFlowCount = distinctFlows.size;

  const meanK =
    readings.reduce((s, r) => s + r.calculatedK, 0) / readings.length;
  const meanHeatRateW =
    readings.reduce((s, r) => s + r.heatRateW, 0) / readings.length;

  // Least-squares fit for Δθ = Q_fit / ((m/t)_kg * s) = Q_fit * x_i
  let fittedHeatRateW: number | null = null;
  if (readings.length >= 2 && distinctFlowCount >= 2) {
    let num = 0;
    let den = 0;
    for (const r of readings) {
      const x = 1 / ((r.flowRateGs / 1000) * WATER_SPECIFIC_HEAT);
      num += x * r.waterDeltaThetaC;
      den += x * x;
    }
    if (den > 1e-12) {
      fittedHeatRateW = num / den;
    }
  }

  const percentError =
    (Math.abs(meanK - STANDARD_COPPER_K) / STANDARD_COPPER_K) * 100;

  return {
    diameterCm: activeDiameter,
    areaM2,
    lengthCm,
    standardK: STANDARD_COPPER_K,
    meanK,
    meanHeatRateW,
    fittedHeatRateW,
    percentError,
    distinctFlowCount,
  };
}

export function formatK(valueWmk: number): string {
  if (!Number.isFinite(valueWmk) || valueWmk <= 0) return '—';
  return `${valueWmk.toFixed(1)} W/(m·K)`;
}
