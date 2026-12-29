/**
 * Pure physics model & analysis engine for the Atomic Spectra of Hydrogen (Balmer Series) experiment.
 *
 * Plane Transmission Diffraction Grating Equation:
 *   d · sin(θ) = m · λ    (where d = 1 / N)
 *
 * Balmer–Rydberg Formula (visible transitions n -> 2):
 *   1 / λ = R_H · (1/2² − 1/n²) = R_H · (1/4 − 1/n²),   n = 3, 4, 5, 6
 *   Standard Rydberg constant for Hydrogen: R_H = 1.09678 × 10^7 m^-1
 */

export const RYDBERG_STD_PER_M = 1.09678e7; // m^-1
export const RYDBERG_STD_PER_UM = 10.9678; // µm^-1 (= 10^6 m^-1)
export const BALMER_MIN_READINGS = 3;
export const BALMER_ANGLE_MIN_DEG = 0;
export const BALMER_ANGLE_MAX_DEG = 65;

export type BalmerLineId = 'h-alpha' | 'h-beta' | 'h-gamma' | 'h-delta';

export interface BalmerLineSpec {
  id: BalmerLineId;
  symbol: string;
  name: string;
  nUpper: number;
  /** (1/4 - 1/n^2) */
  balmerFactor: number;
  /** Exact theoretical wavelength in nm */
  trueWavelengthNm: number;
  /** Spectral color hex for rendering in spectrometer eyepiece */
  colorHex: string;
  colorName: string;
}

export const BALMER_LINES: BalmerLineSpec[] = [
  {
    id: 'h-alpha',
    symbol: 'H-α',
    name: 'H-α (Red, n = 3 → 2)',
    nUpper: 3,
    balmerFactor: 0.25 - 1 / 9,
    trueWavelengthNm: 1e9 / (RYDBERG_STD_PER_M * (0.25 - 1 / 9)), // 656.47 nm
    colorHex: '#ef4444',
    colorName: 'Red',
  },
  {
    id: 'h-beta',
    symbol: 'H-β',
    name: 'H-β (Cyan-Blue, n = 4 → 2)',
    nUpper: 4,
    balmerFactor: 0.25 - 1 / 16,
    trueWavelengthNm: 1e9 / (RYDBERG_STD_PER_M * (0.25 - 1 / 16)), // 486.27 nm
    colorHex: '#06b6d4',
    colorName: 'Cyan',
  },
  {
    id: 'h-gamma',
    symbol: 'H-γ',
    name: 'H-γ (Blue-Violet, n = 5 → 2)',
    nUpper: 5,
    balmerFactor: 0.25 - 1 / 25,
    trueWavelengthNm: 1e9 / (RYDBERG_STD_PER_M * (0.25 - 1 / 25)), // 434.17 nm
    colorHex: '#6366f1',
    colorName: 'Blue-Violet',
  },
  {
    id: 'h-delta',
    symbol: 'H-δ',
    name: 'H-δ (Violet, n = 6 → 2)',
    nUpper: 6,
    balmerFactor: 0.25 - 1 / 36,
    trueWavelengthNm: 1e9 / (RYDBERG_STD_PER_M * (0.25 - 1 / 36)), // 410.29 nm
    colorHex: '#a855f7',
    colorName: 'Violet',
  },
];

export type GratingId = 'g-600' | 'g-300';

export interface GratingSpec {
  id: GratingId;
  label: string;
  shortLabel: string;
  linesPerMm: number;
  /** Grating element d = 1/N in nm */
  dNm: number;
}

export const GRATINGS: Record<GratingId, GratingSpec> = {
  'g-600': {
    id: 'g-600',
    label: '600 lines/mm (d = 1666.7 nm)',
    shortLabel: '600 lines/mm',
    linesPerMm: 600,
    dNm: 1e6 / 600,
  },
  'g-300': {
    id: 'g-300',
    label: '300 lines/mm (d = 3333.3 nm)',
    shortLabel: '300 lines/mm',
    linesPerMm: 300,
    dNm: 1e6 / 300,
  },
};

export const GRATING_LIST: GratingSpec[] = [GRATINGS['g-600'], GRATINGS['g-300']];
export const ORDER_OPTIONS = [1, 2] as const;

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function makeBalmerSetupSignature(gratingId: GratingId, orderM: number): string {
  return `balmer|${gratingId}|m=${orderM}`;
}

/**
 * Exact diffraction angle θ (degrees) for a given Balmer line, grating, and order m.
 * Returns null if m*λ/d >= 1 (order does not exist).
 */
export function computeDiffractionAngleDeg(
  gratingId: GratingId,
  orderM: number,
  wavelengthNm: number
): number | null {
  const dNm = GRATINGS[gratingId].dNm;
  const sinT = (orderM * wavelengthNm) / dNm;
  if (sinT >= 0.995 || sinT <= 0) return null;
  return (Math.asin(sinT) * 180) / Math.PI;
}

export interface VisibleLineMatch {
  line: BalmerLineSpec;
  targetAngleDeg: number;
  /** Angular offset θ - θ_line in degrees */
  offsetDeg: number;
  /** True when aligned tightly on crosswire (|offset| <= 0.15°) */
  isLocked: boolean;
}

export interface BalmerLiveState {
  powerOn: boolean;
  gratingId: GratingId;
  orderM: number;
  dNm: number;
  angleDeg: number;
  sinTheta: number | null;
  /** Wavelength corresponding to current telescope angle θ: λ = d sin(θ) / m */
  measuredWavelengthNm: number | null;
  /** Spectral lines currently visible in the telescope eyepiece (±2.5° field of view) */
  visibleLines: VisibleLineMatch[];
  /** Line centered on crosswire (|offset| <= 0.15°), or null */
  alignedLine: VisibleLineMatch | null;
  setupSignature: string;
}

export function computeBalmerLiveState(params: {
  powerOn: boolean;
  gratingId: GratingId;
  orderM: number;
  angleDeg: number;
}): BalmerLiveState {
  const grating = GRATINGS[params.gratingId];
  const angleDeg = roundTo(
    Math.min(BALMER_ANGLE_MAX_DEG, Math.max(BALMER_ANGLE_MIN_DEG, params.angleDeg)),
    2
  );
  const setupSignature = makeBalmerSetupSignature(params.gratingId, params.orderM);

  if (!params.powerOn) {
    return {
      powerOn: false,
      gratingId: params.gratingId,
      orderM: params.orderM,
      dNm: grating.dNm,
      angleDeg,
      sinTheta: null,
      measuredWavelengthNm: null,
      visibleLines: [],
      alignedLine: null,
      setupSignature,
    };
  }

  const rad = (angleDeg * Math.PI) / 180;
  const sinTheta = roundTo(Math.sin(rad), 5);
  const measuredWavelengthNm = roundTo((grating.dNm * sinTheta) / params.orderM, 2);

  const visibleLines: VisibleLineMatch[] = [];
  for (const line of BALMER_LINES) {
    const target = computeDiffractionAngleDeg(params.gratingId, params.orderM, line.trueWavelengthNm);
    if (target === null) continue;
    const offsetDeg = angleDeg - target;
    if (Math.abs(offsetDeg) <= 2.6) {
      visibleLines.push({
        line,
        targetAngleDeg: roundTo(target, 2),
        offsetDeg: roundTo(offsetDeg, 2),
        isLocked: Math.abs(offsetDeg) <= 0.16,
      });
    }
  }
  visibleLines.sort((a, b) => Math.abs(a.offsetDeg) - Math.abs(b.offsetDeg));

  const alignedLine = visibleLines.find((v) => v.isLocked) ?? null;

  return {
    powerOn: true,
    gratingId: params.gratingId,
    orderM: params.orderM,
    dNm: grating.dNm,
    angleDeg,
    sinTheta,
    measuredWavelengthNm,
    visibleLines,
    alignedLine,
    setupSignature,
  };
}

export interface BalmerReading {
  id: string;
  gratingId: GratingId;
  orderM: number;
  setupSignature: string;
  lineId: BalmerLineId;
  symbol: string;
  nUpper: number;
  balmerFactor: number;
  angleDeg: number;
  sinTheta: number;
  wavelengthNm: number;
  /** 1 / λ in µm^-1 (= 10^6 m^-1) */
  invLambdaPerUm: number;
  createdAt: number;
}

export interface BalmerValidation {
  ok: boolean;
  reason?: string;
}

export function validateBalmerReading(
  live: BalmerLiveState,
  existing: BalmerReading[]
): BalmerValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the Hydrogen Discharge Tube before aligning and recording spectral lines.',
    };
  }
  if (existing.length > 0 && existing[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'Diffraction grating or order m changed after recording. Restore the recorded setup or clear the table first.',
    };
  }
  if (!live.alignedLine) {
    return {
      ok: false,
      reason:
        'No Balmer spectral line is centered on the eyepiece crosswire. Rotate the telescope until a glowing line aligns within ±0.15°.',
    };
  }
  const dup = existing.some(
    (r) =>
      r.setupSignature === live.setupSignature && r.lineId === live.alignedLine!.line.id
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate line ${live.alignedLine.line.symbol} (n = ${live.alignedLine.line.nUpper}) already recorded. Sweep the telescope to another Balmer line.`,
    };
  }
  return { ok: true };
}

export function createBalmerReading(live: BalmerLiveState): BalmerReading {
  const line = live.alignedLine!.line;
  const angleDeg = roundTo(live.angleDeg, 2);
  const sinTheta = roundTo(Math.sin((angleDeg * Math.PI) / 180), 5);
  const wavelengthNm = roundTo((live.dNm * sinTheta) / live.orderM, 2);
  const invLambdaPerUm = roundTo(1000 / wavelengthNm, 4);
  const balmerFactor = roundTo(0.25 - 1 / (line.nUpper * line.nUpper), 5);

  return {
    id: `hb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gratingId: live.gratingId,
    orderM: live.orderM,
    setupSignature: live.setupSignature,
    lineId: line.id,
    symbol: line.symbol,
    nUpper: line.nUpper,
    balmerFactor,
    angleDeg,
    sinTheta,
    wavelengthNm,
    invLambdaPerUm,
    createdAt: Date.now(),
  };
}

export interface BalmerFit {
  /** Slope of (1/λ in µm^-1) vs (1/4 - 1/n^2) -> R_H in 10^6 m^-1 */
  slopePerUm: number;
  interceptPerUm: number;
  rSquared: number;
}

export interface BalmerSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  isUnlocked: boolean;
  unlockReason?: string;
  setupMismatch: boolean;
  recordedSetup: { gratingId: GratingId; orderM: number } | null;
  sortedReadings: BalmerReading[];
  fit: BalmerFit | null;
  /** Measured Rydberg constant in m^-1 computed directly from OLS slope of displayed table */
  measuredRydbergPerM: number | null;
  /** Mean ratio R_H = mean((1/λ) / (1/4 - 1/n^2)) in m^-1 */
  meanRydbergPerM: number | null;
  pctErrorRydberg: number | null;
}

export function computeBalmerSummary(
  readings: BalmerReading[],
  currentSetupSignature: string
): BalmerSummary {
  const totalReadings = readings.length;
  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      isUnlocked: false,
      unlockReason: `Record at least ${BALMER_MIN_READINGS} distinct Balmer lines (e.g., H-α, H-β, H-γ) to plot 1/λ vs (1/4 − 1/n²) and compute R_H.`,
      setupMismatch: false,
      recordedSetup: null,
      sortedReadings: [],
      fit: null,
      measuredRydbergPerM: null,
      meanRydbergPerM: null,
      pctErrorRydberg: null,
    };
  }

  const first = readings[0];
  const setupMismatch = first.setupSignature !== currentSetupSignature;
  const recordedSetup = { gratingId: first.gratingId, orderM: first.orderM };
  const sortedReadings = [...readings].sort((a, b) => a.nUpper - b.nUpper);
  const distinctCount = new Set(sortedReadings.map((r) => r.lineId)).size;

  if (distinctCount < BALMER_MIN_READINGS) {
    return {
      totalReadings,
      distinctReadingsCount: distinctCount,
      isUnlocked: false,
      unlockReason: `Record ${BALMER_MIN_READINGS - distinctCount} more distinct Balmer line${BALMER_MIN_READINGS - distinctCount === 1 ? '' : 's'} (${distinctCount}/${BALMER_MIN_READINGS}) to unlock R_H.`,
      setupMismatch,
      recordedSetup,
      sortedReadings,
      fit: null,
      measuredRydbergPerM: null,
      meanRydbergPerM: null,
      pctErrorRydberg: null,
    };
  }

  // OLS fit of y = invLambdaPerUm vs x = balmerFactor
  const n = sortedReadings.length;
  const meanX = sortedReadings.reduce((acc, r) => acc + r.balmerFactor, 0) / n;
  const meanY = sortedReadings.reduce((acc, r) => acc + r.invLambdaPerUm, 0) / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of sortedReadings) {
    const dx = r.balmerFactor - meanX;
    const dy = r.invLambdaPerUm - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slopePerUm = sxx > 0 ? sxy / sxx : 0;
  const interceptPerUm = meanY - slopePerUm * meanX;
  const rSquared = sxx > 0 && syy > 0 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;

  const measuredRydbergPerM = Math.round(slopePerUm * 1e6);
  const meanRatioPerUm =
    sortedReadings.reduce((acc, r) => acc + r.invLambdaPerUm / r.balmerFactor, 0) / n;
  const meanRydbergPerM = Math.round(meanRatioPerUm * 1e6);
  const pctErrorRydberg = roundTo(
    (Math.abs(measuredRydbergPerM - RYDBERG_STD_PER_M) / RYDBERG_STD_PER_M) * 100,
    2
  );

  return {
    totalReadings,
    distinctReadingsCount: distinctCount,
    isUnlocked: true,
    setupMismatch,
    recordedSetup,
    sortedReadings,
    fit: {
      slopePerUm: roundTo(slopePerUm, 4),
      interceptPerUm: roundTo(interceptPerUm, 4),
      rSquared: roundTo(rSquared, 6),
    },
    measuredRydbergPerM,
    meanRydbergPerM,
    pctErrorRydberg,
  };
}
