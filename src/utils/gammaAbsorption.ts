export type GabsMaterialId = 'lead' | 'copper' | 'aluminum';
export type GabsReadingKind = 'source' | 'background';

export interface GabsMaterialSpec {
  id: GabsMaterialId;
  shortName: string;
  /** Safe label shown BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Detailed specification revealed ONLY after Result unlocks */
  revealedLabel: string;
  /** True linear attenuation coefficient μ (cm⁻¹) */
  muPerCm: number;
  /** True unattenuated net gamma count rate I₀ at x = 0 (cpm) */
  i0Cpm: number;
  /** Ambient background count rate (cpm) */
  bgRateCpm: number;
  /** Convenient absorber stack thickness presets (cm) */
  thicknessPresetsCm: readonly number[];
  maxThicknessCm: number;
  stepCm: number;
  plateColor: string;
  plateStroke: string;
}

export const GABS_MATERIALS: Record<GabsMaterialId, GabsMaterialSpec> = {
  lead: {
    id: 'lead',
    shortName: 'Lead (Pb)',
    safeLabel: 'Absorber Set A — Lead (Pb) Sheets',
    revealedLabel: 'Lead (Pb) Sheets (Nominal μ = 1.240 cm⁻¹, Half-Value Thickness x₁/₂ = 0.559 cm)',
    muPerCm: 1.24,
    i0Cpm: 2400,
    bgRateCpm: 24,
    thicknessPresetsCm: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.5, 2.0],
    maxThicknessCm: 2.0,
    stepCm: 0.1,
    plateColor: '#64748b',
    plateStroke: '#cbd5e1',
  },
  copper: {
    id: 'copper',
    shortName: 'Copper (Cu)',
    safeLabel: 'Absorber Set B — Copper (Cu) Sheets',
    revealedLabel: 'Copper (Cu) Sheets (Nominal μ = 0.650 cm⁻¹, Half-Value Thickness x₁/₂ = 1.066 cm)',
    muPerCm: 0.65,
    i0Cpm: 2400,
    bgRateCpm: 24,
    thicknessPresetsCm: [0, 0.3, 0.6, 0.9, 1.2, 1.5, 2.0, 2.5, 3.0],
    maxThicknessCm: 3.0,
    stepCm: 0.1,
    plateColor: '#b45309',
    plateStroke: '#fbbf24',
  },
  aluminum: {
    id: 'aluminum',
    shortName: 'Aluminum (Al)',
    safeLabel: 'Absorber Set C — Aluminum (Al) Sheets',
    revealedLabel: 'Aluminum (Al) Sheets (Nominal μ = 0.210 cm⁻¹, Half-Value Thickness x₁/₂ = 3.301 cm)',
    muPerCm: 0.21,
    i0Cpm: 2400,
    bgRateCpm: 24,
    thicknessPresetsCm: [0, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0],
    maxThicknessCm: 6.0,
    stepCm: 0.2,
    plateColor: '#94a3b8',
    plateStroke: '#e2e8f0',
  },
};

export const GABS_MATERIAL_LIST: GabsMaterialSpec[] = [
  GABS_MATERIALS.lead,
  GABS_MATERIALS.copper,
  GABS_MATERIALS.aluminum,
];

export const GABS_GATE_TIMES_S = [30, 60] as const;
export const GABS_MIN_SOURCE_READINGS = 3;
export const GABS_OPERATING_HV = 480;

export interface GabsLiveInput {
  hvOn: boolean;
  materialId: GabsMaterialId;
  sourceIn: boolean;
  thicknessCm: number;
  gateTimeS: number;
}

export interface GabsLiveState {
  hvOn: boolean;
  materialId: GabsMaterialId;
  sourceIn: boolean;
  thicknessCm: number;
  gateTimeS: number;
  counts: number;
  totalRateCpm: number;
  isValidInput: boolean;
  statusText: string;
}

export interface GabsReading {
  id: string;
  kind: GabsReadingKind;
  materialId: GabsMaterialId;
  thicknessCm: number;
  gateTimeS: number;
  counts: number;
  /** Frozen total count rate = round((counts / gateTimeS) * 60, 1) */
  totalRateCpm: number;
}

export interface GabsSourceComputed {
  id: string;
  thicknessCm: number;
  counts: number;
  gateTimeS: number;
  totalRateCpm: number;
  bgRateCpm: number;
  netRateCpm: number;
  lnNetRate: number | null;
}

export interface GabsValidation {
  ok: boolean;
  reason: string | null;
}

export interface GabsSummary {
  totalReadings: number;
  backgroundReadings: GabsReading[];
  sourceReadings: GabsSourceComputed[];
  recordedMaterialId: GabsMaterialId | null;
  recordedGateTimeS: number | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  meanBgRateCpm: number | null;
  /** OLS fit of ln(R_net) vs x (cm): slope = -μ, intercept = ln(I₀) */
  fitSlope: number | null;
  fitIntercept: number | null;
  linearR2: number | null;
  measuredMuPerCm: number | null;
  measuredHvlCm: number | null;
  measuredI0Cpm: number | null;
  trueMuPerCm: number;
  trueHvlCm: number;
  muErrorPct: number | null;
  hvlErrorPct: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

export function computeGabsLiveState(input: GabsLiveInput): GabsLiveState {
  const mat = GABS_MATERIALS[input.materialId];
  const isValidInput =
    Number.isFinite(input.thicknessCm) &&
    input.thicknessCm >= 0 &&
    input.thicknessCm <= mat.maxThicknessCm + 0.01 &&
    Number.isFinite(input.gateTimeS) &&
    input.gateTimeS >= 10 &&
    input.gateTimeS <= 300;

  if (!input.hvOn) {
    return {
      hvOn: false,
      materialId: input.materialId,
      sourceIn: input.sourceIn,
      thicknessCm: input.thicknessCm,
      gateTimeS: input.gateTimeS,
      counts: 0,
      totalRateCpm: 0,
      isValidInput,
      statusText: `G-M counter EHT supply (${GABS_OPERATING_HV} V) is OFF. Switch EHT ON to measure counts.`,
    };
  }

  if (!isValidInput) {
    return {
      hvOn: true,
      materialId: input.materialId,
      sourceIn: input.sourceIn,
      thicknessCm: input.thicknessCm,
      gateTimeS: input.gateTimeS,
      counts: 0,
      totalRateCpm: 0,
      isValidInput: false,
      statusText: 'Absorber thickness or counting gate time is out of range.',
    };
  }

  // Deterministic exponential attenuation I(x) = I0 * exp(-mu * x) with tiny ~0.35% realistic scatter
  const scatter = input.thicknessCm > 0 ? 1 + 0.0035 * Math.sin(input.thicknessCm * 7.3 + 0.5) : 1;
  const netRateTrue = input.sourceIn
    ? mat.i0Cpm * Math.exp(-mat.muPerCm * input.thicknessCm) * scatter
    : 0;
  const totalTrueCpm = netRateTrue + mat.bgRateCpm;
  const counts = Math.max(0, Math.round((totalTrueCpm * input.gateTimeS) / 60));
  const totalRateCpm = roundTo((counts / input.gateTimeS) * 60, 1);

  const statusText = input.sourceIn
    ? `Source IN with x = ${input.thicknessCm.toFixed(2)} cm ${mat.shortName} → ${counts} counts in ${input.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`
    : `Source OUT (Background) → ${counts} counts in ${input.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`;

  return {
    hvOn: true,
    materialId: input.materialId,
    sourceIn: input.sourceIn,
    thicknessCm: roundTo(input.thicknessCm, 2),
    gateTimeS: input.gateTimeS,
    counts,
    totalRateCpm,
    isValidInput: true,
    statusText,
  };
}

export function validateGabsReading(live: GabsLiveState, existing: GabsReading[]): GabsValidation {
  if (!live.hvOn) {
    return { ok: false, reason: 'Switch the G-M counter EHT power supply ON before recording counts.' };
  }
  if (!live.isValidInput) {
    return { ok: false, reason: 'Absorber thickness or counting time is out of range.' };
  }
  if (existing.length > 0) {
    const first = existing[0];
    if (first.materialId !== live.materialId || first.gateTimeS !== live.gateTimeS) {
      return {
        ok: false,
        reason:
          'Absorber material or counting time changed after recording. Restore the recorded setup or clear the table first.',
      };
    }
  }

  const kind: GabsReadingKind = live.sourceIn ? 'source' : 'background';
  if (kind === 'background') {
    const bgCount = existing.filter((r) => r.kind === 'background').length;
    if (bgCount >= 3) {
      return {
        ok: false,
        reason: 'Background rate is already recorded. Switch Source IN and measure across absorber thicknesses x.',
      };
    }
    return { ok: true, reason: null };
  }

  const dup = existing.some(
    (r) => r.kind === 'source' && Math.abs(r.thicknessCm - live.thicknessCm) < 0.03
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading at absorber thickness x = ${live.thicknessCm.toFixed(2)} cm. Choose a distinct thickness.`,
    };
  }
  return { ok: true, reason: null };
}

export function createGabsReading(live: GabsLiveState): GabsReading {
  const totalRateCpm = roundTo((live.counts / live.gateTimeS) * 60, 1);
  return {
    id: `gabs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: live.sourceIn ? 'source' : 'background',
    materialId: live.materialId,
    thicknessCm: live.sourceIn ? roundTo(live.thicknessCm, 2) : 0,
    gateTimeS: live.gateTimeS,
    counts: live.counts,
    totalRateCpm,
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

export function computeGabsSummary(
  readings: GabsReading[],
  activeMaterialId: GabsMaterialId,
  activeGateTimeS: number
): GabsSummary {
  const recordedMaterialId = readings.length > 0 ? readings[0].materialId : null;
  const recordedGateTimeS = readings.length > 0 ? readings[0].gateTimeS : null;
  const spec = GABS_MATERIALS[recordedMaterialId ?? activeMaterialId];

  const matMismatch = recordedMaterialId !== null && recordedMaterialId !== activeMaterialId;
  const timeMismatch = recordedGateTimeS !== null && recordedGateTimeS !== activeGateTimeS;
  const setupMismatch = matMismatch || timeMismatch;

  let mismatchDetail: string | null = null;
  if (matMismatch && timeMismatch) {
    mismatchDetail = `Recorded setup used ${GABS_MATERIALS[recordedMaterialId!].safeLabel} with t = ${recordedGateTimeS} s.`;
  } else if (matMismatch) {
    mismatchDetail = `Recorded setup used ${GABS_MATERIALS[recordedMaterialId!].safeLabel}.`;
  } else if (timeMismatch) {
    mismatchDetail = `Recorded setup used counting time t = ${recordedGateTimeS} s.`;
  }

  const backgroundReadings = readings.filter((r) => r.kind === 'background');
  const rawSource = readings
    .filter((r) => r.kind === 'source')
    .sort((a, b) => a.thicknessCm - b.thicknessCm);

  const meanBgRateCpm =
    backgroundReadings.length > 0
      ? roundTo(
          backgroundReadings.reduce((s, r) => s + r.totalRateCpm, 0) / backgroundReadings.length,
          1
        )
      : null;

  const bgSub = meanBgRateCpm ?? 0;

  const sourceReadings: GabsSourceComputed[] = rawSource.map((r) => {
    const netRateCpm = roundTo(Math.max(0, r.totalRateCpm - bgSub), 1);
    const lnNetRate = netRateCpm > 0 ? roundTo(Math.log(netRateCpm), 4) : null;
    return {
      id: r.id,
      thicknessCm: r.thicknessCm,
      counts: r.counts,
      gateTimeS: r.gateTimeS,
      totalRateCpm: r.totalRateCpm,
      bgRateCpm: bgSub,
      netRateCpm,
      lnNetRate,
    };
  });

  const validForFit = sourceReadings.filter((r) => r.netRateCpm > 0 && r.lnNetRate !== null);
  const trueMuPerCm = spec.muPerCm;
  const trueHvlCm = roundTo(Math.LN2 / spec.muPerCm, 3);

  let fitSlope: number | null = null;
  let fitIntercept: number | null = null;
  let linearR2: number | null = null;
  let measuredMuPerCm: number | null = null;
  let measuredHvlCm: number | null = null;
  let measuredI0Cpm: number | null = null;
  let muErrorPct: number | null = null;
  let hvlErrorPct: number | null = null;

  if (validForFit.length >= GABS_MIN_SOURCE_READINGS && meanBgRateCpm !== null) {
    const fit = olsFit(
      validForFit.map((r) => r.thicknessCm),
      validForFit.map((r) => r.lnNetRate!)
    );
    if (fit && fit.slope < -1e-4) {
      fitSlope = roundTo(fit.slope, 4);
      fitIntercept = roundTo(fit.intercept, 4);
      linearR2 = roundTo(fit.r2, 4);
      measuredMuPerCm = roundTo(-fitSlope, 4);
      measuredHvlCm = roundTo(Math.LN2 / measuredMuPerCm, 3);
      measuredI0Cpm = roundTo(Math.exp(fitIntercept), 1);
      muErrorPct = roundTo((Math.abs(measuredMuPerCm - trueMuPerCm) / trueMuPerCm) * 100, 2);
      hvlErrorPct = roundTo((Math.abs(measuredHvlCm - trueHvlCm) / trueHvlCm) * 100, 2);
    }
  }

  let unlockReason: string | null = null;
  if (setupMismatch) {
    unlockReason =
      'Absorber material or counting time changed after recording. Restore the recorded setup or clear the table to unlock results.';
  } else if (backgroundReadings.length === 0) {
    unlockReason =
      'Record at least 1 Background count (Source OUT) so net transmitted count rates can be computed.';
  } else if (validForFit.length < GABS_MIN_SOURCE_READINGS) {
    unlockReason = `Record at least ${GABS_MIN_SOURCE_READINGS} distinct absorber thicknesses x with positive net count rate.`;
  } else if (measuredMuPerCm === null || measuredMuPerCm <= 0) {
    unlockReason = 'Transmitted count rate must decrease with absorber thickness to determine μ.';
  }

  const isUnlocked =
    unlockReason === null &&
    measuredMuPerCm !== null &&
    measuredHvlCm !== null &&
    measuredI0Cpm !== null;

  return {
    totalReadings: readings.length,
    backgroundReadings,
    sourceReadings,
    recordedMaterialId,
    recordedGateTimeS,
    setupMismatch,
    mismatchDetail,
    meanBgRateCpm,
    fitSlope,
    fitIntercept,
    linearR2,
    measuredMuPerCm,
    measuredHvlCm,
    measuredI0Cpm,
    trueMuPerCm,
    trueHvlCm,
    muErrorPct,
    hvlErrorPct,
    isUnlocked,
    unlockReason,
  };
}
