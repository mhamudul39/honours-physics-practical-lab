export type RCWaveMode = 'rc-differentiator' | 'rc-integrator';
export type OpAmpStageMode = 'buffer' | 'inverting';

export interface RCWaveSetup {
  mode: RCWaveMode;
  opAmpStage: OpAmpStageMode;
}

export interface RCWaveModeSpec {
  id: RCWaveMode;
  title: string;
  shortLabel: string;
  networkLabel: string;
  idealCondition: string;
  idealRuleText: string;
  outputEquation: string;
  defaultR: number; // kΩ
  defaultC: number; // nF
  defaultFreq: number; // Hz
  defaultVin: number; // V peak
}

export interface OpAmpStageSpec {
  id: OpAmpStageMode;
  title: string;
  shortLabel: string;
  phaseLabel: string;
  gainSign: 1 | -1;
}

export const OP_AMP_RAIL_V = 12.0; // IC 741 ±12 V dual supply saturation limit
export const RC_WAVE_MIN_READINGS = 3;

export const RC_WAVE_MODES: Record<RCWaveMode, RCWaveModeSpec> = {
  'rc-differentiator': {
    id: 'rc-differentiator',
    title: 'RC + Op-Amp Differentiator',
    shortLabel: 'Differentiator (C–R High-Pass)',
    networkLabel: 'Series C, Shunt R',
    idealCondition: 'τ ≪ T  (τ / T ≤ 0.10)',
    idealRuleText: 'Good differentiation requires τ = RC ≤ 0.1 T (T / τ ≥ 10), producing sharp narrow spikes.',
    outputEquation: 'V_out(peak) = 2 V_in / (1 + e^(−T / 2τ))',
    defaultR: 10, // 10 kΩ
    defaultC: 10, // 10 nF -> τ = 0.10 ms
    defaultFreq: 500, // T = 2.00 ms -> τ/T = 0.05 (Good Differentiation)
    defaultVin: 4.0,
  },
  'rc-integrator': {
    id: 'rc-integrator',
    title: 'RC + Op-Amp Integrator',
    shortLabel: 'Integrator (R–C Low-Pass)',
    networkLabel: 'Series R, Shunt C',
    idealCondition: 'τ ≫ T  (τ / T ≥ 1.00, ideal ≥ 5.0)',
    idealRuleText: 'Good integration requires τ = RC ≥ T (ideal τ ≥ 5 T), shaping the square wave into a linear triangle.',
    outputEquation: 'V_out(peak) = V_in · tanh(T / 4τ)',
    defaultR: 20, // 20 kΩ
    defaultC: 100, // 100 nF -> τ = 2.00 ms
    defaultFreq: 1000, // T = 1.00 ms -> τ/T = 2.00 (Good Integration)
    defaultVin: 5.0,
  },
};

export const OP_AMP_STAGES: Record<OpAmpStageMode, OpAmpStageSpec> = {
  buffer: {
    id: 'buffer',
    title: 'IC 741 Voltage Follower (Buffer)',
    shortLabel: 'Buffer (0°)',
    phaseLabel: '0° Non-Inverting Buffer (A_v = +1)',
    gainSign: 1,
  },
  inverting: {
    id: 'inverting',
    title: 'IC 741 Inverting Active Stage',
    shortLabel: 'Inverting (180°)',
    phaseLabel: '180° Inverting Active Stage (A_v = −1)',
    gainSign: -1,
  },
};

export interface RCWavePreset {
  label: string;
  description: string;
  frequencyHz: number;
  resistanceKOhm: number;
  capacitanceNF: number;
  inputAmpV: number;
}

export const RC_WAVE_PRESETS: Record<RCWaveMode, RCWavePreset[]> = {
  'rc-differentiator': [
    {
      label: 'Sharp Spikes (τ/T = 0.05)',
      description: '500 Hz, 10 kΩ, 10 nF, 4 V',
      frequencyHz: 500,
      resistanceKOhm: 10,
      capacitanceNF: 10,
      inputAmpV: 4.0,
    },
    {
      label: 'Narrow Pulses (τ/T = 0.10)',
      description: '1000 Hz, 10 kΩ, 10 nF, 4 V',
      frequencyHz: 1000,
      resistanceKOhm: 10,
      capacitanceNF: 10,
      inputAmpV: 4.0,
    },
    {
      label: 'Exponential Decay (τ/T = 0.40)',
      description: '2000 Hz, 20 kΩ, 10 nF, 4 V',
      frequencyHz: 2000,
      resistanceKOhm: 20,
      capacitanceNF: 10,
      inputAmpV: 4.0,
    },
    {
      label: 'Tilted Square (τ/T = 2.00)',
      description: '2000 Hz, 20 kΩ, 50 nF, 4 V',
      frequencyHz: 2000,
      resistanceKOhm: 20,
      capacitanceNF: 50,
      inputAmpV: 4.0,
    },
  ],
  'rc-integrator': [
    {
      label: 'Linear Triangle (τ/T = 5.00)',
      description: '2500 Hz, 20 kΩ, 100 nF, 5 V',
      frequencyHz: 2500,
      resistanceKOhm: 20,
      capacitanceNF: 100,
      inputAmpV: 5.0,
    },
    {
      label: 'Good Triangle (τ/T = 2.00)',
      description: '1000 Hz, 20 kΩ, 100 nF, 5 V',
      frequencyHz: 1000,
      resistanceKOhm: 20,
      capacitanceNF: 100,
      inputAmpV: 5.0,
    },
    {
      label: 'Curved Ramp (τ/T = 0.50)',
      description: '500 Hz, 10 kΩ, 100 nF, 5 V',
      frequencyHz: 500,
      resistanceKOhm: 10,
      capacitanceNF: 100,
      inputAmpV: 5.0,
    },
    {
      label: 'Rounded Square (τ/T = 0.10)',
      description: '200 Hz, 10 kΩ, 50 nF, 5 V',
      frequencyHz: 200,
      resistanceKOhm: 10,
      capacitanceNF: 50,
      inputAmpV: 5.0,
    },
  ],
};

export type WaveShapingRegime =
  | 'good-differentiation'
  | 'partial-differentiation'
  | 'poor-differentiation'
  | 'good-integration'
  | 'partial-integration'
  | 'poor-integration';

export interface RCWaveMeasurement {
  mode: RCWaveMode;
  opAmpStage: OpAmpStageMode;
  frequencyHz: number;
  periodMs: number;
  resistanceKOhm: number;
  capacitanceNF: number;
  tauMs: number;
  tauOverT: number;
  inputAmpV: number;
  theoreticalOutAmpV: number;
  measuredOutAmpV: number;
  percentError: number;
  saturated: boolean;
  regime: WaveShapingRegime;
  regimeLabel: string;
  shapeDescription: string;
}

export interface RCWaveReading extends RCWaveMeasurement {
  id: string;
}

export interface RCWaveSummary {
  count: number;
  unlocked: boolean;
  recordedSetup: RCWaveSetup;
  meanTauMs: number;
  meanPercentError: number;
  goodCount: number;
  minTauOverT: number;
  maxTauOverT: number;
  bestConditionReading: RCWaveReading | null;
  verdict: string;
}

export interface WaveformSample {
  timeMs: number;
  vin: number;
  vout: number;
}

export function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function clampParam(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

/**
 * Compute time constant τ = R * C in milliseconds.
 * R is in kΩ (10^3 Ω) and C is in nF (10^-9 F), so R*C = 10^-6 s = 10^-3 ms.
 * Therefore τ (ms) = (R_kOhm * C_nF) / 1000.
 */
export function computeTimeConstantMs(resistanceKOhm: number, capacitanceNF: number): number {
  return (resistanceKOhm * capacitanceNF) / 1000;
}

export function classifyRegime(
  mode: RCWaveMode,
  tauOverT: number
): { regime: WaveShapingRegime; label: string; shape: string } {
  if (mode === 'rc-differentiator') {
    if (tauOverT <= 0.105) {
      return {
        regime: 'good-differentiation',
        label: 'Good Differentiation (τ ≪ T)',
        shape: 'Sharp positive & negative narrow spikes',
      };
    }
    if (tauOverT <= 0.6) {
      return {
        regime: 'partial-differentiation',
        label: 'Transitional (τ ~ T)',
        shape: 'Exponentially decaying pulses',
      };
    }
    return {
      regime: 'poor-differentiation',
      label: 'Poor Differentiation (τ ≫ T)',
      shape: 'Slightly tilted square wave',
    };
  }

  // RC Integrator
  if (tauOverT >= 1.0) {
    return {
      regime: 'good-integration',
      label: tauOverT >= 4.5 ? 'Ideal Linear Integration (τ ≫ T)' : 'Good Integration (τ ≥ T)',
      shape: 'Linear triangular waveform',
    };
  }
  if (tauOverT >= 0.25) {
    return {
      regime: 'partial-integration',
      label: 'Transitional (τ ~ T)',
      shape: 'Curved exponential sawtooth/ramp',
    };
  }
  return {
    regime: 'poor-integration',
    label: 'Poor Integration (τ ≪ T)',
    shape: 'Slightly rounded square wave',
  };
}

/**
 * Deterministic tiny CRO cursor/reading tolerance (±0.4% to ±1.4%) so lab percentage error
 * behaves realistically while remaining 100% deterministic across unit tests and reloads.
 */
function deterministicCroFactor(
  mode: RCWaveMode,
  f: number,
  r: number,
  c: number,
  vin: number
): number {
  const seed = Math.sin(f * 0.017 + r * 0.73 + c * 0.11 + vin * 1.9 + (mode === 'rc-integrator' ? 2.1 : 0.4));
  // Maps [-1, 1] to [-0.012, +0.012] with non-zero floor ~0.35%
  const signed = seed >= 0 ? 0.0035 + seed * 0.0085 : -0.0035 + seed * 0.0085;
  return 1 + signed;
}

/**
 * Evaluate exact steady-state RC + Op-Amp square-wave response.
 * Returns null if power is OFF so no measurement or answer leaks while unpowered.
 */
export function evaluateRCWaveShaping(params: {
  powerOn: boolean;
  mode: RCWaveMode;
  opAmpStage: OpAmpStageMode;
  frequencyHz: number;
  resistanceKOhm: number;
  capacitanceNF: number;
  inputAmpV: number;
}): RCWaveMeasurement | null {
  if (!params.powerOn) return null;

  const frequencyHz = roundTo(clampParam(params.frequencyHz, 50, 10000), 1);
  const resistanceKOhm = roundTo(clampParam(params.resistanceKOhm, 1, 100), 2);
  const capacitanceNF = roundTo(clampParam(params.capacitanceNF, 1, 500), 1);
  const inputAmpV = roundTo(clampParam(params.inputAmpV, 0.5, 10.0), 2);

  const periodMsRaw = 1000 / frequencyHz;
  const tauMsRaw = computeTimeConstantMs(resistanceKOhm, capacitanceNF);
  const tauOverTRaw = tauMsRaw / periodMsRaw;

  let idealPeakRaw: number;
  if (params.mode === 'rc-differentiator') {
    const expHalf = Math.exp(-periodMsRaw / (2 * tauMsRaw));
    idealPeakRaw = (2 * inputAmpV) / (1 + expHalf);
  } else {
    idealPeakRaw = inputAmpV * Math.tanh(periodMsRaw / (4 * tauMsRaw));
  }

  const saturated = idealPeakRaw > OP_AMP_RAIL_V;
  const clampedIdeal = Math.min(OP_AMP_RAIL_V, idealPeakRaw);
  const measuredRaw = Math.min(
    OP_AMP_RAIL_V,
    clampedIdeal * deterministicCroFactor(params.mode, frequencyHz, resistanceKOhm, capacitanceNF, inputAmpV)
  );

  // Round displayed quantities first so step-by-step calculations reproduce displayed values EXACTLY
  const periodMs = roundTo(periodMsRaw, 4);
  const tauMs = roundTo(tauMsRaw, 4);
  const tauOverT = roundTo(tauMsRaw / periodMsRaw, 4);
  const theoreticalOutAmpV = roundTo(clampedIdeal, 3);
  const measuredOutAmpV = roundTo(measuredRaw, 3);
  const percentError =
    theoreticalOutAmpV > 0
      ? roundTo((Math.abs(measuredOutAmpV - theoreticalOutAmpV) / theoreticalOutAmpV) * 100, 2)
      : 0;

  const classified = classifyRegime(params.mode, tauOverT);

  return {
    mode: params.mode,
    opAmpStage: params.opAmpStage,
    frequencyHz,
    periodMs,
    resistanceKOhm,
    capacitanceNF,
    tauMs,
    tauOverT,
    inputAmpV,
    theoreticalOutAmpV,
    measuredOutAmpV,
    percentError,
    saturated,
    regime: classified.regime,
    regimeLabel: classified.label,
    shapeDescription: classified.shape,
  };
}

/**
 * Sample two complete periods [0, 2T] of the periodic steady-state input square wave
 * and shaped RC + Op-Amp output waveform. Strictly bounded in [0, 2T], zero extrapolation.
 */
export function sampleRCWaveforms(
  measurement: {
    mode: RCWaveMode;
    opAmpStage: OpAmpStageMode;
    periodMs: number;
    tauMs: number;
    inputAmpV: number;
  },
  samplesPerCycle = 120
): WaveformSample[] {
  const T = Math.max(0.01, measurement.periodMs);
  const halfT = T / 2;
  const tau = Math.max(0.0005, measurement.tauMs);
  const vinAmp = measurement.inputAmpV;
  const sign = OP_AMP_STAGES[measurement.opAmpStage].gainSign;

  const diffPeak = (2 * vinAmp) / (1 + Math.exp(-halfT / tau));
  const intPeak = vinAmp * Math.tanh(T / (4 * tau));

  const outAtHalf = (u: number, isPositiveHalf: boolean): number => {
    let vRaw: number;
    if (measurement.mode === 'rc-differentiator') {
      const mag = diffPeak * Math.exp(-u / tau);
      vRaw = isPositiveHalf ? mag : -mag;
    } else {
      if (isPositiveHalf) {
        vRaw = vinAmp - (vinAmp + intPeak) * Math.exp(-u / tau);
      } else {
        vRaw = -vinAmp + (vinAmp + intPeak) * Math.exp(-u / tau);
      }
    }
    const vSigned = vRaw * sign;
    return Math.max(-OP_AMP_RAIL_V, Math.min(OP_AMP_RAIL_V, vSigned));
  };

  const samples: WaveformSample[] = [];
  const halfSteps = Math.max(24, Math.floor(samplesPerCycle / 2));

  // 4 half-cycles = 2 full periods [0, 2T]
  for (let halfIdx = 0; halfIdx < 4; halfIdx++) {
    const isPos = halfIdx % 2 === 0;
    const tStart = halfIdx * halfT;
    const vinVal = isPos ? vinAmp : -vinAmp;

    for (let s = 0; s <= halfSteps; s++) {
      const frac = s / halfSteps;
      const u = frac * halfT;
      const timeMs = tStart + u;
      samples.push({
        timeMs,
        vin: vinVal,
        vout: outAtHalf(u, isPos),
      });
    }
  }

  return samples;
}

export function isDuplicateRCReading(
  existing: RCWaveReading[],
  candidate: RCWaveMeasurement
): boolean {
  return existing.some(
    (r) =>
      r.mode === candidate.mode &&
      r.opAmpStage === candidate.opAmpStage &&
      Math.abs(r.frequencyHz - candidate.frequencyHz) < 0.05 &&
      Math.abs(r.resistanceKOhm - candidate.resistanceKOhm) < 0.005 &&
      Math.abs(r.capacitanceNF - candidate.capacitanceNF) < 0.05 &&
      Math.abs(r.inputAmpV - candidate.inputAmpV) < 0.005
  );
}

export function summarizeRCWaveReadings(
  readings: RCWaveReading[],
  fallbackSetup: RCWaveSetup
): RCWaveSummary {
  const count = readings.length;
  const recordedSetup: RCWaveSetup =
    count > 0
      ? { mode: readings[0].mode, opAmpStage: readings[0].opAmpStage }
      : fallbackSetup;

  if (count === 0) {
    return {
      count: 0,
      unlocked: false,
      recordedSetup,
      meanTauMs: 0,
      meanPercentError: 0,
      goodCount: 0,
      minTauOverT: 0,
      maxTauOverT: 0,
      bestConditionReading: null,
      verdict: 'Record at least 3 distinct RC wave-shaping readings to unlock verification.',
    };
  }

  const unlocked = count >= RC_WAVE_MIN_READINGS;
  const meanTauMs = roundTo(
    readings.reduce((acc, r) => acc + r.tauMs, 0) / count,
    4
  );
  const meanPercentError = roundTo(
    readings.reduce((acc, r) => acc + r.percentError, 0) / count,
    2
  );
  const ratios = readings.map((r) => r.tauOverT);
  const minTauOverT = Math.min(...ratios);
  const maxTauOverT = Math.max(...ratios);

  const isGood = (r: RCWaveReading) =>
    r.regime === 'good-differentiation' || r.regime === 'good-integration';
  const goodCount = readings.filter(isGood).length;

  const bestConditionReading =
    recordedSetup.mode === 'rc-differentiator'
      ? readings.reduce((best, r) => (r.tauOverT < best.tauOverT ? r : best), readings[0])
      : readings.reduce((best, r) => (r.tauOverT > best.tauOverT ? r : best), readings[0]);

  const verdict =
    recordedSetup.mode === 'rc-differentiator'
      ? goodCount > 0
        ? `Good differentiation confirmed at τ/T = ${bestConditionReading.tauOverT.toFixed(3)} ≤ 0.10 (τ ≪ T), producing sharp spikes.`
        : `Recorded τ/T spans ${minTauOverT.toFixed(3)}–${maxTauOverT.toFixed(3)}; set τ ≤ 0.10 T (smaller RC or lower frequency) for sharp differentiation spikes.`
      : goodCount > 0
      ? `Good integration confirmed at τ/T = ${bestConditionReading.tauOverT.toFixed(2)} ≥ 1.00 (τ ≫ T), producing a linear triangular wave.`
      : `Recorded τ/T spans ${minTauOverT.toFixed(3)}–${maxTauOverT.toFixed(3)}; set τ ≥ T (larger RC or higher frequency) for linear triangular integration.`;

  return {
    count,
    unlocked,
    recordedSetup,
    meanTauMs,
    meanPercentError,
    goodCount,
    minTauOverT,
    maxTauOverT,
    bestConditionReading,
    verdict,
  };
}
