/** Standard temperature coefficient of resistance of pure platinum: ~0.00385 °C⁻¹. */
export const STANDARD_PLATINUM_ALPHA = 0.00385;

/** Reference ice-point resistance R₀ of the laboratory platinum coil (Ω). */
export const TRUE_ICE_RESISTANCE_OHM = 10.0;

/** Hidden true temperature of the Unknown Bath (°C) — never displayed before measurement. */
export const UNKNOWN_BATH_TRUE_TEMP_C = 62.5;

/** Callendar–Griffiths bridge wire length (cm). */
export const BRIDGE_WIRE_LENGTH_CM = 100.0;

/** Bridge wire midpoint (cm) where left and right wire segments are equal. */
export const BRIDGE_WIRE_MID_CM = 50.0;

/** Resistance per unit length ρ of the calibrated bridge wire (Ω/cm). */
export const BRIDGE_WIRE_RHO_OHM_PER_CM = 0.02;

/** Low bridge excitation current (mA) used to avoid Joule self-heating of the Pt coil. */
export const BRIDGE_CURRENT_MA = 5.0;

/** Maximum allowed galvanometer deflection (divisions) to consider the bridge balanced. */
export const BALANCE_DEFLECTION_TOLERANCE = 0.35;

/** Disclosed realistic bridge null & resistance box reading jitter (±Ω). */
export const RESISTANCE_JITTER_OHM = 0.008;

export const RESISTANCE_BOX_LIMITS = {
  min: 9.0,
  max: 16.0,
  step: 1.0,
  default: 10.0,
} as const;

export const RESISTANCE_BOX_PRESETS = [9, 10, 11, 12, 13, 14, 15, 16] as const;

export const KNOWN_BATH_TEMP_LIMITS = {
  min: 0,
  max: 120,
  step: 5,
  default: 0,
} as const;

export const KNOWN_BATH_PRESETS = [0, 25, 50, 75, 100] as const;

export type BathMode = 'known' | 'unknown';

export interface BridgeState {
  bathMode: BathMode;
  /** True coil resistance R_t at the active bath temperature (Ω) */
  trueResistanceOhm: number;
  /** Resistance corresponding to current box R and jockey position l: R_box + 2ρ(l - 50) */
  bridgeResistanceOhm: number;
  /** Exact null jockey position l_null (cm) for the current R_box (may lie outside 0..100) */
  exactNullPosCm: number;
  /** Whether the null point lies on the 100 cm bridge wire (2..98 cm) */
  isNullInRange: boolean;
  /** Resistance mismatch (bridgeResistanceOhm - trueResistanceOhm) in Ω */
  deltaResistanceOhm: number;
  /** Galvanometer needle deflection in divisions (−10..+10; 0 = exact null) */
  galvanometerDiv: number;
  /** True when the bridge is balanced within the null tolerance */
  isBalanced: boolean;
}

export interface PlatinumReading {
  id: string;
  index: number;
  /** 'known' (ice/water/steam bath with known t) or 'unknown' (unknown bath) */
  bathMode: BathMode;
  /** Human-readable bath label (e.g., "Ice Point (0°C)", "Steam Point (100°C)", "Unknown Bath") */
  bathLabel: string;
  /** Known bath temperature in °C, or null when measuring the Unknown Bath */
  knownTempC: number | null;
  /** Resistance box setting R_box (Ω) */
  boxResistanceOhm: number;
  /** Null jockey position l on the 100 cm bridge wire (cm) */
  jockeyPosCm: number;
  /** Measured platinum resistance R_t = R_box + 2ρ(l − 50) in Ω */
  measuredResistanceOhm: number;
}

export interface PlatinumValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface PlatinumSummary {
  /** Standard temperature coefficient α₀ of pure platinum (used ONLY when resultUnlocked) */
  standardAlpha: number;
  /** Measured ice-point resistance R₀ (mean of 0°C readings if present) */
  measuredR0: number | null;
  /** Measured steam-point resistance R₁₀₀ (mean of 100°C readings if present) */
  measuredR100: number | null;
  /** Measured unknown-bath resistance R_t (mean of unknown bath readings if present) */
  measuredUnknownR: number | null;
  /** Linear regression slope m = dR/dt (Ω/°C) across known-temperature readings */
  slopeOhmPerC: number | null;
  /** Linear regression intercept R₀_fit (Ω) at t = 0°C */
  interceptR0: number | null;
  /** Reference R₀ used for α = slope / R₀ (measured R₀ if recorded, else fitted intercept) */
  effectiveR0: number | null;
  /** Temperature coefficient α = slope / R₀ (°C⁻¹) */
  alphaPerC: number | null;
  /** Unknown bath temperature t = 100·(R_t − R₀)/(R₁₀₀ − R₀) (or from linear fit if R₁₀₀ not recorded) */
  unknownTempC: number | null;
  /** True if unknownTempC was calculated directly from recorded R₀ and R₁₀₀ */
  usedDirectFixedPoints: boolean;
  /** Percentage error of measured α against standard α₀ = 0.00385 °C⁻¹ */
  percentErrorAlpha: number | null;
  /** Number of distinct known bath temperatures recorded */
  distinctKnownTempCount: number;
  /** Count of known-temperature readings */
  knownReadingsCount: number;
  /** Count of unknown-bath readings */
  unknownReadingsCount: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes true platinum coil resistance at temperature t (°C):
 *   R(t) = R₀ · (1 + α · t)
 */
export function calculatePlatinumResistance(
  tempC: number,
  r0Ohm: number = TRUE_ICE_RESISTANCE_OHM,
  alphaPerC: number = STANDARD_PLATINUM_ALPHA
): number {
  return r0Ohm * (1 + alphaPerC * tempC);
}

/**
 * Computes the platinum resistance temperature t_p (°C) from R₀, R₁₀₀, and R_t:
 *   t = 100 · (R_t − R₀) / (R₁₀₀ − R₀)
 */
export function calculatePlatinumTempFromFixedPoints(
  rtOhm: number,
  r0Ohm: number,
  r100Ohm: number
): number | null {
  const span = r100Ohm - r0Ohm;
  if (!Number.isFinite(span) || span <= 0.01) return null;
  return (100 * (rtOhm - r0Ohm)) / span;
}

/**
 * Computes Callendar & Griffiths bridge reading from box setting R_box and jockey position l (cm):
 *   R_bridge = R_box + 2·ρ·(l − 50)
 */
export function calculateBridgeResistance(
  boxResistanceOhm: number,
  jockeyPosCm: number,
  rhoOhmPerCm: number = BRIDGE_WIRE_RHO_OHM_PER_CM
): number {
  return boxResistanceOhm + 2 * rhoOhmPerCm * (jockeyPosCm - BRIDGE_WIRE_MID_CM);
}

/**
 * Computes the ideal jockey position l_null (cm) that balances a coil resistance R_t
 * for a given resistance box value R_box:
 *   l_null = 50 + (R_t − R_box) / (2·ρ)
 */
export function calculateNullJockeyPos(
  trueResistanceOhm: number,
  boxResistanceOhm: number,
  rhoOhmPerCm: number = BRIDGE_WIRE_RHO_OHM_PER_CM
): number {
  return BRIDGE_WIRE_MID_CM + (trueResistanceOhm - boxResistanceOhm) / (2 * rhoOhmPerCm);
}

/**
 * Suggests the best integer resistance box setting R_box so that the null point
 * falls close to the centre (50 cm) of the Callendar–Griffiths bridge wire.
 */
export function getRecommendedBoxResistance(trueResistanceOhm: number): number {
  return clamp(
    Math.round(trueResistanceOhm),
    RESISTANCE_BOX_LIMITS.min,
    RESISTANCE_BOX_LIMITS.max
  );
}

/**
 * Evaluates live Callendar & Griffiths bridge balance and galvanometer deflection.
 */
export function evaluateBridgeState(
  bathMode: BathMode,
  knownTempC: number,
  boxResistanceOhm: number,
  jockeyPosCm: number
): BridgeState {
  const effectiveTempC = bathMode === 'unknown' ? UNKNOWN_BATH_TRUE_TEMP_C : knownTempC;
  const trueResistanceOhm = calculatePlatinumResistance(effectiveTempC);
  const bridgeResistanceOhm = calculateBridgeResistance(boxResistanceOhm, jockeyPosCm);
  const exactNullPosCm = calculateNullJockeyPos(trueResistanceOhm, boxResistanceOhm);
  const isNullInRange = exactNullPosCm >= 2 && exactNullPosCm <= 98;

  const deltaResistanceOhm = bridgeResistanceOhm - trueResistanceOhm;
  // Sensitive centre-zero galvanometer: 0.02 Ω imbalance -> ~0.32 div, saturates at ±10 div
  const rawDiv = deltaResistanceOhm * 16.0;
  const galvanometerDiv = clamp(rawDiv, -10, 10);
  const isBalanced = Math.abs(galvanometerDiv) <= BALANCE_DEFLECTION_TOLERANCE;

  return {
    bathMode,
    trueResistanceOhm,
    bridgeResistanceOhm,
    exactNullPosCm,
    isNullInRange,
    deltaResistanceOhm,
    galvanometerDiv,
    isBalanced,
  };
}

export function formatBathLabel(bathMode: BathMode, knownTempC: number | null): string {
  if (bathMode === 'unknown' || knownTempC === null) {
    return 'Unknown Bath';
  }
  if (Math.abs(knownTempC) < 0.05) return 'Ice Point (0°C)';
  if (Math.abs(knownTempC - 100) < 0.05) return 'Steam Point (100°C)';
  return `Bath (${roundTo(knownTempC, 1)}°C)`;
}

/**
 * Validates a Callendar–Griffiths reading before adding it to the table:
 * - Blocks unbalanced bridge readings (non-zero galvanometer deflection).
 * - Blocks out-of-range jockey positions.
 * - Warns (while allowing) on duplicate bath temperatures or repeated unknown-bath trials.
 */
export function validatePlatinumReading(
  bathMode: BathMode,
  knownTempC: number,
  bridge: BridgeState,
  existingReadings: PlatinumReading[]
): PlatinumValidationResult {
  if (!bridge.isNullInRange) {
    return {
      allowed: false,
      warning:
        'Invalid reading: The balance point lies outside the 100 cm bridge wire for this resistance box setting. Change Resistance Box R so the galvanometer crosses zero near the middle of the wire.',
      isDuplicate: false,
    };
  }

  if (!bridge.isBalanced) {
    const dir = bridge.galvanometerDiv > 0 ? 'left (smaller l)' : 'right (larger l)';
    return {
      allowed: false,
      warning: `Invalid reading: The Callendar–Griffiths bridge is not balanced (galvanometer reads ${bridge.galvanometerDiv >= 0 ? '+' : ''}${bridge.galvanometerDiv.toFixed(2)} div). Slide the jockey ${dir} until the galvanometer shows zero deflection.`,
      isDuplicate: false,
    };
  }

  const isDuplicate =
    bathMode === 'unknown'
      ? existingReadings.some((r) => r.bathMode === 'unknown')
      : existingReadings.some(
          (r) =>
            r.bathMode === 'known' &&
            r.knownTempC !== null &&
            Math.abs(r.knownTempC - knownTempC) < 1.5
        );

  if (isDuplicate) {
    const duplicateMsg =
      bathMode === 'unknown'
        ? 'Duplicate reading refused: An Unknown Bath reading is already recorded. Switch to a different known bath temperature (such as 0°C, 50°C, or 100°C).'
        : `Duplicate reading refused: A reading near ${roundTo(knownTempC, 1)}°C is already recorded. Select a different bath temperature (e.g., 0°C Ice Point, 50°C, 100°C Steam Point, or the Unknown Bath).`;
    return {
      allowed: false,
      warning: duplicateMsg,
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
 * Creates a recorded Platinum Resistance Thermometer reading with disclosed
 * minor bridge-null scatter (±0.008 Ω).
 */
export function createPlatinumReading(
  id: string,
  index: number,
  bathMode: BathMode,
  knownTempC: number,
  boxResistanceOhm: number,
  jockeyPosCm: number,
  rng: () => number = Math.random
): PlatinumReading {
  const effectiveTempC = bathMode === 'unknown' ? UNKNOWN_BATH_TRUE_TEMP_C : knownTempC;
  const trueR = calculatePlatinumResistance(effectiveTempC);
  const jitterOhm = (rng() * 2 - 1) * RESISTANCE_JITTER_OHM;
  const measuredR = roundTo(trueR + jitterOhm, 3);
  const recordedJockey = roundTo(
    clamp(calculateNullJockeyPos(measuredR, boxResistanceOhm), 0, BRIDGE_WIRE_LENGTH_CM),
    2
  );

  return {
    id,
    index,
    bathMode,
    bathLabel: formatBathLabel(bathMode, bathMode === 'known' ? knownTempC : null),
    knownTempC: bathMode === 'known' ? roundTo(knownTempC, 1) : null,
    boxResistanceOhm: roundTo(boxResistanceOhm, 1),
    jockeyPosCm: recordedJockey,
    measuredResistanceOhm: measuredR,
  };
}

/**
 * Summarizes recorded readings:
 * - Linear least-squares regression of R vs t across known-temperature readings:
 *     R(t) = R₀_fit + slope · t
 * - Temperature coefficient α = slope / R₀ (using measured R₀ at 0°C when present,
 *   otherwise intercept R₀_fit)
 * - Unknown bath temperature t = 100 · (R_t − R₀) / (R₁₀₀ − R₀) when both R₀ and R₁₀₀
 *   are measured, or (R_t − R₀_fit) / slope otherwise
 * - Percentage error of α against standard platinum α₀ = 0.00385 °C⁻¹
 */
export function computePlatinumSummary(readings: PlatinumReading[]): PlatinumSummary {
  const known = readings.filter(
    (r): r is PlatinumReading & { knownTempC: number } =>
      r.bathMode === 'known' && r.knownTempC !== null
  );
  const unknown = readings.filter((r) => r.bathMode === 'unknown');

  const distinctKnownTemps = new Set(known.map((r) => Math.round(r.knownTempC)));
  const distinctKnownTempCount = distinctKnownTemps.size;

  const iceReadings = known.filter((r) => Math.abs(r.knownTempC) < 0.5);
  const steamReadings = known.filter((r) => Math.abs(r.knownTempC - 100) < 0.5);

  const measuredR0 =
    iceReadings.length > 0
      ? iceReadings.reduce((s, r) => s + r.measuredResistanceOhm, 0) / iceReadings.length
      : null;

  const measuredR100 =
    steamReadings.length > 0
      ? steamReadings.reduce((s, r) => s + r.measuredResistanceOhm, 0) / steamReadings.length
      : null;

  const measuredUnknownR =
    unknown.length > 0
      ? unknown.reduce((s, r) => s + r.measuredResistanceOhm, 0) / unknown.length
      : null;

  let slopeOhmPerC: number | null = null;
  let interceptR0: number | null = null;

  if (known.length >= 2 && distinctKnownTempCount >= 2) {
    const n = known.length;
    const meanT = known.reduce((s, r) => s + r.knownTempC, 0) / n;
    const meanR = known.reduce((s, r) => s + r.measuredResistanceOhm, 0) / n;
    let num = 0;
    let den = 0;
    for (const r of known) {
      const dt = r.knownTempC - meanT;
      num += dt * (r.measuredResistanceOhm - meanR);
      den += dt * dt;
    }
    if (den > 1e-9) {
      slopeOhmPerC = num / den;
      interceptR0 = meanR - slopeOhmPerC * meanT;
    }
  }

  const effectiveR0 = measuredR0 ?? interceptR0;
  const alphaPerC =
    slopeOhmPerC !== null && effectiveR0 !== null && effectiveR0 > 0.1
      ? slopeOhmPerC / effectiveR0
      : null;

  let unknownTempC: number | null = null;
  let usedDirectFixedPoints = false;

  if (measuredUnknownR !== null) {
    if (measuredR0 !== null && measuredR100 !== null && measuredR100 > measuredR0) {
      unknownTempC = calculatePlatinumTempFromFixedPoints(
        measuredUnknownR,
        measuredR0,
        measuredR100
      );
      usedDirectFixedPoints = true;
    } else if (
      slopeOhmPerC !== null &&
      interceptR0 !== null &&
      Math.abs(slopeOhmPerC) > 1e-6
    ) {
      unknownTempC = (measuredUnknownR - interceptR0) / slopeOhmPerC;
    }
  }

  const percentErrorAlpha =
    alphaPerC !== null
      ? (Math.abs(alphaPerC - STANDARD_PLATINUM_ALPHA) / STANDARD_PLATINUM_ALPHA) * 100
      : null;

  return {
    standardAlpha: STANDARD_PLATINUM_ALPHA,
    measuredR0,
    measuredR100,
    measuredUnknownR,
    slopeOhmPerC,
    interceptR0,
    effectiveR0,
    alphaPerC,
    unknownTempC,
    usedDirectFixedPoints,
    percentErrorAlpha,
    distinctKnownTempCount,
    knownReadingsCount: known.length,
    unknownReadingsCount: unknown.length,
  };
}

export function formatAlpha(alphaPerC: number): string {
  if (!Number.isFinite(alphaPerC) || alphaPerC <= 0) return '—';
  return `${alphaPerC.toFixed(5)} °C⁻¹`;
}

export function formatResistance(ohm: number): string {
  if (!Number.isFinite(ohm) || ohm <= 0) return '—';
  return `${ohm.toFixed(3)} Ω`;
}
