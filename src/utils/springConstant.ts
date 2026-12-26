export type SpringSampleId = 'spring-a' | 'spring-b';

export interface SpringSampleSpec {
  id: SpringSampleId;
  label: string;
  shortLabel: string;
  /** True spring constant k in N/m (NEVER displayed before unlock) */
  trueK: number;
  /** True physical mass of the spring m_s in g (effective mass = m_s / 3) */
  trueSpringMassG: number;
  /** Theoretical effective mass m_eff = m_s / 3 in g (NEVER displayed before unlock) */
  trueEffectiveMassG: number;
  referenceLabel: string;
}

export const SPRING_OSCILLATION_COUNT = 20;
export const MIN_SPRING_READINGS = 3;
export const GRAVITY_MS2 = 9.81;
export const SPRING_MASS_PRESETS_G = [50, 100, 150, 200, 250, 300] as const;

export const SPRING_SAMPLES: Record<SpringSampleId, SpringSampleSpec> = {
  'spring-a': {
    id: 'spring-a',
    label: 'Helical Steel Spring A',
    shortLabel: 'Spring A',
    trueK: 24.5,
    trueSpringMassG: 60.0,
    trueEffectiveMassG: 20.0,
    referenceLabel: 'Calibration Reference (Spring A)',
  },
  'spring-b': {
    id: 'spring-b',
    label: 'Helical Steel Spring B',
    shortLabel: 'Spring B',
    trueK: 18.0,
    trueSpringMassG: 45.0,
    trueEffectiveMassG: 15.0,
    referenceLabel: 'Calibration Reference (Spring B)',
  },
};

export interface SpringOscillationReading {
  id: string;
  seq: number;
  springId: SpringSampleId;
  massG: number;
  massKg: number;
  time20Sec: number;
  periodSec: number;
  periodSqSec2: number;
}

export interface SpringValidationResult {
  canRecord: boolean;
  reason: string | null;
}

export interface SpringSummary {
  activeReadings: SpringOscillationReading[];
  distinctMassCount: number;
  unlocked: boolean;
  lockReason: string | null;
  slopeSec2PerKg: number | null;
  interceptSec2: number | null;
  measuredK: number | null;
  measuredEffectiveMassG: number | null;
  standardK: number;
  standardEffectiveMassG: number;
  percentErrorK: number | null;
  percentErrorMeff: number | null;
}

export function getSpringSample(id: SpringSampleId): SpringSampleSpec {
  return SPRING_SAMPLES[id] ?? SPRING_SAMPLES['spring-a'];
}

/**
 * Computes static equilibrium extension (cm) under added mass m (g): Δy = m g / k.
 */
export function computeStaticExtensionCm(springId: SpringSampleId, massG: number): number {
  const spec = getSpringSample(springId);
  const mKg = massG / 1000;
  return Number((((mKg * GRAVITY_MS2) / spec.trueK) * 100).toFixed(2));
}

/**
 * Computes true oscillation period T (s) = 2 pi sqrt((m + m_eff) / k).
 */
export function computeTruePeriodSec(springId: SpringSampleId, massG: number): number {
  const spec = getSpringSample(springId);
  const totalMassKg = (massG + spec.trueEffectiveMassG) / 1000;
  return 2 * Math.PI * Math.sqrt(totalMassKg / spec.trueK);
}

/**
 * Computes realistic stopwatch reading t_20 (s) for 20 complete vertical oscillations (0.01 s resolution).
 */
export function computeSimulatedTime20Sec(springId: SpringSampleId, massG: number): number {
  const trueT = computeTruePeriodSec(springId, massG);
  // Subtle deterministic ±0.02 s stopwatch quantization realism
  const jitter = (((massG / 50) % 3) - 1) * 0.015;
  return Number((trueT * SPRING_OSCILLATION_COUNT + jitter).toFixed(2));
}

/**
 * Builds a SpringOscillationReading where displayed T and T^2 reproduce the calculation.
 */
export function buildSpringReading(params: {
  id: string;
  seq: number;
  springId: SpringSampleId;
  massG: number;
  time20Sec: number;
}): SpringOscillationReading {
  const massKg = Number((params.massG / 1000).toFixed(3));
  const time20Sec = Number(params.time20Sec.toFixed(2));
  const periodSec = Number((time20Sec / SPRING_OSCILLATION_COUNT).toFixed(4));
  const periodSqSec2 = Number((periodSec * periodSec).toFixed(5));
  return {
    id: params.id,
    seq: params.seq,
    springId: params.springId,
    massG: params.massG,
    massKg,
    time20Sec,
    periodSec,
    periodSqSec2,
  };
}

/**
 * Validates recording a 20-oscillation timing for added mass m.
 */
export function validateSpringReading(params: {
  springId: SpringSampleId;
  massG: number;
  timed20Sec: number | null;
  isTiming: boolean;
  existingReadings: SpringOscillationReading[];
}): SpringValidationResult {
  const { springId, massG, timed20Sec, isTiming, existingReadings } = params;

  if (isTiming) {
    return {
      canRecord: false,
      reason: 'Wait for the 20-oscillation stopwatch timing to finish before recording.',
    };
  }
  if (timed20Sec === null || timed20Sec <= 0) {
    return {
      canRecord: false,
      reason: `Release the ${massG} g load and time 20 complete oscillations with the stopwatch first.`,
    };
  }
  const duplicate = existingReadings.some(
    (r) => r.springId === springId && r.massG === massG
  );
  if (duplicate) {
    return {
      canRecord: false,
      reason: `Added mass m = ${massG} g is already recorded for ${getSpringSample(springId).shortLabel}. Choose a different mass.`,
    };
  }
  return { canRecord: true, reason: null };
}

/**
 * Computes OLS fit of T^2 (s^2) vs added mass m (kg):
 *   T^2 = (4 pi^2 / k) * m + (4 pi^2 / k) * m_eff
 *   => k = 4 pi^2 / slope
 *   => m_eff (g) = (intercept / slope) * 1000
 */
export function computeSpringSummary(params: {
  readings: SpringOscillationReading[];
  springId: SpringSampleId;
}): SpringSummary {
  const spec = getSpringSample(params.springId);
  const activeReadings = params.readings
    .filter((r) => r.springId === params.springId)
    .sort((a, b) => a.massG - b.massG);

  const distinctMassCount = new Set(activeReadings.map((r) => r.massG)).size;
  const unlockedBase = distinctMassCount >= MIN_SPRING_READINGS;

  let lockReason: string | null = null;
  if (!unlockedBase) {
    const rem = MIN_SPRING_READINGS - distinctMassCount;
    lockReason = `Time 20 oscillations for at least ${MIN_SPRING_READINGS} distinct added masses (${rem} more needed) to unlock k and m_eff.`;
  }

  let slopeSec2PerKg: number | null = null;
  let interceptSec2: number | null = null;

  if (activeReadings.length >= 2) {
    const n = activeReadings.length;
    const meanX = activeReadings.reduce((s, r) => s + r.massKg, 0) / n;
    const meanY = activeReadings.reduce((s, r) => s + r.periodSqSec2, 0) / n;
    let num = 0;
    let den = 0;
    for (const r of activeReadings) {
      const dx = r.massKg - meanX;
      num += dx * (r.periodSqSec2 - meanY);
      den += dx * dx;
    }
    if (den > 1e-12) {
      slopeSec2PerKg = num / den;
      interceptSec2 = meanY - slopeSec2PerKg * meanX;
    }
  }

  const unlocked =
    unlockedBase &&
    slopeSec2PerKg !== null &&
    interceptSec2 !== null &&
    slopeSec2PerKg > 0;

  if (!unlocked || slopeSec2PerKg === null || interceptSec2 === null) {
    return {
      activeReadings,
      distinctMassCount,
      unlocked: false,
      lockReason: lockReason ?? 'Readings must show increasing T² with added mass m.',
      slopeSec2PerKg,
      interceptSec2,
      measuredK: null,
      measuredEffectiveMassG: null,
      standardK: spec.trueK,
      standardEffectiveMassG: spec.trueEffectiveMassG,
      percentErrorK: null,
      percentErrorMeff: null,
    };
  }

  const measuredK = (4 * Math.PI * Math.PI) / slopeSec2PerKg;
  const measuredEffectiveMassG = (interceptSec2 / slopeSec2PerKg) * 1000;
  const percentErrorK = (Math.abs(measuredK - spec.trueK) / spec.trueK) * 100;
  const percentErrorMeff =
    (Math.abs(measuredEffectiveMassG - spec.trueEffectiveMassG) / spec.trueEffectiveMassG) * 100;

  return {
    activeReadings,
    distinctMassCount,
    unlocked: true,
    lockReason: null,
    slopeSec2PerKg,
    interceptSec2,
    measuredK,
    measuredEffectiveMassG,
    standardK: spec.trueK,
    standardEffectiveMassG: spec.trueEffectiveMassG,
    percentErrorK,
    percentErrorMeff,
  };
}
