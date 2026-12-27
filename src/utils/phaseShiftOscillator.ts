export type PsoStageId = 'opamp-741' | 'bjt-ce';

export interface PsoStageSpec {
  id: PsoStageId;
  /** Safe pre-measurement label with zero theoretical frequency or constant leakage */
  safeLabel: string;
  revealedLabel: string;
  /** Required inverting amplifier gain to satisfy Barkhausen criterion (|A| >= 29) */
  loopGainSummary: string;
  /** Subtle deterministic practical component tolerance offset */
  toleranceOffset: number;
}

export const PSO_STAGES: Record<PsoStageId, PsoStageSpec> = {
  'opamp-741': {
    id: 'opamp-741',
    safeLabel: 'Op-Amp Stage (741 Inverting RC Phase-Shift)',
    revealedLabel: 'Op-Amp 741 RC Phase-Shift Oscillator (|A_v| = R_f/R_in ≥ 29)',
    loopGainSummary: '±12 V DC · Inverting Op-Amp (R_f / R_in = 33)',
    toleranceOffset: 0.004,
  },
  'bjt-ce': {
    id: 'bjt-ce',
    safeLabel: 'Transistor Stage (NPN CE RC Phase-Shift)',
    revealedLabel: 'NPN Common-Emitter RC Phase-Shift Oscillator (3-Section RC)',
    loopGainSummary: '+12 V DC · CE NPN Transistor Stage',
    toleranceOffset: -0.005,
  },
};

export const PSO_THEORETICAL_CONST = 1 / (2 * Math.PI * Math.sqrt(6)); // ~0.0649747
export const PSO_R_MIN_KOHM = 1.0;
export const PSO_R_MAX_KOHM = 100.0;
export const PSO_C_MIN_NF = 1.0;
export const PSO_C_MAX_NF = 100.0;
export const PSO_MIN_READINGS = 3;

export const PSO_R_PRESETS_KOHM = [4.7, 6.8, 10.0, 15.0, 22.0] as const;
export const PSO_C_PRESETS_NF = [4.7, 10.0, 15.0, 22.0] as const;

export interface PsoLiveState {
  powerOn: boolean;
  stageId: PsoStageId;
  rKohm: number;
  cNf: number;
  isValidInput: boolean;
  /** 1 / (R * C) expressed in 10^3 s^-1 (= 1000 / (rKohm * cNf)) */
  invRcKPerSec: number;
  /** Measured output sine-wave period T in milliseconds (rounded to display precision) */
  periodMs: number;
  /** Measured oscillation frequency f = 1000 / T_ms in Hz (from displayed T) */
  measuredFreqHz: number;
  /** Peak-to-peak sinusoidal output amplitude on oscilloscope (V) */
  vppVolts: number;
}

export interface PsoReading {
  id: string;
  stageId: PsoStageId;
  rKohm: number;
  cNf: number;
  /** 1 / (R * C) in 10^3 s^-1 */
  invRcKPerSec: number;
  periodMs: number;
  measuredFreqHz: number;
}

export interface PsoValidationResult {
  ok: boolean;
  reason?: string;
}

export interface PsoFitResult {
  /** OLS slope df / d(1/(RC) in 10^3 s^-1) in Hz per (10^3 s^-1) */
  slopeHzPerK: number;
  /** Dimensionless experimental constant k_exp = slopeHzPerK / 1000 ≈ 1 / (2 pi sqrt(6)) */
  experimentalConst: number;
  interceptHz: number;
  minX: number;
  maxX: number;
  rSquared: number;
}

export interface PsoSummary {
  totalReadings: number;
  minReadingsRequired: number;
  recordedStageId: PsoStageId | null;
  stageMismatch: boolean;
  isUnlocked: boolean;
  unlockReason: string | null;
  fit: PsoFitResult | null;
  /** Latest reading measured frequency & theoretical comparison (only when unlocked) */
  latestMeasuredHz: number | null;
  latestTheoreticalHz: number | null;
  /** Mean percentage error of measured f vs theoretical 1/(2 pi R C sqrt(6)) across all recorded rows */
  meanFreqErrorPct: number | null;
  /** Percentage error of experimental slope constant vs 1/(2 pi sqrt(6)) */
  constErrorPct: number | null;
}

/**
 * Theoretical RC phase-shift oscillation frequency f = 1 / (2 pi R C sqrt(6)).
 */
export function computePsoTheoreticalHz(rKohm: number, cNf: number): number {
  const rcSeconds = rKohm * 1e3 * cNf * 1e-9; // rKohm * cNf * 1e-6 s
  if (!Number.isFinite(rcSeconds) || rcSeconds <= 0) return 0;
  return 1 / (2 * Math.PI * rcSeconds * Math.sqrt(6));
}

/**
 * Format period T nicely with consistent display precision so 1/T matches displayed values.
 */
function roundPeriodMs(rawMs: number): number {
  if (rawMs >= 10) return Number(rawMs.toFixed(2));
  if (rawMs >= 1) return Number(rawMs.toFixed(3));
  return Number(rawMs.toFixed(4));
}

/**
 * Compute live oscilloscope waveform period and measured frequency for given R and C.
 */
export function computePsoLiveState(params: {
  powerOn: boolean;
  stageId: PsoStageId;
  rKohm: number;
  cNf: number;
}): PsoLiveState {
  const validR =
    Number.isFinite(params.rKohm) &&
    params.rKohm >= PSO_R_MIN_KOHM &&
    params.rKohm <= PSO_R_MAX_KOHM;
  const validC =
    Number.isFinite(params.cNf) &&
    params.cNf >= PSO_C_MIN_NF &&
    params.cNf <= PSO_C_MAX_NF;
  const isValidInput = validR && validC;

  const rKohm = validR ? Number(params.rKohm.toFixed(2)) : 0;
  const cNf = validC ? Number(params.cNf.toFixed(2)) : 0;
  const invRcKPerSec = isValidInput ? Number((1000 / (rKohm * cNf)).toFixed(3)) : 0;

  if (!params.powerOn || !isValidInput) {
    return {
      powerOn: params.powerOn,
      stageId: params.stageId,
      rKohm,
      cNf,
      isValidInput,
      invRcKPerSec,
      periodMs: 0,
      measuredFreqHz: 0,
      vppVolts: 0,
    };
  }

  const spec = PSO_STAGES[params.stageId];
  const idealHz = computePsoTheoreticalHz(rKohm, cNf);
  // Subtle deterministic tolerance depending slightly on RC value for realistic scatter (< 0.8%)
  const microJitter = ((Math.round(rKohm * 13 + cNf * 7) % 5) - 2) * 0.0012;
  const actualHz = idealHz * (1 + spec.toleranceOffset + microJitter);
  const periodMs = roundPeriodMs(1000 / actualHz);
  const measuredFreqHz = Number((1000 / periodMs).toFixed(1));
  const vppVolts = params.stageId === 'opamp-741' ? 8.4 : 6.2;

  return {
    powerOn: true,
    stageId: params.stageId,
    rKohm,
    cNf,
    isValidInput: true,
    invRcKPerSec,
    periodMs,
    measuredFreqHz,
    vppVolts,
  };
}

/**
 * Freeze live state into a recorded observation row.
 */
export function createPsoReading(live: PsoLiveState): PsoReading {
  return {
    id: `pso-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    stageId: live.stageId,
    rKohm: live.rKohm,
    cNf: live.cNf,
    invRcKPerSec: live.invRcKPerSec,
    periodMs: live.periodMs,
    measuredFreqHz: live.measuredFreqHz,
  };
}

/**
 * Validate whether current RC phase-shift oscillator setting can be recorded.
 */
export function validatePsoReading(
  live: PsoLiveState,
  existing: PsoReading[]
): PsoValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the DC power supply first to start RC phase-shift oscillations.',
    };
  }
  if (!live.isValidInput) {
    return {
      ok: false,
      reason: `Enter valid R (${PSO_R_MIN_KOHM}–${PSO_R_MAX_KOHM} kΩ) and C (${PSO_C_MIN_NF}–${PSO_C_MAX_NF} nF) values.`,
    };
  }
  if (existing.length > 0 && existing[0].stageId !== live.stageId) {
    return {
      ok: false,
      reason:
        'Oscillator stage was changed after recording readings. Restore the recorded stage or clear the table first.',
    };
  }
  const duplicate = existing.some(
    (r) =>
      Math.abs(r.invRcKPerSec - live.invRcKPerSec) / Math.max(1e-6, r.invRcKPerSec) < 0.015
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate setting refused: 1/(RC) = ${live.invRcKPerSec.toFixed(2)} × 10³ s⁻¹ is already recorded. Choose a different R or C.`,
    };
  }
  return { ok: true };
}

/**
 * Ordinary least-squares straight-line fit of f (Hz) vs X = 1/(RC) (10^3 s^-1).
 * Strictly bounded to [minX, maxX] (zero extrapolation).
 */
export function computePsoFit(readings: PsoReading[]): PsoFitResult | null {
  if (readings.length < 2) return null;
  const n = readings.length;
  const xs = readings.map((r) => r.invRcKPerSec);
  const ys = readings.map((r) => r.measuredFreqHz);
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;

  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    sxx += dx * dx;
    sxy += dx * (ys[i] - meanY);
  }
  if (sxx < 1e-9) return null;

  const slopeHzPerK = sxy / sxx;
  const interceptHz = meanY - slopeHzPerK * meanX;
  const experimentalConst = slopeHzPerK / 1000;

  let ssTot = 0;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    const pred = slopeHzPerK * xs[i] + interceptHz;
    ssRes += Math.pow(ys[i] - pred, 2);
    ssTot += Math.pow(ys[i] - meanY, 2);
  }
  const rSquared = ssTot > 1e-9 ? Math.max(0, 1 - ssRes / ssTot) : 1;

  return {
    slopeHzPerK,
    experimentalConst,
    interceptHz,
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    rSquared,
  };
}

/**
 * Compute full Phase Shift Oscillator summary & gating state.
 */
export function computePsoSummary(
  readings: PsoReading[],
  activeStageId: PsoStageId
): PsoSummary {
  const totalReadings = readings.length;
  const recordedStageId = totalReadings > 0 ? readings[0].stageId : null;
  const stageMismatch = recordedStageId !== null && recordedStageId !== activeStageId;

  const lockedBase: PsoSummary = {
    totalReadings,
    minReadingsRequired: PSO_MIN_READINGS,
    recordedStageId,
    stageMismatch,
    isUnlocked: false,
    unlockReason: null,
    fit: null,
    latestMeasuredHz: null,
    latestTheoreticalHz: null,
    meanFreqErrorPct: null,
    constErrorPct: null,
  };

  if (stageMismatch) {
    return {
      ...lockedBase,
      unlockReason:
        'Oscillator stage was changed after recording readings. Restore the recorded stage or clear the table to unlock results.',
    };
  }

  const fit = computePsoFit(readings);

  if (totalReadings < PSO_MIN_READINGS || !fit) {
    return {
      ...lockedBase,
      fit,
      unlockReason: `Record at least ${PSO_MIN_READINGS} distinct R–C settings (${totalReadings}/${PSO_MIN_READINGS} recorded) to verify f = 1 / (2π R C √6).`,
    };
  }

  const latest = readings[readings.length - 1];
  const latestMeasuredHz = latest.measuredFreqHz;
  const latestTheoreticalHz = computePsoTheoreticalHz(latest.rKohm, latest.cNf);

  const rowErrors = readings.map((r) => {
    const fTh = computePsoTheoreticalHz(r.rKohm, r.cNf);
    return fTh > 0 ? (Math.abs(r.measuredFreqHz - fTh) / fTh) * 100 : 0;
  });
  const meanFreqErrorPct =
    rowErrors.reduce((a, b) => a + b, 0) / Math.max(1, rowErrors.length);
  const constErrorPct =
    (Math.abs(fit.experimentalConst - PSO_THEORETICAL_CONST) / PSO_THEORETICAL_CONST) * 100;

  return {
    totalReadings,
    minReadingsRequired: PSO_MIN_READINGS,
    recordedStageId,
    stageMismatch: false,
    isUnlocked: true,
    unlockReason: null,
    fit,
    latestMeasuredHz,
    latestTheoreticalHz,
    meanFreqErrorPct,
    constErrorPct,
  };
}
