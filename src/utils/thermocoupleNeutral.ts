/**
 * Thermocouple Calibration & Neutral Temperature Physics Model
 * Authentic Copper–Iron (Cu–Fe) thermocouple parabolic Seebeck relation with cold junction at 0°C:
 *   E(t) = a·t − b·t²   (mV)
 *   dE/dt = a − 2·b·t   (vanishes at Neutral Temperature t_n = a / (2b) = 270.0°C)
 *   E(t_i) = 0          (Inversion Temperature t_i = a / b = 2·t_n = 540.0°C for t_c = 0°C)
 */

/** Storage schema/model version for authentic Copper–Iron (Cu–Fe) thermocouple physics. */
export const THERMOCOUPLE_MODEL_VERSION = 'cu-fe-v2';

/** Standard Copper–Iron linear coefficient a₀ in mV/°C (14.04 μV/°C). */
export const STANDARD_PARABOLA_A_MV_PER_C = 0.01404;

/** Standard Copper–Iron quadratic coefficient b₀ in mV/°C² (0.0260 μV/°C²). */
export const STANDARD_PARABOLA_B_MV_PER_C2 = 0.000026;

/** Standard neutral temperature t_n0 = a₀ / (2·b₀) = 270.0°C (Copper–Iron, cold junction at 0°C). */
export const STANDARD_NEUTRAL_TEMP_C =
  STANDARD_PARABOLA_A_MV_PER_C / (2 * STANDARD_PARABOLA_B_MV_PER_C2);

/** Standard inversion temperature t_i0 = 2·t_n0 = 540.0°C (cold junction at 0°C). */
export const STANDARD_INVERSION_TEMP_C = 2 * STANDARD_NEUTRAL_TEMP_C;

/** Maximum standard thermo-emf at neutral temperature (≈ 1.895 mV for Cu–Fe). */
export const STANDARD_MAX_EMF_MV =
  STANDARD_PARABOLA_A_MV_PER_C * STANDARD_NEUTRAL_TEMP_C -
  STANDARD_PARABOLA_B_MV_PER_C2 * STANDARD_NEUTRAL_TEMP_C * STANDARD_NEUTRAL_TEMP_C;

/** Cold junction reference temperature in melting crushed ice (°C). */
export const ICE_REF_TEMP_C = 0.0;

/** Cold junction temperature when mistakenly left in room air (°C). */
export const ROOM_AIR_TEMP_C = 25.0;

/** Calibrated 100 cm potentiometer wire with potential gradient k = 0.025 mV/cm (0–2.5 mV full scale). */
export const POT_WIRE_LENGTH_CM = 100.0;
export const POT_GRADIENT_MV_PER_CM = 0.025;
export const POT_NULL_TOLERANCE_DIV = 0.35;

/** Disclosed small realistic measurement scatter (±0.010 mV). */
export const NEUTRAL_EMF_JITTER_MV = 0.01;

/** Minimum readings required before unlocking Neutral & Inversion Temperature result. */
export const MIN_READINGS_FOR_NEUTRAL = 5;

export const HOT_BATH_LIMITS_C = {
  min: 0,
  max: 400,
  step: 5,
  default: 0,
} as const;

export const HOT_BATH_PRESETS_C = [
  0, 50, 100, 150, 200, 250, 300, 350, 400,
] as const;

export type CalibrationInstrumentMode = 'millivoltmeter' | 'potentiometer';

export interface NeutralThermocoupleState {
  hotTempC: number;
  coldTempC: number;
  coldJunctionInIce: boolean;
  /** True net thermo-emf E(t_hot) − E(t_cold) in mV */
  trueEmfMv: number;
  /** Potentiometer voltage k·l in mV */
  potVoltageMv: number;
  /** Exact potentiometer null length l_null = trueEmfMv / k (cm) */
  exactNullCm: number;
  /** Galvanometer deflection (−10..+10 div) in potentiometer mode; 0 in millivoltmeter mode */
  galvanometerDiv: number;
  /** True when potentiometer is balanced to null (or always true in direct millivoltmeter mode) */
  isPotBalanced: boolean;
}

export interface NeutralTempReading {
  id: string;
  index: number;
  hotTempC: number;
  coldTempC: number;
  instrumentMode: CalibrationInstrumentMode;
  balanceLengthCm: number | null;
  measuredEmfMv: number;
  modelVersion?: string;
}

export interface NeutralValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface NeutralTempSummary {
  /** Standard Copper–Iron neutral temperature 270.0°C (display ONLY after resultUnlocked) */
  standardNeutralTempC: number;
  /** Standard Copper–Iron inversion temperature 540.0°C (display ONLY after resultUnlocked) */
  standardInversionTempC: number;
  /** Fitted linear coefficient a in mV/°C from E = a·t − b·t² (null before 5 distinct readings) */
  fittedAMvPerC: number | null;
  /** Fitted quadratic magnitude b in mV/°C² (null before 5 distinct readings) */
  fittedBMvPerC2: number | null;
  /** Fitted a in μV/°C (null before 5 distinct readings) */
  fittedAUvPerC: number | null;
  /** Fitted b in μV/°C² (null before 5 distinct readings) */
  fittedBUvPerC2: number | null;
  /** Neutral temperature t_n = a / (2b) in °C */
  neutralTempC: number | null;
  /** Inversion temperature t_i = a / b = 2·t_n in °C (cold junction at 0°C) */
  inversionTempC: number | null;
  /** Maximum thermo-emf E_max = a² / (4b) at neutral temperature in mV */
  maxEmfMv: number | null;
  /** Percentage error of fitted t_n against standard 270.0°C */
  percentErrorNeutral: number | null;
  /** Count of distinct hot junction temperatures recorded */
  distinctTempCount: number;
  /** True when readings span BOTH below and strictly beyond the parabolic maximum */
  hasPointsBeyondMax: boolean;
  /** Highest hot junction temperature recorded so far (°C) */
  maxRecordedTempC: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes parabolic Copper–Iron thermocouple emf E(t) = a·t − b·t² (mV) relative to 0°C.
 */
export function calculateParabolicEmfMv(
  tempC: number,
  aMvPerC: number = STANDARD_PARABOLA_A_MV_PER_C,
  bMvPerC2: number = STANDARD_PARABOLA_B_MV_PER_C2
): number {
  if (tempC <= 0) return 0;
  return aMvPerC * tempC - bMvPerC2 * tempC * tempC;
}

/**
 * Evaluates live Copper–Iron thermocouple emf and potentiometer null state.
 */
export function evaluateNeutralThermocoupleState(
  hotTempC: number,
  coldJunctionInIce: boolean,
  instrumentMode: CalibrationInstrumentMode,
  jockeyPosCm: number
): NeutralThermocoupleState {
  const coldTempC = coldJunctionInIce ? ICE_REF_TEMP_C : ROOM_AIR_TEMP_C;
  const eHot = calculateParabolicEmfMv(hotTempC);
  const eCold = calculateParabolicEmfMv(coldTempC);
  const trueEmfMv = Math.max(0, eHot - eCold);

  const potVoltageMv = POT_GRADIENT_MV_PER_CM * jockeyPosCm;
  const exactNullCm = clamp(
    trueEmfMv / POT_GRADIENT_MV_PER_CM,
    0,
    POT_WIRE_LENGTH_CM
  );

  const deltaMv = potVoltageMv - trueEmfMv;
  // 0.0175 mV mismatch -> 0.35 div (±0.7 cm null window); saturates cleanly at ±10 div
  const galvanometerDiv =
    instrumentMode === 'potentiometer' ? clamp(deltaMv * 20.0, -10, 10) : 0;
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
 * Validates a calibration reading before adding to the observation table:
 * - Blocks when cold junction is NOT kept in melting ice (0°C).
 * - Blocks at hot junction t = 0°C (zero ΔT and E = 0 mV).
 * - Blocks unbalanced potentiometer readings.
 * - REFUSES duplicate hot junction temperatures within 5°C.
 */
export function validateNeutralReading(
  state: NeutralThermocoupleState,
  instrumentMode: CalibrationInstrumentMode,
  existingReadings: NeutralTempReading[]
): NeutralValidationResult {
  if (!state.coldJunctionInIce) {
    return {
      allowed: false,
      warning:
        'Invalid reading: Cold junction is not in melting ice (0°C). Keep the cold junction immersed in crushed ice throughout the experiment so neutral and inversion temperatures reference 0°C accurately.',
      isDuplicate: false,
    };
  }

  if (state.hotTempC <= 0) {
    return {
      allowed: false,
      warning:
        'Invalid reading: Hot junction is at 0°C (same as the ice bath, so E = 0.000 mV). Heat the hot junction above 0°C (e.g., 50°C to 400°C) before adding a reading.',
      isDuplicate: false,
    };
  }

  if (instrumentMode === 'potentiometer' && !state.isPotBalanced) {
    const dir = state.galvanometerDiv > 0 ? 'left (smaller l)' : 'right (larger l)';
    return {
      allowed: false,
      warning: `Invalid reading: Potentiometer is not balanced (galvanometer reads ${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(2)} div). Slide the jockey ${dir} until the galvanometer reads zero.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) => Math.abs(r.hotTempC - state.hotTempC) < 5
  );
  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A reading near ${state.hotTempC.toFixed(0)}°C is already recorded. Change the hot-junction temperature (at least 5°C apart, spanning up to 400°C) before adding another reading.`,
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
 * Creates a calibration reading with disclosed minor measurement scatter (±0.010 mV).
 */
export function createNeutralReading(
  id: string,
  index: number,
  hotTempC: number,
  instrumentMode: CalibrationInstrumentMode,
  rng: () => number = Math.random
): NeutralTempReading {
  const trueEmf = calculateParabolicEmfMv(hotTempC);
  const jitterMv = (rng() * 2 - 1) * NEUTRAL_EMF_JITTER_MV;
  const measuredEmfMv = roundTo(Math.max(0.01, trueEmf + jitterMv), 3);
  const balanceLengthCm =
    instrumentMode === 'potentiometer'
      ? roundTo(
          clamp(measuredEmfMv / POT_GRADIENT_MV_PER_CM, 0, POT_WIRE_LENGTH_CM),
          2
        )
      : null;

  return {
    id,
    index,
    hotTempC: roundTo(hotTempC, 1),
    coldTempC: ICE_REF_TEMP_C,
    instrumentMode,
    balanceLengthCm,
    measuredEmfMv,
    modelVersion: THERMOCOUPLE_MODEL_VERSION,
  };
}

/**
 * Checks whether a single saved reading is physically compatible with the
 * authentic Copper–Iron thermocouple model (E(t) = 0.01404t − 0.000026t² mV).
 * Rejects unversioned/old-model readings or values outside ±0.25 mV of the Cu–Fe curve.
 */
export function isReadingCompatibleWithCuFeModel(
  reading: Partial<NeutralTempReading> | null | undefined
): boolean {
  if (!reading || typeof reading !== 'object') return false;
  if (reading.modelVersion !== THERMOCOUPLE_MODEL_VERSION) return false;
  if (
    typeof reading.hotTempC !== 'number' ||
    !Number.isFinite(reading.hotTempC) ||
    reading.hotTempC < 0 ||
    reading.hotTempC > HOT_BATH_LIMITS_C.max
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
      : ICE_REF_TEMP_C;
  const expectedMv = Math.max(
    0,
    calculateParabolicEmfMv(reading.hotTempC) - calculateParabolicEmfMv(coldT)
  );
  return Math.abs(reading.measuredEmfMv - expectedMv) <= 0.25;
}

/**
 * Returns true if stored readings & stored envelope version match the current Copper–Iron model.
 */
export function areStoredNeutralReadingsCompatible(
  readings: NeutralTempReading[],
  storedModelVersion?: unknown
): boolean {
  if (readings.length === 0) return true;
  if (storedModelVersion !== THERMOCOUPLE_MODEL_VERSION) return false;
  return readings.every((r) => isReadingCompatibleWithCuFeModel(r));
}

/**
 * Fits E(t) = a·t − b·t² via ordinary least squares through (0, 0),
 * extracts neutral temperature t_n = a / (2b), inversion temperature t_i = 2·t_n,
 * peak emf E_max, and checks whether readings genuinely include points beyond the maximum.
 * Returns null for all fitted constants until at least MIN_READINGS_FOR_NEUTRAL (5)
 * distinct temperatures have been recorded.
 */
export function computeNeutralTempSummary(
  readings: NeutralTempReading[]
): NeutralTempSummary {
  const distinctTemps = new Set(readings.map((r) => Math.round(r.hotTempC)));
  const distinctTempCount = distinctTemps.size;
  const maxRecordedTempC = readings.reduce(
    (acc, r) => Math.max(acc, r.hotTempC),
    0
  );

  const empty: NeutralTempSummary = {
    standardNeutralTempC: STANDARD_NEUTRAL_TEMP_C,
    standardInversionTempC: STANDARD_INVERSION_TEMP_C,
    fittedAMvPerC: null,
    fittedBMvPerC2: null,
    fittedAUvPerC: null,
    fittedBUvPerC2: null,
    neutralTempC: null,
    inversionTempC: null,
    maxEmfMv: null,
    percentErrorNeutral: null,
    distinctTempCount,
    hasPointsBeyondMax: false,
    maxRecordedTempC,
  };

  if (
    readings.length < MIN_READINGS_FOR_NEUTRAL ||
    distinctTempCount < MIN_READINGS_FOR_NEUTRAL
  ) {
    return empty;
  }

  // Fit E = c1*t + c2*t^2 through origin, where a = c1 and b = -c2 (so E = a*t - b*t^2)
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
    return empty;
  }

  const fittedAMvPerC = (s4 * y1 - s3 * y2) / det;
  const c2 = (s2 * y2 - s3 * y1) / det;
  const fittedBMvPerC2 = -c2; // positive when parabola opens downward

  const isDownwardParabola = fittedAMvPerC > 0 && fittedBMvPerC2 > 1e-7;
  const neutralTempC = isDownwardParabola
    ? fittedAMvPerC / (2 * fittedBMvPerC2)
    : null;
  const inversionTempC = neutralTempC !== null ? 2 * neutralTempC : null;
  const maxEmfMv =
    neutralTempC !== null
      ? calculateParabolicEmfMv(neutralTempC, fittedAMvPerC, fittedBMvPerC2)
      : null;

  // Verify readings genuinely span BOTH rising side (below t_n) AND falling side (strictly beyond t_n)
  let hasPointsBeyondMax = false;
  if (neutralTempC !== null && neutralTempC > 40 && neutralTempC < 450) {
    const hasBelowPeak = readings.some((r) => r.hotTempC <= neutralTempC - 15);
    const hasBeyondPeak = readings.some((r) => r.hotTempC >= neutralTempC + 15);
    // Also confirm measured E actually drops after its observed peak
    let obsPeak = readings[0];
    for (const r of readings) {
      if (r.measuredEmfMv > obsPeak.measuredEmfMv) obsPeak = r;
    }
    const hasFallingAfterObsPeak = readings.some(
      (r) =>
        r.hotTempC > obsPeak.hotTempC + 10 &&
        r.measuredEmfMv < obsPeak.measuredEmfMv - 0.015
    );
    hasPointsBeyondMax = hasBelowPeak && hasBeyondPeak && hasFallingAfterObsPeak;
  }

  const percentErrorNeutral =
    neutralTempC !== null
      ? (Math.abs(neutralTempC - STANDARD_NEUTRAL_TEMP_C) /
          STANDARD_NEUTRAL_TEMP_C) *
        100
      : null;

  return {
    standardNeutralTempC: STANDARD_NEUTRAL_TEMP_C,
    standardInversionTempC: STANDARD_INVERSION_TEMP_C,
    fittedAMvPerC,
    fittedBMvPerC2,
    fittedAUvPerC: fittedAMvPerC * 1000,
    fittedBUvPerC2: fittedBMvPerC2 * 1000,
    neutralTempC,
    inversionTempC,
    maxEmfMv,
    percentErrorNeutral,
    distinctTempCount,
    hasPointsBeyondMax,
    maxRecordedTempC,
  };
}

export function isNeutralResultUnlocked(
  readingsCount: number,
  summary: NeutralTempSummary
): boolean {
  return (
    readingsCount >= MIN_READINGS_FOR_NEUTRAL &&
    summary.distinctTempCount >= MIN_READINGS_FOR_NEUTRAL &&
    summary.neutralTempC !== null &&
    summary.hasPointsBeyondMax
  );
}

export function formatTempC(tempC: number): string {
  if (!Number.isFinite(tempC)) return '—';
  return `${tempC.toFixed(1)}°C`;
}

export function formatEmfMv(mv: number): string {
  if (!Number.isFinite(mv)) return '—';
  return `${mv.toFixed(3)} mV`;
}
