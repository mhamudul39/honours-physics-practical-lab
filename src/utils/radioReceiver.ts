/**
 * Pure physics engine for Experiment: Transistor Radio Receiver (AM Tuning & Selectivity).
 *
 * Physical model:
 * - Parallel LC tuning circuit: resonant frequency f0 = 1 / (2 * pi * sqrt(L * C))
 * - Tuned AM selectivity curve (RF tank -> diode detector -> AF amplifier):
 *     V_out(f) = V_peak / sqrt(1 + Q^2 * (f/f0 - f0/f)^2)
 * - Quality factor from measured -3 dB bandwidth (at 0.7071 * V_peak):
 *     BW = f2 - f1,   Q = f0 / BW
 *
 * Strict integrity guarantees:
 * - Zero leakage of f0, BW, or Q before measurements unlock.
 * - Changing bench coil (L) or tuning capacitor (C) after recording freezes
 *   existing rows, flags setupMismatch, and gates Result until restored/cleared.
 * - Displayed rounded table values reproduce all calculations identically.
 */

export type ReceiverBenchId = 'coil-mw-a' | 'coil-mw-b';

export interface ReceiverBenchSpec {
  id: ReceiverBenchId;
  /** Safe pre-measurement label shown in selector (never leaks f0 or Q) */
  safeLabel: string;
  /** Revealed label shown only after Result unlocks */
  revealedLabel: string;
  inductanceUh: number;
  /** Internal loaded Q factor (hidden before unlock) */
  trueQ: number;
  /** Peak demodulated audio output in mV at resonance */
  peakAudioMv: number;
}

export const RECEIVER_BENCHES: Record<ReceiverBenchId, ReceiverBenchSpec> = {
  'coil-mw-a': {
    id: 'coil-mw-a',
    safeLabel: 'Receiver Coil A (Ferrite-Rod MW Tank, L = 200 μH)',
    revealedLabel: 'Receiver Coil A (L = 200 μH, nominal loaded Q = 40.0)',
    inductanceUh: 200,
    trueQ: 40.0,
    peakAudioMv: 800,
  },
  'coil-mw-b': {
    id: 'coil-mw-b',
    safeLabel: 'Receiver Coil B (Ferrite-Rod MW Tank, L = 250 μH)',
    revealedLabel: 'Receiver Coil B (L = 250 μH, nominal loaded Q = 30.0)',
    inductanceUh: 250,
    trueQ: 30.0,
    peakAudioMv: 720,
  },
};

export const RECEIVER_BENCH_LIST: ReceiverBenchSpec[] = [
  RECEIVER_BENCHES['coil-mw-a'],
  RECEIVER_BENCHES['coil-mw-b'],
];

export const RX_CAP_MIN_PF = 60;
export const RX_CAP_MAX_PF = 450;
export const RX_CAP_PRESETS_PF = [125, 160, 220, 320] as const;

export const RX_FREQ_MIN_KHZ = 450;
export const RX_FREQ_MAX_KHZ = 1650;

/** Neutral test-station frequency presets (do not encode exact f0 answers) */
export const RX_FREQ_PRESETS_KHZ = [940, 975, 992, 1006, 1020, 1038, 1070] as const;

export interface ReceiverLiveInput {
  powerOn: boolean;
  benchId: ReceiverBenchId;
  tuningCapPf: number;
  signalFreqKhz: number;
}

export interface ReceiverLiveState {
  powerOn: boolean;
  benchId: ReceiverBenchId;
  inductanceUh: number;
  tuningCapPf: number;
  /** Variable capacitor dial position 0–100% corresponding to [60, 450] pF */
  dialPositionPct: number;
  signalFreqKhz: number;
  isValidInput: boolean;
  /** Demodulated 1 kHz audio output voltage in mV (rounded to 0.1 mV) */
  audioOutputMv: number;
  /** Relative signal meter 0..1 for SVG oscilloscope/speaker display */
  signalStrength: number;
  statusText: string;
}

export interface ReceiverReading {
  id: string;
  benchId: ReceiverBenchId;
  inductanceUh: number;
  tuningCapPf: number;
  dialPositionPct: number;
  signalFreqKhz: number;
  audioOutputMv: number;
}

export interface ReceiverValidationResult {
  ok: boolean;
  reason: string | null;
}

export interface ReceiverSummary {
  totalReadings: number;
  minReadingsRequired: number;
  setupMismatch: boolean;
  recordedBenchId: ReceiverBenchId | null;
  recordedCapPf: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** Measured peak voltage from recorded points (mV) */
  peakVoltageMv: number | null;
  /** Measured resonant frequency at peak output (kHz) */
  measuredF0Khz: number | null;
  /** -3 dB threshold voltage = 0.7071 * peakVoltageMv (mV) */
  cutoffVoltageMv: number | null;
  /** Interpolated lower -3 dB frequency f1 (kHz) */
  lowerCutoffKhz: number | null;
  /** Interpolated upper -3 dB frequency f2 (kHz) */
  upperCutoffKhz: number | null;
  /** Measured -3 dB bandwidth BW = f2 - f1 (kHz) */
  bandwidthKhz: number | null;
  /** Measured quality factor Q = f0 / BW */
  measuredQ: number | null;
  /** Theoretical f0 = 1 / (2*pi*sqrt(L*C)) in kHz (only populated when unlocked) */
  theoreticalF0Khz: number | null;
  /** Nominal coil Q (only populated when unlocked) */
  nominalQ: number | null;
  /** Percentage error of measured f0 vs formula */
  f0ErrorPct: number | null;
  /** Percentage error of measured Q vs nominal coil Q */
  qErrorPct: number | null;
}

/**
 * Exact theoretical LC resonance frequency f0 = 1 / (2 * pi * sqrt(L * C)) in kHz.
 * L in microhenries (uH = 1e-6 H), C in picofarads (pF = 1e-12 F).
 */
export function computeReceiverResonanceKhz(inductanceUh: number, tuningCapPf: number): number {
  const lH = inductanceUh * 1e-6;
  const cF = tuningCapPf * 1e-12;
  return 1 / (2 * Math.PI * Math.sqrt(lH * cF)) / 1000;
}

export function computeDialPositionPct(tuningCapPf: number): number {
  const clamped = Math.min(RX_CAP_MAX_PF, Math.max(RX_CAP_MIN_PF, tuningCapPf));
  return Number((((clamped - RX_CAP_MIN_PF) / (RX_CAP_MAX_PF - RX_CAP_MIN_PF)) * 100).toFixed(1));
}

function deterministicRipple(freqKhz: number, capPf: number): number {
  const s = Math.sin(freqKhz * 0.173 + capPf * 0.091);
  return 1 + s * 0.0025; // ±0.25% realistic instrument ripple
}

export function computeReceiverLiveState(input: ReceiverLiveInput): ReceiverLiveState {
  const bench = RECEIVER_BENCHES[input.benchId];
  const validCap =
    Number.isFinite(input.tuningCapPf) &&
    input.tuningCapPf >= RX_CAP_MIN_PF &&
    input.tuningCapPf <= RX_CAP_MAX_PF;
  const validFreq =
    Number.isFinite(input.signalFreqKhz) &&
    input.signalFreqKhz >= RX_FREQ_MIN_KHZ &&
    input.signalFreqKhz <= RX_FREQ_MAX_KHZ;
  const isValidInput = validCap && validFreq;
  const dialPositionPct = validCap ? computeDialPositionPct(input.tuningCapPf) : 0;

  if (!input.powerOn) {
    return {
      powerOn: false,
      benchId: input.benchId,
      inductanceUh: bench.inductanceUh,
      tuningCapPf: validCap ? Number(input.tuningCapPf.toFixed(1)) : 0,
      dialPositionPct,
      signalFreqKhz: validFreq ? Number(input.signalFreqKhz.toFixed(1)) : 0,
      isValidInput,
      audioOutputMv: 0,
      signalStrength: 0,
      statusText: 'Receiver +9 V DC supply is OFF. Switch ON to tune the AM station.',
    };
  }

  if (!isValidInput) {
    return {
      powerOn: true,
      benchId: input.benchId,
      inductanceUh: bench.inductanceUh,
      tuningCapPf: validCap ? Number(input.tuningCapPf.toFixed(1)) : 0,
      dialPositionPct,
      signalFreqKhz: validFreq ? Number(input.signalFreqKhz.toFixed(1)) : 0,
      isValidInput: false,
      audioOutputMv: 0,
      signalStrength: 0,
      statusText: `Enter tuning C (${RX_CAP_MIN_PF}–${RX_CAP_MAX_PF} pF) and station f (${RX_FREQ_MIN_KHZ}–${RX_FREQ_MAX_KHZ} kHz).`,
    };
  }

  const f0 = computeReceiverResonanceKhz(bench.inductanceUh, input.tuningCapPf);
  const f = input.signalFreqKhz;
  const detune = bench.trueQ * (f / f0 - f0 / f);
  const response = 1 / Math.sqrt(1 + detune * detune);
  const rawMv = bench.peakAudioMv * response * deterministicRipple(f, input.tuningCapPf);
  const audioOutputMv = Number(Math.max(1.0, rawMv).toFixed(1));
  const signalStrength = Math.min(1, audioOutputMv / bench.peakAudioMv);

  const toneNote =
    signalStrength >= 0.9
      ? 'Strong tuned reception near peak.'
      : signalStrength >= 0.55
        ? 'Moderate off-peak reception inside passband skirt.'
        : 'Weak off-resonance output (rejected by LC selectivity).';

  return {
    powerOn: true,
    benchId: input.benchId,
    inductanceUh: bench.inductanceUh,
    tuningCapPf: Number(input.tuningCapPf.toFixed(1)),
    dialPositionPct,
    signalFreqKhz: Number(f.toFixed(1)),
    isValidInput: true,
    audioOutputMv,
    signalStrength,
    statusText: `Station f = ${f.toFixed(1)} kHz → Audio V_out = ${audioOutputMv.toFixed(1)} mV. ${toneNote}`,
  };
}

export function validateReceiverReading(
  live: ReceiverLiveState,
  existing: ReceiverReading[]
): ReceiverValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the +9 V DC receiver supply before recording readings.',
    };
  }
  if (!live.isValidInput) {
    return {
      ok: false,
      reason: `Enter valid tuning capacitance (${RX_CAP_MIN_PF}–${RX_CAP_MAX_PF} pF) and test frequency (${RX_FREQ_MIN_KHZ}–${RX_FREQ_MAX_KHZ} kHz).`,
    };
  }
  if (existing.length > 0) {
    const first = existing[0];
    if (
      first.benchId !== live.benchId ||
      Math.abs(first.tuningCapPf - live.tuningCapPf) > 0.05
    ) {
      return {
        ok: false,
        reason:
          'Receiver coil or tuning capacitance C changed after recording. Restore the recorded tuning setup or clear the table to continue.',
      };
    }
  }
  const dup = existing.some((r) => Math.abs(r.signalFreqKhz - live.signalFreqKhz) < 0.5);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate station frequency refused: f = ${live.signalFreqKhz.toFixed(1)} kHz is already recorded.`,
    };
  }
  return { ok: true, reason: null };
}

export function createReceiverReading(live: ReceiverLiveState): ReceiverReading {
  return {
    id: `rx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    benchId: live.benchId,
    inductanceUh: live.inductanceUh,
    tuningCapPf: live.tuningCapPf,
    dialPositionPct: live.dialPositionPct,
    signalFreqKhz: live.signalFreqKhz,
    audioOutputMv: live.audioOutputMv,
  };
}

export function computeReceiverSummary(
  readings: ReceiverReading[],
  activeBenchId: ReceiverBenchId,
  activeCapPf: number
): ReceiverSummary {
  const minReadingsRequired = 3;
  const totalReadings = readings.length;

  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      minReadingsRequired,
      setupMismatch: false,
      recordedBenchId: null,
      recordedCapPf: null,
      isUnlocked: false,
      unlockReason:
        'Record at least 3 distinct frequencies spanning the resonance peak and both −3 dB skirts.',
      peakVoltageMv: null,
      measuredF0Khz: null,
      cutoffVoltageMv: null,
      lowerCutoffKhz: null,
      upperCutoffKhz: null,
      bandwidthKhz: null,
      measuredQ: null,
      theoreticalF0Khz: null,
      nominalQ: null,
      f0ErrorPct: null,
      qErrorPct: null,
    };
  }

  const recordedBenchId = readings[0].benchId;
  const recordedCapPf = readings[0].tuningCapPf;
  const setupMismatch =
    recordedBenchId !== activeBenchId ||
    !Number.isFinite(activeCapPf) ||
    Math.abs(recordedCapPf - activeCapPf) > 0.05;

  const sorted = [...readings].sort((a, b) => a.signalFreqKhz - b.signalFreqKhz);
  let peakIdx = 0;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].audioOutputMv > sorted[peakIdx].audioOutputMv) {
      peakIdx = i;
    }
  }

  const peakRow = sorted[peakIdx];
  const peakVoltageMv = peakRow.audioOutputMv;
  const measuredF0Khz = peakRow.signalFreqKhz;
  const cutoffVoltageMv = Number((peakVoltageMv * Math.SQRT1_2).toFixed(1));

  // Linearly interpolate lower -3 dB frequency f1 on the left skirt
  let lowerCutoffKhz: number | null = null;
  for (let i = peakIdx; i > 0; i--) {
    const hi = sorted[i];
    const lo = sorted[i - 1];
    if (hi.audioOutputMv >= cutoffVoltageMv && lo.audioOutputMv <= cutoffVoltageMv) {
      const denom = hi.audioOutputMv - lo.audioOutputMv;
      const frac = denom > 1e-6 ? (cutoffVoltageMv - lo.audioOutputMv) / denom : 0.5;
      lowerCutoffKhz = Number(
        (lo.signalFreqKhz + frac * (hi.signalFreqKhz - lo.signalFreqKhz)).toFixed(2)
      );
      break;
    }
  }

  // Linearly interpolate upper -3 dB frequency f2 on the right skirt
  let upperCutoffKhz: number | null = null;
  for (let i = peakIdx; i < sorted.length - 1; i++) {
    const lo = sorted[i];
    const hi = sorted[i + 1];
    if (lo.audioOutputMv >= cutoffVoltageMv && hi.audioOutputMv <= cutoffVoltageMv) {
      const denom = lo.audioOutputMv - hi.audioOutputMv;
      const frac = denom > 1e-6 ? (lo.audioOutputMv - cutoffVoltageMv) / denom : 0.5;
      upperCutoffKhz = Number(
        (lo.signalFreqKhz + frac * (hi.signalFreqKhz - lo.signalFreqKhz)).toFixed(2)
      );
      break;
    }
  }

  if (setupMismatch) {
    return {
      totalReadings,
      minReadingsRequired,
      setupMismatch: true,
      recordedBenchId,
      recordedCapPf,
      isUnlocked: false,
      unlockReason:
        'Receiver coil or tuning capacitance C changed after recording. Restore the recorded tuning setup or clear readings to unlock results.',
      peakVoltageMv,
      measuredF0Khz,
      cutoffVoltageMv,
      lowerCutoffKhz: null,
      upperCutoffKhz: null,
      bandwidthKhz: null,
      measuredQ: null,
      theoreticalF0Khz: null,
      nominalQ: null,
      f0ErrorPct: null,
      qErrorPct: null,
    };
  }

  if (totalReadings < minReadingsRequired) {
    return {
      totalReadings,
      minReadingsRequired,
      setupMismatch: false,
      recordedBenchId,
      recordedCapPf,
      isUnlocked: false,
      unlockReason: `Record at least ${minReadingsRequired} distinct frequencies (${totalReadings} / ${minReadingsRequired} recorded so far).`,
      peakVoltageMv,
      measuredF0Khz,
      cutoffVoltageMv,
      lowerCutoffKhz,
      upperCutoffKhz,
      bandwidthKhz: null,
      measuredQ: null,
      theoreticalF0Khz: null,
      nominalQ: null,
      f0ErrorPct: null,
      qErrorPct: null,
    };
  }

  if (lowerCutoffKhz === null || upperCutoffKhz === null || upperCutoffKhz <= lowerCutoffKhz) {
    return {
      totalReadings,
      minReadingsRequired,
      setupMismatch: false,
      recordedBenchId,
      recordedCapPf,
      isUnlocked: false,
      unlockReason:
        'Record test frequencies on BOTH sides of resonance where output drops below 70.7% (−3 dB) of the peak to determine bandwidth and Q factor.',
      peakVoltageMv,
      measuredF0Khz,
      cutoffVoltageMv,
      lowerCutoffKhz,
      upperCutoffKhz,
      bandwidthKhz: null,
      measuredQ: null,
      theoreticalF0Khz: null,
      nominalQ: null,
      f0ErrorPct: null,
      qErrorPct: null,
    };
  }

  const bandwidthKhz = Number((upperCutoffKhz - lowerCutoffKhz).toFixed(2));
  const measuredQ = Number((measuredF0Khz / bandwidthKhz).toFixed(2));

  const bench = RECEIVER_BENCHES[recordedBenchId];
  const theoreticalF0Khz = Number(
    computeReceiverResonanceKhz(bench.inductanceUh, recordedCapPf).toFixed(2)
  );
  const nominalQ = bench.trueQ;
  const f0ErrorPct = Number(
    ((Math.abs(measuredF0Khz - theoreticalF0Khz) / theoreticalF0Khz) * 100).toFixed(2)
  );
  const qErrorPct = Number(((Math.abs(measuredQ - nominalQ) / nominalQ) * 100).toFixed(2));

  return {
    totalReadings,
    minReadingsRequired,
    setupMismatch: false,
    recordedBenchId,
    recordedCapPf,
    isUnlocked: true,
    unlockReason: null,
    peakVoltageMv,
    measuredF0Khz,
    cutoffVoltageMv,
    lowerCutoffKhz,
    upperCutoffKhz,
    bandwidthKhz,
    measuredQ,
    theoreticalF0Khz,
    nominalQ,
    f0ErrorPct,
    qErrorPct,
  };
}
