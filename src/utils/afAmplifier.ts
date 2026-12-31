export type AfStageId = 'stage-a' | 'stage-b';

export interface AfStageSpec {
  id: AfStageId;
  /** Safe pre-measurement label: NEVER leaks midband gain, f_L, f_H, or bandwidth */
  safeLabel: string;
  /** Revealed only after measurement unlock */
  revealedLabel: string;
  /** Standard midband voltage gain A_v0 (dimensionless) */
  standardMidbandGain: number;
  /** Standard lower -3 dB cutoff frequency f_L (Hz) */
  standardFlHz: number;
  /** Standard upper -3 dB cutoff frequency f_H (Hz) */
  standardFhHz: number;
  /** Coupling/bypass & load summary for lab apparatus labels */
  circuitSummary: string;
  /** Subtle deterministic fractional tolerance for realistic readings */
  toleranceOffset: number;
}

export const AF_STAGES: Record<AfStageId, AfStageSpec> = {
  'stage-a': {
    id: 'stage-a',
    safeLabel: 'AF Stage A (BC547B Common-Emitter Audio)',
    revealedLabel: 'BC547B Audio CE Stage (A_v0 = 50.0, f_L = 80 Hz, f_H = 40.0 kHz)',
    standardMidbandGain: 50.0,
    standardFlHz: 80,
    standardFhHz: 40000,
    circuitSummary: 'V_CC = +12 V, R_C = 4.7 kΩ, R_E = 1.0 kΩ, C_1 = C_2 = 10 μF',
    toleranceOffset: 0.004,
  },
  'stage-b': {
    id: 'stage-b',
    safeLabel: 'AF Stage B (2N2222A Wideband Audio)',
    revealedLabel: '2N2222A Wideband Audio Stage (A_v0 = 32.0, f_L = 50 Hz, f_H = 60.0 kHz)',
    standardMidbandGain: 32.0,
    standardFlHz: 50,
    standardFhHz: 60000,
    circuitSummary: 'V_CC = +12 V, R_C = 2.7 kΩ, R_E = 820 Ω, C_1 = C_2 = 22 μF',
    toleranceOffset: -0.003,
  },
};

export const AF_FREQ_MIN_HZ = 10;
export const AF_FREQ_MAX_HZ = 200000;
export const AF_VIN_MIN_MV = 10;
export const AF_VIN_MAX_MV = 40;
export const AF_MIN_READINGS = 5;
export const AF_MIN_SIDE_POINTS = 2;

export const AF_PRESET_FREQUENCIES_HZ = [
  10, 20, 40, 80, 200, 1000, 5000, 20000, 40000, 80000, 150000, 200000,
] as const;

export interface AfLiveState {
  powerOn: boolean;
  stageId: AfStageId;
  frequencyHz: number;
  vinMv: number;
  /** Output voltage V_out in mV (rounded to 1 decimal for oscilloscope/AC voltmeter display) */
  voutMv: number;
  /** Exact ratio V_out / V_in computed from displayed rounded values */
  voltageGain: number;
  /** Gain in decibels 20 log10(A_v) */
  gainDb: number;
  /** Qualitative frequency band indicator (does NOT leak numeric f_L/f_H) */
  bandHint: 'off' | 'low-rolloff' | 'midband' | 'high-rolloff';
}

export interface AfReading {
  id: string;
  stageId: AfStageId;
  frequencyHz: number;
  vinMv: number;
  voutMv: number;
  voltageGain: number;
  gainDb: number;
}

export interface AfValidationResult {
  ok: boolean;
  reason?: string;
}

export interface AfSummary {
  totalReadings: number;
  minReadingsRequired: number;
  lowSideCount: number;
  highSideCount: number;
  minSidePointsRequired: number;
  recordedStageId: AfStageId | null;
  stageMismatch: boolean;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** Measured maximum (midband) voltage gain A_v,mid */
  midbandGain: number | null;
  /** Measured midband gain in dB */
  midbandGainDb: number | null;
  /** -3 dB threshold level (midbandGainDb - 3.0103 dB) */
  cutoffLevelDb: number | null;
  /** Lower -3 dB cutoff frequency f_L in Hz (interpolated strictly between recorded points) */
  lowerCutoffHz: number | null;
  /** Upper -3 dB cutoff frequency f_H in Hz (interpolated strictly between recorded points) */
  upperCutoffHz: number | null;
  /** Bandwidth BW = f_H - f_L in Hz */
  bandwidthHz: number | null;
  /** Standard midband gain (only populated when unlocked) */
  standardMidbandGain: number | null;
  /** Standard midband gain in dB */
  standardMidbandGainDb: number | null;
  /** Standard bandwidth f_H - f_L in Hz */
  standardBandwidthHz: number | null;
  /** Percentage error of midband gain */
  midbandGainErrorPct: number | null;
  /** Percentage error of bandwidth */
  bandwidthErrorPct: number | null;
}

/**
 * Format frequency nicely in Hz or kHz for display.
 */
export function formatAfFrequency(hz: number): string {
  if (!Number.isFinite(hz) || hz <= 0) return '—';
  if (hz >= 1000) {
    const khz = hz / 1000;
    return khz >= 100 ? `${khz.toFixed(0)} kHz` : khz >= 10 ? `${khz.toFixed(1)} kHz` : `${khz.toFixed(2)} kHz`;
  }
  return hz >= 100 ? `${hz.toFixed(0)} Hz` : `${hz.toFixed(1)} Hz`;
}

/**
 * Compute single-stage CE bandpass transfer magnitude A_v(f).
 */
export function computeIdealAfGain(stageId: AfStageId, frequencyHz: number): number {
  const spec = AF_STAGES[stageId];
  const f = Math.max(1, frequencyHz);
  const lowFactor = 1 + Math.pow(spec.standardFlHz / f, 2);
  const highFactor = 1 + Math.pow(f / spec.standardFhHz, 2);
  const av0 = spec.standardMidbandGain * (1 + spec.toleranceOffset);
  return av0 / Math.sqrt(lowFactor * highFactor);
}

/**
 * Compute live AF amplifier reading for the oscilloscope and AC voltmeters.
 * Displayed voutMv is rounded to 1 decimal place, and voltageGain/gainDb are computed
 * directly from the rounded display values so displayed table columns reproduce calculations exactly.
 */
export function computeAfLiveState(params: {
  powerOn: boolean;
  stageId: AfStageId;
  frequencyHz: number;
  vinMv: number;
}): AfLiveState {
  const frequencyHz = Math.min(AF_FREQ_MAX_HZ, Math.max(AF_FREQ_MIN_HZ, Math.round(params.frequencyHz)));
  const vinMv = Number(Math.min(AF_VIN_MAX_MV, Math.max(AF_VIN_MIN_MV, params.vinMv)).toFixed(1));

  if (!params.powerOn) {
    return {
      powerOn: false,
      stageId: params.stageId,
      frequencyHz,
      vinMv,
      voutMv: 0,
      voltageGain: 0,
      gainDb: 0,
      bandHint: 'off',
    };
  }

  const idealGain = computeIdealAfGain(params.stageId, frequencyHz);
  const voutMv = Number((idealGain * vinMv).toFixed(1));
  const voltageGain = vinMv > 0 ? voutMv / vinMv : 0;
  const gainDb = voltageGain > 0 ? 20 * Math.log10(voltageGain) : -60;

  const spec = AF_STAGES[params.stageId];
  const peakGain = spec.standardMidbandGain * (1 + spec.toleranceOffset);
  const relDb = 20 * Math.log10(Math.max(1e-6, voltageGain / peakGain));
  let bandHint: AfLiveState['bandHint'] = 'midband';
  if (relDb <= -1.5 && frequencyHz < Math.sqrt(spec.standardFlHz * spec.standardFhHz)) {
    bandHint = 'low-rolloff';
  } else if (relDb <= -1.5) {
    bandHint = 'high-rolloff';
  }

  return {
    powerOn: true,
    stageId: params.stageId,
    frequencyHz,
    vinMv,
    voutMv,
    voltageGain,
    gainDb,
    bandHint,
  };
}

/**
 * Create a frozen observation row from the live state.
 */
export function createAfReading(live: AfLiveState): AfReading {
  const voltageGain = Number((live.voutMv / live.vinMv).toFixed(2));
  const gainDb = Number((20 * Math.log10(Math.max(1e-6, voltageGain))).toFixed(2));
  return {
    id: `af-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    stageId: live.stageId,
    frequencyHz: live.frequencyHz,
    vinMv: live.vinMv,
    voutMv: live.voutMv,
    voltageGain,
    gainDb,
  };
}

/**
 * Validate whether the current AF amplifier reading may be recorded.
 */
export function validateAfReading(
  live: AfLiveState,
  existing: AfReading[]
): AfValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the +12 V DC power supply and signal generator first.',
    };
  }
  if (!Number.isFinite(live.vinMv) || live.vinMv < AF_VIN_MIN_MV || live.vinMv > AF_VIN_MAX_MV) {
    return {
      ok: false,
      reason: `Enter input signal amplitude V_in between ${AF_VIN_MIN_MV} mV and ${AF_VIN_MAX_MV} mV.`,
    };
  }
  if (existing.length > 0 && existing[0].stageId !== live.stageId) {
    return {
      ok: false,
      reason:
        'Amplifier stage was changed after recording readings. Restore the recorded stage or clear the table first.',
    };
  }
  const duplicate = existing.some(
    (r) => Math.abs(r.frequencyHz - live.frequencyHz) / Math.max(1, r.frequencyHz) < 0.02
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: frequency ${formatAfFrequency(live.frequencyHz)} is already recorded. Select a different frequency.`,
    };
  }
  return { ok: true };
}

/**
 * Log-linear interpolation between two adjacent points (f1, g1) and (f2, g2)
 * where the gain crosses targetDb. Never extrapolates outside [f1, f2].
 */
function interpolateCutoffLogFreq(
  f1: number,
  g1: number,
  f2: number,
  g2: number,
  targetDb: number
): number | null {
  if (Math.abs(g2 - g1) < 1e-9) return null;
  const t = (targetDb - g1) / (g2 - g1);
  if (t < 0 || t > 1) return null;
  const logF = Math.log10(f1) + t * (Math.log10(f2) - Math.log10(f1));
  return Math.pow(10, logF);
}

/**
 * Compute full AF amplifier summary from recorded readings.
 * Never hides or recomputes readings when stageId changes; freezes recorded rows and gates the result.
 */
export function computeAfSummary(
  readings: AfReading[],
  activeStageId: AfStageId
): AfSummary {
  const totalReadings = readings.length;
  const recordedStageId = totalReadings > 0 ? readings[0].stageId : null;
  const stageMismatch = recordedStageId !== null && recordedStageId !== activeStageId;

  const sorted = [...readings].sort((a, b) => a.frequencyHz - b.frequencyHz);

  // Midband peak from student's actual recorded points
  let peakIdx = 0;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].gainDb > sorted[peakIdx].gainDb) {
      peakIdx = i;
    }
  }
  const lowSideCount = sorted.length > 0 ? peakIdx : 0;
  const highSideCount = sorted.length > 0 ? sorted.length - 1 - peakIdx : 0;

  const lockedBase: AfSummary = {
    totalReadings,
    minReadingsRequired: AF_MIN_READINGS,
    lowSideCount,
    highSideCount,
    minSidePointsRequired: AF_MIN_SIDE_POINTS,
    recordedStageId,
    stageMismatch,
    isUnlocked: false,
    unlockReason: null,
    midbandGain: null,
    midbandGainDb: null,
    cutoffLevelDb: null,
    lowerCutoffHz: null,
    upperCutoffHz: null,
    bandwidthHz: null,
    standardMidbandGain: null,
    standardMidbandGainDb: null,
    standardBandwidthHz: null,
    midbandGainErrorPct: null,
    bandwidthErrorPct: null,
  };

  if (totalReadings < AF_MIN_READINGS) {
    return {
      ...lockedBase,
      unlockReason: `Record at least ${AF_MIN_READINGS} distinct frequencies with at least ${AF_MIN_SIDE_POINTS} points on each side of the midband peak crossing both −3 dB cutoffs (current: ${totalReadings}/${AF_MIN_READINGS} total · ${lowSideCount}/${AF_MIN_SIDE_POINTS} low-side · ${highSideCount}/${AF_MIN_SIDE_POINTS} high-side).`,
    };
  }

  const peakRow = sorted[peakIdx];
  const midbandGain = peakRow.voltageGain;
  const midbandGainDb = peakRow.gainDb;
  const cutoffLevelDb = midbandGainDb - 3.0;

  // Lower cutoff f_L: scan from peakIdx downward to find crossing below cutoffLevelDb
  let lowerCutoffHz: number | null = null;
  for (let i = peakIdx; i > 0; i--) {
    const hi = sorted[i];
    const lo = sorted[i - 1];
    if (hi.gainDb >= cutoffLevelDb && lo.gainDb <= cutoffLevelDb) {
      lowerCutoffHz = interpolateCutoffLogFreq(
        lo.frequencyHz,
        lo.gainDb,
        hi.frequencyHz,
        hi.gainDb,
        cutoffLevelDb
      );
      break;
    }
  }

  // Upper cutoff f_H: scan from peakIdx upward to find crossing below cutoffLevelDb
  let upperCutoffHz: number | null = null;
  for (let i = peakIdx; i < sorted.length - 1; i++) {
    const lo = sorted[i];
    const hi = sorted[i + 1];
    if (lo.gainDb >= cutoffLevelDb && hi.gainDb <= cutoffLevelDb) {
      upperCutoffHz = interpolateCutoffLogFreq(
        lo.frequencyHz,
        lo.gainDb,
        hi.frequencyHz,
        hi.gainDb,
        cutoffLevelDb
      );
      break;
    }
  }

  const hasEnoughSides =
    lowSideCount >= AF_MIN_SIDE_POINTS && highSideCount >= AF_MIN_SIDE_POINTS;

  if (!hasEnoughSides || lowerCutoffHz === null || upperCutoffHz === null) {
    const missing: string[] = [];
    if (lowSideCount < AF_MIN_SIDE_POINTS) {
      missing.push(
        `at least ${AF_MIN_SIDE_POINTS} points below the midband peak (${lowSideCount}/${AF_MIN_SIDE_POINTS} low-side)`
      );
    }
    if (highSideCount < AF_MIN_SIDE_POINTS) {
      missing.push(
        `at least ${AF_MIN_SIDE_POINTS} points above the midband peak (${highSideCount}/${AF_MIN_SIDE_POINTS} high-side)`
      );
    }
    if (lowerCutoffHz === null) missing.push('a low frequency below −3 dB (e.g. 10–40 Hz)');
    if (upperCutoffHz === null) missing.push('a high frequency below −3 dB (e.g. 80–200 kHz)');
    return {
      ...lockedBase,
      midbandGain,
      midbandGainDb,
      cutoffLevelDb,
      lowerCutoffHz,
      upperCutoffHz,
      unlockReason: `Record ${missing.join(' and ')} so both −3 dB cutoff frequencies and roll-off slopes are resolved on both sides of the peak.`,
    };
  }

  const bandwidthHz = upperCutoffHz - lowerCutoffHz;
  const spec = AF_STAGES[recordedStageId!];
  const standardMidbandGain = spec.standardMidbandGain;
  const standardMidbandGainDb = 20 * Math.log10(standardMidbandGain);
  const standardBandwidthHz = spec.standardFhHz - spec.standardFlHz;
  const midbandGainErrorPct =
    (Math.abs(midbandGain - standardMidbandGain) / standardMidbandGain) * 100;
  const bandwidthErrorPct =
    (Math.abs(bandwidthHz - standardBandwidthHz) / standardBandwidthHz) * 100;

  return {
    totalReadings,
    minReadingsRequired: AF_MIN_READINGS,
    lowSideCount,
    highSideCount,
    minSidePointsRequired: AF_MIN_SIDE_POINTS,
    recordedStageId,
    stageMismatch,
    isUnlocked: true,
    unlockReason: null,
    midbandGain,
    midbandGainDb,
    cutoffLevelDb,
    lowerCutoffHz,
    upperCutoffHz,
    bandwidthHz,
    standardMidbandGain,
    standardMidbandGainDb,
    standardBandwidthHz,
    midbandGainErrorPct,
    bandwidthErrorPct,
  };
}
