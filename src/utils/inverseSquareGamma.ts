export type InvSqSourceId = 'cs137-a' | 'co60-b';
export type InvSqReadingKind = 'source' | 'background';

export interface InvSqSourceSpec {
  id: InvSqSourceId;
  shortName: string;
  /** Label shown BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Label revealed ONLY after Result unlocks */
  revealedLabel: string;
  /** True inverse-square proportionality constant K = R_net * r^2 (cpm * cm^2) */
  kCpmCm2: number;
  /** True ambient background rate (cpm) */
  bgRateCpm: number;
}

export const INV_SQ_SOURCES: Record<InvSqSourceId, InvSqSourceSpec> = {
  'cs137-a': {
    id: 'cs137-a',
    shortName: 'Cs-137 Gamma',
    safeLabel: 'Gamma Source A (Cs-137 Sealed Point Source)',
    revealedLabel: 'Cs-137 Sealed Source (Nominal K = 48,000 cpm·cm², Theoretical log-log slope = −2.00)',
    kCpmCm2: 48000,
    bgRateCpm: 24,
  },
  'co60-b': {
    id: 'co60-b',
    shortName: 'Co-60 Gamma',
    safeLabel: 'Gamma Source B (Co-60 Sealed Point Source)',
    revealedLabel: 'Co-60 Sealed Source (Nominal K = 64,000 cpm·cm², Theoretical log-log slope = −2.00)',
    kCpmCm2: 64000,
    bgRateCpm: 26,
  },
};

export const INV_SQ_SOURCE_LIST: InvSqSourceSpec[] = [
  INV_SQ_SOURCES['cs137-a'],
  INV_SQ_SOURCES['co60-b'],
];

export const INV_SQ_DISTANCE_PRESETS_CM = [5, 8, 10, 12, 15, 18, 20, 25, 30] as const;
export const INV_SQ_GATE_TIMES_S = [30, 60] as const;
export const INV_SQ_MIN_SOURCE_READINGS = 3;
export const INV_SQ_OPERATING_HV = 480;

export interface InvSqLiveInput {
  hvOn: boolean;
  sourceId: InvSqSourceId;
  sourceIn: boolean;
  distanceCm: number;
  gateTimeS: number;
}

export interface InvSqLiveState {
  hvOn: boolean;
  sourceId: InvSqSourceId;
  sourceIn: boolean;
  distanceCm: number;
  gateTimeS: number;
  invR2PerCm2: number;
  counts: number;
  totalRateCpm: number;
  isValidInput: boolean;
  statusText: string;
}

export interface InvSqReading {
  id: string;
  kind: InvSqReadingKind;
  sourceId: InvSqSourceId;
  distanceCm: number;
  gateTimeS: number;
  counts: number;
  /** Frozen total count rate = round((counts / gateTimeS) * 60, 1) */
  totalRateCpm: number;
}

export interface InvSqSourceComputed {
  id: string;
  distanceCm: number;
  invR2PerCm2: number;
  logR: number;
  counts: number;
  gateTimeS: number;
  totalRateCpm: number;
  bgRateCpm: number;
  netRateCpm: number;
  logNetRate: number | null;
  productK: number;
}

export interface InvSqValidation {
  ok: boolean;
  reason: string | null;
}

export interface InvSqSummary {
  totalReadings: number;
  backgroundReadings: InvSqReading[];
  sourceReadings: InvSqSourceComputed[];
  recordedSourceId: InvSqSourceId | null;
  recordedGateTimeS: number | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  meanBgRateCpm: number | null;
  /** OLS fit of R_net vs 1/r^2 */
  linearSlopeK: number | null;
  linearIntercept: number | null;
  linearR2: number | null;
  /** OLS fit of log10(R_net) vs log10(r) — theoretical slope = -2.00 */
  logLogSlope: number | null;
  logLogIntercept: number | null;
  /** Percentage deviation of |logLogSlope| from 2.00 */
  slopeDeviationPct: number | null;
  /** Mean K = mean(R_net * r^2) and mean % spread across distances */
  meanProductK: number | null;
  meanProductDeviationPct: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

export function computeInvSqLiveState(input: InvSqLiveInput): InvSqLiveState {
  const src = INV_SQ_SOURCES[input.sourceId];
  const isValidInput =
    Number.isFinite(input.distanceCm) &&
    input.distanceCm >= 4 &&
    input.distanceCm <= 40 &&
    Number.isFinite(input.gateTimeS) &&
    input.gateTimeS >= 10 &&
    input.gateTimeS <= 300;

  const invR2PerCm2 = isValidInput ? roundTo(1 / (input.distanceCm * input.distanceCm), 5) : 0;

  if (!input.hvOn) {
    return {
      hvOn: false,
      sourceId: input.sourceId,
      sourceIn: input.sourceIn,
      distanceCm: input.distanceCm,
      gateTimeS: input.gateTimeS,
      invR2PerCm2,
      counts: 0,
      totalRateCpm: 0,
      isValidInput,
      statusText: `G-M counter EHT supply (${INV_SQ_OPERATING_HV} V) is OFF. Switch EHT ON to count.`,
    };
  }

  if (!isValidInput) {
    return {
      hvOn: true,
      sourceId: input.sourceId,
      sourceIn: input.sourceIn,
      distanceCm: input.distanceCm,
      gateTimeS: input.gateTimeS,
      invR2PerCm2: 0,
      counts: 0,
      totalRateCpm: 0,
      isValidInput: false,
      statusText: 'Distance or counting gate time is out of range.',
    };
  }

  // Deterministic realistic inverse-square rate with tiny ~0.35% scatter
  const scatter = 1 + 0.0035 * Math.sin(input.distanceCm * 1.17);
  const netRateTrue = input.sourceIn
    ? (src.kCpmCm2 / (input.distanceCm * input.distanceCm)) * scatter
    : 0;
  const totalTrueCpm = netRateTrue + src.bgRateCpm;
  const counts = Math.max(0, Math.round((totalTrueCpm * input.gateTimeS) / 60));
  const totalRateCpm = roundTo((counts / input.gateTimeS) * 60, 1);

  const statusText = input.sourceIn
    ? `Source IN at r = ${input.distanceCm.toFixed(1)} cm → ${counts} counts in ${input.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`
    : `Source OUT (Background) → ${counts} counts in ${input.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`;

  return {
    hvOn: true,
    sourceId: input.sourceId,
    sourceIn: input.sourceIn,
    distanceCm: input.distanceCm,
    gateTimeS: input.gateTimeS,
    invR2PerCm2,
    counts,
    totalRateCpm,
    isValidInput: true,
    statusText,
  };
}

export function validateInvSqReading(live: InvSqLiveState, existing: InvSqReading[]): InvSqValidation {
  if (!live.hvOn) {
    return { ok: false, reason: 'Switch the G-M counter EHT power supply ON before recording counts.' };
  }
  if (!live.isValidInput) {
    return { ok: false, reason: 'Distance or counting time is out of range.' };
  }
  if (existing.length > 0) {
    const first = existing[0];
    if (first.sourceId !== live.sourceId || first.gateTimeS !== live.gateTimeS) {
      return {
        ok: false,
        reason:
          'Gamma source or counting gate time changed after recording. Restore the recorded setup or clear the table first.',
      };
    }
  }

  const kind: InvSqReadingKind = live.sourceIn ? 'source' : 'background';
  if (kind === 'background') {
    const bgCount = existing.filter((r) => r.kind === 'background').length;
    if (bgCount >= 3) {
      return {
        ok: false,
        reason: 'Background rate is already recorded. Switch Source IN and measure across distinct distances r.',
      };
    }
    return { ok: true, reason: null };
  }

  const dup = existing.some(
    (r) => r.kind === 'source' && Math.abs(r.distanceCm - live.distanceCm) < 0.2
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate Source reading at r = ${live.distanceCm.toFixed(1)} cm. Move the source to a distinct distance.`,
    };
  }
  return { ok: true, reason: null };
}

export function createInvSqReading(live: InvSqLiveState): InvSqReading {
  const totalRateCpm = roundTo((live.counts / live.gateTimeS) * 60, 1);
  return {
    id: `invsq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: live.sourceIn ? 'source' : 'background',
    sourceId: live.sourceId,
    distanceCm: live.sourceIn ? roundTo(live.distanceCm, 1) : 0,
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

export function computeInvSqSummary(
  readings: InvSqReading[],
  activeSourceId: InvSqSourceId,
  activeGateTimeS: number
): InvSqSummary {
  const recordedSourceId = readings.length > 0 ? readings[0].sourceId : null;
  const recordedGateTimeS = readings.length > 0 ? readings[0].gateTimeS : null;

  const srcMismatch = recordedSourceId !== null && recordedSourceId !== activeSourceId;
  const timeMismatch = recordedGateTimeS !== null && recordedGateTimeS !== activeGateTimeS;
  const setupMismatch = srcMismatch || timeMismatch;

  let mismatchDetail: string | null = null;
  if (srcMismatch && timeMismatch) {
    mismatchDetail = `Recorded setup used ${INV_SQ_SOURCES[recordedSourceId!].safeLabel} with t = ${recordedGateTimeS} s.`;
  } else if (srcMismatch) {
    mismatchDetail = `Recorded setup used ${INV_SQ_SOURCES[recordedSourceId!].safeLabel}.`;
  } else if (timeMismatch) {
    mismatchDetail = `Recorded setup used counting time t = ${recordedGateTimeS} s.`;
  }

  const backgroundReadings = readings.filter((r) => r.kind === 'background');
  const rawSource = readings
    .filter((r) => r.kind === 'source')
    .sort((a, b) => a.distanceCm - b.distanceCm);

  const meanBgRateCpm =
    backgroundReadings.length > 0
      ? roundTo(
          backgroundReadings.reduce((s, r) => s + r.totalRateCpm, 0) / backgroundReadings.length,
          1
        )
      : null;

  const bgSub = meanBgRateCpm ?? 0;

  const sourceReadings: InvSqSourceComputed[] = rawSource.map((r) => {
    const invR2PerCm2 = roundTo(1 / (r.distanceCm * r.distanceCm), 5);
    const logR = roundTo(Math.log10(r.distanceCm), 4);
    const netRateCpm = roundTo(Math.max(0, r.totalRateCpm - bgSub), 1);
    const logNetRate = netRateCpm > 0 ? roundTo(Math.log10(netRateCpm), 4) : null;
    const productK = roundTo(netRateCpm * r.distanceCm * r.distanceCm, 1);
    return {
      id: r.id,
      distanceCm: r.distanceCm,
      invR2PerCm2,
      logR,
      counts: r.counts,
      gateTimeS: r.gateTimeS,
      totalRateCpm: r.totalRateCpm,
      bgRateCpm: bgSub,
      netRateCpm,
      logNetRate,
      productK,
    };
  });

  const validForFit = sourceReadings.filter((r) => r.netRateCpm > 0 && r.logNetRate !== null);

  let linearSlopeK: number | null = null;
  let linearIntercept: number | null = null;
  let linearR2: number | null = null;
  let logLogSlope: number | null = null;
  let logLogIntercept: number | null = null;
  let slopeDeviationPct: number | null = null;
  let meanProductK: number | null = null;
  let meanProductDeviationPct: number | null = null;

  if (validForFit.length >= INV_SQ_MIN_SOURCE_READINGS && meanBgRateCpm !== null) {
    const lin = olsFit(
      validForFit.map((r) => r.invR2PerCm2),
      validForFit.map((r) => r.netRateCpm)
    );
    if (lin) {
      linearSlopeK = roundTo(lin.slope, 1);
      linearIntercept = roundTo(lin.intercept, 1);
      linearR2 = roundTo(lin.r2, 4);
    }

    const logFit = olsFit(
      validForFit.map((r) => r.logR),
      validForFit.map((r) => r.logNetRate!)
    );
    if (logFit) {
      logLogSlope = roundTo(logFit.slope, 3);
      logLogIntercept = roundTo(logFit.intercept, 3);
      slopeDeviationPct = roundTo((Math.abs(logLogSlope - -2) / 2) * 100, 2);
    }

    meanProductK = roundTo(
      validForFit.reduce((s, r) => s + r.productK, 0) / validForFit.length,
      1
    );
    if (meanProductK > 0) {
      meanProductDeviationPct = roundTo(
        (validForFit.reduce((s, r) => s + Math.abs(r.productK - meanProductK!) / meanProductK!, 0) /
          validForFit.length) *
          100,
        2
      );
    }
  }

  let unlockReason: string | null = null;
  if (setupMismatch) {
    unlockReason =
      'Gamma source or counting time changed after recording. Restore the recorded setup or clear the table to unlock results.';
  } else if (backgroundReadings.length === 0) {
    unlockReason =
      'Record at least 1 Background count (Source OUT) so corrected net count rates can be computed.';
  } else if (validForFit.length < INV_SQ_MIN_SOURCE_READINGS) {
    unlockReason = `Record at least ${INV_SQ_MIN_SOURCE_READINGS} distinct source-to-detector distances r with positive net count rate.`;
  }

  const isUnlocked =
    unlockReason === null &&
    logLogSlope !== null &&
    linearSlopeK !== null &&
    slopeDeviationPct !== null;

  return {
    totalReadings: readings.length,
    backgroundReadings,
    sourceReadings,
    recordedSourceId,
    recordedGateTimeS,
    setupMismatch,
    mismatchDetail,
    meanBgRateCpm,
    linearSlopeK,
    linearIntercept,
    linearR2,
    logLogSlope,
    logLogIntercept,
    slopeDeviationPct,
    meanProductK,
    meanProductDeviationPct,
    isUnlocked,
    unlockReason,
  };
}
