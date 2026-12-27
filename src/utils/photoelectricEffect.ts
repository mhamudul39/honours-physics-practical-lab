export type PeCathodeId = 'tube-a' | 'tube-b';

export const PE_PLANCK_TRUE_1E34 = 6.626; // × 10⁻³⁴ J·s
export const PE_ELECTRON_CHARGE_1E19 = 1.6022; // × 10⁻¹⁹ C
export const PE_SPEED_OF_LIGHT_1E8 = 2.9979; // × 10⁸ m/s
export const PE_MIN_READINGS = 3;

export interface PeCathodeSpec {
  id: PeCathodeId;
  shortName: string;
  /** Safe label shown BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Revealed specification shown ONLY after Result unlocks */
  revealedLabel: string;
  /** Nominal work function φ (eV) */
  workFunctionEv: number;
}

export const PE_CATHODES: Record<PeCathodeId, PeCathodeSpec> = {
  'tube-a': {
    id: 'tube-a',
    shortName: 'Photocell A',
    safeLabel: 'Photocell Tube A (Alkali Cathode)',
    revealedLabel: 'Cesium-Antimony Cathode (Nominal φ = 1.95 eV, Threshold f₀ = 4.72 × 10¹⁴ Hz)',
    workFunctionEv: 1.95,
  },
  'tube-b': {
    id: 'tube-b',
    shortName: 'Photocell B',
    safeLabel: 'Photocell Tube B (Coated Metal Cathode)',
    revealedLabel: 'Potassium Cathode (Nominal φ = 2.10 eV, Threshold f₀ = 5.08 × 10¹⁴ Hz)',
    workFunctionEv: 2.1,
  },
};

export const PE_CATHODE_LIST: PeCathodeSpec[] = [PE_CATHODES['tube-a'], PE_CATHODES['tube-b']];

export interface PeFilterSpec {
  wavelengthNm: number;
  name: string;
  /** Frequency f in units of 10¹⁴ Hz (rounded to 3 decimals for exact table reproducibility) */
  frequency1e14Hz: number;
  beamColor: string;
  badgeBg: string;
}

export const PE_FILTERS: readonly PeFilterSpec[] = [
  { wavelengthNm: 365, name: 'UV-Violet (365 nm)', frequency1e14Hz: 8.213, beamColor: '#a855f7', badgeBg: '#3b0764' },
  { wavelengthNm: 405, name: 'Violet (405 nm)', frequency1e14Hz: 7.402, beamColor: '#8b5cf6', badgeBg: '#2e1065' },
  { wavelengthNm: 436, name: 'Blue (436 nm)', frequency1e14Hz: 6.876, beamColor: '#3b82f6', badgeBg: '#172554' },
  { wavelengthNm: 492, name: 'Cyan (492 nm)', frequency1e14Hz: 6.093, beamColor: '#06b6d4', badgeBg: '#083344' },
  { wavelengthNm: 546, name: 'Green (546 nm)', frequency1e14Hz: 5.491, beamColor: '#22c55e', badgeBg: '#052e16' },
  { wavelengthNm: 577, name: 'Yellow (577 nm)', frequency1e14Hz: 5.196, beamColor: '#eab308', badgeBg: '#422006' },
] as const;

export interface PeLiveInput {
  powerOn: boolean;
  cathodeId: PeCathodeId;
  wavelengthNm: number;
  retardingVoltageV: number;
  intensityPct: number;
}

export interface PeLiveState {
  powerOn: boolean;
  cathodeId: PeCathodeId;
  filter: PeFilterSpec;
  retardingVoltageV: number;
  intensityPct: number;
  photocurrentUa: number;
  /** True stopping potential (internal for realistic cutoff/over-retarded check, never leaked in UI copy) */
  cutoffState: 'off' | 'flowing' | 'exact-cutoff' | 'over-retarded';
  isValidInput: boolean;
  statusText: string;
}

export interface PeReading {
  id: string;
  cathodeId: PeCathodeId;
  wavelengthNm: number;
  /** Displayed frequency f in 10¹⁴ Hz */
  frequency1e14Hz: number;
  /** Recorded stopping potential V₀ (V) */
  stoppingVoltageV: number;
  beamColor: string;
}

export interface PeValidation {
  ok: boolean;
  reason: string | null;
}

export interface PeSummary {
  totalReadings: number;
  sortedReadings: PeReading[];
  recordedCathodeId: PeCathodeId | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  /** OLS fit V₀ = slope * f₁₄ + intercept */
  slopeVPer1e14Hz: number | null;
  interceptV: number | null;
  linearR2: number | null;
  /** Derived Planck's constant h in units of 10⁻³⁴ J·s */
  measuredPlanckH1e34: number | null;
  planckErrorPct: number | null;
  /** Derived work function φ = -intercept (eV) */
  measuredWorkFunctionEv: number | null;
  trueWorkFunctionEv: number;
  workFunctionErrorPct: number | null;
  /** Threshold frequency f₀ = φ / (h/e) in 10¹⁴ Hz */
  measuredThreshold1e14Hz: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

function getFilter(wavelengthNm: number): PeFilterSpec {
  return PE_FILTERS.find((f) => f.wavelengthNm === wavelengthNm) ?? PE_FILTERS[0];
}

function computeTrueStoppingVoltageV(cathodeId: PeCathodeId, filter: PeFilterSpec): number {
  const cathode = PE_CATHODES[cathodeId];
  const hOverEPer1e14 = PE_PLANCK_TRUE_1E34 / (PE_ELECTRON_CHARGE_1E19 * 10); // ~0.41356 V per 10^14 Hz
  const photonEv = hOverEPer1e14 * filter.frequency1e14Hz;
  // Tiny deterministic 0.004 V lab scatter
  const scatter = 0.004 * Math.sin(filter.wavelengthNm * 0.13);
  return Math.max(0, roundTo(photonEv - cathode.workFunctionEv + scatter, 2));
}

export function computePeLiveState(input: PeLiveInput): PeLiveState {
  const filter = getFilter(input.wavelengthNm);
  const v = roundTo(input.retardingVoltageV, 2);
  const isValidInput =
    Number.isFinite(v) && v >= 0 && v <= 2.0 && Number.isFinite(input.intensityPct) && input.intensityPct >= 25;

  if (!input.powerOn) {
    return {
      powerOn: false,
      cathodeId: input.cathodeId,
      filter,
      retardingVoltageV: v,
      intensityPct: input.intensityPct,
      photocurrentUa: 0,
      cutoffState: 'off',
      isValidInput,
      statusText: 'Mercury lamp and retarding DC supply are OFF. Switch Power ON to illuminate the photocell.',
    };
  }

  if (!isValidInput) {
    return {
      powerOn: true,
      cathodeId: input.cathodeId,
      filter,
      retardingVoltageV: v,
      intensityPct: input.intensityPct,
      photocurrentUa: 0,
      cutoffState: 'off',
      isValidInput: false,
      statusText: 'Retarding voltage or lamp intensity is out of range.',
    };
  }

  const v0 = computeTrueStoppingVoltageV(input.cathodeId, filter);
  const iSat = 24.0 * (input.intensityPct / 100);

  if (v < v0 - 0.004) {
    const ratio = Math.max(0, 1 - v / Math.max(0.01, v0));
    const current = roundTo(Math.max(0.08, iSat * ratio ** 1.35), 2);
    return {
      powerOn: true,
      cathodeId: input.cathodeId,
      filter,
      retardingVoltageV: v,
      intensityPct: input.intensityPct,
      photocurrentUa: current,
      cutoffState: 'flowing',
      isValidInput: true,
      statusText: `Photocurrent I = ${current.toFixed(2)} µA at V = ${v.toFixed(2)} V (${filter.wavelengthNm} nm). Increase retarding voltage until I just reaches 0.00 µA.`,
    };
  }

  if (v <= v0 + 0.031) {
    return {
      powerOn: true,
      cathodeId: input.cathodeId,
      filter,
      retardingVoltageV: v,
      intensityPct: input.intensityPct,
      photocurrentUa: 0,
      cutoffState: 'exact-cutoff',
      isValidInput: true,
      statusText: `Exact cutoff reached: I = 0.00 µA at retarding voltage V₀ = ${v.toFixed(2)} V (${filter.wavelengthNm} nm). Ready to record.`,
    };
  }

  return {
    powerOn: true,
    cathodeId: input.cathodeId,
    filter,
    retardingVoltageV: v,
    intensityPct: input.intensityPct,
    photocurrentUa: 0,
    cutoffState: 'over-retarded',
    isValidInput: true,
    statusText: `I = 0.00 µA (over-retarded past cutoff). Gently reduce V until photocurrent just reappears, then nudge up by +0.01 V to exact zero.`,
  };
}

export function validatePeReading(live: PeLiveState, existing: PeReading[]): PeValidation {
  if (!live.powerOn) {
    return { ok: false, reason: 'Switch the mercury lamp and retarding DC supply ON before recording.' };
  }
  if (!live.isValidInput) {
    return { ok: false, reason: 'Retarding voltage or intensity is out of range.' };
  }
  if (existing.length > 0 && existing[0].cathodeId !== live.cathodeId) {
    return {
      ok: false,
      reason:
        'Photocell cathode changed after recording. Restore the recorded photocell or clear the table first.',
    };
  }
  const dup = existing.some((r) => r.wavelengthNm === live.filter.wavelengthNm);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading for λ = ${live.filter.wavelengthNm} nm. Select a different spectral filter.`,
    };
  }
  if (live.cutoffState === 'flowing') {
    return {
      ok: false,
      reason: `Photocurrent is still ${live.photocurrentUa.toFixed(2)} µA. Increase retarding voltage V until microammeter reads exactly 0.00 µA.`,
    };
  }
  if (live.cutoffState === 'over-retarded') {
    return {
      ok: false,
      reason:
        'Retarding voltage is set too far past cutoff. Reduce V until current reappears, then step up carefully to the exact zero-current threshold.',
    };
  }
  return { ok: true, reason: null };
}

export function createPeReading(live: PeLiveState): PeReading {
  return {
    id: `pe-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    cathodeId: live.cathodeId,
    wavelengthNm: live.filter.wavelengthNm,
    frequency1e14Hz: live.filter.frequency1e14Hz,
    stoppingVoltageV: roundTo(live.retardingVoltageV, 2),
    beamColor: live.filter.beamColor,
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

export function computePeSummary(readings: PeReading[], activeCathodeId: PeCathodeId): PeSummary {
  const recordedCathodeId = readings.length > 0 ? readings[0].cathodeId : null;
  const setupMismatch = recordedCathodeId !== null && recordedCathodeId !== activeCathodeId;
  const mismatchDetail = setupMismatch
    ? `Recorded readings used ${PE_CATHODES[recordedCathodeId!].safeLabel}.`
    : null;

  const spec = PE_CATHODES[recordedCathodeId ?? activeCathodeId];
  const sortedReadings = [...readings].sort((a, b) => a.frequency1e14Hz - b.frequency1e14Hz);

  let slopeVPer1e14Hz: number | null = null;
  let interceptV: number | null = null;
  let linearR2: number | null = null;
  let measuredPlanckH1e34: number | null = null;
  let planckErrorPct: number | null = null;
  let measuredWorkFunctionEv: number | null = null;
  let workFunctionErrorPct: number | null = null;
  let measuredThreshold1e14Hz: number | null = null;

  if (sortedReadings.length >= PE_MIN_READINGS) {
    const fit = olsFit(
      sortedReadings.map((r) => r.frequency1e14Hz),
      sortedReadings.map((r) => r.stoppingVoltageV)
    );
    if (fit && fit.slope > 0.05) {
      slopeVPer1e14Hz = roundTo(fit.slope, 4);
      interceptV = roundTo(fit.intercept, 3);
      linearR2 = roundTo(fit.r2, 4);
      // h = (slope in V / 10^14 Hz) * 10^-14 s * (1.6022 * 10^-19 C) = slope * 1.6022 * 10 * 10^-34 J*s
      measuredPlanckH1e34 = roundTo(slopeVPer1e14Hz * PE_ELECTRON_CHARGE_1E19 * 10, 3);
      planckErrorPct = roundTo(
        (Math.abs(measuredPlanckH1e34 - PE_PLANCK_TRUE_1E34) / PE_PLANCK_TRUE_1E34) * 100,
        2
      );
      measuredWorkFunctionEv = roundTo(-interceptV, 3);
      workFunctionErrorPct = roundTo(
        (Math.abs(measuredWorkFunctionEv - spec.workFunctionEv) / spec.workFunctionEv) * 100,
        2
      );
      if (measuredWorkFunctionEv > 0) {
        measuredThreshold1e14Hz = roundTo(measuredWorkFunctionEv / slopeVPer1e14Hz, 2);
      }
    }
  }

  let unlockReason: string | null = null;
  if (setupMismatch) {
    unlockReason =
      'Photocell cathode changed after recording. Restore the recorded photocell or clear the table to unlock results.';
  } else if (sortedReadings.length < PE_MIN_READINGS) {
    unlockReason = `Record exact stopping potential V₀ for at least ${PE_MIN_READINGS} distinct monochromatic filters to determine h and φ.`;
  } else if (measuredPlanckH1e34 === null || measuredWorkFunctionEv === null || measuredWorkFunctionEv <= 0) {
    unlockReason = 'Stopping potential must increase linearly with light frequency to determine h and φ.';
  }

  const isUnlocked =
    unlockReason === null &&
    measuredPlanckH1e34 !== null &&
    measuredWorkFunctionEv !== null &&
    measuredThreshold1e14Hz !== null;

  return {
    totalReadings: readings.length,
    sortedReadings,
    recordedCathodeId,
    setupMismatch,
    mismatchDetail,
    slopeVPer1e14Hz,
    interceptV,
    linearR2,
    measuredPlanckH1e34,
    planckErrorPct,
    measuredWorkFunctionEv,
    trueWorkFunctionEv: spec.workFunctionEv,
    workFunctionErrorPct,
    measuredThreshold1e14Hz,
    isUnlocked,
    unlockReason,
  };
}
