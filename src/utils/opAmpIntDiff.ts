/**
 * Pure analog electronics physics, waveform synthesis & error analysis for
 * Op-Amp (IC 741) Integrator and Differentiator Circuits.
 *
 * Integrator:     V_out(t) = -(1 / RC) ∫ V_in(t) dt
 *   - Square   -> Triangle (Inverted),  V_out_peak = V_in / (4 · f · R · C)
 *   - Sine     -> Cosine (+90° lead),   V_out_peak = V_in / (2π · f · R · C)
 *   - Triangle -> Parabolic wave,       V_out_peak = V_in / (8 · f · R · C)
 *
 * Differentiator: V_out(t) = -R · C · dV_in(t)/dt
 *   - Triangle -> Square (Inverted),    V_out_peak = 4 · f · R · C · V_in
 *   - Sine     -> Cosine (−90° lag),    V_out_peak = 2π · f · R · C · V_in
 *   - Square   -> Edge Spikes (R_s=R/5) V_out_peak = 5 · V_in (damped step impulse)
 *
 * Dual DC supply: ±15 V (starts Power OFF, linear rail limit ±13.5 V).
 */

export type OpAmpIntDiffMode = 'integrator' | 'differentiator';
export type OpAmpWaveform = 'square' | 'triangle' | 'sine';
export type OpAmpRcPresetId = 'rc-100us' | 'rc-200us';

export interface OpAmpRcPreset {
  id: OpAmpRcPresetId;
  label: string;
  shortLabel: string;
  rKohm: number;
  cMicroF: number;
  rcSeconds: number;
  rcMs: number;
  f0Hz: number; // 1 / (2π RC)
}

export const OPAMP_INTDIFF_RC_PRESETS: Record<OpAmpRcPresetId, OpAmpRcPreset> = {
  'rc-100us': {
    id: 'rc-100us',
    label: 'R = 10 kΩ, C = 0.01 µF (RC = 0.10 ms)',
    shortLabel: '10 kΩ · 0.01 µF (0.10 ms)',
    rKohm: 10.0,
    cMicroF: 0.01,
    rcSeconds: 1.0e-4,
    rcMs: 0.1,
    f0Hz: Number((1 / (2 * Math.PI * 1.0e-4)).toFixed(1)),
  },
  'rc-200us': {
    id: 'rc-200us',
    label: 'R = 20 kΩ, C = 0.01 µF (RC = 0.20 ms)',
    shortLabel: '20 kΩ · 0.01 µF (0.20 ms)',
    rKohm: 20.0,
    cMicroF: 0.01,
    rcSeconds: 2.0e-4,
    rcMs: 0.2,
    f0Hz: Number((1 / (2 * Math.PI * 2.0e-4)).toFixed(1)),
  },
};

export const OPAMP_INTDIFF_RC_LIST: OpAmpRcPreset[] = [
  OPAMP_INTDIFF_RC_PRESETS['rc-100us'],
  OPAMP_INTDIFF_RC_PRESETS['rc-200us'],
];

export const OPAMP_INTDIFF_MODES: Record<
  OpAmpIntDiffMode,
  {
    id: OpAmpIntDiffMode;
    label: string;
    shortName: string;
    formula: string;
  }
> = {
  integrator: {
    id: 'integrator',
    label: 'Op-Amp Integrator  (V_out = −(1/RC) ∫ V_in dt)',
    shortName: 'Integrator',
    formula: 'V_out(t) = −(1 / RC) ∫ V_in(t) dt',
  },
  differentiator: {
    id: 'differentiator',
    label: 'Op-Amp Differentiator  (V_out = −RC · dV_in/dt)',
    shortName: 'Differentiator',
    formula: 'V_out(t) = −RC · dV_in(t) / dt',
  },
};

export const OPAMP_INTDIFF_MODE_LIST = [
  OPAMP_INTDIFF_MODES.integrator,
  OPAMP_INTDIFF_MODES.differentiator,
];

export const OPAMP_WAVEFORMS: Record<
  OpAmpWaveform,
  { id: OpAmpWaveform; label: string; shortName: string }
> = {
  square: { id: 'square', label: 'Square Wave', shortName: 'Square' },
  triangle: { id: 'triangle', label: 'Triangle Wave', shortName: 'Triangle' },
  sine: { id: 'sine', label: 'Sine Wave', shortName: 'Sine' },
};

export const OPAMP_WAVEFORM_LIST = [
  OPAMP_WAVEFORMS.square,
  OPAMP_WAVEFORMS.triangle,
  OPAMP_WAVEFORMS.sine,
];

export const OPAMP_FREQ_PRESETS = [500, 1000, 1500, 2000, 3000, 4000, 5000] as const;
export const OPAMP_INTDIFF_VSAT = 13.5;
export const OPAMP_INTDIFF_MIN_READINGS = 3;

export interface OpAmpIntDiffLiveParams {
  powerOn: boolean;
  mode: OpAmpIntDiffMode;
  waveform: OpAmpWaveform;
  rcPresetId: OpAmpRcPresetId;
  freqHz: number; // 200..5000 Hz
  vInPeak: number; // 0.5..3.0 V
}

export interface OpAmpIntDiffLiveState {
  powerOn: boolean;
  mode: OpAmpIntDiffMode;
  waveform: OpAmpWaveform;
  rcPresetId: OpAmpRcPresetId;
  rKohm: number;
  cMicroF: number;
  rcSeconds: number;
  rcMs: number;
  freqHz: number;
  vInPeak: number;
  vOutPeak: number;
  theoreticalVoutPeak: number;
  outputShape: string;
  phaseNote: string;
  isSaturated: boolean;
  statusText: string;
}

export interface OpAmpIntDiffReading {
  id: string;
  mode: OpAmpIntDiffMode;
  waveform: OpAmpWaveform;
  rcPresetId: OpAmpRcPresetId;
  rKohm: number;
  cMicroF: number;
  rcSeconds: number;
  freqHz: number;
  vInPeak: number;
  vOutPeak: number;
  theoreticalVoutPeak: number;
  outputShape: string;
  errorPct: number;
  measuredRcMs: number | null;
}

export interface OpAmpIntDiffValidation {
  ok: boolean;
  reason: string | null;
}

export interface OpAmpIntDiffSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: OpAmpIntDiffReading[];
  integratorReadings: OpAmpIntDiffReading[];
  differentiatorReadings: OpAmpIntDiffReading[];
  recordedRcPresetId: OpAmpRcPresetId | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  meanErrorPct: number | null;
  meanMeasuredRcMs: number | null;
  rcErrorPct: number | null;
  squareToTriangleVerified: boolean;
  triangleToSquareVerified: boolean;
  sinePhaseVerified: boolean;
}

export function getOutputShapeInfo(
  mode: OpAmpIntDiffMode,
  waveform: OpAmpWaveform
): { shape: string; phaseNote: string } {
  if (mode === 'integrator') {
    if (waveform === 'square') {
      return { shape: 'Triangle (Inverted)', phaseNote: 'Square → Triangle' };
    }
    if (waveform === 'triangle') {
      return { shape: 'Parabolic', phaseNote: 'Triangle → Parabolic' };
    }
    return { shape: 'Cosine (+90°)', phaseNote: 'Sine → +90° Cosine' };
  }
  if (waveform === 'triangle') {
    return { shape: 'Square (Inverted)', phaseNote: 'Triangle → Square' };
  }
  if (waveform === 'square') {
    return { shape: 'Edge Spikes', phaseNote: 'Square → Impulses' };
  }
  return { shape: 'Cosine (−90°)', phaseNote: 'Sine → −90° Cosine' };
}

export function theoreticalIntDiffVoutPeak(
  mode: OpAmpIntDiffMode,
  waveform: OpAmpWaveform,
  freqHz: number,
  vInPeak: number,
  rcSeconds: number
): number {
  const f = Math.max(10, freqHz);
  if (mode === 'integrator') {
    if (waveform === 'square') return vInPeak / (4 * f * rcSeconds);
    if (waveform === 'triangle') return vInPeak / (8 * f * rcSeconds);
    return vInPeak / (2 * Math.PI * f * rcSeconds);
  }
  // Differentiator
  if (waveform === 'triangle') return 4 * f * rcSeconds * vInPeak;
  if (waveform === 'sine') return 2 * Math.PI * f * rcSeconds * vInPeak;
  // Practical R_s-damped differentiator on Square wave (R_s = R / 5)
  return 5 * vInPeak;
}

export function inferRcMsFromReading(
  mode: OpAmpIntDiffMode,
  waveform: OpAmpWaveform,
  freqHz: number,
  vInPeak: number,
  vOutPeak: number
): number | null {
  if (vOutPeak <= 1e-6 || vInPeak <= 1e-6 || freqHz <= 0) return null;
  if (mode === 'integrator') {
    if (waveform === 'square') return Number(((vInPeak / (4 * freqHz * vOutPeak)) * 1000).toFixed(4));
    if (waveform === 'triangle') return Number(((vInPeak / (8 * freqHz * vOutPeak)) * 1000).toFixed(4));
    return Number(((vInPeak / (2 * Math.PI * freqHz * vOutPeak)) * 1000).toFixed(4));
  }
  if (waveform === 'triangle') return Number(((vOutPeak / (4 * freqHz * vInPeak)) * 1000).toFixed(4));
  if (waveform === 'sine') return Number(((vOutPeak / (2 * Math.PI * freqHz * vInPeak)) * 1000).toFixed(4));
  // Square edge spikes depend on R/R_s damping rather than RC frequency slope
  return null;
}

export function computeOpAmpIntDiffLiveState(
  params: OpAmpIntDiffLiveParams
): OpAmpIntDiffLiveState {
  const { powerOn, mode, waveform, rcPresetId } = params;
  const preset = OPAMP_INTDIFF_RC_PRESETS[rcPresetId];
  const freqHz = Math.round(Math.max(200, Math.min(5000, params.freqHz)));
  const vInPeak = Number(Math.max(0.5, Math.min(3.0, params.vInPeak)).toFixed(2));
  const { shape: outputShape, phaseNote } = getOutputShapeInfo(mode, waveform);
  const theoreticalRaw = theoreticalIntDiffVoutPeak(
    mode,
    waveform,
    freqHz,
    vInPeak,
    preset.rcSeconds
  );
  const theoreticalVoutPeak = Number(theoreticalRaw.toFixed(3));

  if (!powerOn) {
    return {
      powerOn: false,
      mode,
      waveform,
      rcPresetId,
      rKohm: preset.rKohm,
      cMicroF: preset.cMicroF,
      rcSeconds: preset.rcSeconds,
      rcMs: preset.rcMs,
      freqHz,
      vInPeak,
      vOutPeak: 0,
      theoreticalVoutPeak,
      outputShape,
      phaseNote,
      isSaturated: false,
      statusText: 'Power OFF — switch ±15 V dual DC supply ON to observe output waveforms.',
    };
  }

  // Deterministic component tolerance (±0.6%) mimicking real 1% R and 5% C
  const tol =
    1 +
    0.006 *
      Math.sin(
        freqHz * 0.0031 +
          (mode === 'integrator' ? 0.4 : 1.7) +
          (waveform === 'square' ? 0.2 : waveform === 'triangle' ? 1.1 : 2.3)
      );
  const rawVout = theoreticalRaw * tol;
  const isSaturated = rawVout > OPAMP_INTDIFF_VSAT;
  const vOutPeak = Number((isSaturated ? OPAMP_INTDIFF_VSAT : rawVout).toFixed(3));

  const statusText = isSaturated
    ? `Output clipped at ±${OPAMP_INTDIFF_VSAT.toFixed(1)} V rail! Adjust frequency or reduce V_in for linear operation.`
    : `${OPAMP_INTDIFF_MODES[mode].shortName}: ${phaseNote} at f = ${freqHz} Hz · V_in = ${vInPeak.toFixed(2)} V → V_out = ${vOutPeak.toFixed(3)} V`;

  return {
    powerOn: true,
    mode,
    waveform,
    rcPresetId,
    rKohm: preset.rKohm,
    cMicroF: preset.cMicroF,
    rcSeconds: preset.rcSeconds,
    rcMs: preset.rcMs,
    freqHz,
    vInPeak,
    vOutPeak,
    theoreticalVoutPeak,
    outputShape,
    phaseNote,
    isSaturated,
    statusText,
  };
}

export function validateOpAmpIntDiffReading(
  live: OpAmpIntDiffLiveState,
  readings: OpAmpIntDiffReading[]
): OpAmpIntDiffValidation {
  if (!live.powerOn) {
    return { ok: false, reason: 'Switch ±15 V Dual Power Supply ON before recording readings.' };
  }
  if (live.isSaturated) {
    return {
      ok: false,
      reason: `Output is saturated at ±${OPAMP_INTDIFF_VSAT.toFixed(1)} V. Adjust frequency or reduce V_in to avoid clipping.`,
    };
  }
  if (readings.length > 0 && readings[0].rcPresetId !== live.rcPresetId) {
    const recPreset = OPAMP_INTDIFF_RC_PRESETS[readings[0].rcPresetId];
    return {
      ok: false,
      reason: `RC component preset changed after recording (recorded ${recPreset.shortLabel}). Restore recorded RC or clear the table to start a new run.`,
    };
  }
  const dup = readings.some(
    (r) =>
      r.mode === live.mode &&
      r.waveform === live.waveform &&
      Math.abs(r.freqHz - live.freqHz) < 1 &&
      Math.abs(r.vInPeak - live.vInPeak) < 0.01
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate setting: ${OPAMP_INTDIFF_MODES[live.mode].shortName} (${OPAMP_WAVEFORMS[live.waveform].shortName}) at f = ${live.freqHz} Hz, V_in = ${live.vInPeak.toFixed(2)} V is already recorded.`,
    };
  }
  return { ok: true, reason: null };
}

export function createOpAmpIntDiffReading(
  live: OpAmpIntDiffLiveState
): OpAmpIntDiffReading {
  const errorPct = Number(
    (
      (Math.abs(live.vOutPeak - live.theoreticalVoutPeak) /
        Math.max(1e-9, live.theoreticalVoutPeak)) *
      100
    ).toFixed(2)
  );
  const measuredRcMs = inferRcMsFromReading(
    live.mode,
    live.waveform,
    live.freqHz,
    live.vInPeak,
    live.vOutPeak
  );

  return {
    id: `intdiff-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode: live.mode,
    waveform: live.waveform,
    rcPresetId: live.rcPresetId,
    rKohm: live.rKohm,
    cMicroF: live.cMicroF,
    rcSeconds: live.rcSeconds,
    freqHz: live.freqHz,
    vInPeak: live.vInPeak,
    vOutPeak: live.vOutPeak,
    theoreticalVoutPeak: live.theoreticalVoutPeak,
    outputShape: live.outputShape,
    errorPct,
    measuredRcMs,
  };
}

export function computeOpAmpIntDiffSummary(
  readings: OpAmpIntDiffReading[],
  currentRcPresetId: OpAmpRcPresetId
): OpAmpIntDiffSummary {
  const recordedRcPresetId = readings.length > 0 ? readings[0].rcPresetId : null;
  const activeRows =
    recordedRcPresetId !== null
      ? readings.filter((r) => r.rcPresetId === recordedRcPresetId)
      : [];

  const sortedReadings = [...activeRows].sort((a, b) => {
    if (a.mode !== b.mode) return a.mode === 'integrator' ? -1 : 1;
    if (a.waveform !== b.waveform) return a.waveform.localeCompare(b.waveform);
    return a.freqHz - b.freqHz;
  });

  const integratorReadings = sortedReadings.filter((r) => r.mode === 'integrator');
  const differentiatorReadings = sortedReadings.filter((r) => r.mode === 'differentiator');

  const distinctKeys = new Set(
    sortedReadings.map((r) => `${r.mode}-${r.waveform}-${r.freqHz}-${r.vInPeak.toFixed(2)}`)
  );
  const distinctReadingsCount = distinctKeys.size;

  const setupMismatch =
    recordedRcPresetId !== null && recordedRcPresetId !== currentRcPresetId;
  const mismatchDetail = setupMismatch
    ? `Recorded with ${OPAMP_INTDIFF_RC_PRESETS[recordedRcPresetId!].shortLabel}, currently viewing ${OPAMP_INTDIFF_RC_PRESETS[currentRcPresetId].shortLabel}.`
    : null;

  const isUnlocked = distinctReadingsCount >= OPAMP_INTDIFF_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${OPAMP_INTDIFF_MIN_READINGS} distinct waveform/frequency readings (${distinctReadingsCount}/${OPAMP_INTDIFF_MIN_READINGS} recorded).`;

  const meanErrorPct =
    isUnlocked && sortedReadings.length > 0
      ? Number(
          (
            sortedReadings.reduce((acc, r) => acc + r.errorPct, 0) / sortedReadings.length
          ).toFixed(2)
        )
      : null;

  const rcEstimates = sortedReadings
    .map((r) => r.measuredRcMs)
    .filter((v): v is number => v !== null);
  const meanMeasuredRcMs =
    isUnlocked && rcEstimates.length > 0
      ? Number((rcEstimates.reduce((a, b) => a + b, 0) / rcEstimates.length).toFixed(4))
      : null;

  const targetRcMs = recordedRcPresetId
    ? OPAMP_INTDIFF_RC_PRESETS[recordedRcPresetId].rcMs
    : OPAMP_INTDIFF_RC_PRESETS[currentRcPresetId].rcMs;

  const rcErrorPct =
    meanMeasuredRcMs !== null
      ? Number(((Math.abs(meanMeasuredRcMs - targetRcMs) / targetRcMs) * 100).toFixed(2))
      : null;

  return {
    totalReadings: sortedReadings.length,
    distinctReadingsCount,
    sortedReadings,
    integratorReadings,
    differentiatorReadings,
    recordedRcPresetId,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    meanErrorPct,
    meanMeasuredRcMs,
    rcErrorPct,
    squareToTriangleVerified: integratorReadings.some((r) => r.waveform === 'square'),
    triangleToSquareVerified: differentiatorReadings.some((r) => r.waveform === 'triangle'),
    sinePhaseVerified: sortedReadings.some((r) => r.waveform === 'sine'),
  };
}

export interface WaveformSamplePoint {
  cyclePos: number; // 0..2 cycles
  vIn: number;
  vOut: number;
}

/**
 * Generates exact time-domain V_in(t) and V_out(t) samples over `cycles` full periods
 * so both the apparatus oscilloscope and the waveform graph render true mathematical
 * integration (square -> triangle, sine -> +90° cosine, triangle -> parabolic) and
 * differentiation (triangle -> square, sine -> -90° cosine, square -> alternating spikes).
 */
export function sampleIntDiffWaveforms(
  live: OpAmpIntDiffLiveState,
  cycles: number = 2,
  samplesPerCycle: number = 96
): WaveformSamplePoint[] {
  const total = cycles * samplesPerCycle;
  const pts: WaveformSamplePoint[] = [];
  const rawOutAmp = live.powerOn ? live.theoreticalVoutPeak : 0;

  for (let i = 0; i <= total; i++) {
    const cyclePos = (i / total) * cycles;
    const phi = cyclePos - Math.floor(cyclePos); // [0, 1)

    // Input waveform V_in(phi)
    let vInNorm = 0;
    if (live.waveform === 'square') {
      vInNorm = phi < 0.5 ? 1 : -1;
    } else if (live.waveform === 'triangle') {
      vInNorm = phi < 0.5 ? -1 + 4 * phi : 3 - 4 * phi;
    } else {
      vInNorm = Math.sin(2 * Math.PI * phi);
    }
    const vIn = vInNorm * live.vInPeak;

    // Output waveform V_out(phi)
    let vOutNorm = 0;
    if (live.powerOn) {
      if (live.mode === 'integrator') {
        if (live.waveform === 'square') {
          // -(1/RC) ∫ (+1) dt => linear downward ramp on [0, 0.5), upward ramp on [0.5, 1)
          vOutNorm = phi < 0.5 ? 1 - 4 * phi : -3 + 4 * phi;
        } else if (live.waveform === 'sine') {
          // -∫ sin(2πφ) dφ => +cos(2πφ) (+90° phase lead)
          vOutNorm = Math.cos(2 * Math.PI * phi);
        } else {
          // Integrator of triangle => smooth symmetric parabolic wave
          if (phi < 0.5) {
            const u = phi - 0.25; // [-0.25, 0.25]
            vOutNorm = 1 - 32 * u * u; // wait: check zero-mean & peak +-1: at u=0 -> +1, at u=±0.25 -> -1? Let's make continuous at 0 and 0.5:
            // Better: integral of (-1 + 4φ) is -φ + 2φ² = 2φ(φ - 0.5), negated => 2φ(0.5 - φ) on [0, 0.5], max 0.125 at 0.25 => normalized: 16*phi*(0.5 - phi) - 0? That's [0, +1] on [0, 0.5] and [-1, 0] on [0.5, 1]!
            vOutNorm = 16 * phi * (0.5 - phi);
          } else {
            const p2 = phi - 0.5;
            vOutNorm = -16 * p2 * (0.5 - p2);
          }
        }
      } else {
        // Differentiator
        if (live.waveform === 'triangle') {
          // -d/dt (rising slope on [0, 0.5)) => -1 on [0, 0.5), +1 on [0.5, 1)
          vOutNorm = phi < 0.5 ? -1 : 1;
        } else if (live.waveform === 'sine') {
          // -d/dt sin(2πφ) => -cos(2πφ) (-90° phase lag)
          vOutNorm = -Math.cos(2 * Math.PI * phi);
        } else {
          // Square -> alternating sharp decaying spikes at rising edge (phi=0) and falling edge (phi=0.5)
          const tau = 0.045;
          if (phi < 0.5) {
            vOutNorm = -Math.exp(-phi / tau);
          } else {
            vOutNorm = Math.exp(-(phi - 0.5) / tau);
          }
        }
      }
    }

    const unclampedOut = vOutNorm * rawOutAmp;
    const vOut = Math.max(-OPAMP_INTDIFF_VSAT, Math.min(OPAMP_INTDIFF_VSAT, unclampedOut));
    pts.push({ cyclePos, vIn, vOut });
  }

  return pts;
}
