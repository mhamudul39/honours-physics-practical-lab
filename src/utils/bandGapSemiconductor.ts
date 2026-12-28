export type BandGapDiodeId = 'ge-a' | 'ge-b';

/** Boltzmann constant k_B in eV/K */
export const BG_KB_EV_PER_K = 8.6173e-5;
/** Accepted textbook energy band gap of Germanium at 300 K (eV) */
export const BG_GE_ACCEPTED_EV = 0.66;
export const BG_MIN_READINGS = 3;

export const BG_TEMP_MIN_C = 30;
export const BG_TEMP_MAX_C = 80;
export const BG_TEMP_PRESETS_C = [30, 40, 50, 60, 70, 80] as const;

export interface BandGapDiodeSpec {
  id: BandGapDiodeId;
  shortName: string;
  /** Safe label shown BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Revealed specification shown ONLY after Result unlocks */
  revealedLabel: string;
  /** True band gap E_g (eV) */
  bandGapEv: number;
  /** Reference saturation current I_s at 300 K (µA) */
  iRefAt300KUa: number;
}

export const BG_DIODES: Record<BandGapDiodeId, BandGapDiodeSpec> = {
  'ge-a': {
    id: 'ge-a',
    shortName: 'Ge Diode A',
    safeLabel: 'Semiconductor Diode A (Germanium p-n)',
    revealedLabel: 'Standard Germanium Diode (Accepted E_g = 0.66 eV)',
    bandGapEv: 0.66,
    iRefAt300KUa: 8.5,
  },
  'ge-b': {
    id: 'ge-b',
    shortName: 'Ge Diode B',
    safeLabel: 'Semiconductor Diode B (High-Purity Germanium)',
    revealedLabel: 'High-Purity Germanium Diode (Nominal E_g = 0.67 eV)',
    bandGapEv: 0.67,
    iRefAt300KUa: 6.2,
  },
};

export const BG_DIODE_LIST: BandGapDiodeSpec[] = [BG_DIODES['ge-a'], BG_DIODES['ge-b']];

export interface BandGapLiveInput {
  powerOn: boolean;
  diodeId: BandGapDiodeId;
  tempC: number;
  reverseBiasV: number;
}

export interface BandGapLiveState {
  powerOn: boolean;
  diodeId: BandGapDiodeId;
  tempC: number;
  tempK: number;
  invT1000: number;
  reverseBiasV: number;
  currentUa: number;
  lnCurrent: number | null;
  isValidInput: boolean;
  statusText: string;
}

export interface BandGapReading {
  id: string;
  diodeId: BandGapDiodeId;
  reverseBiasV: number;
  tempC: number;
  tempK: number;
  /** 1000 / T in K⁻¹ (rounded to 4 decimals for exact calculation reproducibility) */
  invT1000: number;
  /** Reverse saturation current I_s (µA) */
  currentUa: number;
  /** Natural logarithm ln(I_s) (rounded to 4 decimals) */
  lnCurrent: number;
}

export interface BandGapValidation {
  ok: boolean;
  reason: string | null;
}

export interface BandGapSummary {
  totalReadings: number;
  sortedReadings: BandGapReading[];
  recordedDiodeId: BandGapDiodeId | null;
  recordedReverseBiasV: number | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  /** OLS slope of ln(I_s) vs (1000/T) in K */
  slopePer1000InvT: number | null;
  interceptLn: number | null;
  linearR2: number | null;
  /** Measured E_g = -2 * k_B * (1000 * slopePer1000InvT) in eV */
  measuredEgEv: number | null;
  acceptedEgEv: number;
  errorPct: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

export function computeBandGapLiveState(input: BandGapLiveInput): BandGapLiveState {
  const tempC = roundTo(input.tempC, 1);
  const tempK = roundTo(tempC + 273.15, 2);
  const invT1000 = roundTo(1000 / tempK, 4);
  const reverseBiasV = roundTo(input.reverseBiasV, 1);
  const isValidInput =
    Number.isFinite(tempC) &&
    tempC >= BG_TEMP_MIN_C &&
    tempC <= BG_TEMP_MAX_C &&
    Number.isFinite(reverseBiasV) &&
    reverseBiasV >= 1.0 &&
    reverseBiasV <= 5.0;

  if (!input.powerOn) {
    return {
      powerOn: false,
      diodeId: input.diodeId,
      tempC,
      tempK,
      invT1000,
      reverseBiasV,
      currentUa: 0,
      lnCurrent: null,
      isValidInput,
      statusText:
        'Reverse-bias supply and oil-bath heater are OFF. Switch Power ON to measure reverse saturation current I_s.',
    };
  }

  if (!isValidInput) {
    return {
      powerOn: true,
      diodeId: input.diodeId,
      tempC,
      tempK,
      invT1000,
      reverseBiasV,
      currentUa: 0,
      lnCurrent: null,
      isValidInput: false,
      statusText: `Set bath temperature within ${BG_TEMP_MIN_C}–${BG_TEMP_MAX_C} °C.`,
    };
  }

  const spec = BG_DIODES[input.diodeId];
  // I_s(T) = I_ref * exp( -(E_g / (2 k_B)) * (1/T - 1/300) ) with slight reverse-bias leakage factor and tiny deterministic scatter
  const biasFactor = 1 + 0.015 * (reverseBiasV - 2.0);
  const exponent = -(spec.bandGapEv / (2 * BG_KB_EV_PER_K)) * (1 / tempK - 1 / 300);
  const scatter = 1 + 0.008 * Math.sin(tempC * 0.27);
  const currentUa = roundTo(spec.iRefAt300KUa * biasFactor * Math.exp(exponent) * scatter, 2);
  const lnCurrent = roundTo(Math.log(currentUa), 4);

  return {
    powerOn: true,
    diodeId: input.diodeId,
    tempC,
    tempK,
    invT1000,
    reverseBiasV,
    currentUa,
    lnCurrent,
    isValidInput: true,
    statusText: `Bath stabilized at T = ${tempK.toFixed(2)} K (${tempC.toFixed(1)} °C): I_s = ${currentUa.toFixed(2)} µA (ln I_s = ${lnCurrent.toFixed(4)}). Ready to record.`,
  };
}

export function validateBandGapReading(
  live: BandGapLiveState,
  existing: BandGapReading[]
): BandGapValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the reverse-bias supply and oil-bath heater ON before recording.',
    };
  }
  if (!live.isValidInput || live.lnCurrent === null || live.currentUa <= 0) {
    return { ok: false, reason: 'Set a valid bath temperature between 30 °C and 80 °C.' };
  }
  if (existing.length > 0) {
    if (existing[0].diodeId !== live.diodeId) {
      return {
        ok: false,
        reason: 'Diode specimen changed after recording. Restore the recorded setup or clear the table first.',
      };
    }
    if (Math.abs(existing[0].reverseBiasV - live.reverseBiasV) > 0.05) {
      return {
        ok: false,
        reason: 'Reverse bias voltage changed after recording. Restore the recorded setup or clear the table first.',
      };
    }
  }
  const dup = existing.some((r) => Math.abs(r.tempC - live.tempC) < 0.25);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading for T = ${live.tempC.toFixed(1)} °C (${live.tempK.toFixed(2)} K). Choose a different bath temperature.`,
    };
  }
  return { ok: true, reason: null };
}

export function createBandGapReading(live: BandGapLiveState): BandGapReading {
  const currentUa = roundTo(live.currentUa, 2);
  return {
    id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    diodeId: live.diodeId,
    reverseBiasV: roundTo(live.reverseBiasV, 1),
    tempC: roundTo(live.tempC, 1),
    tempK: roundTo(live.tempK, 2),
    invT1000: roundTo(1000 / roundTo(live.tempK, 2), 4),
    currentUa,
    lnCurrent: roundTo(Math.log(currentUa), 4),
  };
}

function olsFit(xs: number[], ys: number[]): { slope: number; intercept: number; r2: number } | null {
  const n = xs.length;
  if (n < 2) return null;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  if (denX < 1e-12) return null;
  const slope = num / denX;
  const intercept = my - slope * mx;
  const r2 = denY > 1e-12 ? Math.min(1, (num * num) / (denX * denY)) : 1;
  return { slope, intercept, r2 };
}

export function computeBandGapSummary(
  readings: BandGapReading[],
  activeDiodeId: BandGapDiodeId,
  activeReverseBiasV: number
): BandGapSummary {
  const recordedDiodeId = readings.length > 0 ? readings[0].diodeId : null;
  const recordedReverseBiasV = readings.length > 0 ? readings[0].reverseBiasV : null;

  const diodeMismatch = recordedDiodeId !== null && recordedDiodeId !== activeDiodeId;
  const biasMismatch =
    recordedReverseBiasV !== null && Math.abs(recordedReverseBiasV - activeReverseBiasV) > 0.05;
  const setupMismatch = diodeMismatch || biasMismatch;

  const mismatchParts: string[] = [];
  if (recordedDiodeId && diodeMismatch) {
    mismatchParts.push(BG_DIODES[recordedDiodeId].safeLabel);
  }
  if (recordedReverseBiasV !== null && biasMismatch) {
    mismatchParts.push(`V_R = ${recordedReverseBiasV.toFixed(1)} V`);
  }
  const mismatchDetail = setupMismatch
    ? `Recorded readings used ${mismatchParts.join(' at ')}.`
    : null;

  const spec = BG_DIODES[recordedDiodeId ?? activeDiodeId];
  // Sort by ascending 1000/T (i.e. descending T) so graph polyline runs left-to-right
  const sortedReadings = [...readings].sort((a, b) => a.invT1000 - b.invT1000);

  let slopePer1000InvT: number | null = null;
  let interceptLn: number | null = null;
  let linearR2: number | null = null;
  let measuredEgEv: number | null = null;
  let errorPct: number | null = null;

  if (sortedReadings.length >= BG_MIN_READINGS) {
    const fit = olsFit(
      sortedReadings.map((r) => r.invT1000),
      sortedReadings.map((r) => r.lnCurrent)
    );
    if (fit && fit.slope < -0.5) {
      slopePer1000InvT = roundTo(fit.slope, 4);
      interceptLn = roundTo(fit.intercept, 3);
      linearR2 = roundTo(fit.r2, 4);
      // Since x = 1000/T, true slope wrt 1/T is 1000 * slopePer1000InvT, and E_g = -2 * k_B * slope(1/T)
      measuredEgEv = roundTo(-2 * BG_KB_EV_PER_K * 1000 * slopePer1000InvT, 3);
      errorPct = roundTo((Math.abs(measuredEgEv - BG_GE_ACCEPTED_EV) / BG_GE_ACCEPTED_EV) * 100, 2);
    }
  }

  let unlockReason: string | null = null;
  if (sortedReadings.length < BG_MIN_READINGS) {
    unlockReason = `Record reverse saturation current I_s at least ${BG_MIN_READINGS} distinct temperatures to determine band gap E_g.`;
  } else if (measuredEgEv === null || measuredEgEv <= 0) {
    unlockReason = 'Reverse saturation current must increase with temperature to extract a positive band gap E_g.';
  }

  const isUnlocked = unlockReason === null && measuredEgEv !== null;

  return {
    totalReadings: readings.length,
    sortedReadings,
    recordedDiodeId,
    recordedReverseBiasV,
    setupMismatch,
    mismatchDetail,
    slopePer1000InvT,
    interceptLn,
    linearR2,
    measuredEgEv,
    acceptedEgEv: spec.bandGapEv,
    errorPct,
    isUnlocked,
    unlockReason,
  };
}
