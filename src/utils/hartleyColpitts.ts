export type HcoMode = 'hartley' | 'colpitts';
export type HcoBenchId = 'air-core' | 'ferrite-core';

export interface HcoBenchSpec {
  id: HcoBenchId;
  /** Safe pre-measurement label with zero theoretical constant or frequency leakage */
  safeLabel: string;
  revealedLabel: string;
  /** Subtle deterministic practical tank-coil tolerance offset */
  toleranceOffset: number;
}

export const HCO_BENCHES: Record<HcoBenchId, HcoBenchSpec> = {
  'air-core': {
    id: 'air-core',
    safeLabel: 'Bench A (NPN CE Air-Core LC Tank)',
    revealedLabel: 'NPN CE Air-Core LC Tank Oscillator (Hartley & Colpitts)',
    toleranceOffset: 0.0035,
  },
  'ferrite-core': {
    id: 'ferrite-core',
    safeLabel: 'Bench B (NPN CE Shielded Ferrite LC Tank)',
    revealedLabel: 'NPN CE Shielded Ferrite LC Tank Oscillator (Hartley & Colpitts)',
    toleranceOffset: -0.004,
  },
};

export const HCO_THEORETICAL_CONST = 1 / (2 * Math.PI); // ~0.159155
export const HCO_L_MIN_MH = 0.05;
export const HCO_L_MAX_MH = 10.0;
export const HCO_C_MIN_NF = 0.5;
export const HCO_C_MAX_NF = 200.0;
export const HCO_MIN_PER_MODE = 3;

export const HCO_HARTLEY_PRESETS = [
  { label: 'L₁=0.2, L₂=0.3 mH, C=5 nF', l1Mh: 0.2, l2Mh: 0.3, cNf: 5.0 },
  { label: 'L₁=0.4, L₂=0.6 mH, C=10 nF', l1Mh: 0.4, l2Mh: 0.6, cNf: 10.0 },
  { label: 'L₁=0.8, L₂=1.2 mH, C=15 nF', l1Mh: 0.8, l2Mh: 1.2, cNf: 15.0 },
  { label: 'L₁=1.0, L₂=1.5 mH, C=22 nF', l1Mh: 1.0, l2Mh: 1.5, cNf: 22.0 },
] as const;

export const HCO_COLPITTS_PRESETS = [
  { label: 'L=0.5 mH, C₁=10, C₂=10 nF', lMh: 0.5, c1Nf: 10.0, c2Nf: 10.0 },
  { label: 'L=1.0 mH, C₁=20, C₂=20 nF', lMh: 1.0, c1Nf: 20.0, c2Nf: 20.0 },
  { label: 'L=1.5 mH, C₁=30, C₂=60 nF', lMh: 1.5, c1Nf: 30.0, c2Nf: 60.0 },
  { label: 'L=2.2 mH, C₁=47, C₂=47 nF', lMh: 2.2, c1Nf: 47.0, c2Nf: 47.0 },
] as const;

export interface HcoLiveState {
  powerOn: boolean;
  benchId: HcoBenchId;
  mode: HcoMode;
  isValidInput: boolean;
  /** Hartley inputs (mH, mH, nF) */
  l1Mh: number;
  l2Mh: number;
  cTankNf: number;
  /** Colpitts inputs (mH, nF, nF) */
  lTankMh: number;
  c1Nf: number;
  c2Nf: number;
  /** Effective tank inductance L_eq in mH */
  lEqMh: number;
  /** Effective tank capacitance C_eq in nF */
  cEqNf: number;
  /** 1 / sqrt(L_eq * C_eq) in 10^5 s^-1 (= 10 / sqrt(lEqMh * cEqNf)) */
  invSqrtLc1e5: number;
  /** Oscilloscope output period T in microseconds (rounded to display precision) */
  periodUs: number;
  /** Measured frequency f = 1000 / T_us in kHz (computed strictly from displayed T) */
  measuredFreqKhz: number;
  /** Output peak-to-peak amplitude on oscilloscope (V) */
  vppVolts: number;
}

export interface HcoReading {
  id: string;
  benchId: HcoBenchId;
  mode: HcoMode;
  l1Mh?: number;
  l2Mh?: number;
  c1Nf?: number;
  c2Nf?: number;
  lEqMh: number;
  cEqNf: number;
  /** 1 / sqrt(L_eq * C_eq) in 10^5 s^-1 */
  invSqrtLc1e5: number;
  periodUs: number;
  measuredFreqKhz: number;
}

export interface HcoValidationResult {
  ok: boolean;
  reason?: string;
}

export interface HcoModeFit {
  /** OLS slope df(kHz) / d(1/sqrt(LC) in 10^5 s^-1) */
  slopeKhzPer1e5: number;
  /** Dimensionless constant slope / 100 ≈ 1 / (2 pi) */
  experimentalConst: number;
  interceptKhz: number;
  minX: number;
  maxX: number;
  count: number;
  latestMeasuredKhz: number;
  latestTheoreticalKhz: number;
  meanFreqErrorPct: number;
  constErrorPct: number;
}

export interface HcoSummary {
  totalReadings: number;
  hartleyCount: number;
  colpittsCount: number;
  minPerMode: number;
  recordedBenchId: HcoBenchId | null;
  benchMismatch: boolean;
  isUnlocked: boolean;
  unlockReason: string | null;
  hartleyFit: HcoModeFit | null;
  colpittsFit: HcoModeFit | null;
}

/**
 * Format frequency in Hz or kHz cleanly.
 */
export function formatHcoFreqKhz(khz: number): string {
  if (!Number.isFinite(khz) || khz <= 0) return '—';
  if (khz < 1) {
    return `${(khz * 1000).toFixed(1)} Hz`;
  }
  return khz >= 100 ? `${khz.toFixed(1)} kHz` : `${khz.toFixed(2)} kHz`;
}

/**
 * Theoretical LC tank frequency in kHz: f = 1 / (2 pi sqrt(L_eq * C_eq)).
 */
export function computeHcoTheoreticalKhz(lEqMh: number, cEqNf: number): number {
  const prod = lEqMh * cEqNf; // in 10^-12 s^2
  if (!Number.isFinite(prod) || prod <= 0) return 0;
  // 1 / (2 pi sqrt(prod * 1e-12)) Hz = 1e6 / (2 pi sqrt(prod)) Hz = 1e3 / (2 pi sqrt(prod)) kHz
  return 1000 / (2 * Math.PI * Math.sqrt(prod));
}

function roundPeriodUs(rawUs: number): number {
  if (rawUs >= 100) return Number(rawUs.toFixed(1));
  if (rawUs >= 10) return Number(rawUs.toFixed(2));
  return Number(rawUs.toFixed(3));
}

/**
 * Compute live LC oscillator oscilloscope reading for either Hartley or Colpitts mode.
 */
export function computeHcoLiveState(params: {
  powerOn: boolean;
  benchId: HcoBenchId;
  mode: HcoMode;
  l1Mh: number;
  l2Mh: number;
  cTankNf: number;
  lTankMh: number;
  c1Nf: number;
  c2Nf: number;
}): HcoLiveState {
  const validL = (v: number) => Number.isFinite(v) && v >= HCO_L_MIN_MH && v <= HCO_L_MAX_MH;
  const validC = (v: number) => Number.isFinite(v) && v >= HCO_C_MIN_NF && v <= HCO_C_MAX_NF;

  let isValidInput = false;
  let lEqMh = 0;
  let cEqNf = 0;

  if (params.mode === 'hartley') {
    isValidInput = validL(params.l1Mh) && validL(params.l2Mh) && validC(params.cTankNf);
    if (isValidInput) {
      lEqMh = Number((params.l1Mh + params.l2Mh).toFixed(3));
      cEqNf = Number(params.cTankNf.toFixed(2));
    }
  } else {
    isValidInput = validL(params.lTankMh) && validC(params.c1Nf) && validC(params.c2Nf);
    if (isValidInput) {
      lEqMh = Number(params.lTankMh.toFixed(3));
      cEqNf = Number(((params.c1Nf * params.c2Nf) / (params.c1Nf + params.c2Nf)).toFixed(3));
    }
  }

  const invSqrtLc1e5 =
    isValidInput && lEqMh > 0 && cEqNf > 0
      ? Number((10 / Math.sqrt(lEqMh * cEqNf)).toFixed(3))
      : 0;

  if (!params.powerOn || !isValidInput) {
    return {
      powerOn: params.powerOn,
      benchId: params.benchId,
      mode: params.mode,
      isValidInput,
      l1Mh: params.l1Mh,
      l2Mh: params.l2Mh,
      cTankNf: params.cTankNf,
      lTankMh: params.lTankMh,
      c1Nf: params.c1Nf,
      c2Nf: params.c2Nf,
      lEqMh,
      cEqNf,
      invSqrtLc1e5,
      periodUs: 0,
      measuredFreqKhz: 0,
      vppVolts: 0,
    };
  }

  const spec = HCO_BENCHES[params.benchId];
  const idealKhz = computeHcoTheoreticalKhz(lEqMh, cEqNf);
  const microJitter = ((Math.round(lEqMh * 19 + cEqNf * 11) % 5) - 2) * 0.0011;
  const actualKhz = idealKhz * (1 + spec.toleranceOffset + microJitter);
  const periodUs = roundPeriodUs(1000 / actualKhz);
  const measuredFreqKhz = Number((1000 / periodUs).toFixed(2));
  const vppVolts = params.mode === 'hartley' ? 7.2 : 6.8;

  return {
    powerOn: true,
    benchId: params.benchId,
    mode: params.mode,
    isValidInput: true,
    l1Mh: params.l1Mh,
    l2Mh: params.l2Mh,
    cTankNf: params.cTankNf,
    lTankMh: params.lTankMh,
    c1Nf: params.c1Nf,
    c2Nf: params.c2Nf,
    lEqMh,
    cEqNf,
    invSqrtLc1e5,
    periodUs,
    measuredFreqKhz,
    vppVolts,
  };
}

/**
 * Freeze live LC oscillator state into a table row.
 */
export function createHcoReading(live: HcoLiveState): HcoReading {
  return {
    id: `hco-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    benchId: live.benchId,
    mode: live.mode,
    ...(live.mode === 'hartley'
      ? { l1Mh: Number(live.l1Mh.toFixed(2)), l2Mh: Number(live.l2Mh.toFixed(2)) }
      : { c1Nf: Number(live.c1Nf.toFixed(1)), c2Nf: Number(live.c2Nf.toFixed(1)) }),
    lEqMh: live.lEqMh,
    cEqNf: live.cEqNf,
    invSqrtLc1e5: live.invSqrtLc1e5,
    periodUs: live.periodUs,
    measuredFreqKhz: live.measuredFreqKhz,
  };
}

/**
 * Validate whether the current LC oscillator reading can be recorded.
 */
export function validateHcoReading(
  live: HcoLiveState,
  existing: HcoReading[]
): HcoValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the +12 V DC supply first to start LC tank oscillations.',
    };
  }
  if (!live.isValidInput) {
    return {
      ok: false,
      reason: `Enter valid inductance (${HCO_L_MIN_MH}–${HCO_L_MAX_MH} mH) and capacitance (${HCO_C_MIN_NF}–${HCO_C_MAX_NF} nF) values.`,
    };
  }
  if (existing.length > 0 && existing[0].benchId !== live.benchId) {
    return {
      ok: false,
      reason:
        'Oscillator bench was changed after recording readings. Restore the recorded bench or clear the table first.',
    };
  }
  const duplicate = existing.some(
    (r) =>
      r.mode === live.mode &&
      Math.abs(r.invSqrtLc1e5 - live.invSqrtLc1e5) / Math.max(1e-6, r.invSqrtLc1e5) < 0.015
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate ${live.mode === 'hartley' ? 'Hartley' : 'Colpitts'} setting refused: 1/√(LC) = ${live.invSqrtLc1e5.toFixed(2)} × 10⁵ s⁻¹ is already recorded.`,
    };
  }
  return { ok: true };
}

function fitMode(rows: HcoReading[]): HcoModeFit | null {
  if (rows.length < 2) return null;
  const n = rows.length;
  const xs = rows.map((r) => r.invSqrtLc1e5);
  const ys = rows.map((r) => r.measuredFreqKhz);
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;

  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    sxx += dx * dx;
    sxy += dx * (ys[i] - meanY);
  }
  if (sxx < 1e-9) return null;

  const slopeKhzPer1e5 = sxy / sxx;
  const interceptKhz = meanY - slopeKhzPer1e5 * meanX;
  const experimentalConst = slopeKhzPer1e5 / 100;

  const latest = rows[rows.length - 1];
  const latestTheoreticalKhz = computeHcoTheoreticalKhz(latest.lEqMh, latest.cEqNf);
  const rowErrors = rows.map((r) => {
    const fTh = computeHcoTheoreticalKhz(r.lEqMh, r.cEqNf);
    return fTh > 0 ? (Math.abs(r.measuredFreqKhz - fTh) / fTh) * 100 : 0;
  });
  const meanFreqErrorPct = rowErrors.reduce((a, b) => a + b, 0) / Math.max(1, rowErrors.length);
  const constErrorPct =
    (Math.abs(experimentalConst - HCO_THEORETICAL_CONST) / HCO_THEORETICAL_CONST) * 100;

  return {
    slopeKhzPer1e5,
    experimentalConst,
    interceptKhz,
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    count: n,
    latestMeasuredKhz: latest.measuredFreqKhz,
    latestTheoreticalKhz,
    meanFreqErrorPct,
    constErrorPct,
  };
}

/**
 * Compute full Hartley & Colpitts summary with strict dual-mode gating and bench-mismatch freeze.
 */
export function computeHcoSummary(
  readings: HcoReading[],
  activeBenchId: HcoBenchId
): HcoSummary {
  const totalReadings = readings.length;
  const hartleyRows = readings.filter((r) => r.mode === 'hartley');
  const colpittsRows = readings.filter((r) => r.mode === 'colpitts');
  const recordedBenchId = totalReadings > 0 ? readings[0].benchId : null;
  const benchMismatch = recordedBenchId !== null && recordedBenchId !== activeBenchId;

  const lockedBase: HcoSummary = {
    totalReadings,
    hartleyCount: hartleyRows.length,
    colpittsCount: colpittsRows.length,
    minPerMode: HCO_MIN_PER_MODE,
    recordedBenchId,
    benchMismatch,
    isUnlocked: false,
    unlockReason: null,
    hartleyFit: null,
    colpittsFit: null,
  };

  if (benchMismatch) {
    return {
      ...lockedBase,
      unlockReason:
        'Oscillator bench was changed after recording readings. Restore the recorded bench or clear the table to unlock results.',
    };
  }

  const hartleyFit = fitMode(hartleyRows);
  const colpittsFit = fitMode(colpittsRows);

  if (
    hartleyRows.length < HCO_MIN_PER_MODE ||
    colpittsRows.length < HCO_MIN_PER_MODE ||
    !hartleyFit ||
    !colpittsFit
  ) {
    return {
      ...lockedBase,
      hartleyFit,
      colpittsFit,
      unlockReason: `Record at least ${HCO_MIN_PER_MODE} distinct Hartley settings (${hartleyRows.length}/${HCO_MIN_PER_MODE}) and ${HCO_MIN_PER_MODE} distinct Colpitts settings (${colpittsRows.length}/${HCO_MIN_PER_MODE}) to unlock final results.`,
    };
  }

  return {
    totalReadings,
    hartleyCount: hartleyRows.length,
    colpittsCount: colpittsRows.length,
    minPerMode: HCO_MIN_PER_MODE,
    recordedBenchId,
    benchMismatch: false,
    isUnlocked: true,
    unlockReason: null,
    hartleyFit,
    colpittsFit,
  };
}
