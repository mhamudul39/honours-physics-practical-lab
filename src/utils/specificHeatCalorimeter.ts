/**
 * Physics engine for Specific Heat of a Solid by Method of Mixtures (Calorimeter).
 *
 * Principle of calorimetry:
 *   Heat lost by hot metal = Heat gained by cold water + calorimeter
 *   m_m · s · (θ₂ − θ) = (m_w + W) · s_w · (θ − θ₁)
 *
 * Specific heat of solid (in SI J/(kg·K)):
 *   s = [(m_w + W) · s_w · (θ − θ₁)] / [m_m · (θ₂ − θ)]
 *   where s_w = 4186 J/(kg·K) (equivalently 1.000 cal/(g·°C), where s_cal = (m_w + W)(θ − θ₁) / [m_m(θ₂ − θ)])
 *
 * Standard specific heats s₀ (J/(kg·K)):
 *   Copper    : 385 J/(kg·K)
 *   Brass     : 380 J/(kg·K)
 *   Iron      : 450 J/(kg·K)
 *   Aluminium : 900 J/(kg·K)
 */

export type CalorimeterMetalId = 'copper' | 'brass' | 'iron' | 'aluminium';

export interface CalorimeterMetalSpec {
  id: CalorimeterMetalId;
  name: string;
  symbol: string;
  /** Standard specific heat capacity s₀ in J/(kg·K) */
  standardSpecificHeatJPerKgK: number;
  /** Visual piece fill color */
  pieceColor: string;
  /** Visual piece highlight color */
  pieceHighlight: string;
}

export const CALORIMETER_METALS: Record<CalorimeterMetalId, CalorimeterMetalSpec> = {
  copper: {
    id: 'copper',
    name: 'Copper',
    symbol: 'Cu',
    standardSpecificHeatJPerKgK: 385,
    pieceColor: '#d97706',
    pieceHighlight: '#fbbf24',
  },
  brass: {
    id: 'brass',
    name: 'Brass',
    symbol: 'Cu–Zn',
    standardSpecificHeatJPerKgK: 380,
    pieceColor: '#ca8a04',
    pieceHighlight: '#fde047',
  },
  iron: {
    id: 'iron',
    name: 'Iron',
    symbol: 'Fe',
    standardSpecificHeatJPerKgK: 450,
    pieceColor: '#64748b',
    pieceHighlight: '#cbd5e1',
  },
  aluminium: {
    id: 'aluminium',
    name: 'Aluminium',
    symbol: 'Al',
    standardSpecificHeatJPerKgK: 900,
    pieceColor: '#94a3b8',
    pieceHighlight: '#f1f5f9',
  },
};

export const CALORIMETER_METAL_LIST: CalorimeterMetalSpec[] = [
  CALORIMETER_METALS.copper,
  CALORIMETER_METALS.brass,
  CALORIMETER_METALS.iron,
  CALORIMETER_METALS.aluminium,
];

/** Specific heat capacity of pure water in J/(kg·K) */
export const WATER_SPECIFIC_HEAT_J_PER_KG_K = 4186;

/** Parameter bounds & presets (all masses in grams, temperatures in °C) */
export const METAL_MASS_LIMITS_G = {
  min: 0,
  max: 240,
  step: 5,
  default: 80,
} as const;

export const METAL_MASS_PRESETS_G = [0, 40, 80, 120, 160, 200] as const;

export const WATER_MASS_LIMITS_G = {
  min: 100,
  max: 250,
  step: 10,
  default: 150,
} as const;

export const WATER_MASS_PRESETS_G = [100, 150, 200] as const;

export const WATER_EQUIV_LIMITS_G = {
  min: 5,
  max: 25,
  step: 1,
  default: 10,
} as const;

export const INITIAL_TEMP_LIMITS_C = {
  min: 18,
  max: 32,
  step: 0.5,
  default: 25,
} as const;

export const HOT_TEMP_LIMITS_C = {
  min: 25,
  max: 100,
  step: 1,
  default: 100,
} as const;

export const HOT_TEMP_PRESETS_C = [25, 70, 85, 100] as const;

/** Realistic thermometer scatter on final mixture temperature (±°C) */
export const MIXTURE_TEMP_NOISE_C = 0.08;

/** Minimum distinct metal-mass readings required before unlocking final result */
export const MIN_READINGS_FOR_SPECIFIC_HEAT = 3;

export interface CalorimeterState {
  metalId: CalorimeterMetalId;
  /** Mass of solid metal pieces m_m (g) */
  metalMassG: number;
  /** Mass of cold water m_w (g) */
  waterMassG: number;
  /** Water equivalent of calorimeter + stirrer W (g) */
  waterEquivalentG: number;
  /** Initial temperature of water + calorimeter θ₁ (°C) */
  initialWaterTempC: number;
  /** Hot solid temperature before transfer θ₂ (°C) */
  hotMetalTempC: number;
  /** Whether the hot metal has been dropped into the calorimeter */
  isDropped: boolean;
  /** Whether the calorimeter water has been stirred gently to uniform temperature */
  isStirred: boolean;
  /** Exact equilibrium temperature θ (°C) after mixing */
  equilibriumTempC: number;
  /** Temperature currently shown on calorimeter thermometer (°C) */
  liveCalorimeterTempC: number;
  /** Net water temperature rise Δθ_w = θ − θ₁ (°C) */
  waterTempRiseC: number;
  /** Net metal temperature drop Δθ_m = θ₂ − θ (°C) */
  metalTempDropC: number;
}

export interface SpecificHeatReading {
  id: string;
  seq: number;
  metalId: CalorimeterMetalId;
  metalMassG: number;
  waterMassG: number;
  waterEquivalentG: number;
  initialWaterTempC: number;
  hotMetalTempC: number;
  /** Measured final equilibrium temperature θ (°C) */
  finalTempC: number;
  /** Calculated specific heat s in J/(kg·K) */
  specificHeatJPerKgK: number;
}

export interface SpecificHeatValidation {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface SpecificHeatSummary {
  count: number;
  distinctMassCount: number;
  metalId: CalorimeterMetalId | null;
  /** Whether all readings share the same (m_w, W, θ₁, θ₂) bath parameters for plotting a single curve */
  hasUniformBath: boolean;
  waterMassG: number | null;
  waterEquivalentG: number | null;
  initialWaterTempC: number | null;
  hotMetalTempC: number | null;
  /** Mean experimental specific heat s in J/(kg·K) */
  meanSpecificHeatJPerKgK: number | null;
  /** Standard specific heat s₀ for active metal in J/(kg·K) */
  standardSpecificHeatJPerKgK: number | null;
  /** Percentage error vs standard s₀ */
  percentError: number | null;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

/**
 * Computes exact final equilibrium temperature θ (°C) from calorimetry balance:
 *   θ = [(m_w + W)·s_w·θ₁ + m_m·s·θ₂] / [(m_w + W)·s_w + m_m·s]
 */
export function calculateEquilibriumTempC(
  specificHeatJPerKgK: number,
  metalMassG: number,
  waterMassG: number,
  waterEquivalentG: number,
  initialWaterTempC: number,
  hotMetalTempC: number
): number {
  if (metalMassG <= 0 || hotMetalTempC <= initialWaterTempC) {
    return initialWaterTempC;
  }
  const cWater = (waterMassG + waterEquivalentG) * WATER_SPECIFIC_HEAT_J_PER_KG_K;
  const cMetal = metalMassG * specificHeatJPerKgK;
  return (cWater * initialWaterTempC + cMetal * hotMetalTempC) / (cWater + cMetal);
}

/**
 * Inverts the calorimetry formula to compute specific heat s in J/(kg·K):
 *   s = [(m_w + W) · s_w · (θ − θ₁)] / [m_m · (θ₂ − θ)]
 */
export function calculateSpecificHeatJPerKgK(
  metalMassG: number,
  waterMassG: number,
  waterEquivalentG: number,
  initialWaterTempC: number,
  hotMetalTempC: number,
  finalTempC: number
): number {
  const denom = metalMassG * (hotMetalTempC - finalTempC);
  if (denom <= 1e-9 || finalTempC <= initialWaterTempC) return 0;
  return (
    ((waterMassG + waterEquivalentG) *
      WATER_SPECIFIC_HEAT_J_PER_KG_K *
      (finalTempC - initialWaterTempC)) /
    denom
  );
}

/**
 * Evaluates live calorimeter & steam-heater state.
 */
export function evaluateCalorimeterState(
  metalId: CalorimeterMetalId,
  metalMassG: number,
  waterMassG: number,
  waterEquivalentG: number,
  initialWaterTempC: number,
  hotMetalTempC: number,
  isDropped: boolean,
  isStirred: boolean
): CalorimeterState {
  const mMetal = roundTo(clamp(metalMassG, METAL_MASS_LIMITS_G.min, METAL_MASS_LIMITS_G.max), 1);
  const mWater = roundTo(clamp(waterMassG, WATER_MASS_LIMITS_G.min, WATER_MASS_LIMITS_G.max), 1);
  const wEq = roundTo(clamp(waterEquivalentG, WATER_EQUIV_LIMITS_G.min, WATER_EQUIV_LIMITS_G.max), 1);
  const t1 = roundTo(clamp(initialWaterTempC, INITIAL_TEMP_LIMITS_C.min, INITIAL_TEMP_LIMITS_C.max), 1);
  const t2 = roundTo(clamp(hotMetalTempC, HOT_TEMP_LIMITS_C.min, HOT_TEMP_LIMITS_C.max), 1);

  const spec = CALORIMETER_METALS[metalId];
  const equilibriumTempC = calculateEquilibriumTempC(
    spec.standardSpecificHeatJPerKgK,
    mMetal,
    mWater,
    wEq,
    t1,
    t2
  );

  // If metal hasn't been dropped yet, calorimeter still sits at θ₁.
  // If dropped but not stirred, thermometer lags slightly below equilibrium.
  let liveCalorimeterTempC = t1;
  if (isDropped && mMetal > 0 && t2 > t1) {
    liveCalorimeterTempC = isStirred
      ? equilibriumTempC
      : t1 + (equilibriumTempC - t1) * 0.72;
  }

  return {
    metalId,
    metalMassG: mMetal,
    waterMassG: mWater,
    waterEquivalentG: wEq,
    initialWaterTempC: t1,
    hotMetalTempC: t2,
    isDropped,
    isStirred,
    equilibriumTempC,
    liveCalorimeterTempC,
    waterTempRiseC: Math.max(0, liveCalorimeterTempC - t1),
    metalTempDropC: Math.max(0, t2 - liveCalorimeterTempC),
  };
}

/**
 * Validates whether the current calorimeter state can be recorded.
 * - Blocks m_m <= 0 g
 * - Blocks θ₂ <= θ₁ (no heat transfer)
 * - Blocks before hot metal is dropped into calorimeter water
 * - Blocks if water has not been stirred gently to uniform temperature
 * - Blocks mixing different metals in the same observation table
 * - Warns (but allows) duplicate metal mass readings
 */
export function validateCalorimeterReading(
  state: CalorimeterState,
  existingReadings: SpecificHeatReading[]
): SpecificHeatValidation {
  if (state.metalMassG <= 0) {
    return {
      allowed: false,
      warning:
        'Metal mass m_m is 0 g. Choose a positive mass of solid pieces (for example 40–200 g) before heating and dropping.',
      isDuplicate: false,
    };
  }

  if (state.hotMetalTempC <= state.initialWaterTempC + 0.5) {
    return {
      allowed: false,
      warning:
        'Hot metal temperature θ₂ must be higher than initial water temperature θ₁. Heat the solid in the steam heater first.',
      isDuplicate: false,
    };
  }

  if (!state.isDropped) {
    return {
      allowed: false,
      warning:
        'The hot metal is still inside the heater. Click "Drop Hot Metal & Stir" to transfer it quickly into the calorimeter water first.',
      isDuplicate: false,
    };
  }

  if (!state.isStirred) {
    return {
      allowed: false,
      warning:
        'Water is not stirred uniformly yet. Switch to "Stirred Gently" so the thermometer settles at the true equilibrium temperature θ.',
      isDuplicate: false,
    };
  }

  if (existingReadings.length > 0) {
    const first = existingReadings[0];
    if (first.metalId !== state.metalId) {
      return {
        allowed: false,
        warning: `Your table already contains readings for ${CALORIMETER_METALS[first.metalId].name}. Clear the table before switching to ${CALORIMETER_METALS[state.metalId].name}.`,
        isDuplicate: false,
      };
    }
  }

  const duplicate = existingReadings.some(
    (r) =>
      Math.abs(r.metalMassG - state.metalMassG) < 1 &&
      Math.abs(r.hotMetalTempC - state.hotMetalTempC) < 1 &&
      Math.abs(r.waterMassG - state.waterMassG) < 1
  );

  if (duplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A trial at m_m = ${state.metalMassG.toFixed(0)} g (θ₂ = ${state.hotMetalTempC.toFixed(0)}°C, m_w = ${state.waterMassG.toFixed(0)} g) is already recorded. Change the metal mass m_m to a different value before adding another trial.`,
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
 * Creates a reading row with small realistic thermometer scatter (±0.08°C)
 * while guaranteeing θ₁ < θ < θ₂ and positive realistic s.
 */
export function createSpecificHeatReading(
  state: CalorimeterState,
  seq: number,
  noiseSeed?: number
): SpecificHeatReading {
  const seed =
    noiseSeed !== undefined
      ? clamp(noiseSeed, -1, 1)
      : Math.sin(seq * 2.13 + state.metalMassG * 0.11 + state.hotMetalTempC * 0.07);

  // Keep jitter small relative to total temperature rise so error stays realistic (~0.5–2.5%)
  const rise = state.equilibriumTempC - state.initialWaterTempC;
  const maxJitter = Math.min(MIXTURE_TEMP_NOISE_C, rise * 0.022);
  const finalTempC = roundTo(
    clamp(
      state.equilibriumTempC + seed * maxJitter,
      state.initialWaterTempC + 0.1,
      state.hotMetalTempC - 0.1
    ),
    2
  );

  const specificHeatJPerKgK = calculateSpecificHeatJPerKgK(
    state.metalMassG,
    state.waterMassG,
    state.waterEquivalentG,
    state.initialWaterTempC,
    state.hotMetalTempC,
    finalTempC
  );

  return {
    id: `sh-${seq}-${Date.now()}`,
    seq,
    metalId: state.metalId,
    metalMassG: state.metalMassG,
    waterMassG: state.waterMassG,
    waterEquivalentG: state.waterEquivalentG,
    initialWaterTempC: state.initialWaterTempC,
    hotMetalTempC: state.hotMetalTempC,
    finalTempC,
    specificHeatJPerKgK,
  };
}

/**
 * Aggregates readings into mean specific heat s, standard s₀, and percentage error.
 */
export function computeSpecificHeatSummary(
  readings: SpecificHeatReading[]
): SpecificHeatSummary {
  const count = readings.length;
  if (count === 0) {
    return {
      count: 0,
      distinctMassCount: 0,
      metalId: null,
      hasUniformBath: true,
      waterMassG: null,
      waterEquivalentG: null,
      initialWaterTempC: null,
      hotMetalTempC: null,
      meanSpecificHeatJPerKgK: null,
      standardSpecificHeatJPerKgK: null,
      percentError: null,
    };
  }

  const first = readings[0];
  const metalId = first.metalId;
  const standardSpecificHeatJPerKgK =
    CALORIMETER_METALS[metalId].standardSpecificHeatJPerKgK;

  const distinctMasses = new Set(readings.map((r) => Math.round(r.metalMassG)));
  const distinctMassCount = distinctMasses.size;

  const hasUniformBath = readings.every(
    (r) =>
      Math.abs(r.waterMassG - first.waterMassG) < 0.5 &&
      Math.abs(r.waterEquivalentG - first.waterEquivalentG) < 0.5 &&
      Math.abs(r.initialWaterTempC - first.initialWaterTempC) < 0.2 &&
      Math.abs(r.hotMetalTempC - first.hotMetalTempC) < 0.5
  );

  const meanSpecificHeatJPerKgK =
    readings.reduce((sum, r) => sum + r.specificHeatJPerKgK, 0) / count;

  const percentError =
    (Math.abs(meanSpecificHeatJPerKgK - standardSpecificHeatJPerKgK) /
      standardSpecificHeatJPerKgK) *
    100;

  return {
    count,
    distinctMassCount,
    metalId,
    hasUniformBath,
    waterMassG: first.waterMassG,
    waterEquivalentG: first.waterEquivalentG,
    initialWaterTempC: first.initialWaterTempC,
    hotMetalTempC: first.hotMetalTempC,
    meanSpecificHeatJPerKgK,
    standardSpecificHeatJPerKgK,
    percentError,
  };
}

/**
 * Unlocks final result only when at least 3 readings across at least 3 distinct
 * metal masses m_m have been recorded.
 */
export function isSpecificHeatResultUnlocked(
  readingsCount: number,
  summary: SpecificHeatSummary
): boolean {
  return (
    readingsCount >= MIN_READINGS_FOR_SPECIFIC_HEAT &&
    summary.distinctMassCount >= MIN_READINGS_FOR_SPECIFIC_HEAT &&
    summary.meanSpecificHeatJPerKgK !== null &&
    summary.meanSpecificHeatJPerKgK > 0
  );
}

/** Formats specific heat cleanly in SI units J/(kg·K) */
export function formatSpecificHeatSI(val: number): string {
  return `${val.toFixed(1)} J/(kg·K)`;
}

/** Converts J/(kg·K) to CGS cal/(g·°C) for helpful reference */
export function toCalPerGC(valJPerKgK: number): number {
  return valJPerKgK / WATER_SPECIFIC_HEAT_J_PER_KG_K;
}
