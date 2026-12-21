/**
 * Pure physics helpers for the Sonometer experiment.
 * Fundamental frequency: n = (1 / 2l) * sqrt(T / mu), where T = M * g.
 */

export const SONO_G = 9.81; // m/s^2
export const WIRE_MU_KG_PER_M = 0.00028; // kg/m (0.28 g/m brass/steel wire)
export const FORK_FREQUENCIES = [256, 320, 384, 512] as const;
export const MIN_MASS_KG = 1;
export const MAX_MASS_KG = 5;
export const MIN_LENGTH_CM = 15;
export const MAX_LENGTH_CM = 90;
export const RESONANCE_TOLERANCE_HZ = 5;

export interface SonometerReading {
  id: string;
  index: number;
  massKg: number;
  tensionN: number;
  lengthCm: number;
  invLengthM: number; // 1 / l in m^-1
  frequencyHz: number;
  forkHz: number;
  errorCm: number;
}

export interface SonometerSummary {
  count: number;
  averageFreqErrorPct: number | null;
  averageN: number | null;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

export function calculateTensionN(massKg: number): number {
  return massKg * SONO_G;
}

export function calculateWireFrequencyHz(
  lengthCm: number,
  massKg: number,
  mu: number = WIRE_MU_KG_PER_M
): number {
  const lM = Math.max(0.05, lengthCm / 100);
  const t = calculateTensionN(Math.max(0.1, massKg));
  return (1 / (2 * lM)) * Math.sqrt(t / mu);
}

export function calculateResonanceLengthCm(
  forkHz: number,
  massKg: number,
  mu: number = WIRE_MU_KG_PER_M
): number {
  const t = calculateTensionN(Math.max(0.1, massKg));
  const lM = (1 / (2 * forkHz)) * Math.sqrt(t / mu);
  return clamp(lM * 100, MIN_LENGTH_CM, MAX_LENGTH_CM);
}

/**
 * Returns normalized standing-wave amplitude [0.06, 1.0] peaking sharply at resonance.
 */
export function calculateResonanceAmplitude(
  wireHz: number,
  forkHz: number
): number {
  const delta = wireHz - forkHz;
  // Sharp Lorentzian response curve
  const gamma = 14;
  const response = (gamma * gamma) / (delta * delta + gamma * gamma);
  return roundTo(0.06 + 0.94 * response, 3);
}

export function isAtResonance(wireHz: number, forkHz: number): boolean {
  return Math.abs(wireHz - forkHz) <= RESONANCE_TOLERANCE_HZ;
}

export function sampleLengthErrorCm(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  return sign * roundTo(0.1 + rng() * 0.1, 2);
}

export function createSonometerReading(
  id: string,
  index: number,
  massKg: number,
  lengthCm: number,
  forkHz: number,
  rng: () => number = Math.random
): SonometerReading {
  const errCm = sampleLengthErrorCm(rng);
  const recLengthCm = clamp(roundTo(lengthCm + errCm, 1), MIN_LENGTH_CM, MAX_LENGTH_CM);
  const tensionN = roundTo(calculateTensionN(massKg), 2);
  const frequencyHz = roundTo(calculateWireFrequencyHz(recLengthCm, massKg), 1);
  const invLengthM = roundTo(1 / (recLengthCm / 100), 3);

  return {
    id,
    index,
    massKg: roundTo(massKg, 1),
    tensionN,
    lengthCm: recLengthCm,
    invLengthM,
    frequencyHz,
    forkHz,
    errorCm: errCm,
  };
}

export function computeSonometerSummary(
  readings: SonometerReading[]
): SonometerSummary {
  if (readings.length === 0) {
    return { count: 0, averageFreqErrorPct: null, averageN: null };
  }
  const sumN = readings.reduce((acc, r) => acc + r.frequencyHz, 0);
  const sumErrPct = readings.reduce(
    (acc, r) => acc + (Math.abs(r.frequencyHz - r.forkHz) / r.forkHz) * 100,
    0
  );
  return {
    count: readings.length,
    averageN: roundTo(sumN / readings.length, 1),
    averageFreqErrorPct: roundTo(sumErrPct / readings.length, 2),
  };
}
