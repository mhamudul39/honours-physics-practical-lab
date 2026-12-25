export type AmplifierWaveform = 'sine' | 'triangle';

export interface AmplifierReading {
  id: number;
  frequencyHz: number;
  vinMv: number;
  voutV: number;
  gainAv: number;
  gainDb: number;
  waveform: AmplifierWaveform;
}

export interface AmplifierState {
  powerOn: boolean;
  frequencyHz: number;
  vinMv: number;
  waveform: AmplifierWaveform;
  voutV: number;
  voutClipped: boolean;
  gainAv: number;
  gainDb: number;
  phaseShiftDeg: number;
  regionLabel: string;
}

export interface AmplifierValidation {
  allowed: boolean;
  reason?: string;
}

export interface AmplifierSummary {
  readingsCount: number;
  distinctFrequencyCount: number;
  unlocked: boolean;
  midbandGainAv: number | null;
  midbandGainDb: number | null;
  cutoffLevelAv: number | null;
  cutoffLevelDb: number | null;
  lowerCutoffHz: number | null;
  upperCutoffHz: number | null;
  bandwidthHz: number | null;
  percentErrorGain: number | null;
  percentErrorBw: number | null;
  bracketedBothCutoffs: boolean;
}

/** Single-stage RC-coupled CE amplifier nominal parameters (BC547, V_CC = 12 V). */
export const AMP_VCC_V = 12;
export const AMP_NOMINAL_MIDBAND_GAIN = 80.0;
export const AMP_NOMINAL_FL_HZ = 120;
export const AMP_NOMINAL_FH_HZ = 120000;
export const AMP_NOMINAL_BW_HZ = AMP_NOMINAL_FH_HZ - AMP_NOMINAL_FL_HZ; // 119,880 Hz
export const AMP_MAX_LINEAR_VOUT_V = 4.6;
export const MIN_AMP_FREQUENCIES = 5;

export const AMP_MIN_FREQ_HZ = 20;
export const AMP_MAX_FREQ_HZ = 500000;
export const AMP_VIN_PRESETS_MV = [10, 20, 30, 40] as const;
export const AMP_FREQ_PRESETS_HZ = [
  20,
  50,
  120,
  300,
  1000,
  5000,
  20000,
  60000,
  120000,
  250000,
  500000,
] as const;

export function formatFrequency(hz: number): string {
  if (hz >= 1_000_000) {
    const val = hz / 1_000_000;
    return `${Number.isInteger(val) ? val : val.toFixed(2)} MHz`;
  }
  if (hz >= 1000) {
    const val = hz / 1000;
    return `${Number.isInteger(val) ? val : val.toFixed(1)} kHz`;
  }
  return `${Math.round(hz)} Hz`;
}

/**
 * Exact single-stage RC-coupled CE amplifier magnitude response:
 * |A_v(f)| = A_mid / [sqrt(1 + (f_L / f)^2) * sqrt(1 + (f / f_H)^2)]
 */
export function computeAmplifierGain(frequencyHz: number): number {
  if (frequencyHz <= 0) return 0;
  const lowAtten = Math.sqrt(1 + (AMP_NOMINAL_FL_HZ / frequencyHz) ** 2);
  const highAtten = Math.sqrt(1 + (frequencyHz / AMP_NOMINAL_FH_HZ) ** 2);
  return AMP_NOMINAL_MIDBAND_GAIN / (lowAtten * highAtten);
}

/**
 * Phase response relative to input (180° CE inversion + low-freq lead - high-freq lag).
 */
export function computeAmplifierPhaseDeg(frequencyHz: number): number {
  if (frequencyHz <= 0) return 180;
  const lowLead = (Math.atan(AMP_NOMINAL_FL_HZ / frequencyHz) * 180) / Math.PI;
  const highLag = (Math.atan(frequencyHz / AMP_NOMINAL_FH_HZ) * 180) / Math.PI;
  return 180 + lowLead - highLag;
}

export function gainToDb(gainAv: number): number {
  if (gainAv <= 1e-6) return -60;
  return 20 * Math.log10(gainAv);
}

export function evaluateAmplifierCircuit(params: {
  powerOn: boolean;
  frequencyHz: number;
  vinMv: number;
  waveform: AmplifierWaveform;
}): AmplifierState {
  const { powerOn, frequencyHz, vinMv, waveform } = params;
  if (!powerOn) {
    return {
      powerOn: false,
      frequencyHz,
      vinMv,
      waveform,
      voutV: 0,
      voutClipped: false,
      gainAv: 0,
      gainDb: 0,
      phaseShiftDeg: 0,
      regionLabel: 'DC Power OFF (0.00 V)',
    };
  }

  const idealGain = computeAmplifierGain(frequencyHz);
  const rawVoutV = (vinMv / 1000) * idealGain;
  const voutClipped = rawVoutV > AMP_MAX_LINEAR_VOUT_V;
  const voutV = Math.min(rawVoutV, AMP_MAX_LINEAR_VOUT_V);
  const actualGain = vinMv > 0 ? voutV / (vinMv / 1000) : 0;
  const gainDb = gainToDb(actualGain);
  const phaseShiftDeg = computeAmplifierPhaseDeg(frequencyHz);

  let regionLabel = 'Midband (Flat Gain)';
  if (voutClipped) {
    regionLabel = 'Output Clipping (Lower V_in)';
  } else if (frequencyHz < AMP_NOMINAL_FL_HZ * 1.15) {
    regionLabel = 'Low-Frequency Roll-Off';
  } else if (frequencyHz > AMP_NOMINAL_FH_HZ * 0.85) {
    regionLabel = 'High-Frequency Roll-Off';
  }

  return {
    powerOn: true,
    frequencyHz,
    vinMv,
    waveform,
    voutV: Number(voutV.toFixed(3)),
    voutClipped,
    gainAv: Number(actualGain.toFixed(2)),
    gainDb: Number(gainDb.toFixed(2)),
    phaseShiftDeg: Number(phaseShiftDeg.toFixed(1)),
    regionLabel,
  };
}

export function validateAmplifierReading(
  state: AmplifierState,
  existingReadings: AmplifierReading[]
): AmplifierValidation {
  if (!state.powerOn) {
    return {
      allowed: false,
      reason: 'Switch the DC amplifier power supply ON before recording a reading.',
    };
  }
  if (state.voutClipped) {
    return {
      allowed: false,
      reason: 'Output signal is clipping — reduce input amplitude V_in to stay in the linear region.',
    };
  }
  const duplicate = existingReadings.some(
    (r) => Math.abs(r.frequencyHz - state.frequencyHz) / Math.max(1, state.frequencyHz) < 0.015
  );
  if (duplicate) {
    return {
      allowed: false,
      reason: `Duplicate reading refused: ${formatFrequency(state.frequencyHz)} is already recorded. Choose a different frequency.`,
    };
  }
  return { allowed: true };
}

export function createAmplifierReading(
  id: number,
  state: AmplifierState
): AmplifierReading {
  return {
    id,
    frequencyHz: Math.round(state.frequencyHz),
    vinMv: state.vinMv,
    voutV: state.voutV,
    gainAv: state.gainAv,
    gainDb: state.gainDb,
    waveform: state.waveform,
  };
}

function interpolateLogFreq(
  f1: number,
  g1: number,
  f2: number,
  g2: number,
  targetGain: number
): number {
  const denom = g2 - g1;
  if (Math.abs(denom) < 1e-9) return Math.sqrt(f1 * f2);
  const frac = Math.max(0, Math.min(1, (targetGain - g1) / denom));
  const logF = Math.log10(f1) + frac * (Math.log10(f2) - Math.log10(f1));
  return 10 ** logF;
}

export function computeAmplifierSummary(
  readings: AmplifierReading[]
): AmplifierSummary {
  const sorted = [...readings].sort((a, b) => a.frequencyHz - b.frequencyHz);
  const distinctFreqs = new Set(sorted.map((r) => Math.round(r.frequencyHz)));
  const distinctFrequencyCount = distinctFreqs.size;
  const unlocked = distinctFrequencyCount >= MIN_AMP_FREQUENCIES;

  if (!unlocked) {
    return {
      readingsCount: readings.length,
      distinctFrequencyCount,
      unlocked: false,
      midbandGainAv: null,
      midbandGainDb: null,
      cutoffLevelAv: null,
      cutoffLevelDb: null,
      lowerCutoffHz: null,
      upperCutoffHz: null,
      bandwidthHz: null,
      percentErrorGain: null,
      percentErrorBw: null,
      bracketedBothCutoffs: false,
    };
  }

  let peakIdx = 0;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].gainAv > sorted[peakIdx].gainAv) peakIdx = i;
  }
  const maxGain = sorted[peakIdx].gainAv;
  const flatBand = sorted.filter((r) => r.gainAv >= maxGain * 0.96);
  const midbandGainAv =
    flatBand.reduce((acc, r) => acc + r.gainAv, 0) / Math.max(1, flatBand.length);
  const midbandGainDb = gainToDb(midbandGainAv);
  const cutoffLevelAv = midbandGainAv / Math.SQRT2;
  const cutoffLevelDb = midbandGainDb - 3.01;

  // Extract lower -3 dB cutoff f_L from actual readings below peak
  let lowerCutoffHz: number | null = null;
  let bracketedLow = false;
  for (let i = peakIdx; i > 0; i--) {
    const hi = sorted[i];
    const lo = sorted[i - 1];
    if (lo.gainAv <= cutoffLevelAv && hi.gainAv >= cutoffLevelAv) {
      lowerCutoffHz = interpolateLogFreq(
        lo.frequencyHz,
        lo.gainAv,
        hi.frequencyHz,
        hi.gainAv,
        cutoffLevelAv
      );
      bracketedLow = true;
      break;
    }
  }
  if (lowerCutoffHz === null && sorted[0].frequencyHz < sorted[peakIdx].frequencyHz) {
    const lo = sorted[0];
    const ratioSq = (midbandGainAv / Math.max(0.1, lo.gainAv)) ** 2 - 1;
    if (ratioSq > 0.02) {
      lowerCutoffHz = lo.frequencyHz * Math.sqrt(ratioSq);
    }
  }

  // Extract upper -3 dB cutoff f_H from actual readings above peak
  let upperCutoffHz: number | null = null;
  let bracketedHigh = false;
  for (let i = peakIdx; i < sorted.length - 1; i++) {
    const lo = sorted[i];
    const hi = sorted[i + 1];
    if (lo.gainAv >= cutoffLevelAv && hi.gainAv <= cutoffLevelAv) {
      upperCutoffHz = interpolateLogFreq(
        lo.frequencyHz,
        lo.gainAv,
        hi.frequencyHz,
        hi.gainAv,
        cutoffLevelAv
      );
      bracketedHigh = true;
      break;
    }
  }
  if (upperCutoffHz === null && sorted[sorted.length - 1].frequencyHz > sorted[peakIdx].frequencyHz) {
    const hi = sorted[sorted.length - 1];
    const ratioSq = (midbandGainAv / Math.max(0.1, hi.gainAv)) ** 2 - 1;
    if (ratioSq > 0.02) {
      upperCutoffHz = hi.frequencyHz / Math.sqrt(ratioSq);
    }
  }

  const bandwidthHz =
    lowerCutoffHz !== null && upperCutoffHz !== null && upperCutoffHz > lowerCutoffHz
      ? upperCutoffHz - lowerCutoffHz
      : null;

  const percentErrorGain =
    (Math.abs(midbandGainAv - AMP_NOMINAL_MIDBAND_GAIN) / AMP_NOMINAL_MIDBAND_GAIN) * 100;
  const percentErrorBw =
    bandwidthHz !== null
      ? (Math.abs(bandwidthHz - AMP_NOMINAL_BW_HZ) / AMP_NOMINAL_BW_HZ) * 100
      : null;

  return {
    readingsCount: readings.length,
    distinctFrequencyCount,
    unlocked: true,
    midbandGainAv: Number(midbandGainAv.toFixed(2)),
    midbandGainDb: Number(midbandGainDb.toFixed(2)),
    cutoffLevelAv: Number(cutoffLevelAv.toFixed(2)),
    cutoffLevelDb: Number(cutoffLevelDb.toFixed(2)),
    lowerCutoffHz: lowerCutoffHz !== null ? Math.round(lowerCutoffHz) : null,
    upperCutoffHz: upperCutoffHz !== null ? Math.round(upperCutoffHz) : null,
    bandwidthHz: bandwidthHz !== null ? Math.round(bandwidthHz) : null,
    percentErrorGain: Number(percentErrorGain.toFixed(2)),
    percentErrorBw: percentErrorBw !== null ? Number(percentErrorBw.toFixed(2)) : null,
    bracketedBothCutoffs: bracketedLow && bracketedHigh,
  };
}

/**
 * Samples smooth frequency-response curve from 10 Hz to 1 MHz in log-frequency steps.
 */
export function sampleAmplifierCurve(
  midbandGain = AMP_NOMINAL_MIDBAND_GAIN,
  fL = AMP_NOMINAL_FL_HZ,
  fH = AMP_NOMINAL_FH_HZ,
  steps = 90
): Array<{ frequencyHz: number; logFreq: number; gainAv: number; gainDb: number }> {
  const pts: Array<{ frequencyHz: number; logFreq: number; gainAv: number; gainDb: number }> = [];
  const logMin = 1; // 10 Hz
  const logMax = 6; // 1 MHz
  for (let i = 0; i <= steps; i++) {
    const logFreq = logMin + ((logMax - logMin) * i) / steps;
    const f = 10 ** logFreq;
    const gainAv =
      midbandGain /
      (Math.sqrt(1 + (fL / f) ** 2) * Math.sqrt(1 + (f / fH) ** 2));
    pts.push({
      frequencyHz: f,
      logFreq,
      gainAv,
      gainDb: gainToDb(gainAv),
    });
  }
  return pts;
}
