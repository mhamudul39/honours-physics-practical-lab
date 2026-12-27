export type MichelsonSourceId = 'hene-red' | 'sodium-yellow' | 'mercury-green';

export interface MichelsonSourceSpec {
  id: MichelsonSourceId;
  /** Safe pre-measurement label (never leaks wavelength in nm) */
  label: string;
  /** Revealed only after result unlock */
  revealedName: string;
  /** True wavelength in nm (internal physics only until unlocked) */
  wavelengthNm: number;
  hex: string;
  glowHex: string;
}

export const MICHELSON_SOURCES: Record<MichelsonSourceId, MichelsonSourceSpec> = {
  'hene-red': {
    id: 'hene-red',
    label: 'Monochromatic Source A (He–Ne Red Laser)',
    revealedName: 'He–Ne Red Laser',
    wavelengthNm: 632.8,
    hex: '#f87171',
    glowHex: '#ef4444',
  },
  'sodium-yellow': {
    id: 'sodium-yellow',
    label: 'Monochromatic Source B (Sodium Yellow Lamp)',
    revealedName: 'Sodium Vapour Lamp',
    wavelengthNm: 589.3,
    hex: '#facc15',
    glowHex: '#eab308',
  },
  'mercury-green': {
    id: 'mercury-green',
    label: 'Monochromatic Source C (Mercury Green Line)',
    revealedName: 'Mercury Green Line',
    wavelengthNm: 546.1,
    hex: '#34d399',
    glowHex: '#10b981',
  },
};

export const MICHELSON_SOURCE_LIST: MichelsonSourceSpec[] = [
  MICHELSON_SOURCES['hene-red'],
  MICHELSON_SOURCES['sodium-yellow'],
  MICHELSON_SOURCES['mercury-green'],
];

export const MICHELSON_D_MIN_UM = 0;
export const MICHELSON_D_MAX_UM = 50;
export const MICHELSON_MIN_FRINGES = 10;
export const MICHELSON_MIN_READINGS = 3;
export const MICHELSON_FRINGE_PRESETS = [20, 40, 60, 80, 100, 120] as const;

export interface MichelsonReading {
  id: string;
  sourceId: MichelsonSourceId;
  /** Frozen mirror displacement d in micrometres (μm), displayed to 2 dp */
  displacementUm: number;
  /** Integer number of fringes N counted crossing the reference mark */
  fringeCountN: number;
  /** Exact wavelength computed from displayed values: 2 * d(μm) * 1000 / N (nm) */
  rowLambdaNm: number;
}

export interface MichelsonLiveState {
  powerOn: boolean;
  sourceId: MichelsonSourceId;
  /** Current movable mirror displacement d in μm */
  displacementUm: number;
  /** Continuous fringe shift 2d / lambda */
  exactFringeShift: number;
  /** Nearest integer fringe count N */
  nearestFringeN: number;
  /** Fractional offset from nearest bright fringe center (0 = exact bright fringe on crosswire) */
  fringePhaseFraction: number;
  /** Central intensity I / I_0 (0..1) on reference crosswire */
  centralIntensity: number;
  /** True when a bright fringe sits cleanly on the reference mark with N >= 10 */
  isFringeAligned: boolean;
}

export interface MichelsonFitResult {
  /** OLS slope dd / dN in μm per fringe (= lambda / 2) */
  slopeUmPerFringe: number;
  interceptUm: number;
  minN: number;
  maxN: number;
  rSquared: number;
}

export interface MichelsonSummary {
  totalReadings: number;
  distinctCountN: number;
  minReadingsRequired: number;
  isUnlocked: boolean;
  hasSetupMismatch: boolean;
  recordedSourceId: MichelsonSourceId | null;
  unlockReason: string | null;
  fit: MichelsonFitResult | null;
  /** Wavelength in nm from OLS slope: lambda = 2 * slope * 1000 */
  lambdaSlopeNm: number | null;
  /** Mean of row-by-row 2d/N in nm */
  lambdaRowMeanNm: number | null;
  /** Standard wavelength (internal reference, exposed only when unlocked) */
  standardLambdaNm: number | null;
  /** Percentage error vs standard */
  percentError: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clampDisplacementUm(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return roundTo(Math.max(MICHELSON_D_MIN_UM, Math.min(MICHELSON_D_MAX_UM, value)), 2);
}

/**
 * Exact mirror displacement d (in μm) required for N fringes to cross the reference mark:
 * 2d = N * lambda  =>  d(μm) = N * lambda(nm) / 2000.
 */
export function computeDisplacementForFringesUm(
  fringeCountN: number,
  sourceId: MichelsonSourceId
): number {
  const lambdaNm = MICHELSON_SOURCES[sourceId].wavelengthNm;
  return roundTo((fringeCountN * lambdaNm) / 2000, 2);
}

export function computeMichelsonLiveState(
  powerOn: boolean,
  sourceId: MichelsonSourceId,
  displacementUm: number
): MichelsonLiveState {
  const d = clampDisplacementUm(displacementUm);
  const lambdaNm = MICHELSON_SOURCES[sourceId].wavelengthNm;
  const exactFringeShift = (2 * d * 1000) / lambdaNm;
  const nearestFringeN = Math.round(exactFringeShift);
  const fringePhaseFraction = Math.abs(exactFringeShift - nearestFringeN);
  const centralIntensity = powerOn
    ? Math.pow(Math.cos(Math.PI * exactFringeShift), 2)
    : 0;
  const isFringeAligned =
    powerOn && nearestFringeN >= MICHELSON_MIN_FRINGES && fringePhaseFraction <= 0.22;

  return {
    powerOn,
    sourceId,
    displacementUm: d,
    exactFringeShift,
    nearestFringeN,
    fringePhaseFraction,
    centralIntensity,
    isFringeAligned,
  };
}

export interface MichelsonValidationResult {
  ok: boolean;
  reason?: string;
}

export function validateMichelsonReading(
  live: MichelsonLiveState,
  existing: MichelsonReading[]
): MichelsonValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the monochromatic light source first to view the circular interference fringes.',
    };
  }
  if (live.nearestFringeN < MICHELSON_MIN_FRINGES) {
    return {
      ok: false,
      reason: `Move mirror M₁ further to count at least ${MICHELSON_MIN_FRINGES} fringes (current: ${live.nearestFringeN} fringes) before recording.`,
    };
  }
  if (!live.isFringeAligned) {
    return {
      ok: false,
      reason:
        'A bright fringe is not centred on the reference mark. Fine-tune the micrometer screw until a bright ring sits on the crosswire.',
    };
  }
  if (existing.length > 0 && existing[0].sourceId !== live.sourceId) {
    return {
      ok: false,
      reason:
        'Monochromatic source changed from recorded readings. Restore the recorded source or clear the table first.',
    };
  }
  const duplicate = existing.some(
    (r) =>
      r.fringeCountN === live.nearestFringeN ||
      Math.abs(r.displacementUm - live.displacementUm) < 0.05
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: fringe count N = ${live.nearestFringeN} is already recorded. Move mirror M₁ to a different displacement.`,
    };
  }
  return { ok: true };
}

export function buildMichelsonReading(live: MichelsonLiveState): MichelsonReading | null {
  if (!live.isFringeAligned) return null;
  const d = roundTo(live.displacementUm, 2);
  const N = live.nearestFringeN;
  const rowLambdaNm = roundTo((2 * d * 1000) / N, 2);
  return {
    id: `mi-n${N}-${Date.now()}`,
    sourceId: live.sourceId,
    displacementUm: d,
    fringeCountN: N,
    rowLambdaNm,
  };
}

export function fitMichelsonLinear(
  points: Array<{ x: number; y: number }>
): MichelsonFitResult | null {
  if (points.length < 2) return null;
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }
  if (den <= 1e-12) return null;
  const slope = num / den;
  const intercept = meanY - slope * meanX;
  let ssTot = 0;
  let ssRes = 0;
  for (const p of points) {
    const pred = intercept + slope * p.x;
    ssTot += (p.y - meanY) ** 2;
    ssRes += (p.y - pred) ** 2;
  }
  const rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;
  const xs = points.map((p) => p.x);
  return {
    slopeUmPerFringe: slope,
    interceptUm: intercept,
    minN: Math.min(...xs),
    maxN: Math.max(...xs),
    rSquared,
  };
}

export function computeMichelsonSummary(
  readings: MichelsonReading[],
  currentSourceId: MichelsonSourceId
): MichelsonSummary {
  const totalReadings = readings.length;
  const distinctCountN = new Set(readings.map((r) => r.fringeCountN)).size;
  const base = readings[0] ?? null;
  const recordedSourceId = base ? base.sourceId : null;
  const hasSetupMismatch = base !== null && base.sourceId !== currentSourceId;

  const hasEnough = distinctCountN >= MICHELSON_MIN_READINGS;
  const isUnlocked = hasEnough && !hasSetupMismatch;

  let unlockReason: string | null = null;
  if (hasSetupMismatch) {
    unlockReason =
      'Monochromatic source changed from recorded setup. Restore the recorded source or clear readings to unlock results.';
  } else if (!hasEnough) {
    const rem = MICHELSON_MIN_READINGS - distinctCountN;
    unlockReason = `Record at least ${MICHELSON_MIN_READINGS} distinct mirror displacements (${rem} more required) to compute wavelength λ.`;
  }

  const fit =
    readings.length >= 2
      ? fitMichelsonLinear(readings.map((r) => ({ x: r.fringeCountN, y: r.displacementUm })))
      : null;

  if (!isUnlocked || !fit || !base) {
    return {
      totalReadings,
      distinctCountN,
      minReadingsRequired: MICHELSON_MIN_READINGS,
      isUnlocked: false,
      hasSetupMismatch,
      recordedSourceId,
      unlockReason,
      fit,
      lambdaSlopeNm: null,
      lambdaRowMeanNm: null,
      standardLambdaNm: null,
      percentError: null,
    };
  }

  // Exact calculation from displayed table slope: d(μm) = (lambda/2) * N => lambda(nm) = 2 * slope(μm) * 1000
  const lambdaSlopeNm = 2 * fit.slopeUmPerFringe * 1000;
  const lambdaRowMeanNm =
    readings.reduce((s, r) => s + (2 * r.displacementUm * 1000) / r.fringeCountN, 0) /
    readings.length;
  const standardLambdaNm = MICHELSON_SOURCES[base.sourceId].wavelengthNm;
  const percentError = (Math.abs(lambdaSlopeNm - standardLambdaNm) / standardLambdaNm) * 100;

  return {
    totalReadings,
    distinctCountN,
    minReadingsRequired: MICHELSON_MIN_READINGS,
    isUnlocked: true,
    hasSetupMismatch: false,
    recordedSourceId,
    unlockReason: null,
    fit,
    lambdaSlopeNm,
    lambdaRowMeanNm,
    standardLambdaNm,
    percentError,
  };
}
