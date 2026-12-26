/**
 * Pure physics engine for Melde's Experiment:
 * Frequency of an electrically maintained tuning fork in Transverse and Longitudinal arrangements.
 *
 * Transverse mode:   f = (p / (2 l)) * sqrt(m g / mu)
 * Longitudinal mode: f = (p / l)     * sqrt(m g / mu)
 *
 * All formulas are evaluated directly from the student's recorded readings (m, p, l)
 * and the student-entered linear mass density mu (kg/m).
 */

export type MeldeMode = 'transverse' | 'longitudinal';

export const MELDE_GRAVITY = 9.81; // m/s^2
export const MELDE_TRUE_FORK_FREQ_HZ = 100.0; // Fork marked frequency (revealed only after unlock)
export const MELDE_TRUE_MU_KG_PER_M = 0.00040; // True thread linear mass density (0.40 g/m)
export const MELDE_DEFAULT_MU_INPUT = '0.00040';
export const MELDE_MIN_MU_KG_PER_M = 0.0001;
export const MELDE_MAX_MU_KG_PER_M = 0.005;
export const MELDE_PAN_MASS_G = 5;
export const MELDE_MIN_READINGS = 3;

export const MELDE_MIN_LENGTH_CM = 30;
export const MELDE_MAX_LENGTH_CM = 135;
export const MELDE_MASS_PRESETS_G = [20, 30, 40, 50, 60, 80, 100] as const;

export interface MeldeReading {
  id: string;
  seq: number;
  mode: MeldeMode;
  /** Total suspended mass m = pan + slotted weights (g) */
  massG: number;
  /** Number of well-defined standing-wave loops p */
  loopsP: number;
  /** Vibrating thread length l between fork prong and pulley (cm) */
  lengthCm: number;
  /** Linear mass density mu (kg/m) that was active when this reading was recorded */
  recordedMuKgPerM: number;
}

export interface MeldeEvaluatedReading extends MeldeReading {
  massKg: number;
  tensionN: number;
  lengthM: number;
  lengthSqCm2: number;
  invSqrtMass: number; // 1 / sqrt(m_kg)
  computedFreqHz: number;
}

export interface MeldeResonanceState {
  nearestLoops: number;
  loopLengthCm: number;
  exactResonanceLengthCm: number;
  detuningCm: number;
  /** 0..1 visual standing-wave sharpness */
  amplitudeFactor: number;
  isResonant: boolean;
}

export function parseMeldeMuKgPerM(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;
  if (parsed < MELDE_MIN_MU_KG_PER_M || parsed > MELDE_MAX_MU_KG_PER_M) return null;
  return parsed;
}

/**
 * Physical single-loop length (distance between adjacent nodes, in cm)
 * produced by the actual tuning fork on the physical thread.
 *
 * Transverse:   loopLen = (1 / (2 f)) * sqrt(m g / mu_true)
 * Longitudinal: loopLen = (1 / f)     * sqrt(m g / mu_true)
 */
export function computePhysicalLoopLengthCm(mode: MeldeMode, massG: number): number {
  const massKg = Math.max(0.005, massG / 1000);
  const tensionN = massKg * MELDE_GRAVITY;
  const waveSpeed = Math.sqrt(tensionN / MELDE_TRUE_MU_KG_PER_M);
  const loopLengthM =
    mode === 'transverse'
      ? waveSpeed / (2 * MELDE_TRUE_FORK_FREQ_HZ)
      : waveSpeed / MELDE_TRUE_FORK_FREQ_HZ;
  return loopLengthM * 100;
}

/**
 * Evaluates standing-wave resonance sharpness at a given thread length l (cm).
 * Adds a tiny deterministic physical reading tolerance (~±0.15 cm) so measured values
 * reflect real metre-scale precision rather than artificial exact constants.
 */
export function evaluateMeldeResonance(
  mode: MeldeMode,
  massG: number,
  lengthCm: number
): MeldeResonanceState {
  const loopLengthCm = computePhysicalLoopLengthCm(mode, massG);
  const rawLoops = lengthCm / loopLengthCm;
  const nearestLoops = Math.max(1, Math.min(12, Math.round(rawLoops)));
  // Deterministic sub-millimetre lab variation depending on (mode, massG, nearestLoops)
  const seed = Math.sin(massG * 1.37 + nearestLoops * 3.11 + (mode === 'transverse' ? 0.5 : 2.1));
  const jitterCm = seed * 0.12;
  const exactResonanceLengthCm = Number((nearestLoops * loopLengthCm + jitterCm).toFixed(1));
  const detuningCm = Math.abs(lengthCm - exactResonanceLengthCm);

  // Lorentzian sharpness profile: crisp resonance within ±0.6 cm
  const halfWidth = 1.6;
  const amplitudeFactor = 1 / (1 + Math.pow(detuningCm / halfWidth, 2));
  const isResonant = detuningCm <= 0.65 && nearestLoops >= 1 && nearestLoops <= 10;

  return {
    nearestLoops,
    loopLengthCm,
    exactResonanceLengthCm,
    detuningCm,
    amplitudeFactor,
    isResonant,
  };
}

/**
 * Finds the nearest reachable sharp-resonance thread length l (cm) inside [30, 135] cm.
 */
export function findNearestMeldeResonanceLengthCm(
  mode: MeldeMode,
  massG: number,
  currentLengthCm: number
): { lengthCm: number; loopsP: number } {
  const loopLengthCm = computePhysicalLoopLengthCm(mode, massG);
  let bestLength = currentLengthCm;
  let bestLoops = Math.max(1, Math.round(currentLengthCm / loopLengthCm));
  let bestDist = Infinity;

  for (let p = 1; p <= 10; p++) {
    const res = evaluateMeldeResonance(mode, massG, p * loopLengthCm);
    const candidate = res.exactResonanceLengthCm;
    if (candidate < MELDE_MIN_LENGTH_CM || candidate > MELDE_MAX_LENGTH_CM) continue;
    const dist = Math.abs(candidate - currentLengthCm);
    if (dist < bestDist) {
      bestDist = dist;
      bestLength = candidate;
      bestLoops = p;
    }
  }

  return { lengthCm: bestLength, loopsP: bestLoops };
}

/**
 * Computes fork frequency f (Hz) from a single reading using the student's entered mu.
 */
export function computeMeldeFrequencyHz(params: {
  mode: MeldeMode;
  massG: number;
  loopsP: number;
  lengthCm: number;
  muKgPerM: number;
}): number {
  const massKg = params.massG / 1000;
  const lengthM = params.lengthCm / 100;
  if (massKg <= 0 || lengthM <= 0 || params.loopsP <= 0 || params.muKgPerM <= 0) {
    return 0;
  }
  const waveSpeed = Math.sqrt((massKg * MELDE_GRAVITY) / params.muKgPerM);
  return params.mode === 'transverse'
    ? (params.loopsP / (2 * lengthM)) * waveSpeed
    : (params.loopsP / lengthM) * waveSpeed;
}

export function validateMeldeReading(params: {
  powerOn: boolean;
  mode: MeldeMode;
  massG: number;
  lengthCm: number;
  muKgPerM: number | null;
  resonance: MeldeResonanceState;
  existingReadings: MeldeReading[];
}): { canRecord: boolean; reason: string | null } {
  if (!params.powerOn) {
    return {
      canRecord: false,
      reason: 'Switch ON the electromagnet power supply before taking a reading.',
    };
  }
  if (params.muKgPerM === null) {
    return {
      canRecord: false,
      reason: `Enter a valid thread linear mass density μ (${MELDE_MIN_MU_KG_PER_M} to ${MELDE_MAX_MU_KG_PER_M} kg/m).`,
    };
  }
  if (!params.resonance.isResonant) {
    return {
      canRecord: false,
      reason: 'Adjust the thread length l until sharp, steady standing-wave loops form.',
    };
  }
  const dup = params.existingReadings.some(
    (r) =>
      r.mode === params.mode &&
      Math.abs(r.massG - params.massG) < 0.05 &&
      r.loopsP === params.resonance.nearestLoops
  );
  if (dup) {
    return {
      canRecord: false,
      reason: `Duplicate reading refused: ${params.mode} mode with m = ${params.massG} g and p = ${params.resonance.nearestLoops} loops is already recorded.`,
    };
  }
  return { canRecord: true, reason: null };
}

export function buildMeldeReading(params: {
  id: string;
  seq: number;
  mode: MeldeMode;
  massG: number;
  loopsP: number;
  lengthCm: number;
  recordedMuKgPerM: number;
}): MeldeReading {
  return {
    id: params.id,
    seq: params.seq,
    mode: params.mode,
    massG: Number(params.massG.toFixed(1)),
    loopsP: Math.round(params.loopsP),
    lengthCm: Number(params.lengthCm.toFixed(1)),
    recordedMuKgPerM: params.recordedMuKgPerM,
  };
}

export interface MeldeSummary {
  /** All recorded readings (never hidden when mu or mode changes!) */
  evaluatedReadings: MeldeEvaluatedReading[];
  totalCount: number;
  transverseCount: number;
  longitudinalCount: number;
  /** True when the student changed mu after at least one reading was already recorded */
  muChangedAfterReadings: boolean;
  /** Distinct recorded mu values present on existing rows */
  originalMuValues: number[];
  unlocked: boolean;
  lockReason: string | null;
  meanFreqHz: number | null;
  meanTransverseFreqHz: number | null;
  meanLongitudinalFreqHz: number | null;
  referenceFreqHz: number;
  percentageError: number | null;
  /** OLS fit of l^2 (m^2) vs m (kg) for the largest same-(mode, p) group if >= 2 points */
  l2VsMFit: {
    mode: MeldeMode;
    loopsP: number;
    slopeM2PerKg: number;
    interceptM2: number;
    freqFromSlopeHz: number;
    pointCount: number;
  } | null;
}

function fitLinearOLS(xs: number[], ys: number[]): { slope: number; intercept: number } | null {
  const n = xs.length;
  if (n < 2) return null;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    num += dx * (ys[i] - meanY);
    den += dx * dx;
  }
  if (Math.abs(den) < 1e-12) return null;
  const slope = num / den;
  const intercept = meanY - slope * meanX;
  return { slope, intercept };
}

export function computeMeldeSummary(params: {
  readings: MeldeReading[];
  currentMuKgPerM: number | null;
}): MeldeSummary {
  const muValid = params.currentMuKgPerM !== null;
  const activeMu = params.currentMuKgPerM ?? MELDE_TRUE_MU_KG_PER_M;

  const evaluatedReadings: MeldeEvaluatedReading[] = params.readings.map((r) => {
    const massKg = r.massG / 1000;
    const lengthM = r.lengthCm / 100;
    const computedFreqHz = muValid
      ? computeMeldeFrequencyHz({
          mode: r.mode,
          massG: r.massG,
          loopsP: r.loopsP,
          lengthCm: r.lengthCm,
          muKgPerM: activeMu,
        })
      : 0;
    return {
      ...r,
      massKg,
      tensionN: massKg * MELDE_GRAVITY,
      lengthM,
      lengthSqCm2: r.lengthCm * r.lengthCm,
      invSqrtMass: 1 / Math.sqrt(massKg),
      computedFreqHz,
    };
  });

  const totalCount = evaluatedReadings.length;
  const transverseRows = evaluatedReadings.filter((r) => r.mode === 'transverse');
  const longitudinalRows = evaluatedReadings.filter((r) => r.mode === 'longitudinal');

  const originalMuSet = new Set<number>();
  let muChangedAfterReadings = false;
  if (muValid) {
    for (const r of params.readings) {
      originalMuSet.add(r.recordedMuKgPerM);
      if (Math.abs(r.recordedMuKgPerM - activeMu) > 1e-9) {
        muChangedAfterReadings = true;
      }
    }
  }

  let lockReason: string | null = null;
  if (!muValid) {
    lockReason = `Enter a valid thread linear mass density μ (${MELDE_MIN_MU_KG_PER_M} to ${MELDE_MAX_MU_KG_PER_M} kg/m) to calculate frequency.`;
  } else if (totalCount < MELDE_MIN_READINGS) {
    lockReason = `Record at least ${MELDE_MIN_READINGS} distinct Melde readings to unlock the tuning fork frequency (current: ${totalCount}).`;
  }

  const unlocked = lockReason === null;

  const mean = (arr: number[]) => (arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
  const meanFreqHz = unlocked ? mean(evaluatedReadings.map((r) => r.computedFreqHz)) : null;
  const meanTransverseFreqHz =
    unlocked && transverseRows.length > 0
      ? mean(transverseRows.map((r) => r.computedFreqHz))
      : null;
  const meanLongitudinalFreqHz =
    unlocked && longitudinalRows.length > 0
      ? mean(longitudinalRows.map((r) => r.computedFreqHz))
      : null;

  const percentageError =
    meanFreqHz !== null
      ? (Math.abs(meanFreqHz - MELDE_TRUE_FORK_FREQ_HZ) / MELDE_TRUE_FORK_FREQ_HZ) * 100
      : null;

  // Find largest same-(mode, loopsP) subset with distinct masses for l^2 vs m slope fit
  const groups = new Map<string, MeldeEvaluatedReading[]>();
  for (const r of evaluatedReadings) {
    const key = `${r.mode}|${r.loopsP}`;
    const list = groups.get(key) ?? [];
    list.push(r);
    groups.set(key, list);
  }
  let bestGroup: MeldeEvaluatedReading[] = [];
  for (const list of groups.values()) {
    const distinctMasses = new Set(list.map((r) => r.massG)).size;
    if (distinctMasses >= 2 && list.length > bestGroup.length) {
      bestGroup = list;
    }
  }

  let l2VsMFit: MeldeSummary['l2VsMFit'] = null;
  if (muValid && bestGroup.length >= 2) {
    const fit = fitLinearOLS(
      bestGroup.map((r) => r.massKg),
      bestGroup.map((r) => r.lengthM * r.lengthM)
    );
    if (fit && fit.slope > 0) {
      const { mode, loopsP } = bestGroup[0];
      // Transverse: l^2 = [p^2 g / (4 f^2 mu)] * m  => f = (p / 2) * sqrt(g / (mu * slope))
      // Longitudinal: l^2 = [p^2 g / (f^2 mu)] * m => f = p * sqrt(g / (mu * slope))
      const factor = mode === 'transverse' ? loopsP / 2 : loopsP;
      const freqFromSlopeHz = factor * Math.sqrt(MELDE_GRAVITY / (activeMu * fit.slope));
      l2VsMFit = {
        mode,
        loopsP,
        slopeM2PerKg: fit.slope,
        interceptM2: fit.intercept,
        freqFromSlopeHz,
        pointCount: bestGroup.length,
      };
    }
  }

  return {
    evaluatedReadings,
    totalCount,
    transverseCount: transverseRows.length,
    longitudinalCount: longitudinalRows.length,
    muChangedAfterReadings,
    originalMuValues: Array.from(originalMuSet),
    unlocked,
    lockReason,
    meanFreqHz,
    meanTransverseFreqHz,
    meanLongitudinalFreqHz,
    referenceFreqHz: MELDE_TRUE_FORK_FREQ_HZ,
    percentageError,
    l2VsMFit,
  };
}
