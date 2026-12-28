export const SB_MIN_READINGS = 3;

/** Accepted Stefan-Boltzmann constant σ = 5.670 × 10⁻⁸ W m⁻² K⁻⁴. */
export const SB_ACCEPTED_SIGMA_1E8 = 5.67;
/** Theoretical Stefan-Boltzmann temperature exponent n = 4.00. */
export const SB_ACCEPTED_EXPONENT = 4.0;
/** Evacuated blackbody chamber wall ambient temperature T₀ (K). */
export const SB_AMBIENT_TEMP_K = 300;

export const SB_TEMP_MIN_K = 1000;
export const SB_TEMP_MAX_K = 2200;
export const SB_TEMP_STEP_K = 50;
export const SB_TEMP_PRESETS_K = [1000, 1200, 1400, 1600, 1800, 2000, 2200] as const;

export type SbEmitterId = 'emitter-a' | 'emitter-b';

export interface SbEmitterSpec {
  id: SbEmitterId;
  /** Safe pre-measurement selector label (no answer leakage). */
  safeLabel: string;
  shortName: string;
  areaCm2: number;
  areaM2: number;
  emissivity: number;
  coldResistanceOhm: number;
}

export const SB_EMITTERS: Record<SbEmitterId, SbEmitterSpec> = {
  'emitter-a': {
    id: 'emitter-a',
    safeLabel: 'Blackened Radiation Disc A (A = 0.50 cm², ε = 0.92)',
    shortName: 'Blackened Disc A',
    areaCm2: 0.5,
    areaM2: 0.5e-4,
    emissivity: 0.92,
    coldResistanceOhm: 2.5,
  },
  'emitter-b': {
    id: 'emitter-b',
    safeLabel: 'Tungsten Filament B (A = 0.80 cm², ε = 0.42)',
    shortName: 'Tungsten Filament B',
    areaCm2: 0.8,
    areaM2: 0.8e-4,
    emissivity: 0.42,
    coldResistanceOhm: 2.2,
  },
};

export const SB_EMITTER_LIST: SbEmitterSpec[] = [
  SB_EMITTERS['emitter-a'],
  SB_EMITTERS['emitter-b'],
];

export interface SbLiveInput {
  powerOn: boolean;
  emitterId: SbEmitterId;
  temperatureK: number;
}

export interface SbLiveState {
  powerOn: boolean;
  emitterId: SbEmitterId;
  temperatureK: number;
  voltageV: number;
  currentA: number;
  powerW: number;
  log10T: number;
  log10P: number;
  glowColor: string;
  glowLabel: string;
  statusText: string;
}

export interface SbReading {
  id: string;
  emitterId: SbEmitterId;
  temperatureK: number;
  voltageV: number;
  currentA: number;
  powerW: number;
  log10T: number;
  log10P: number;
  /** Stefan-Boltzmann constant σ in units of 10⁻⁸ W m⁻² K⁻⁴. */
  sigma1e8: number;
}

export interface SbValidation {
  ok: boolean;
  reason?: string;
}

export interface SbSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: SbReading[];
  recordedEmitterId: SbEmitterId | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** OLS slope of log₁₀(P) vs log₁₀(T) — experimentally measured exponent n. */
  slopeExponentN: number | null;
  interceptLogP: number | null;
  rSquared: number | null;
  exponentErrorPct: number | null;
  /** Mean experimental σ in units of 10⁻⁸ W m⁻² K⁻⁴. */
  meanSigma1e8: number | null;
  sigmaErrorPct: number | null;
  xMinLogT: number | null;
  xMaxLogT: number | null;
}

function roundTo(n: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

function deterministicRipple(emitterId: SbEmitterId, tempK: number): number {
  const offset = emitterId === 'emitter-a' ? 1.37 : 2.91;
  const seed = Math.sin(tempK * 0.0193 + offset) * 29711.137;
  const frac = seed - Math.floor(seed);
  return 1 + (frac - 0.5) * 0.014; // ±0.7% realistic pyrometer/meter scatter
}

export function blackbodyGlowColor(tempK: number): { color: string; label: string } {
  if (tempK < 1200) return { color: '#ef4444', label: 'Dull Red Glow' };
  if (tempK < 1500) return { color: '#f97316', label: 'Bright Red-Orange' };
  if (tempK < 1800) return { color: '#f59e0b', label: 'Orange-Amber Glow' };
  if (tempK < 2050) return { color: '#fde047', label: 'Bright Yellow Glow' };
  return { color: '#fef9c3', label: 'Yellow-White Glow' };
}

export function computeSbLiveState(input: SbLiveInput): SbLiveState {
  const spec = SB_EMITTERS[input.emitterId];
  const tempK = Math.round(
    Math.max(SB_TEMP_MIN_K, Math.min(SB_TEMP_MAX_K, input.temperatureK))
  );
  const glow = blackbodyGlowColor(tempK);

  if (!input.powerOn) {
    return {
      powerOn: false,
      emitterId: input.emitterId,
      temperatureK: tempK,
      voltageV: 0,
      currentA: 0,
      powerW: 0,
      log10T: 0,
      log10P: 0,
      glowColor: '#475569',
      glowLabel: 'Cold (300 K)',
      statusText: 'DC heater supply is OFF. Switch Power ON to heat the radiator inside the evacuated chamber.',
    };
  }

  const sigmaSi = SB_ACCEPTED_SIGMA_1E8 * 1e-8;
  const t4Diff = Math.pow(tempK, 4) - Math.pow(SB_AMBIENT_TEMP_K, 4);
  const truePowerW = spec.emissivity * sigmaSi * spec.areaM2 * t4Diff * deterministicRipple(input.emitterId, tempK);

  // Realistic hot filament resistance R(T) = R0 * (T / 300)^0.65
  const hotResistance = spec.coldResistanceOhm * Math.pow(tempK / SB_AMBIENT_TEMP_K, 0.65);
  const voltageV = roundTo(Math.sqrt(truePowerW * hotResistance), 2);
  const currentA = roundTo(Math.sqrt(truePowerW / hotResistance), 3);
  // Guarantee displayed P = V × I exactly
  const powerW = roundTo(voltageV * currentA, 3);
  const log10T = roundTo(Math.log10(tempK), 4);
  const log10P = roundTo(Math.log10(Math.max(powerW, 1e-6)), 4);

  return {
    powerOn: true,
    emitterId: input.emitterId,
    temperatureK: tempK,
    voltageV,
    currentA,
    powerW,
    log10T,
    log10P,
    glowColor: glow.color,
    glowLabel: glow.label,
    statusText: `${spec.shortName} steady at T = ${tempK} K (${glow.label}) · V = ${voltageV.toFixed(2)} V, I = ${currentA.toFixed(3)} A ⇒ P = ${powerW.toFixed(3)} W.`,
  };
}

export function validateSbReading(
  live: SbLiveState,
  existing: SbReading[]
): SbValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch Power ON before recording a thermal radiation reading.',
    };
  }
  if (existing.length > 0 && existing[0].emitterId !== live.emitterId) {
    const recSpec = SB_EMITTERS[existing[0].emitterId];
    return {
      ok: false,
      reason: `Recorded table uses ${recSpec.shortName}. Restore ${recSpec.shortName} to add more readings, or clear the table to start a new series.`,
    };
  }
  const dup = existing.some((r) => Math.abs(r.temperatureK - live.temperatureK) < 10);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading: T = ${live.temperatureK} K is already recorded. Adjust temperature before recording again.`,
    };
  }
  return { ok: true };
}

export function createSbReading(live: SbLiveState): SbReading {
  const spec = SB_EMITTERS[live.emitterId];
  const powerW = roundTo(live.voltageV * live.currentA, 3);
  const log10T = roundTo(Math.log10(live.temperatureK), 4);
  const log10P = roundTo(Math.log10(Math.max(powerW, 1e-6)), 4);
  const t4Diff = Math.pow(live.temperatureK, 4) - Math.pow(SB_AMBIENT_TEMP_K, 4);
  const sigma1e8 = roundTo((powerW / (spec.emissivity * spec.areaM2 * t4Diff)) * 1e8, 3);

  return {
    id: `sb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    emitterId: live.emitterId,
    temperatureK: live.temperatureK,
    voltageV: live.voltageV,
    currentA: live.currentA,
    powerW,
    log10T,
    log10P,
    sigma1e8,
  };
}

export function computeSbSummary(
  readings: SbReading[],
  currentEmitterId: SbEmitterId
): SbSummary {
  const sortedReadings = [...readings].sort((a, b) => a.temperatureK - b.temperatureK);
  const totalReadings = sortedReadings.length;

  const distinctKeys = new Set(sortedReadings.map((r) => Math.round(r.temperatureK)));
  const distinctReadingsCount = distinctKeys.size;

  const recordedEmitterId = sortedReadings.length > 0 ? sortedReadings[0].emitterId : null;
  const setupMismatch = recordedEmitterId !== null && recordedEmitterId !== currentEmitterId;
  const mismatchDetail = setupMismatch
    ? `Recorded emitter: ${SB_EMITTERS[recordedEmitterId].shortName} (current selector: ${SB_EMITTERS[currentEmitterId].shortName}).`
    : null;

  if (distinctReadingsCount < SB_MIN_READINGS || recordedEmitterId === null) {
    const remaining = Math.max(0, SB_MIN_READINGS - distinctReadingsCount);
    return {
      totalReadings,
      distinctReadingsCount,
      sortedReadings,
      recordedEmitterId,
      setupMismatch,
      mismatchDetail,
      isUnlocked: false,
      unlockReason: `Record at least ${SB_MIN_READINGS} distinct temperatures to verify the Stefan-Boltzmann law (${remaining} more needed).`,
      slopeExponentN: null,
      interceptLogP: null,
      rSquared: null,
      exponentErrorPct: null,
      meanSigma1e8: null,
      sigmaErrorPct: null,
      xMinLogT: sortedReadings.length > 0 ? sortedReadings[0].log10T : null,
      xMaxLogT:
        sortedReadings.length > 0 ? sortedReadings[sortedReadings.length - 1].log10T : null,
    };
  }

  // Ordinary Least Squares fit of y = log10(P) vs x = log10(T) using exact stored table values
  const n = sortedReadings.length;
  const sumX = sortedReadings.reduce((acc, r) => acc + r.log10T, 0);
  const sumY = sortedReadings.reduce((acc, r) => acc + r.log10P, 0);
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of sortedReadings) {
    const dx = r.log10T - meanX;
    const dy = r.log10P - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slope = sxx > 1e-12 ? sxy / sxx : 0;
  const intercept = meanY - slope * meanX;
  const rSquared = sxx > 1e-12 && syy > 1e-12 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;

  const slopeExponentN = roundTo(slope, 3);
  const exponentErrorPct = roundTo(
    (Math.abs(slopeExponentN - SB_ACCEPTED_EXPONENT) / SB_ACCEPTED_EXPONENT) * 100,
    2
  );

  const meanSigma1e8 = roundTo(
    sortedReadings.reduce((acc, r) => acc + r.sigma1e8, 0) / n,
    3
  );
  const sigmaErrorPct = roundTo(
    (Math.abs(meanSigma1e8 - SB_ACCEPTED_SIGMA_1E8) / SB_ACCEPTED_SIGMA_1E8) * 100,
    2
  );

  return {
    totalReadings,
    distinctReadingsCount,
    sortedReadings,
    recordedEmitterId,
    setupMismatch,
    mismatchDetail,
    isUnlocked: true,
    unlockReason: null,
    slopeExponentN,
    interceptLogP: roundTo(intercept, 4),
    rSquared: roundTo(rSquared, 4),
    exponentErrorPct,
    meanSigma1e8,
    sigmaErrorPct,
    xMinLogT: sortedReadings[0].log10T,
    xMaxLogT: sortedReadings[sortedReadings.length - 1].log10T,
  };
}
