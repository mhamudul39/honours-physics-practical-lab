/** Storage schema/model version for Copper–Constantan (Type T) thermo-emf physics. */
export const THERMO_EMF_MODEL_VERSION = 'cu-const-v2';

/** Standard Copper–Constantan (Type T) linear Seebeck coefficient a₀ at 0°C (mV/°C = 38.8 μV/°C). */
export const STANDARD_SEEBECK_A_MV_PER_C = 0.0388;

/** Standard Copper–Constantan (Type T) quadratic coefficient b₀ (mV/°C² = 0.038 μV/°C²). */
export const STANDARD_SEEBECK_B_MV_PER_C2 = 0.000038;

/** Reference temperature (°C) at which tangent Seebeck coefficient S = dE/dt is evaluated. */
export const SEEBECK_REF_TEMP_C = 100;

/** Standard Copper–Constantan Seebeck coefficient S₀ = a₀ + 2·b₀·100 at 100°C in μV/°C (46.4 μV/°C). */
export const STANDARD_SEEBECK_AT_100_UV_PER_C =
  (STANDARD_SEEBECK_A_MV_PER_C + 2 * STANDARD_SEEBECK_B_MV_PER_C2 * SEEBECK_REF_TEMP_C) * 1000;

/** Cold junction ice-bath reference temperature (°C). */
export const ICE_BATH_TEMP_C = 0.0;

/** Room-air cold junction temperature (°C) when ice bath is mistakenly removed. */
export const ROOM_AIR_TEMP_C = 25.0;

/** Potentiometer wire length (cm) and potential gradient k (mV/cm) covering 0..16 mV cleanly. */
export const POTENTIOMETER_LENGTH_CM = 100.0;
export const POTENTIOMETER_GRADIENT_MV_PER_CM = 0.16;

/** Maximum galvanometer deflection (divisions) allowed for potentiometer null balance. */
export const POT_NULL_TOLERANCE_DIV = 0.35;

/** Disclosed small realistic millivoltmeter / potentiometer measurement scatter (±mV). */
export const EMF_JITTER_MV = 0.04;

export const HOT_TEMP_LIMITS_C = {
  min: 0,
  max: 300,
  step: 5,
  default: 0,
} as const;

export const HOT_TEMP_PRESETS_C = [0, 50, 100, 150, 200, 250, 300] as const;

export type InstrumentMode = 'millivoltmeter' | 'potentiometer';

export interface ThermocoupleState {
  hotTempC: number;
  coldTempC: number;
  coldJunctionInIce: boolean;
  /** True net thermo-emf E(t_hot) - E(t_cold) in mV */
  trueEmfMv: number;
  /** Potentiometer setting voltage k·l in mV */
  potVoltageMv: number;
  /** Exact null jockey length l_null = trueEmfMv / k (cm) */
  exactNullCm: number;
  /** Galvanometer deflection (−10..+10 div) in potentiometer mode; 0 in millivoltmeter mode */
  galvanometerDiv: number;
  /** True when potentiometer is balanced (or always true in direct millivoltmeter mode) */
  isPotBalanced: boolean;
}

export interface ThermoEmfReading {
  id: string;
  index: number;
  /** Hot junction temperature t (°C) */
  hotTempC: number;
  /** Cold junction temperature t_c (°C, 0.0°C in ice) */
  coldTempC: number;
  /** Instrument mode used to record the reading */
  instrumentMode: InstrumentMode;
  /** Potentiometer balance length l (cm), or null when measured directly by millivoltmeter */
  balanceLengthCm: number | null;
  /** Measured thermo-emf E (mV) */
  measuredEmfMv: number;
  /** Secant thermoelectric power E / t (μV/°C) */
  secantSeebeckUvPerC: number;
  modelVersion?: string;
}

export interface ThermoEmfValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface ThermoEmfSummary {
  /** Standard Copper–Constantan Seebeck coefficient at 100°C in μV/°C (used ONLY when resultUnlocked) */
  standardSeebeck100UvPerC: number;
  /** Standard linear coefficient a₀ in μV/°C (used ONLY when resultUnlocked) */
  standardAUvPerC: number;
  /** Fitted linear coefficient a in mV/°C from E = a·t + b·t² */
  fittedAMvPerC: number | null;
  /** Fitted quadratic coefficient b in mV/°C² from E = a·t + b·t² */
  fittedBMvPerC2: number | null;
  /** Fitted linear coefficient a in μV/°C (= Seebeck coefficient at 0°C) */
  fittedAUvPerC: number | null;
  /** Fitted quadratic coefficient b in μV/°C² */
  fittedBUvPerC2: number | null;
  /** Seebeck coefficient S = dE/dt = a + 2·b·t evaluated at t = 100°C in μV/°C */
  seebeckAt100UvPerC: number | null;
  /** Percentage error of measured S(100°C) against standard Copper–Constantan 46.4 μV/°C */
  percentErrorSeebeck: number | null;
  /** Number of distinct hot junction temperatures recorded */
  distinctTempCount: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes Copper–Constantan thermo-emf E(t) relative to 0°C (mV):
 *   E(t) = a·t + b·t²
 */
export function calculateThermoEmfMv(
  tempC: number,
  aMvPerC: number = STANDARD_SEEBECK_A_MV_PER_C,
  bMvPerC2: number = STANDARD_SEEBECK_B_MV_PER_C2
): number {
  if (tempC <= 0) return 0;
  return aMvPerC * tempC + bMvPerC2 * tempC * tempC;
}

/**
 * Computes Seebeck coefficient (thermoelectric power) S(t) = dE/dt = a + 2·b·t in μV/°C.
 */
export function calculateSeebeckUvPerC(
  tempC: number,
  aMvPerC: number = STANDARD_SEEBECK_A_MV_PER_C,
  bMvPerC2: number = STANDARD_SEEBECK_B_MV_PER_C2
): number {
  return (aMvPerC + 2 * bMvPerC2 * tempC) * 1000;
}

/**
 * Evaluates live thermocouple emf and potentiometer null state.
 */
export function evaluateThermocoupleState(
  hotTempC: number,
  coldJunctionInIce: boolean,
  instrumentMode: InstrumentMode,
  jockeyPosCm: number
): ThermocoupleState {
  const coldTempC = coldJunctionInIce ? ICE_BATH_TEMP_C : ROOM_AIR_TEMP_C;
  const eHot = calculateThermoEmfMv(hotTempC);
  const eCold = calculateThermoEmfMv(coldTempC);
  const trueEmfMv = Math.max(0, eHot - eCold);

  const potVoltageMv = POTENTIOMETER_GRADIENT_MV_PER_CM * jockeyPosCm;
  const exactNullCm = clamp(
    trueEmfMv / POTENTIOMETER_GRADIENT_MV_PER_CM,
    0,
    POTENTIOMETER_LENGTH_CM
  );

  const deltaMv = potVoltageMv - trueEmfMv;
  // 0.08 mV mismatch -> ~0.32 div; saturates cleanly at ±10 div
  const galvanometerDiv =
    instrumentMode === 'potentiometer' ? clamp(deltaMv * 4.0, -10, 10) : 0;
  const isPotBalanced =
    instrumentMode === 'millivoltmeter' ||
    Math.abs(galvanometerDiv) <= POT_NULL_TOLERANCE_DIV;

  return {
    hotTempC,
    coldTempC,
    coldJunctionInIce,
    trueEmfMv,
    potVoltageMv,
    exactNullCm,
    galvanometerDiv,
    isPotBalanced,
  };
}

/**
 * Validates a thermocouple reading before recording:
 * - Blocks when cold junction is NOT kept in ice at 0°C.
 * - Blocks when hot junction temperature is 0°C (zero ΔT and E = 0 mV).
 * - Blocks unbalanced potentiometer readings.
 * - Warns (while allowing) on duplicate hot junction temperatures.
 */
export function validateThermoEmfReading(
  state: ThermocoupleState,
  instrumentMode: InstrumentMode,
  existingReadings: ThermoEmfReading[]
): ThermoEmfValidationResult {
  if (!state.coldJunctionInIce) {
    return {
      allowed: false,
      warning:
        'Invalid reading: Cold junction is not in the ice bath (0°C). Immerse the cold junction in melting crushed ice at 0°C so thermo-emf E = a·t + b·t² has a true 0°C reference.',
      isDuplicate: false,
    };
  }

  if (state.hotTempC <= 0) {
    return {
      allowed: false,
      warning:
        'Invalid reading: Hot junction is at 0°C (same temperature as the ice bath, so E = 0.00 mV). Heat the hot junction above 0°C (such as 50°C to 300°C) before adding a reading.',
      isDuplicate: false,
    };
  }

  if (instrumentMode === 'potentiometer' && !state.isPotBalanced) {
    const dir = state.galvanometerDiv > 0 ? 'left (smaller l)' : 'right (larger l)';
    return {
      allowed: false,
      warning: `Invalid reading: The potentiometer is not balanced (galvanometer reads ${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(2)} div). Slide the jockey ${dir} until the galvanometer reads zero.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) => Math.abs(r.hotTempC - state.hotTempC) < 5
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A reading near ${state.hotTempC.toFixed(0)}°C is already recorded. Change the hot junction temperature to a different value (50°C–300°C) before adding another reading.`,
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
 * Creates a recorded thermocouple reading with disclosed minor measurement scatter (±0.04 mV).
 */
export function createThermoEmfReading(
  id: string,
  index: number,
  hotTempC: number,
  instrumentMode: InstrumentMode,
  rng: () => number = Math.random
): ThermoEmfReading {
  const trueEmf = calculateThermoEmfMv(hotTempC);
  const jitterMv = (rng() * 2 - 1) * EMF_JITTER_MV;
  const measuredEmfMv = roundTo(Math.max(0.01, trueEmf + jitterMv), 3);
  const balanceLengthCm =
    instrumentMode === 'potentiometer'
      ? roundTo(
          clamp(measuredEmfMv / POTENTIOMETER_GRADIENT_MV_PER_CM, 0, POTENTIOMETER_LENGTH_CM),
          2
        )
      : null;
  const secantSeebeckUvPerC =
    hotTempC > 0 ? roundTo((measuredEmfMv / hotTempC) * 1000, 2) : 0;

  return {
    id,
    index,
    hotTempC: roundTo(hotTempC, 1),
    coldTempC: ICE_BATH_TEMP_C,
    instrumentMode,
    balanceLengthCm,
    measuredEmfMv,
    secantSeebeckUvPerC,
    modelVersion: THERMO_EMF_MODEL_VERSION,
  };
}

/**
 * Checks whether a single saved reading is physically compatible with the
 * Copper–Constantan (Type T) thermo-emf model E(t) = 0.0388t + 0.000038t² mV.
 * Rejects unversioned/stale readings or values outside ±0.35 mV of the model curve.
 */
export function isThermoEmfReadingCompatible(
  reading: Partial<ThermoEmfReading> | null | undefined
): boolean {
  if (!reading || typeof reading !== 'object') return false;
  if (reading.modelVersion !== THERMO_EMF_MODEL_VERSION) return false;
  if (
    typeof reading.hotTempC !== 'number' ||
    !Number.isFinite(reading.hotTempC) ||
    reading.hotTempC < 0 ||
    reading.hotTempC > HOT_TEMP_LIMITS_C.max
  ) {
    return false;
  }
  if (
    typeof reading.measuredEmfMv !== 'number' ||
    !Number.isFinite(reading.measuredEmfMv) ||
    reading.measuredEmfMv < 0
  ) {
    return false;
  }
  const coldT =
    typeof reading.coldTempC === 'number' && Number.isFinite(reading.coldTempC)
      ? reading.coldTempC
      : ICE_BATH_TEMP_C;
  const expectedMv = Math.max(
    0,
    calculateThermoEmfMv(reading.hotTempC) - calculateThermoEmfMv(coldT)
  );
  return Math.abs(reading.measuredEmfMv - expectedMv) <= 0.35;
}

/**
 * Returns true if stored readings & stored envelope version match the current Copper–Constantan model.
 */
export function areStoredThermoEmfReadingsCompatible(
  readings: ThermoEmfReading[],
  storedModelVersion?: unknown
): boolean {
  if (readings.length === 0) return true;
  if (storedModelVersion !== THERMO_EMF_MODEL_VERSION) return false;
  return readings.every((r) => isThermoEmfReadingCompatible(r));
}

/**
 * Fits E(t) = a·t + b·t² via ordinary least squares through the origin (0, 0),
 * computes the Seebeck coefficient S(100°C) = dE/dt = a + 2·b·100 from the curve slope,
 * and computes percentage error against standard Copper–Constantan (46.4 μV/°C at 100°C).
 */
export function computeThermoEmfSummary(
  readings: ThermoEmfReading[]
): ThermoEmfSummary {
  const distinctTemps = new Set(readings.map((r) => Math.round(r.hotTempC)));
  const distinctTempCount = distinctTemps.size;

  if (readings.length < 2 || distinctTempCount < 2) {
    return {
      standardSeebeck100UvPerC: STANDARD_SEEBECK_AT_100_UV_PER_C,
      standardAUvPerC: STANDARD_SEEBECK_A_MV_PER_C * 1000,
      fittedAMvPerC: null,
      fittedBMvPerC2: null,
      fittedAUvPerC: null,
      fittedBUvPerC2: null,
      seebeckAt100UvPerC: null,
      percentErrorSeebeck: null,
      distinctTempCount,
    };
  }

  let s2 = 0;
  let s3 = 0;
  let s4 = 0;
  let y1 = 0;
  let y2 = 0;

  for (const r of readings) {
    const t = r.hotTempC;
    const t2 = t * t;
    s2 += t2;
    s3 += t2 * t;
    s4 += t2 * t2;
    y1 += t * r.measuredEmfMv;
    y2 += t2 * r.measuredEmfMv;
  }

  const det = s2 * s4 - s3 * s3;
  if (Math.abs(det) < 1e-12) {
    return {
      standardSeebeck100UvPerC: STANDARD_SEEBECK_AT_100_UV_PER_C,
      standardAUvPerC: STANDARD_SEEBECK_A_MV_PER_C * 1000,
      fittedAMvPerC: null,
      fittedBMvPerC2: null,
      fittedAUvPerC: null,
      fittedBUvPerC2: null,
      seebeckAt100UvPerC: null,
      percentErrorSeebeck: null,
      distinctTempCount,
    };
  }

  const fittedAMvPerC = (s4 * y1 - s3 * y2) / det;
  const fittedBMvPerC2 = (s2 * y2 - s3 * y1) / det;
  const fittedAUvPerC = fittedAMvPerC * 1000;
  const fittedBUvPerC2 = fittedBMvPerC2 * 1000;
  const seebeckAt100UvPerC = calculateSeebeckUvPerC(
    SEEBECK_REF_TEMP_C,
    fittedAMvPerC,
    fittedBMvPerC2
  );
  const percentErrorSeebeck =
    (Math.abs(seebeckAt100UvPerC - STANDARD_SEEBECK_AT_100_UV_PER_C) /
      STANDARD_SEEBECK_AT_100_UV_PER_C) *
    100;

  return {
    standardSeebeck100UvPerC: STANDARD_SEEBECK_AT_100_UV_PER_C,
    standardAUvPerC: STANDARD_SEEBECK_A_MV_PER_C * 1000,
    fittedAMvPerC,
    fittedBMvPerC2,
    fittedAUvPerC,
    fittedBUvPerC2,
    seebeckAt100UvPerC,
    percentErrorSeebeck,
    distinctTempCount,
  };
}

export function formatSeebeck(uvPerC: number): string {
  if (!Number.isFinite(uvPerC)) return '—';
  return `${uvPerC.toFixed(2)} μV/°C`;
}

export function formatEmfMv(mv: number): string {
  if (!Number.isFinite(mv)) return '—';
  return `${mv.toFixed(3)} mV`;
}
