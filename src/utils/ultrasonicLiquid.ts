/**
 * Pure physics simulation and data analysis engine for:
 * Ultrasonic Velocity in Liquid (Ultrasonic Interferometer Method)
 *
 * Physics:
 *   Standing ultrasonic waves form between a quartz crystal transducer (f in MHz)
 *   and a movable metallic reflector plate driven by a micrometer screw (x in mm).
 *   Resonant anode/detector current maxima occur every half-wavelength:
 *     Δx = λ / 2
 *     λ  = 2 × Δx
 *     v  = f × λ
 */

export type LiquidSampleId = 'water' | 'ethanol' | 'glycerol' | 'ccl4';

export interface LiquidSampleSpec {
  id: LiquidSampleId;
  /** Shown on selector BEFORE measurement — intentionally omits exact velocity! */
  selectorLabel: string;
  shortLabel: string;
  /** Shown ONLY after results unlock */
  referenceName: string;
  trueVelocityMs: number;
  /** Small deterministic acoustic phase offset x0 (mm) */
  phaseOffsetMm: number;
  /** Attenuation coefficient α (mm^-1) */
  attenuationPerMm: number;
  liquidTintHex: string;
}

export const LIQUID_SAMPLES: Record<LiquidSampleId, LiquidSampleSpec> = {
  water: {
    id: 'water',
    selectorLabel: 'Distilled Water (25 °C)',
    shortLabel: 'Distilled Water',
    referenceName: 'Distilled Water at 25 °C (1497 m/s)',
    trueVelocityMs: 1497,
    phaseOffsetMm: 0.214,
    attenuationPerMm: 0.012,
    liquidTintHex: '#38bdf8',
  },
  ethanol: {
    id: 'ethanol',
    selectorLabel: 'Ethanol (25 °C)',
    shortLabel: 'Ethanol',
    referenceName: 'Pure Ethanol at 25 °C (1144 m/s)',
    trueVelocityMs: 1144,
    phaseOffsetMm: 0.186,
    attenuationPerMm: 0.016,
    liquidTintHex: '#a78bfa',
  },
  glycerol: {
    id: 'glycerol',
    selectorLabel: 'Glycerol (25 °C)',
    shortLabel: 'Glycerol',
    referenceName: 'Pure Glycerol at 25 °C (1920 m/s)',
    trueVelocityMs: 1920,
    phaseOffsetMm: 0.248,
    attenuationPerMm: 0.022,
    liquidTintHex: '#fbbf24',
  },
  ccl4: {
    id: 'ccl4',
    selectorLabel: 'Carbon Tetrachloride (25 °C)',
    shortLabel: 'CCl₄',
    referenceName: 'Carbon Tetrachloride at 25 °C (938 m/s)',
    trueVelocityMs: 938,
    phaseOffsetMm: 0.162,
    attenuationPerMm: 0.019,
    liquidTintHex: '#34d399',
  },
};

export const LIQUID_SAMPLE_LIST: LiquidSampleSpec[] = [
  LIQUID_SAMPLES.water,
  LIQUID_SAMPLES.ethanol,
  LIQUID_SAMPLES.glycerol,
  LIQUID_SAMPLES.ccl4,
];

export const ULTRASONIC_MIN_FREQ_MHZ = 0.5;
export const ULTRASONIC_MAX_FREQ_MHZ = 10.0;
export const ULTRASONIC_FREQ_PRESETS_MHZ = [1.0, 2.0, 3.0, 4.0] as const;

export const ULTRASONIC_MIN_POS_MM = 0.0;
export const ULTRASONIC_MAX_POS_MM = 12.0;
export const ULTRASONIC_MIN_READINGS = 3;

export interface UltrasonicSetup {
  liquidId: LiquidSampleId;
  frequencyMHz: number;
}

export interface UltrasonicReading {
  id: string;
  peakIndex: number; // integer maximum index n = 1, 2, 3...
  positionMm: number; // micrometer reading x_n (mm, least count 0.001 mm)
  currentMicroA: number; // detector microammeter reading I_n (µA)
  liquidId: LiquidSampleId;
  frequencyMHz: number;
}

export interface UltrasonicLiveState {
  powerOn: boolean;
  setup: UltrasonicSetup;
  positionMm: number;
  currentMicroA: number;
  nearestPeakIndex: number;
  nearestPeakMm: number;
  distanceToPeakMm: number;
  isAlignedOnPeak: boolean;
  peakMatchRatio: number; // 0..1 resonance indicator
}

export interface UltrasonicPeakGap {
  fromPeakIndex: number;
  toPeakIndex: number;
  deltaN: number;
  deltaXMm: number;
  halfLambdaMm: number;
}

export interface UltrasonicFit {
  slopeHalfLambdaMm: number; // dx / dn = λ / 2 (mm)
  interceptMm: number;
  rSquared: number;
}

export interface UltrasonicSummary {
  sortedReadings: UltrasonicReading[];
  totalReadings: number;
  distinctPeaks: number;
  gaps: UltrasonicPeakGap[];
  fit: UltrasonicFit | null;
  meanHalfLambdaMm: number | null;
  slopeHalfLambdaMm: number | null;
  wavelengthMm: number | null;
  velocityMs: number | null;
  referenceVelocityMs: number | null;
  referenceName: string | null;
  pctError: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  recordedSetup: UltrasonicSetup | null;
  setupMismatch: boolean;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clampFrequencyMHz(f: number): number {
  if (!Number.isFinite(f)) return 2.0;
  return roundTo(Math.min(ULTRASONIC_MAX_FREQ_MHZ, Math.max(ULTRASONIC_MIN_FREQ_MHZ, f)), 2);
}

export function clampPositionMm(x: number): number {
  if (!Number.isFinite(x)) return 0;
  return roundTo(Math.min(ULTRASONIC_MAX_POS_MM, Math.max(ULTRASONIC_MIN_POS_MM, x)), 3);
}

export function computeTrueHalfLambdaMm(liquidId: LiquidSampleId, frequencyMHz: number): number {
  const spec = LIQUID_SAMPLES[liquidId];
  const f = clampFrequencyMHz(frequencyMHz);
  // λ (mm) = (v / (f * 1e6)) * 1000 = v / (f * 1000)
  return spec.trueVelocityMs / (2 * f * 1000);
}

/**
 * Computes realistic microammeter detector current I(x) in µA for an ultrasonic interferometer.
 * Peaks sharply every λ/2 at x_n = x0 + (n - 1) * (λ/2) for n = 1, 2, 3...
 */
export function computeDetectorCurrentMicroA(
  setup: UltrasonicSetup,
  positionMm: number,
  powerOn: boolean
): number {
  if (!powerOn) return 0;
  const spec = LIQUID_SAMPLES[setup.liquidId];
  const halfLambda = computeTrueHalfLambdaMm(setup.liquidId, setup.frequencyMHz);
  const phase = (Math.PI * (positionMm - spec.phaseOffsetMm)) / halfLambda;
  const sinP = Math.sin(phase);
  // Airy-like standing-wave resonance cavity response (sharp maxima at sinP = 0)
  const finesse = 16;
  const resonance = 1 / (1 + finesse * sinP * sinP);
  const attenuation = Math.exp(-spec.attenuationPerMm * Math.max(0, positionMm));
  const baseCurrent = 14.0;
  const peakSwing = 74.0;
  return roundTo(baseCurrent + peakSwing * resonance * attenuation, 2);
}

/**
 * Returns the exact micrometer reading (rounded to 0.001 mm least count) for peak index n >= 1.
 */
export function getPeakPositionMm(setup: UltrasonicSetup, peakIndex: number): number {
  const spec = LIQUID_SAMPLES[setup.liquidId];
  const halfLambda = computeTrueHalfLambdaMm(setup.liquidId, setup.frequencyMHz);
  const raw = spec.phaseOffsetMm + (peakIndex - 1) * halfLambda;
  // Subtle deterministic micrometer repeatability offset (±0.001 mm)
  const microDrift = (((peakIndex * 37 + spec.trueVelocityMs) % 5) - 2) * 0.0005;
  return clampPositionMm(raw + microDrift);
}

export function computeUltrasonicLiveState(
  powerOn: boolean,
  setup: UltrasonicSetup,
  positionMm: number
): UltrasonicLiveState {
  const cleanSetup: UltrasonicSetup = {
    liquidId: setup.liquidId,
    frequencyMHz: clampFrequencyMHz(setup.frequencyMHz),
  };
  const pos = clampPositionMm(positionMm);
  const spec = LIQUID_SAMPLES[cleanSetup.liquidId];
  const halfLambda = computeTrueHalfLambdaMm(cleanSetup.liquidId, cleanSetup.frequencyMHz);

  const rawIndex = Math.round((pos - spec.phaseOffsetMm) / halfLambda) + 1;
  const nearestPeakIndex = Math.max(1, rawIndex);
  const nearestPeakMm = getPeakPositionMm(cleanSetup, nearestPeakIndex);
  const distanceToPeakMm = Math.abs(pos - nearestPeakMm);

  // Peak tolerance scales slightly with half-wavelength but never exceeds 0.025 mm
  const tolerance = Math.min(0.025, Math.max(0.006, halfLambda * 0.075));
  const currentMicroA = computeDetectorCurrentMicroA(cleanSetup, pos, powerOn);

  const phase = (Math.PI * (pos - spec.phaseOffsetMm)) / halfLambda;
  const sinP = Math.sin(phase);
  const peakMatchRatio = powerOn ? 1 / (1 + 16 * sinP * sinP) : 0;
  const isAlignedOnPeak = powerOn && distanceToPeakMm <= tolerance && nearestPeakMm <= ULTRASONIC_MAX_POS_MM;

  return {
    powerOn,
    setup: cleanSetup,
    positionMm: pos,
    currentMicroA,
    nearestPeakIndex,
    nearestPeakMm,
    distanceToPeakMm,
    isAlignedOnPeak,
    peakMatchRatio,
  };
}

export function findNextPeakPositionMm(
  setup: UltrasonicSetup,
  currentPosMm: number,
  recorded: UltrasonicReading[]
): { peakIndex: number; positionMm: number } | null {
  const halfLambda = computeTrueHalfLambdaMm(setup.liquidId, setup.frequencyMHz);
  const maxPeak = Math.floor((ULTRASONIC_MAX_POS_MM - LIQUID_SAMPLES[setup.liquidId].phaseOffsetMm) / halfLambda) + 1;
  const recordedSet = new Set(recorded.map((r) => r.peakIndex));

  // Prefer the first unrecorded peak index starting from n = 1
  for (let n = 1; n <= maxPeak; n++) {
    if (!recordedSet.has(n)) {
      const pos = getPeakPositionMm(setup, n);
      if (pos <= ULTRASONIC_MAX_POS_MM) {
        return { peakIndex: n, positionMm: pos };
      }
    }
  }
  // Otherwise step to the next peak after currentPosMm
  const spec = LIQUID_SAMPLES[setup.liquidId];
  const nextN = Math.floor((currentPosMm - spec.phaseOffsetMm) / halfLambda + 1.05) + 1;
  const wrappedN = nextN > maxPeak ? 1 : Math.max(1, nextN);
  return { peakIndex: wrappedN, positionMm: getPeakPositionMm(setup, wrappedN) };
}

export function validateUltrasonicRecord(
  live: UltrasonicLiveState,
  existing: UltrasonicReading[]
): { ok: boolean; reason?: string } {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the RF Ultrasonic Generator ON before recording current maxima.',
    };
  }
  if (!live.isAlignedOnPeak) {
    return {
      ok: false,
      reason:
        'Move the micrometer reflector onto a detector current maximum (or click Find Next Maximum) before recording.',
    };
  }
  if (existing.length > 0) {
    const first = existing[0];
    if (
      first.liquidId !== live.setup.liquidId ||
      Math.abs(first.frequencyMHz - live.setup.frequencyMHz) > 1e-6
    ) {
      return {
        ok: false,
        reason:
          'Liquid sample or ultrasonic frequency changed. Restore the recorded setup or clear the table first.',
      };
    }
  }
  if (existing.some((r) => r.peakIndex === live.nearestPeakIndex)) {
    return {
      ok: false,
      reason: `Maximum n = ${live.nearestPeakIndex} is already recorded. Advance the micrometer to the next current maximum.`,
    };
  }
  return { ok: true };
}

export function createUltrasonicReading(live: UltrasonicLiveState): UltrasonicReading {
  return {
    id: `us-${live.nearestPeakIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    peakIndex: live.nearestPeakIndex,
    positionMm: live.positionMm,
    currentMicroA: live.currentMicroA,
    liquidId: live.setup.liquidId,
    frequencyMHz: live.setup.frequencyMHz,
  };
}

/**
 * Generates standing-wave I(x) curve points strictly within [minX, maxX] for the live graph.
 * Never extrapolates outside the recorded reflector range.
 */
export function buildStandingWaveCurve(
  setup: UltrasonicSetup,
  minXMm: number,
  maxXMm: number,
  samples = 180
): Array<{ x: number; y: number }> {
  if (maxXMm <= minXMm) return [];
  const pts: Array<{ x: number; y: number }> = [];
  const count = Math.max(40, samples);
  for (let i = 0; i <= count; i++) {
    const x = minXMm + ((maxXMm - minXMm) * i) / count;
    const y = computeDetectorCurrentMicroA(setup, x, true);
    pts.push({ x, y });
  }
  return pts;
}

export function summarizeUltrasonic(
  readings: UltrasonicReading[],
  currentSetup: UltrasonicSetup
): UltrasonicSummary {
  const sortedReadings = [...readings].sort((a, b) => a.peakIndex - b.peakIndex);
  const totalReadings = sortedReadings.length;
  const distinctPeaks = new Set(sortedReadings.map((r) => r.peakIndex)).size;

  const recordedSetup: UltrasonicSetup | null =
    sortedReadings.length > 0
      ? {
          liquidId: sortedReadings[0].liquidId,
          frequencyMHz: sortedReadings[0].frequencyMHz,
        }
      : null;

  const setupMismatch =
    recordedSetup !== null &&
    (recordedSetup.liquidId !== currentSetup.liquidId ||
      Math.abs(recordedSetup.frequencyMHz - clampFrequencyMHz(currentSetup.frequencyMHz)) > 1e-6);

  const gaps: UltrasonicPeakGap[] = [];
  for (let i = 1; i < sortedReadings.length; i++) {
    const prev = sortedReadings[i - 1];
    const curr = sortedReadings[i];
    const deltaN = Math.max(1, curr.peakIndex - prev.peakIndex);
    const deltaXMm = roundTo(curr.positionMm - prev.positionMm, 4);
    gaps.push({
      fromPeakIndex: prev.peakIndex,
      toPeakIndex: curr.peakIndex,
      deltaN,
      deltaXMm,
      halfLambdaMm: roundTo(deltaXMm / deltaN, 4),
    });
  }

  let fit: UltrasonicFit | null = null;
  if (sortedReadings.length >= 2) {
    const n = sortedReadings.length;
    const meanN = sortedReadings.reduce((s, r) => s + r.peakIndex, 0) / n;
    const meanX = sortedReadings.reduce((s, r) => s + r.positionMm, 0) / n;
    let sxx = 0;
    let sxy = 0;
    for (const r of sortedReadings) {
      const dn = r.peakIndex - meanN;
      const dx = r.positionMm - meanX;
      sxx += dn * dn;
      sxy += dn * dx;
    }
    if (sxx > 1e-9) {
      const slopeHalfLambdaMm = sxy / sxx;
      const interceptMm = meanX - slopeHalfLambdaMm * meanN;
      let ssTot = 0;
      let ssRes = 0;
      for (const r of sortedReadings) {
        const pred = slopeHalfLambdaMm * r.peakIndex + interceptMm;
        ssRes += (r.positionMm - pred) ** 2;
        ssTot += (r.positionMm - meanX) ** 2;
      }
      const rSquared = ssTot > 1e-12 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 1;
      fit = { slopeHalfLambdaMm, interceptMm, rSquared };
    }
  }

  const isUnlocked = distinctPeaks >= ULTRASONIC_MIN_READINGS && fit !== null && gaps.length >= 2;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${ULTRASONIC_MIN_READINGS} distinct detector current maxima (${distinctPeaks}/${ULTRASONIC_MIN_READINGS}) to determine λ and ultrasonic velocity v.`;

  if (!isUnlocked || !recordedSetup || !fit) {
    return {
      sortedReadings,
      totalReadings,
      distinctPeaks,
      gaps,
      fit,
      meanHalfLambdaMm: null,
      slopeHalfLambdaMm: null,
      wavelengthMm: null,
      velocityMs: null,
      referenceVelocityMs: null,
      referenceName: null,
      pctError: null,
      isUnlocked: false,
      unlockReason,
      recordedSetup,
      setupMismatch,
    };
  }

  const meanHalfLambdaMm = roundTo(
    gaps.reduce((s, g) => s + g.halfLambdaMm, 0) / gaps.length,
    4
  );
  const slopeHalfLambdaMm = roundTo(fit.slopeHalfLambdaMm, 4);
  const wavelengthMm = roundTo(2 * slopeHalfLambdaMm, 4);
  // v (m/s) = f (MHz) * 10^6 * λ (mm) * 10^-3 = f * 1000 * λ_mm
  const velocityMs = roundTo(recordedSetup.frequencyMHz * 1000 * wavelengthMm, 1);

  const spec = LIQUID_SAMPLES[recordedSetup.liquidId];
  const referenceVelocityMs = spec.trueVelocityMs;
  const pctError = roundTo(
    (Math.abs(velocityMs - referenceVelocityMs) / referenceVelocityMs) * 100,
    2
  );

  return {
    sortedReadings,
    totalReadings,
    distinctPeaks,
    gaps,
    fit,
    meanHalfLambdaMm,
    slopeHalfLambdaMm,
    wavelengthMm,
    velocityMs,
    referenceVelocityMs,
    referenceName: spec.referenceName,
    pctError,
    isUnlocked: true,
    unlockReason: null,
    recordedSetup,
    setupMismatch,
  };
}
