export type Timer555Mode = 'astable' | 'monostable';

export interface Timer555Setup {
  mode: Timer555Mode;
}

export interface Timer555Inputs {
  powerOn: boolean;
  mode: Timer555Mode;
  raKohm: number; // kΩ
  rbKohm: number; // kΩ (used in astable mode)
  cUf: number; // µF
  vcc: number; // Volts (4.5 to 15.0 V)
  triggerFired: boolean; // Required in monostable mode
}

export interface Timer555Measurement {
  mode: Timer555Mode;
  raKohm: number;
  rbKohm: number;
  cUf: number;
  vcc: number;
  vHigh: number; // Pin 3 HIGH output voltage (≈ Vcc - 1.3 V)
  vLow: number; // Pin 3 LOW output voltage (≈ 0.1 V)
  vUpperThreshold: number; // (2/3) Vcc
  vLowerThreshold: number; // (1/3) Vcc
  // Measured oscilloscope timings (ms) — rounded so displayed values reproduce exact f, T, D
  tHighMs: number;
  tLowMs: number;
  periodMs: number;
  // Measured frequency (Hz) & duty cycle (%) reproduced strictly from displayed tHighMs, periodMs
  freqMeasuredHz: number;
  dutyMeasuredPct: number;
  // Calculated theoretical values from f = 1.44 / ((RA + 2RB)C), D = (RA + RB)/(RA + 2RB), Tw = 1.1 RA C
  tHighCalcMs: number;
  tLowCalcMs: number;
  periodCalcMs: number;
  freqCalcHz: number;
  dutyCalcPct: number;
  // Percentage errors reproduced strictly from measured vs calculated
  freqErrorPct: number;
  dutyErrorPct: number;
  pulseWidthErrorPct: number;
}

export interface Timer555Reading {
  id: string;
  mode: Timer555Mode;
  raKohm: number;
  rbKohm: number;
  cUf: number;
  vcc: number;
  vHigh: number;
  tHighMs: number;
  tLowMs: number;
  periodMs: number;
  freqMeasuredHz: number;
  dutyMeasuredPct: number;
  tHighCalcMs: number;
  tLowCalcMs: number;
  periodCalcMs: number;
  freqCalcHz: number;
  dutyCalcPct: number;
  freqErrorPct: number;
  dutyErrorPct: number;
  pulseWidthErrorPct: number;
}

export interface Timer555Summary {
  count: number;
  unlocked: boolean;
  recordedSetup: Timer555Setup;
  meanFreqMeasuredHz: number;
  meanFreqCalcHz: number;
  meanFreqErrorPct: number;
  meanDutyMeasuredPct: number;
  meanDutyCalcPct: number;
  meanDutyErrorPct: number;
  meanPulseWidthMeasuredMs: number;
  meanPulseWidthCalcMs: number;
  meanPulseWidthErrorPct: number;
  verdict: string;
}

export interface Timer555Preset {
  id: string;
  label: string;
  raKohm: number;
  rbKohm: number;
  cUf: number;
  vcc: number;
}

export const TIMER555_MIN_READINGS = 3;

export const TIMER555_VCC_OPTIONS = [5, 9, 12, 15] as const;

export const TIMER555_ASTABLE_PRESETS: Timer555Preset[] = [
  { id: 'a1', label: '10 kΩ / 10 kΩ / 0.1 µF', raKohm: 10, rbKohm: 10, cUf: 0.1, vcc: 9 },
  { id: 'a2', label: '4.7 kΩ / 10 kΩ / 0.1 µF', raKohm: 4.7, rbKohm: 10, cUf: 0.1, vcc: 9 },
  { id: 'a3', label: '1 kΩ / 10 kΩ / 0.1 µF', raKohm: 1, rbKohm: 10, cUf: 0.1, vcc: 9 },
  { id: 'a4', label: '22 kΩ / 10 kΩ / 0.1 µF', raKohm: 22, rbKohm: 10, cUf: 0.1, vcc: 9 },
  { id: 'a5', label: '10 kΩ / 4.7 kΩ / 0.22 µF', raKohm: 10, rbKohm: 4.7, cUf: 0.22, vcc: 12 },
  { id: 'a6', label: '10 kΩ / 22 kΩ / 0.047 µF', raKohm: 10, rbKohm: 22, cUf: 0.047, vcc: 5 },
];

export const TIMER555_MONOSTABLE_PRESETS: Timer555Preset[] = [
  { id: 'm1', label: '10 kΩ / 0.1 µF', raKohm: 10, rbKohm: 10, cUf: 0.1, vcc: 9 },
  { id: 'm2', label: '22 kΩ / 0.1 µF', raKohm: 22, rbKohm: 10, cUf: 0.1, vcc: 9 },
  { id: 'm3', label: '47 kΩ / 0.1 µF', raKohm: 47, rbKohm: 10, cUf: 0.1, vcc: 9 },
  { id: 'm4', label: '10 kΩ / 0.47 µF', raKohm: 10, rbKohm: 10, cUf: 0.47, vcc: 12 },
  { id: 'm5', label: '33 kΩ / 0.22 µF', raKohm: 33, rbKohm: 10, cUf: 0.22, vcc: 5 },
];

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

/**
 * Deterministic bench tolerance factor (~ ±0.6% to ±1.4%) representing realistic
 * carbon-film resistor & ceramic/film capacitor tolerances on a lab breadboard.
 */
function deterministicTolerance(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  const frac = s - Math.floor(s); // [0, 1)
  // Maps to [-0.013, -0.004] or [+0.004, +0.013] so error is realistic & non-trivial
  const sign = frac >= 0.5 ? 1 : -1;
  const mag = 0.004 + (Math.abs(frac - 0.5) * 2) * 0.009;
  return sign * mag;
}

export function validateTimer555Inputs(inputs: {
  mode: Timer555Mode;
  raKohm: number;
  rbKohm: number;
  cUf: number;
  vcc: number;
}): string | null {
  if (!Number.isFinite(inputs.raKohm) || inputs.raKohm < 0.5 || inputs.raKohm > 500) {
    return 'R_A must be between 0.5 kΩ and 500 kΩ (R_A = 0 Ω would short Pin 7 discharge transistor to +V_CC).';
  }
  if (
    inputs.mode === 'astable' &&
    (!Number.isFinite(inputs.rbKohm) || inputs.rbKohm < 0.5 || inputs.rbKohm > 500)
  ) {
    return 'R_B must be between 0.5 kΩ and 500 kΩ in Astable mode.';
  }
  if (!Number.isFinite(inputs.cUf) || inputs.cUf < 0.001 || inputs.cUf > 100) {
    return 'Timing capacitor C must be between 0.001 µF and 100 µF.';
  }
  if (!Number.isFinite(inputs.vcc) || inputs.vcc < 4.5 || inputs.vcc > 15) {
    return 'Supply voltage V_CC must be within the IC-555 operating range (4.5 V to 15.0 V).';
  }
  return null;
}

/**
 * Evaluate IC-555 live oscilloscope timings and theoretical formulas.
 * Returns null if Power is OFF (or if Monostable trigger has not been fired) to prevent answer leakage.
 */
export function evaluateTimer555(inputs: Timer555Inputs): Timer555Measurement | null {
  if (!inputs.powerOn) return null;
  if (validateTimer555Inputs(inputs) !== null) return null;
  if (inputs.mode === 'monostable' && !inputs.triggerFired) return null;

  const { mode, raKohm, rbKohm, cUf, vcc } = inputs;
  const vHigh = roundTo(Math.max(2.5, vcc - 1.3), 2);
  const vLow = 0.1;
  const vUpperThreshold = roundTo((2 / 3) * vcc, 2);
  const vLowerThreshold = roundTo((1 / 3) * vcc, 2);

  // Convert to base SI for formula f = 1.44 / ((RA + 2RB) C)
  // Note: R in kΩ and C in µF gives R*C directly in milliseconds (10^3 * 10^-6 = 10^-3 s = 1 ms)
  if (mode === 'astable') {
    const denomMs = (raKohm + 2 * rbKohm) * cUf; // (RA + 2RB) * C in ms
    // Exact textbook formulas:
    // f_calc = 1.44 / ((RA + 2RB) * C) [Hz] = 1440 / denomMs
    // D_calc = (RA + RB) / (RA + 2RB) * 100 [%]
    // T_H_calc = 0.693 * (RA + RB) * C [ms], T_L_calc = 0.693 * RB * C [ms]
    const tHighCalcMs = roundTo(0.693 * (raKohm + rbKohm) * cUf, 3);
    const tLowCalcMs = roundTo(0.693 * rbKohm * cUf, 3);
    const periodCalcMs = roundTo(tHighCalcMs + tLowCalcMs, 3);
    const freqCalcHz = roundTo(1440 / denomMs, 2);
    const dutyCalcPct = roundTo(((raKohm + rbKohm) / (raKohm + 2 * rbKohm)) * 100, 2);

    // Deterministic lab measurement tolerances on T_H and T_L
    const tolH = deterministicTolerance(raKohm * 3.1 + rbKohm * 5.7 + cUf * 17.3 + vcc * 0.11);
    const tolL = deterministicTolerance(raKohm * 1.9 + rbKohm * 7.3 + cUf * 23.1 + vcc * 0.17);

    const tHighMs = roundTo(tHighCalcMs * (1 + tolH), 3);
    const tLowMs = roundTo(tLowCalcMs * (1 + tolL), 3);
    // Reproducibility rule: period, frequency, and duty cycle computed strictly from displayed tHighMs & tLowMs
    const periodMs = roundTo(tHighMs + tLowMs, 3);
    const freqMeasuredHz = roundTo(1000 / periodMs, 2);
    const dutyMeasuredPct = roundTo((tHighMs / periodMs) * 100, 2);

    const freqErrorPct = roundTo((Math.abs(freqMeasuredHz - freqCalcHz) / freqCalcHz) * 100, 2);
    const dutyErrorPct = roundTo((Math.abs(dutyMeasuredPct - dutyCalcPct) / dutyCalcPct) * 100, 2);

    return {
      mode,
      raKohm,
      rbKohm,
      cUf,
      vcc,
      vHigh,
      vLow,
      vUpperThreshold,
      vLowerThreshold,
      tHighMs,
      tLowMs,
      periodMs,
      freqMeasuredHz,
      dutyMeasuredPct,
      tHighCalcMs,
      tLowCalcMs,
      periodCalcMs,
      freqCalcHz,
      dutyCalcPct,
      freqErrorPct,
      dutyErrorPct,
      pulseWidthErrorPct: freqErrorPct,
    };
  }

  // Monostable One-Shot Mode: T_W = 1.1 * R_A * C (ms)
  const tWCalcMs = roundTo(1.1 * raKohm * cUf, 3);
  const tolW = deterministicTolerance(raKohm * 4.3 + cUf * 31.7 + vcc * 0.23);
  const tWMeasMs = roundTo(tWCalcMs * (1 + tolW), 3);
  const freqCalcHz = roundTo(1000 / tWCalcMs, 2);
  const freqMeasuredHz = roundTo(1000 / tWMeasMs, 2);
  const pulseWidthErrorPct = roundTo((Math.abs(tWMeasMs - tWCalcMs) / tWCalcMs) * 100, 2);
  const freqErrorPct = roundTo((Math.abs(freqMeasuredHz - freqCalcHz) / freqCalcHz) * 100, 2);

  return {
    mode,
    raKohm,
    rbKohm: 0,
    cUf,
    vcc,
    vHigh,
    vLow,
    vUpperThreshold,
    vLowerThreshold,
    tHighMs: tWMeasMs,
    tLowMs: 0,
    periodMs: tWMeasMs,
    freqMeasuredHz,
    dutyMeasuredPct: 100,
    tHighCalcMs: tWCalcMs,
    tLowCalcMs: 0,
    periodCalcMs: tWCalcMs,
    freqCalcHz,
    dutyCalcPct: 100,
    freqErrorPct,
    dutyErrorPct: 0,
    pulseWidthErrorPct,
  };
}

export function isDuplicateTimer555Reading(
  readings: Timer555Reading[],
  candidate: { mode: Timer555Mode; raKohm: number; rbKohm: number; cUf: number; vcc: number }
): boolean {
  const eps = 1e-4;
  return readings.some((r) => {
    if (r.mode !== candidate.mode) return false;
    const sameRa = Math.abs(r.raKohm - candidate.raKohm) < eps;
    const sameRb = candidate.mode === 'monostable' || Math.abs(r.rbKohm - candidate.rbKohm) < eps;
    const sameC = Math.abs(r.cUf - candidate.cUf) < eps;
    const sameVcc = Math.abs(r.vcc - candidate.vcc) < eps;
    return sameRa && sameRb && sameC && sameVcc;
  });
}

export function summarizeTimer555Readings(
  readings: Timer555Reading[],
  fallbackSetup: Timer555Setup
): Timer555Summary {
  const count = readings.length;
  const recordedSetup: Timer555Setup =
    count > 0 ? { mode: readings[0].mode } : fallbackSetup;
  const unlocked = count >= TIMER555_MIN_READINGS;

  if (count === 0) {
    return {
      count: 0,
      unlocked: false,
      recordedSetup,
      meanFreqMeasuredHz: 0,
      meanFreqCalcHz: 0,
      meanFreqErrorPct: 0,
      meanDutyMeasuredPct: 0,
      meanDutyCalcPct: 0,
      meanDutyErrorPct: 0,
      meanPulseWidthMeasuredMs: 0,
      meanPulseWidthCalcMs: 0,
      meanPulseWidthErrorPct: 0,
      verdict: 'Record at least 3 distinct RC combinations to verify IC-555 timer characteristics.',
    };
  }

  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

  const meanFreqMeasuredHz = roundTo(avg(readings.map((r) => r.freqMeasuredHz)), 2);
  const meanFreqCalcHz = roundTo(avg(readings.map((r) => r.freqCalcHz)), 2);
  const meanFreqErrorPct = roundTo(avg(readings.map((r) => r.freqErrorPct)), 2);
  const meanDutyMeasuredPct = roundTo(avg(readings.map((r) => r.dutyMeasuredPct)), 2);
  const meanDutyCalcPct = roundTo(avg(readings.map((r) => r.dutyCalcPct)), 2);
  const meanDutyErrorPct = roundTo(avg(readings.map((r) => r.dutyErrorPct)), 2);
  const meanPulseWidthMeasuredMs = roundTo(avg(readings.map((r) => r.tHighMs)), 3);
  const meanPulseWidthCalcMs = roundTo(avg(readings.map((r) => r.tHighCalcMs)), 3);
  const meanPulseWidthErrorPct = roundTo(avg(readings.map((r) => r.pulseWidthErrorPct)), 2);

  const verdict =
    recordedSetup.mode === 'astable'
      ? `Verified IC-555 Astable operation across ${count} distinct RC setups: mean frequency error is ${meanFreqErrorPct.toFixed(
          2
        )}% and mean duty-cycle error is ${meanDutyErrorPct.toFixed(2)}%, closely confirming f = 1.44/((R_A + 2R_B)C) and D = (R_A + R_B)/(R_A + 2R_B).`
      : `Verified IC-555 Monostable one-shot operation across ${count} distinct RC setups: mean pulse-width error is ${meanPulseWidthErrorPct.toFixed(
          2
        )}%, closely confirming T_W = 1.1 R_A C.`;

  return {
    count,
    unlocked,
    recordedSetup,
    meanFreqMeasuredHz,
    meanFreqCalcHz,
    meanFreqErrorPct,
    meanDutyMeasuredPct,
    meanDutyCalcPct,
    meanDutyErrorPct,
    meanPulseWidthMeasuredMs,
    meanPulseWidthCalcMs,
    meanPulseWidthErrorPct,
    verdict,
  };
}
