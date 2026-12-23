/**
 * Physics engine for Coefficient of Linear Expansion (Steam Jacket + Micrometer / Spherometer).
 *
 * Governing relation:
 *   ΔL = α · L₀ · ΔT
 *   α  = ΔL / (L₀ · ΔT) = slope(ΔL vs ΔT) / L₀
 *
 * Standard linear expansion coefficients (per °C):
 *   Copper    : 17 × 10⁻⁶ /°C
 *   Brass     : 19 × 10⁻⁶ /°C
 *   Iron      : 12 × 10⁻⁶ /°C
 *   Aluminium : 23 × 10⁻⁶ /°C
 */

export type MetalMaterialId = 'copper' | 'brass' | 'iron' | 'aluminium';

export type ExpansionInstrumentMode = 'micrometer' | 'spherometer';

export interface MetalMaterialSpec {
  id: MetalMaterialId;
  name: string;
  symbol: string;
  /** Standard coefficient of linear expansion α₀ in °C⁻¹ */
  standardAlphaPerC: number;
  /** Standard α₀ expressed in 10⁻⁶ /°C */
  standardAlphaMicroPerC: number;
  /** Primary bar color for SVG visualization */
  barColor: string;
  /** Highlight stroke color for SVG visualization */
  barHighlight: string;
}

export const METAL_MATERIALS: Record<MetalMaterialId, MetalMaterialSpec> = {
  copper: {
    id: 'copper',
    name: 'Copper',
    symbol: 'Cu',
    standardAlphaPerC: 17e-6,
    standardAlphaMicroPerC: 17,
    barColor: '#d97706',
    barHighlight: '#fbbf24',
  },
  brass: {
    id: 'brass',
    name: 'Brass',
    symbol: 'Cu–Zn',
    standardAlphaPerC: 19e-6,
    standardAlphaMicroPerC: 19,
    barColor: '#ca8a04',
    barHighlight: '#fde047',
  },
  iron: {
    id: 'iron',
    name: 'Iron',
    symbol: 'Fe',
    standardAlphaPerC: 12e-6,
    standardAlphaMicroPerC: 12,
    barColor: '#64748b',
    barHighlight: '#cbd5e1',
  },
  aluminium: {
    id: 'aluminium',
    name: 'Aluminium',
    symbol: 'Al',
    standardAlphaPerC: 23e-6,
    standardAlphaMicroPerC: 23,
    barColor: '#94a3b8',
    barHighlight: '#f1f5f9',
  },
};

export const METAL_MATERIAL_LIST: MetalMaterialSpec[] = [
  METAL_MATERIALS.copper,
  METAL_MATERIALS.brass,
  METAL_MATERIALS.iron,
  METAL_MATERIALS.aluminium,
];

/** Base room temperature T₁ (°C) before steam heating */
export const ROOM_TEMP_C = 25;

/** Rod length L₀ limits in cm */
export const ROD_LENGTH_LIMITS_CM = {
  min: 40,
  max: 100,
  step: 5,
  default: 100,
} as const;

export const ROD_LENGTH_PRESETS_CM = [50, 75, 100] as const;

/** Temperature rise ΔT limits in °C (T₂ = 25°C to 100°C) */
export const DELTA_T_LIMITS_C = {
  min: 0,
  max: 75,
  step: 1,
  default: 30,
} as const;

export const DELTA_T_PRESETS_C = [0, 15, 30, 45, 60, 75] as const;

/** Micrometer / Spherometer travel range and least count (mm) */
export const SCREW_LIMITS_MM = {
  min: 0,
  max: 2.0,
  leastCount: 0.01,
  contactTolerance: 0.025,
} as const;

/** Realistic reading jitter (±mm) representing 0.01 mm LC + thermometer parallax */
export const EXPANSION_NOISE_MM = 0.014;

/** Minimum distinct ΔT readings required before unlocking final α result */
export const MIN_READINGS_FOR_EXPANSION = 3;

export interface LinearExpansionState {
  materialId: MetalMaterialId;
  rodLengthCm: number;
  rodLengthMm: number;
  initialTempC: number;
  finalTempC: number;
  deltaTC: number;
  instrumentMode: ExpansionInstrumentMode;
  isSteadyTemp: boolean;
  /** True linear expansion ΔL in mm */
  trueExpansionMm: number;
  /** Current screw position (mm) */
  screwReadingMm: number;
  /** Screw gap = screwReadingMm - trueExpansionMm (0 = exact contact) */
  gapMm: number;
  /** 'open' if screw has not reached rod, 'contact' if touching cleanly, 'overtight' if pushed past rod */
  contactStatus: 'open' | 'contact' | 'overtight';
  /** True when screw is aligned cleanly at contact */
  isInContact: boolean;
}

export interface LinearExpansionReading {
  id: string;
  seq: number;
  materialId: MetalMaterialId;
  instrumentMode: ExpansionInstrumentMode;
  /** Initial length L₀ in cm */
  rodLengthCm: number;
  /** Initial temperature T₁ (°C) */
  initialTempC: number;
  /** Steady final temperature T₂ (°C) */
  finalTempC: number;
  /** Temperature rise ΔT = T₂ − T₁ (°C) */
  deltaTC: number;
  /** Measured expansion ΔL (mm) */
  measuredExpansionMm: number;
  /** Single-reading α = ΔL / (L₀ · ΔT) in °C⁻¹ */
  singleAlphaPerC: number;
}

export interface LinearExpansionValidation {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface LinearExpansionSummary {
  count: number;
  distinctDeltaTCount: number;
  materialId: MetalMaterialId | null;
  rodLengthCm: number | null;
  /** OLS slope m = d(ΔL)/d(ΔT) in mm/°C */
  slopeMmPerC: number | null;
  /** OLS intercept in mm */
  interceptMm: number | null;
  /** R² goodness of fit */
  rSquared: number | null;
  /** α calculated from graph slope: slopeMmPerC / (rodLengthCm * 10) in °C⁻¹ */
  alphaFromSlopePerC: number | null;
  /** Mean of individual reading α values in °C⁻¹ */
  meanAlphaPerC: number | null;
  /** Standard α₀ for the active material in °C⁻¹ */
  standardAlphaPerC: number | null;
  /** Percentage error of slope-derived α against standard α₀ */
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
 * Exact theoretical linear expansion ΔL (in mm):
 *   ΔL (mm) = α (°C⁻¹) × L₀ (mm) × ΔT (°C)
 */
export function calculateTrueExpansionMm(
  materialId: MetalMaterialId,
  rodLengthCm: number,
  deltaTC: number
): number {
  const spec = METAL_MATERIALS[materialId];
  const l0Mm = Math.max(0, rodLengthCm) * 10;
  const dT = Math.max(0, deltaTC);
  return spec.standardAlphaPerC * l0Mm * dT;
}

/**
 * Evaluates live apparatus state for steam jacket + micrometer/spherometer.
 */
export function evaluateLinearExpansionState(
  materialId: MetalMaterialId,
  rodLengthCm: number,
  deltaTC: number,
  instrumentMode: ExpansionInstrumentMode,
  isSteadyTemp: boolean,
  screwReadingMm: number
): LinearExpansionState {
  const clampedLengthCm = roundTo(
    clamp(rodLengthCm, ROD_LENGTH_LIMITS_CM.min, ROD_LENGTH_LIMITS_CM.max),
    1
  );
  const clampedDeltaT = roundTo(
    clamp(deltaTC, DELTA_T_LIMITS_C.min, DELTA_T_LIMITS_C.max),
    1
  );
  const rodLengthMm = clampedLengthCm * 10;
  const initialTempC = ROOM_TEMP_C;
  const finalTempC = roundTo(initialTempC + clampedDeltaT, 1);

  const trueExpansionMm = calculateTrueExpansionMm(
    materialId,
    clampedLengthCm,
    clampedDeltaT
  );
  const clampedScrew = roundTo(
    clamp(screwReadingMm, SCREW_LIMITS_MM.min, SCREW_LIMITS_MM.max),
    2
  );

  // Gap = screwReadingMm - trueExpansionMm.
  // In Pullinger's apparatus: screw backs off to accommodate expansion, so reading equals ΔL at contact.
  // If screwReadingMm > trueExpansionMm + tol -> open air gap (not yet touching rod).
  // If screwReadingMm < trueExpansionMm - tol -> screw pressed too far into rod (over-tightened).
  const gapMm = roundTo(clampedScrew - trueExpansionMm, 3);
  let contactStatus: 'open' | 'contact' | 'overtight';
  if (Math.abs(gapMm) <= SCREW_LIMITS_MM.contactTolerance) {
    contactStatus = 'contact';
  } else if (gapMm > SCREW_LIMITS_MM.contactTolerance) {
    contactStatus = 'open';
  } else {
    contactStatus = 'overtight';
  }

  return {
    materialId,
    rodLengthCm: clampedLengthCm,
    rodLengthMm,
    initialTempC,
    finalTempC,
    deltaTC: clampedDeltaT,
    instrumentMode,
    isSteadyTemp,
    trueExpansionMm,
    screwReadingMm: clampedScrew,
    gapMm,
    contactStatus,
    isInContact: contactStatus === 'contact',
  };
}

/**
 * Validates whether the current setup can be recorded into the observation table.
 * - Blocks ΔT <= 0°C (zero expansion gives division by zero in α = ΔL / (L₀ ΔT)).
 * - Blocks unsteady temperature (precaution: wait for steady temperature).
 * - Blocks when micrometer/spherometer screw is not cleanly touching the rod end.
 * - Blocks mixing different rod materials or initial lengths L₀ in the same ΔL vs ΔT run.
 * - Warns (but allows) duplicate ΔT readings for repeated trials.
 */
export function validateLinearExpansionReading(
  state: LinearExpansionState,
  existingReadings: LinearExpansionReading[]
): LinearExpansionValidation {
  if (state.deltaTC <= 0) {
    return {
      allowed: false,
      warning:
        'Temperature rise ΔT is 0°C (no heating yet). Pass steam or hot water so ΔT > 0°C before recording.',
      isDuplicate: false,
    };
  }

  if (!state.isSteadyTemp) {
    return {
      allowed: false,
      warning:
        'Temperature is still rising and not steady. Wait until the thermometer holds a steady reading before measuring ΔL.',
      isDuplicate: false,
    };
  }

  if (!state.isInContact) {
    const instLabel =
      state.instrumentMode === 'micrometer'
        ? 'micrometer screw'
        : 'spherometer central screw';
    const hint =
      state.contactStatus === 'open'
        ? `Turn the ${instLabel} inward (decrease reading) until the contact indicator lights up.`
        : `The ${instLabel} is over-tightened against the rod. Back it off slightly until light contact is reached.`;
    return {
      allowed: false,
      warning: `${hint} Or click "Find Contact" to align the screw tip cleanly.`,
      isDuplicate: false,
    };
  }

  if (existingReadings.length > 0) {
    const first = existingReadings[0];
    if (first.materialId !== state.materialId) {
      return {
        allowed: false,
        warning: `Your table already contains readings for ${METAL_MATERIALS[first.materialId].name}. Clear the table before switching to ${METAL_MATERIALS[state.materialId].name}.`,
        isDuplicate: false,
      };
    }
    if (Math.abs(first.rodLengthCm - state.rodLengthCm) > 0.05) {
      return {
        allowed: false,
        warning: `Existing readings use rod length L₀ = ${first.rodLengthCm.toFixed(0)} cm. Keep L₀ constant for one ΔL vs ΔT graph, or clear the table first.`,
        isDuplicate: false,
      };
    }
  }

  const duplicate = existingReadings.some(
    (r) => Math.abs(r.deltaTC - state.deltaTC) < 0.5
  );
  if (duplicate) {
    return {
      allowed: true,
      warning: `Duplicate temperature rise ΔT = ${state.deltaTC.toFixed(0)}°C recorded. For an accurate slope, include at least ${MIN_READINGS_FOR_EXPANSION} different ΔT values.`,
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
 * Creates a reading row with small realistic ±0.014 mm measurement jitter
 * (matching micrometer/spherometer 0.01 mm least count + thermometer uncertainty).
 */
export function createLinearExpansionReading(
  state: LinearExpansionState,
  seq: number,
  noiseSeed?: number
): LinearExpansionReading {
  const seed =
    noiseSeed !== undefined
      ? clamp(noiseSeed, -1, 1)
      : Math.sin(seq * 1.91 + state.deltaTC * 0.27 + state.rodLengthCm * 0.05);

  // Scale jitter softly on very small expansions so ΔL stays positive and realistic
  const maxJitter = Math.min(EXPANSION_NOISE_MM, state.trueExpansionMm * 0.025);
  const measuredExpansionMm = roundTo(
    Math.max(0.01, state.trueExpansionMm + seed * maxJitter),
    3
  );

  const singleAlphaPerC =
    measuredExpansionMm / (state.rodLengthMm * state.deltaTC);

  return {
    id: `le-${seq}-${Date.now()}`,
    seq,
    materialId: state.materialId,
    instrumentMode: state.instrumentMode,
    rodLengthCm: state.rodLengthCm,
    initialTempC: state.initialTempC,
    finalTempC: state.finalTempC,
    deltaTC: state.deltaTC,
    measuredExpansionMm,
    singleAlphaPerC,
  };
}

/**
 * Computes OLS straight-line slope of ΔL (mm) vs ΔT (°C),
 * derives α = slope / L₀, mean α, and percentage error vs standard α₀.
 */
export function computeLinearExpansionSummary(
  readings: LinearExpansionReading[]
): LinearExpansionSummary {
  const count = readings.length;
  if (count === 0) {
    return {
      count: 0,
      distinctDeltaTCount: 0,
      materialId: null,
      rodLengthCm: null,
      slopeMmPerC: null,
      interceptMm: null,
      rSquared: null,
      alphaFromSlopePerC: null,
      meanAlphaPerC: null,
      standardAlphaPerC: null,
      percentError: null,
    };
  }

  const materialId = readings[0].materialId;
  const rodLengthCm = readings[0].rodLengthCm;
  const rodLengthMm = rodLengthCm * 10;
  const standardAlphaPerC = METAL_MATERIALS[materialId].standardAlphaPerC;

  const distinctDeltaT = new Set(readings.map((r) => Math.round(r.deltaTC)));
  const distinctDeltaTCount = distinctDeltaT.size;

  const meanAlphaPerC =
    readings.reduce((acc, r) => acc + r.singleAlphaPerC, 0) / count;

  if (distinctDeltaTCount < 2) {
    return {
      count,
      distinctDeltaTCount,
      materialId,
      rodLengthCm,
      slopeMmPerC: null,
      interceptMm: null,
      rSquared: null,
      alphaFromSlopePerC: null,
      meanAlphaPerC,
      standardAlphaPerC,
      percentError: null,
    };
  }

  // Ordinary least squares linear regression: ΔL = m · ΔT + c
  const meanX = readings.reduce((s, r) => s + r.deltaTC, 0) / count;
  const meanY = readings.reduce((s, r) => s + r.measuredExpansionMm, 0) / count;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of readings) {
    const dx = r.deltaTC - meanX;
    const dy = r.measuredExpansionMm - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  if (sxx <= 1e-12) {
    return {
      count,
      distinctDeltaTCount,
      materialId,
      rodLengthCm,
      slopeMmPerC: null,
      interceptMm: null,
      rSquared: null,
      alphaFromSlopePerC: null,
      meanAlphaPerC,
      standardAlphaPerC,
      percentError: null,
    };
  }

  const slopeMmPerC = sxy / sxx;
  const interceptMm = meanY - slopeMmPerC * meanX;
  const rSquared =
    syy > 1e-12 ? Math.min(1, Math.max(0, (sxy * sxy) / (sxx * syy))) : 1;

  const alphaFromSlopePerC = slopeMmPerC / rodLengthMm;
  const percentError =
    (Math.abs(alphaFromSlopePerC - standardAlphaPerC) / standardAlphaPerC) *
    100;

  return {
    count,
    distinctDeltaTCount,
    materialId,
    rodLengthCm,
    slopeMmPerC,
    interceptMm,
    rSquared,
    alphaFromSlopePerC,
    meanAlphaPerC,
    standardAlphaPerC,
    percentError,
  };
}

/**
 * Unlocks final α result only when at least 3 readings across at least 3 distinct
 * temperature rises ΔT have been recorded with a valid positive slope.
 */
export function isLinearExpansionResultUnlocked(
  readingsCount: number,
  summary: LinearExpansionSummary
): boolean {
  return (
    readingsCount >= MIN_READINGS_FOR_EXPANSION &&
    summary.distinctDeltaTCount >= MIN_READINGS_FOR_EXPANSION &&
    summary.alphaFromSlopePerC !== null &&
    summary.alphaFromSlopePerC > 0
  );
}

/** Formats α in scientific notation as e.g. "17.0 × 10⁻⁶ /°C" */
export function formatAlphaPerC(alphaPerC: number): string {
  const micro = alphaPerC * 1e6;
  return `${micro.toFixed(2)} × 10⁻⁶ /°C`;
}

/** Formats expansion in mm to 3 decimal places */
export function formatExpansionMm(mm: number): string {
  return `${mm.toFixed(3)} mm`;
}

/** Formats temperature in °C */
export function formatTempC(tempC: number): string {
  return `${tempC.toFixed(1)}°C`;
}
