/**
 * Pure physics calculations and state helpers for the Meter Bridge simulation.
 * Unknown resistance X is placed in the left gap and known resistance S in the right gap.
 * Distance l is measured from the left end (0 cm) of the 100 cm wire.
 */

export const WIRE_LENGTH_CM = 100;
export const TRUE_UNKNOWN_RESISTANCE_OHM = 12.5;
export const MIN_RESISTANCE_OHM = 1;
export const MAX_RESISTANCE_OHM = 50;
export const MAX_GALVO_DEFLECTION = 30;
export const NULL_DEADZONE_CM = 0.08;
export const END_ERROR_MIN_CM = 30;
export const END_ERROR_MAX_CM = 70;
export const RESISTANCE_BOX_PLUGS = [20, 10, 10, 5, 2, 2, 1] as const;

export const END_ERROR_ZONE_WARNING =
  'সতর্কতা: নিষ্পন্দ বিন্দু ৩০–৭০ সেমি সীমার বাইরে চলে গেছে — এতে প্রান্তীয় ত্রুটি (End Error) বেড়ে যায়। রোধ S এমনভাবে বেছে নাও যেন ℓ মান ৪০–৬০ সেমি-এর মধ্যে থাকে।';

export interface PlugBoxDecomposition {
  plugValues: readonly number[];
  removedMask: boolean[];
  removedPlugs: number[];
  sumOhm: number;
}

/**
 * Decomposes an integer resistance S (1–50 Ω) into standard resistance-box plugs
 * [20, 10, 10, 5, 2, 2, 1] Ω. Pulling a plug inserts that coil into the circuit.
 */
export function decomposeResistanceBoxPlugs(resistanceOhm: number): PlugBoxDecomposition {
  let remaining = clamp(Math.round(resistanceOhm), MIN_RESISTANCE_OHM, MAX_RESISTANCE_OHM);
  const removedPlugs: number[] = [];
  const removedMask = RESISTANCE_BOX_PLUGS.map((val) => {
    if (remaining >= val) {
      remaining -= val;
      removedPlugs.push(val);
      return true;
    }
    return false;
  });
  return {
    plugValues: RESISTANCE_BOX_PLUGS,
    removedMask,
    removedPlugs,
    sumOhm: removedPlugs.reduce((acc, v) => acc + v, 0),
  };
}

export function isBalanceInEndErrorZone(lengthCm: number): boolean {
  return lengthCm < END_ERROR_MIN_CM || lengthCm > END_ERROR_MAX_CM;
}

export interface BridgeReading {
  id: string;
  index: number;
  knownS: number;
  balanceL: number;
  complementL: number;
  calculatedX: number;
  appliedErrorCm: number;
  recordedAt: string;
}

export interface ExperimentSummary {
  count: number;
  averageX: number | null;
  percentError: number | null;
  minX: number | null;
  maxX: number | null;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Theoretical balance length from the left end:
 * l = 100 * X / (X + S)
 */
export function calculateBalancePoint(
  unknownX: number,
  knownS: number
): number {
  const safeX = Math.max(0.01, unknownX);
  const safeS = Math.max(0.01, knownS);
  const l = (WIRE_LENGTH_CM * safeX) / (safeX + safeS);
  return clamp(l, 0.5, WIRE_LENGTH_CM - 0.5);
}

/**
 * Unknown resistance from recorded balance length:
 * X = S * l / (100 - l)
 */
export function calculateUnknownResistance(
  knownS: number,
  balanceL: number
): number {
  const safeL = clamp(balanceL, 0.5, WIRE_LENGTH_CM - 0.5);
  const complement = WIRE_LENGTH_CM - safeL;
  return (knownS * safeL) / complement;
}

/**
 * Galvanometer needle deflection in scale divisions [-30, +30].
 * Returns exact 0 when the plug key is open or when jockey is within the null point deadzone.
 * Left deflection (< 0) when l < balanceL; Right deflection (> 0) when l > balanceL.
 */
export function calculateGalvanometerDeflection(
  jockeyL: number,
  balanceL: number,
  keyClosed: boolean
): number {
  if (!keyClosed) {
    return 0;
  }
  const diff = jockeyL - balanceL;
  if (Math.abs(diff) <= NULL_DEADZONE_CM) {
    return 0;
  }
  const sign = diff > 0 ? 1 : -1;
  // Smooth, responsive curve near the balance point that saturates gently near ±30 divisions
  const magnitude =
    MAX_GALVO_DEFLECTION * (1 - Math.exp(-Math.abs(diff) / 13.5));
  return sign * roundTo(magnitude, 2);
}

/**
 * Generates a realistic small laboratory reading error between ±0.1 cm and ±0.2 cm.
 */
export function sampleReadingErrorCm(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  const magnitude = 0.1 + rng() * 0.1;
  return sign * roundTo(magnitude, 2);
}

/**
 * Creates a recorded reading row from the current jockey position l and resistance box S.
 * Applies a small random error (±0.1 to 0.2 cm) to simulate parallax and contact uncertainty.
 */
export function createReading(
  id: string,
  index: number,
  knownS: number,
  jockeyL: number,
  rng: () => number = Math.random
): BridgeReading {
  const safeS = clamp(roundTo(knownS, 1), MIN_RESISTANCE_OHM, MAX_RESISTANCE_OHM);
  const errorCm = sampleReadingErrorCm(rng);
  const recordedL = clamp(roundTo(jockeyL + errorCm, 1), 0.5, WIRE_LENGTH_CM - 0.5);
  const complementL = roundTo(WIRE_LENGTH_CM - recordedL, 1);
  const calculatedX = roundTo(calculateUnknownResistance(safeS, recordedL), 2);

  return {
    id,
    index,
    knownS: safeS,
    balanceL: recordedL,
    complementL,
    calculatedX,
    appliedErrorCm: errorCm,
    recordedAt: new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

/**
 * Computes average X and percentage error against the fixed true resistance.
 */
export function computeExperimentSummary(
  readings: BridgeReading[],
  trueX: number = TRUE_UNKNOWN_RESISTANCE_OHM
): ExperimentSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      averageX: null,
      percentError: null,
      minX: null,
      maxX: null,
    };
  }

  let sum = 0;
  let minX = readings[0].calculatedX;
  let maxX = readings[0].calculatedX;

  for (const r of readings) {
    sum += r.calculatedX;
    if (r.calculatedX < minX) minX = r.calculatedX;
    if (r.calculatedX > maxX) maxX = r.calculatedX;
  }

  const averageX = sum / readings.length;
  const percentError = (Math.abs(averageX - trueX) / trueX) * 100;

  return {
    count: readings.length,
    averageX: roundTo(averageX, 2),
    percentError: roundTo(percentError, 2),
    minX: roundTo(minX, 2),
    maxX: roundTo(maxX, 2),
  };
}

export function isNearBalance(
  jockeyL: number,
  balanceL: number,
  keyClosed: boolean
): boolean {
  return keyClosed && Math.abs(jockeyL - balanceL) <= NULL_DEADZONE_CM;
}
