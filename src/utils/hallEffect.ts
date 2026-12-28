export type HallSlabId = 'slab-a' | 'slab-b';

/** Elementary charge e in Coulombs */
export const HALL_E_COULOMB = 1.6022e-19;
export const HALL_MIN_READINGS = 3;
export const HALL_B_MIN_T = 0.1;
export const HALL_B_MAX_T = 0.6;
export const HALL_B_PRESETS_T = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6] as const;

export interface HallSlabSpec {
  id: HallSlabId;
  shortName: string;
  thicknessMm: number;
  /** Safe label shown BEFORE unlock — zero carrier-type or R_H leakage */
  safeLabel: string;
  /** Revealed specification shown ONLY after Result unlocks */
  revealedLabel: string;
  /** Signed nominal Hall coefficient R_H in m³/C (negative = n-type, positive = p-type) */
  nominalRhM3PerC: number;
  carrierType: 'n-type' | 'p-type';
}

export const HALL_SLABS: Record<HallSlabId, HallSlabSpec> = {
  'slab-a': {
    id: 'slab-a',
    shortName: 'Crystal Slab A',
    thicknessMm: 0.5,
    safeLabel: 'Semiconductor Slab A (t = 0.50 mm)',
    revealedLabel: 'n-type Germanium Slab (Nominal R_H = −3.80 × 10⁻³ m³/C, majority electrons)',
    nominalRhM3PerC: -3.8e-3,
    carrierType: 'n-type',
  },
  'slab-b': {
    id: 'slab-b',
    shortName: 'Crystal Slab B',
    thicknessMm: 0.5,
    safeLabel: 'Semiconductor Slab B (t = 0.50 mm)',
    revealedLabel: 'p-type Germanium Slab (Nominal R_H = +4.60 × 10⁻³ m³/C, majority holes)',
    nominalRhM3PerC: 4.6e-3,
    carrierType: 'p-type',
  },
};

export const HALL_SLAB_LIST: HallSlabSpec[] = [HALL_SLABS['slab-a'], HALL_SLABS['slab-b']];

export interface HallLiveInput {
  powerOn: boolean;
  slabId: HallSlabId;
  probeCurrentMa: number;
  magneticFieldT: number;
}

export interface HallLiveState {
  powerOn: boolean;
  slabId: HallSlabId;
  thicknessMm: number;
  probeCurrentMa: number;
  magneticFieldT: number;
  /** Signed Hall voltage V_H in mV */
  hallVoltageMv: number;
  isValidInput: boolean;
  statusText: string;
}

export interface HallReading {
  id: string;
  slabId: HallSlabId;
  thicknessMm: number;
  probeCurrentMa: number;
  magneticFieldT: number;
  /** Signed Hall voltage V_H in mV */
  hallVoltageMv: number;
  /** Individual R_H = V_H * t / (I * B) in units of 10⁻³ m³/C */
  rh1e3M3PerC: number;
}

export interface HallValidation {
  ok: boolean;
  reason: string | null;
}

export interface HallSummary {
  totalReadings: number;
  sortedReadings: HallReading[];
  recordedSlabId: HallSlabId | null;
  recordedCurrentMa: number | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  /** OLS slope of V_H (mV) vs B (T) in mV/T */
  slopeMvPerT: number | null;
  interceptMv: number | null;
  linearR2: number | null;
  /** Measured signed Hall coefficient R_H in units of 10⁻³ m³/C */
  measuredRh1e3: number | null;
  /** Measured signed R_H in m³/C */
  measuredRhM3PerC: number | null;
  nominalRh1e3: number;
  rhErrorPct: number | null;
  /** Carrier concentration n = 1 / (e |R_H|) in m⁻³ */
  carrierConcentrationM3: number | null;
  /** Determined from the measured sign of R_H */
  measuredCarrierType: 'n-type (Electrons)' | 'p-type (Holes)' | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

export function computeHallLiveState(input: HallLiveInput): HallLiveState {
  const spec = HALL_SLABS[input.slabId];
  const probeCurrentMa = roundTo(input.probeCurrentMa, 1);
  const magneticFieldT = roundTo(input.magneticFieldT, 2);
  const isValidInput =
    Number.isFinite(probeCurrentMa) &&
    probeCurrentMa >= 1.0 &&
    probeCurrentMa <= 10.0 &&
    Number.isFinite(magneticFieldT) &&
    magneticFieldT >= HALL_B_MIN_T &&
    magneticFieldT <= HALL_B_MAX_T;

  if (!input.powerOn) {
    return {
      powerOn: false,
      slabId: input.slabId,
      thicknessMm: spec.thicknessMm,
      probeCurrentMa,
      magneticFieldT,
      hallVoltageMv: 0,
      isValidInput,
      statusText:
        'Constant current supply and electromagnet are OFF. Switch Power ON to measure Hall voltage V_H.',
    };
  }

  if (!isValidInput) {
    return {
      powerOn: true,
      slabId: input.slabId,
      thicknessMm: spec.thicknessMm,
      probeCurrentMa,
      magneticFieldT,
      hallVoltageMv: 0,
      isValidInput: false,
      statusText: `Set magnetic field B within ${HALL_B_MIN_T.toFixed(2)}–${HALL_B_MAX_T.toFixed(2)} T.`,
    };
  }

  // V_H (mV) = (R_H * 10^3) * I(mA) * B(T) / t(mm)
  const rh1e3 = spec.nominalRhM3PerC * 1e3;
  const scatter = 1 + 0.009 * Math.sin(magneticFieldT * 17.3);
  const hallVoltageMv = roundTo(((rh1e3 * probeCurrentMa * magneticFieldT) / spec.thicknessMm) * scatter, 2);

  return {
    powerOn: true,
    slabId: input.slabId,
    thicknessMm: spec.thicknessMm,
    probeCurrentMa,
    magneticFieldT,
    hallVoltageMv,
    isValidInput: true,
    statusText: `At B = ${magneticFieldT.toFixed(2)} T and I = ${probeCurrentMa.toFixed(1)} mA: Hall voltmeter reads V_H = ${hallVoltageMv >= 0 ? '+' : ''}${hallVoltageMv.toFixed(2)} mV. Ready to record.`,
  };
}

export function validateHallReading(live: HallLiveState, existing: HallReading[]): HallValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the constant current supply and electromagnet ON before recording.',
    };
  }
  if (!live.isValidInput) {
    return { ok: false, reason: 'Set a valid magnetic field B between 0.10 T and 0.60 T.' };
  }
  if (existing.length > 0) {
    if (existing[0].slabId !== live.slabId) {
      return {
        ok: false,
        reason: 'Semiconductor slab changed after recording. Restore the recorded setup or clear the table first.',
      };
    }
    if (Math.abs(existing[0].probeCurrentMa - live.probeCurrentMa) > 0.05) {
      return {
        ok: false,
        reason: 'Constant sample current I changed after recording. Restore the recorded setup or clear the table first.',
      };
    }
  }
  const dup = existing.some((r) => Math.abs(r.magneticFieldT - live.magneticFieldT) < 0.008);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading for B = ${live.magneticFieldT.toFixed(2)} T. Select a different magnetic field strength.`,
    };
  }
  return { ok: true, reason: null };
}

export function createHallReading(live: HallLiveState): HallReading {
  const b = roundTo(live.magneticFieldT, 2);
  const vh = roundTo(live.hallVoltageMv, 2);
  const rh1e3M3PerC = roundTo((vh * live.thicknessMm) / (live.probeCurrentMa * b), 3);
  return {
    id: `hall-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slabId: live.slabId,
    thicknessMm: live.thicknessMm,
    probeCurrentMa: roundTo(live.probeCurrentMa, 1),
    magneticFieldT: b,
    hallVoltageMv: vh,
    rh1e3M3PerC,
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

export function computeHallSummary(
  readings: HallReading[],
  activeSlabId: HallSlabId,
  activeCurrentMa: number
): HallSummary {
  const recordedSlabId = readings.length > 0 ? readings[0].slabId : null;
  const recordedCurrentMa = readings.length > 0 ? readings[0].probeCurrentMa : null;

  const slabMismatch = recordedSlabId !== null && recordedSlabId !== activeSlabId;
  const currentMismatch =
    recordedCurrentMa !== null && Math.abs(recordedCurrentMa - activeCurrentMa) > 0.05;
  const setupMismatch = slabMismatch || currentMismatch;

  const parts: string[] = [];
  if (recordedSlabId && slabMismatch) parts.push(HALL_SLABS[recordedSlabId].safeLabel);
  if (recordedCurrentMa !== null && currentMismatch) parts.push(`I = ${recordedCurrentMa.toFixed(1)} mA`);
  const mismatchDetail = setupMismatch ? `Recorded readings used ${parts.join(' at ')}.` : null;

  const spec = HALL_SLABS[recordedSlabId ?? activeSlabId];
  const currentForCalc = recordedCurrentMa ?? activeCurrentMa;
  const sortedReadings = [...readings].sort((a, b) => a.magneticFieldT - b.magneticFieldT);

  let slopeMvPerT: number | null = null;
  let interceptMv: number | null = null;
  let linearR2: number | null = null;
  let measuredRh1e3: number | null = null;
  let measuredRhM3PerC: number | null = null;
  let rhErrorPct: number | null = null;
  let carrierConcentrationM3: number | null = null;
  let measuredCarrierType: 'n-type (Electrons)' | 'p-type (Holes)' | null = null;

  if (sortedReadings.length >= HALL_MIN_READINGS) {
    const fit = olsFit(
      sortedReadings.map((r) => r.magneticFieldT),
      sortedReadings.map((r) => r.hallVoltageMv)
    );
    if (fit && Math.abs(fit.slope) > 0.5) {
      slopeMvPerT = roundTo(fit.slope, 3);
      interceptMv = roundTo(fit.intercept, 3);
      linearR2 = roundTo(fit.r2, 4);
      // R_H (in 10⁻³ m³/C) = slope(mV/T) * t(mm) / I(mA)
      measuredRh1e3 = roundTo((slopeMvPerT * spec.thicknessMm) / currentForCalc, 3);
      measuredRhM3PerC = measuredRh1e3 * 1e-3;
      const nom1e3 = spec.nominalRhM3PerC * 1e3;
      rhErrorPct = roundTo((Math.abs(measuredRh1e3 - nom1e3) / Math.abs(nom1e3)) * 100, 2);
      carrierConcentrationM3 = 1 / (HALL_E_COULOMB * Math.abs(measuredRhM3PerC));
      measuredCarrierType = measuredRh1e3 < 0 ? 'n-type (Electrons)' : 'p-type (Holes)';
    }
  }

  let unlockReason: string | null = null;
  if (sortedReadings.length < HALL_MIN_READINGS) {
    unlockReason = `Record Hall voltage V_H at least ${HALL_MIN_READINGS} distinct magnetic fields B to determine R_H, carrier concentration n, and semiconductor type.`;
  } else if (measuredRh1e3 === null || measuredCarrierType === null) {
    unlockReason = 'Hall voltage must vary linearly with magnetic field B to calculate R_H.';
  }

  const isUnlocked = unlockReason === null && measuredRh1e3 !== null;

  return {
    totalReadings: readings.length,
    sortedReadings,
    recordedSlabId,
    recordedCurrentMa,
    setupMismatch,
    mismatchDetail,
    slopeMvPerT,
    interceptMv,
    linearR2,
    measuredRh1e3,
    measuredRhM3PerC,
    nominalRh1e3: roundTo(spec.nominalRhM3PerC * 1e3, 3),
    rhErrorPct,
    carrierConcentrationM3,
    measuredCarrierType,
    isUnlocked,
    unlockReason,
  };
}
