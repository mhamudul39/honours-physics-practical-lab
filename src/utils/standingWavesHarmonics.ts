/**
 * Pure physics engine for Standing Waves and Harmonics on a Stretched String:
 * Verifies f_n = n f_1 = (n / (2 L)) * sqrt(T / mu), with T = M * g.
 * Determines fundamental frequency f_1 (slope of f vs n) and linear mass density mu.
 */

export const SW_GRAVITY = 9.81; // m/s^2
export const SW_TRUE_MU_KG_PER_M = 0.00120; // Hidden reference wire density (1.20 g/m)
export const SW_MIN_READINGS = 3;

export const SW_MIN_LENGTH_CM = 35;
export const SW_MAX_LENGTH_CM = 90;
export const SW_LENGTH_PRESETS_CM = [40, 50, 60, 70, 80] as const;
export const SW_MASS_PRESETS_KG = [1.0, 1.5, 2.0, 3.0, 4.0, 5.0] as const;
export const SW_HARMONIC_PRESETS = [1, 2, 3, 4, 5] as const;

export const SW_MIN_FREQ_HZ = 40;
export const SW_MAX_FREQ_HZ = 900;

export interface StandingWaveReading {
  id: string;
  seq: number;
  /** Vibrating string length L between bridges (cm) */
  lengthCm: number;
  /** Hanging mass M producing tension T = M g (kg) */
  massKg: number;
  /** Harmonic mode number n (1, 2, 3, 4, 5) */
  harmonicN: number;
  /** Measured resonant frequency f_n (Hz) */
  frequencyHz: number;
}

export interface StandingWaveEvaluatedReading extends StandingWaveReading {
  lengthM: number;
  invLengthPerM: number; // 1 / L in m^-1
  tensionN: number;
  waveSpeedMs: number; // v = 2 L f_n / n
  derivedMuKgPerM: number; // mu = (n^2 T) / (4 L^2 f_n^2)
  derivedF1Hz: number; // f_n / n
}

export interface StandingWaveResonanceState {
  exactHarmonicFreqHz: number;
  detuningHz: number;
  /** 0..1 visual amplitude resonance peak */
  amplitudeFactor: number;
  isResonant: boolean;
  /** Plucking antinode distance from left bridge in cm: L / (2 n) */
  pluckPointCm: number;
}

/**
 * Exact theoretical harmonic frequency f_n = (n / (2 L)) * sqrt(M g / mu_true).
 */
export function computeTrueHarmonicFreqHz(
  lengthCm: number,
  massKg: number,
  harmonicN: number
): number {
  const lengthM = lengthCm / 100;
  const tensionN = massKg * SW_GRAVITY;
  if (lengthM <= 0 || tensionN <= 0 || harmonicN <= 0) return 0;
  return (harmonicN / (2 * lengthM)) * Math.sqrt(tensionN / SW_TRUE_MU_KG_PER_M);
}

/**
 * Evaluates resonance sharpness at driving frequency f (Hz) for target harmonic n.
 * Includes a tiny deterministic lab variation (~±0.25 Hz) so measured frequencies reflect
 * realistic frequency counter resolution.
 */
export function evaluateStandingWaveResonance(params: {
  lengthCm: number;
  massKg: number;
  harmonicN: number;
  drivingFreqHz: number;
}): StandingWaveResonanceState {
  const trueFn = computeTrueHarmonicFreqHz(params.lengthCm, params.massKg, params.harmonicN);
  const seed = Math.sin(params.lengthCm * 0.73 + params.massKg * 2.41 + params.harmonicN * 1.93);
  const jitterHz = seed * 0.25;
  const exactHarmonicFreqHz = Number((trueFn + jitterHz).toFixed(1));
  const detuningHz = Math.abs(params.drivingFreqHz - exactHarmonicFreqHz);

  // Narrow Lorentzian resonance peak around f_n
  const halfWidthHz = Math.max(2.5, exactHarmonicFreqHz * 0.015);
  const amplitudeFactor = 1 / (1 + Math.pow(detuningHz / halfWidthHz, 2));
  const isResonant = detuningHz <= 1.5;
  const pluckPointCm = params.lengthCm / (2 * params.harmonicN);

  return {
    exactHarmonicFreqHz,
    detuningHz,
    amplitudeFactor,
    isResonant,
    pluckPointCm,
  };
}

export function validateStandingWaveReading(params: {
  powerOn: boolean;
  lengthCm: number;
  massKg: number;
  harmonicN: number;
  resonance: StandingWaveResonanceState;
  existingReadings: StandingWaveReading[];
}): { canRecord: boolean; reason: string | null } {
  if (!params.powerOn) {
    return {
      canRecord: false,
      reason: 'Switch ON the frequency driver power before recording a resonance reading.',
    };
  }
  if (!params.resonance.isResonant) {
    return {
      canRecord: false,
      reason: `Tune the driving frequency until the n = ${params.harmonicN} standing wave reaches peak resonance.`,
    };
  }
  const dup = params.existingReadings.some(
    (r) =>
      Math.abs(r.lengthCm - params.lengthCm) < 0.05 &&
      Math.abs(r.massKg - params.massKg) < 0.01 &&
      r.harmonicN === params.harmonicN
  );
  if (dup) {
    return {
      canRecord: false,
      reason: `Duplicate reading refused: n = ${params.harmonicN} at L = ${params.lengthCm.toFixed(1)} cm and M = ${params.massKg.toFixed(1)} kg is already recorded.`,
    };
  }
  return { canRecord: true, reason: null };
}

export function buildStandingWaveReading(params: {
  id: string;
  seq: number;
  lengthCm: number;
  massKg: number;
  harmonicN: number;
  frequencyHz: number;
}): StandingWaveReading {
  return {
    id: params.id,
    seq: params.seq,
    lengthCm: Number(params.lengthCm.toFixed(1)),
    massKg: Number(params.massKg.toFixed(2)),
    harmonicN: Math.round(params.harmonicN),
    frequencyHz: Number(params.frequencyHz.toFixed(1)),
  };
}

function fitLinearThroughOriginAndOLS(xs: number[], ys: number[]): {
  olsSlope: number;
  olsIntercept: number;
  originSlope: number;
} | null {
  const n = xs.length;
  if (n < 2) return null;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  let xy = 0;
  let xx = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    num += dx * (ys[i] - meanY);
    den += dx * dx;
    xy += xs[i] * ys[i];
    xx += xs[i] * xs[i];
  }
  if (Math.abs(den) < 1e-12 || Math.abs(xx) < 1e-12) return null;
  const olsSlope = num / den;
  const olsIntercept = meanY - olsSlope * meanX;
  return { olsSlope, olsIntercept, originSlope: xy / xx };
}

export interface StandingWaveSummary {
  /** ALL recorded readings (never hidden when L or M changes!) */
  evaluatedReadings: StandingWaveEvaluatedReading[];
  totalCount: number;
  /** True when the current bench (L, M) differs from previously recorded readings */
  setupChangedAfterReadings: boolean;
  /** True when readings span more than one (L, M) combination */
  hasMixedSetups: boolean;
  unlocked: boolean;
  lockReason: string | null;
  /** Primary (L, M) group used for f vs n fundamental slope f_1 */
  primaryGroup: {
    lengthCm: number;
    massKg: number;
    tensionN: number;
    readings: StandingWaveEvaluatedReading[];
    slopeF1Hz: number;
    interceptHz: number;
    referenceF1Hz: number;
    percentErrorF1: number;
  } | null;
  /** Fit for f vs 1/L when >= 2 distinct lengths exist at same (M, n) */
  invLengthFit: {
    massKg: number;
    harmonicN: number;
    slopeHzM: number;
    interceptHz: number;
    pointCount: number;
  } | null;
  /** Mean linear mass density mu (kg/m) computed from ALL readings */
  meanMuKgPerM: number | null;
  referenceMuKgPerM: number;
  percentErrorMu: number | null;
  /** Mean wave speed v (m/s) for primary group */
  waveSpeedMs: number | null;
}

export function computeStandingWaveSummary(params: {
  readings: StandingWaveReading[];
  currentLengthCm: number;
  currentMassKg: number;
}): StandingWaveSummary {
  const evaluatedReadings: StandingWaveEvaluatedReading[] = params.readings.map((r) => {
    const lengthM = r.lengthCm / 100;
    const tensionN = r.massKg * SW_GRAVITY;
    const invLengthPerM = 1 / lengthM;
    const derivedF1Hz = r.frequencyHz / r.harmonicN;
    const waveSpeedMs = 2 * lengthM * derivedF1Hz;
    // f_n = (n / 2L) sqrt(T / mu) => mu = (n^2 * T) / (4 * L^2 * f_n^2)
    const derivedMuKgPerM =
      (r.harmonicN * r.harmonicN * tensionN) /
      (4 * lengthM * lengthM * r.frequencyHz * r.frequencyHz);

    return {
      ...r,
      lengthM,
      invLengthPerM,
      tensionN,
      waveSpeedMs,
      derivedMuKgPerM,
      derivedF1Hz,
    };
  });

  const totalCount = evaluatedReadings.length;

  const setupKeys = new Set(
    evaluatedReadings.map((r) => `${r.lengthCm.toFixed(1)}|${r.massKg.toFixed(2)}`)
  );
  const currentKey = `${params.currentLengthCm.toFixed(1)}|${params.currentMassKg.toFixed(2)}`;
  const hasMixedSetups = setupKeys.size > 1;
  const setupChangedAfterReadings =
    totalCount > 0 && !Array.from(setupKeys).every((k) => k === currentKey);

  const lockReason =
    totalCount < SW_MIN_READINGS
      ? `Record at least ${SW_MIN_READINGS} distinct resonance readings to unlock fundamental frequency f₁ and μ (current: ${totalCount}).`
      : null;
  const unlocked = lockReason === null;

  // Group readings by (L, M) to select the best group for f vs n slope = f_1
  const byLM = new Map<string, StandingWaveEvaluatedReading[]>();
  for (const r of evaluatedReadings) {
    const key = `${r.lengthCm.toFixed(1)}|${r.massKg.toFixed(2)}`;
    const list = byLM.get(key) ?? [];
    list.push(r);
    byLM.set(key, list);
  }

  let bestLMGroup: StandingWaveEvaluatedReading[] = [];
  for (const list of byLM.values()) {
    const distinctN = new Set(list.map((r) => r.harmonicN)).size;
    const bestDistinctN = new Set(bestLMGroup.map((r) => r.harmonicN)).size;
    if (
      distinctN > bestDistinctN ||
      (distinctN === bestDistinctN && list.length > bestLMGroup.length)
    ) {
      bestLMGroup = list;
    }
  }

  let primaryGroup: StandingWaveSummary['primaryGroup'] = null;
  if (unlocked && bestLMGroup.length > 0) {
    const { lengthCm, massKg, tensionN } = bestLMGroup[0];
    const distinctN = new Set(bestLMGroup.map((r) => r.harmonicN)).size;
    let slopeF1Hz: number;
    let interceptHz = 0;

    if (distinctN >= 2) {
      const fit = fitLinearThroughOriginAndOLS(
        bestLMGroup.map((r) => r.harmonicN),
        bestLMGroup.map((r) => r.frequencyHz)
      );
      slopeF1Hz = fit ? fit.olsSlope : bestLMGroup[0].derivedF1Hz;
      interceptHz = fit ? fit.olsIntercept : 0;
    } else {
      slopeF1Hz =
        bestLMGroup.reduce((acc, r) => acc + r.derivedF1Hz, 0) / bestLMGroup.length;
    }

    const referenceF1Hz = computeTrueHarmonicFreqHz(lengthCm, massKg, 1);
    const percentErrorF1 =
      referenceF1Hz > 0
        ? (Math.abs(slopeF1Hz - referenceF1Hz) / referenceF1Hz) * 100
        : 0;

    primaryGroup = {
      lengthCm,
      massKg,
      tensionN,
      readings: bestLMGroup,
      slopeF1Hz,
      interceptHz,
      referenceF1Hz,
      percentErrorF1,
    };
  }

  // Group readings by (M, n) for f vs 1/L straight-line fit
  const byMN = new Map<string, StandingWaveEvaluatedReading[]>();
  for (const r of evaluatedReadings) {
    const key = `${r.massKg.toFixed(2)}|${r.harmonicN}`;
    const list = byMN.get(key) ?? [];
    list.push(r);
    byMN.set(key, list);
  }
  let bestMNGroup: StandingWaveEvaluatedReading[] = [];
  for (const list of byMN.values()) {
    const distinctL = new Set(list.map((r) => r.lengthCm)).size;
    const bestDistinctL = new Set(bestMNGroup.map((r) => r.lengthCm)).size;
    if (distinctL >= 2 && (distinctL > bestDistinctL || list.length > bestMNGroup.length)) {
      bestMNGroup = list;
    }
  }
  let invLengthFit: StandingWaveSummary['invLengthFit'] = null;
  if (bestMNGroup.length >= 2) {
    const fit = fitLinearThroughOriginAndOLS(
      bestMNGroup.map((r) => r.invLengthPerM),
      bestMNGroup.map((r) => r.frequencyHz)
    );
    if (fit && fit.olsSlope > 0) {
      invLengthFit = {
        massKg: bestMNGroup[0].massKg,
        harmonicN: bestMNGroup[0].harmonicN,
        slopeHzM: fit.olsSlope,
        interceptHz: fit.olsIntercept,
        pointCount: bestMNGroup.length,
      };
    }
  }

  const meanMuKgPerM = unlocked
    ? evaluatedReadings.reduce((acc, r) => acc + r.derivedMuKgPerM, 0) / totalCount
    : null;
  const percentErrorMu =
    meanMuKgPerM !== null
      ? (Math.abs(meanMuKgPerM - SW_TRUE_MU_KG_PER_M) / SW_TRUE_MU_KG_PER_M) * 100
      : null;

  const waveSpeedMs =
    primaryGroup !== null ? 2 * (primaryGroup.lengthCm / 100) * primaryGroup.slopeF1Hz : null;

  return {
    evaluatedReadings,
    totalCount,
    setupChangedAfterReadings,
    hasMixedSetups,
    unlocked,
    lockReason,
    primaryGroup,
    invLengthFit,
    meanMuKgPerM,
    referenceMuKgPerM: SW_TRUE_MU_KG_PER_M,
    percentErrorMu,
    waveSpeedMs,
  };
}
