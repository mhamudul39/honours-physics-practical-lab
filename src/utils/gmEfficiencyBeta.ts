export type GmBetaSourceId = 'sr90-a' | 'tl204-b' | 'bi210-c';
export type GmBetaReadingKind = 'source' | 'background';

export interface GmBetaSourceSpec {
  id: GmBetaSourceId;
  shortName: string;
  /** Safe label shown BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Revealed ONLY after Result unlocks */
  revealedLabel: string;
  /** True intrinsic beta detection efficiency of the end-window GM tube (%) */
  trueIntrinsicEffPct: number;
  /** True ambient background rate (cps) */
  bgRateCps: number;
  /** Visual accent color for source capsule */
  accentHex: string;
}

export const GM_BETA_SOURCES: Record<GmBetaSourceId, GmBetaSourceSpec> = {
  'sr90-a': {
    id: 'sr90-a',
    shortName: 'Beta Source A',
    safeLabel: 'Beta Source A (Sealed Disc I)',
    revealedLabel: 'Sr-90 / Y-90 Beta Disc (Reference Intrinsic Efficiency = 68.0%)',
    trueIntrinsicEffPct: 68.0,
    bgRateCps: 0.4,
    accentHex: '#38bdf8',
  },
  'tl204-b': {
    id: 'tl204-b',
    shortName: 'Beta Source B',
    safeLabel: 'Beta Source B (Sealed Disc II)',
    revealedLabel: 'Tl-204 Beta Disc (Reference Intrinsic Efficiency = 54.0%)',
    trueIntrinsicEffPct: 54.0,
    bgRateCps: 0.42,
    accentHex: '#f59e0b',
  },
  'bi210-c': {
    id: 'bi210-c',
    shortName: 'Beta Source C',
    safeLabel: 'Beta Source C (Sealed Disc III)',
    revealedLabel: 'Bi-210 Beta Disc (Reference Intrinsic Efficiency = 61.0%)',
    trueIntrinsicEffPct: 61.0,
    bgRateCps: 0.38,
    accentHex: '#a78bfa',
  },
};

export const GM_BETA_SOURCE_LIST: GmBetaSourceSpec[] = [
  GM_BETA_SOURCES['sr90-a'],
  GM_BETA_SOURCES['tl204-b'],
  GM_BETA_SOURCES['bi210-c'],
];

/** End-window GM tube mica window radius a (cm) — standard 2.50 cm diameter window */
export const GM_BETA_WINDOW_RADIUS_CM = 1.25;
/** Operating plateau EHT voltage (V) */
export const GM_BETA_OPERATING_HV = 480;
/** 1 microcurie = 37,000 disintegrations per second (Bq) */
export const BQ_PER_MICROCURIE = 37000;
export const GM_BETA_DISTANCE_PRESETS_CM = [4, 5, 6, 8, 10, 12, 15, 18] as const;
export const GM_BETA_ACTIVITY_PRESETS_UCI = [0.5, 1.0, 2.0] as const;
export const GM_BETA_GATE_TIMES_S = [30, 60, 120] as const;
export const GM_BETA_MIN_SOURCE_READINGS = 3;

export interface GmBetaSetup {
  sourceId: GmBetaSourceId;
  activityMicroCi: number;
  gateTimeS: number;
}

export interface GmBetaLiveInput {
  hvOn: boolean;
  setup: GmBetaSetup;
  sourceIn: boolean;
  distanceCm: number;
}

export interface GmBetaLiveState {
  hvOn: boolean;
  setup: GmBetaSetup;
  sourceIn: boolean;
  distanceCm: number;
  emissionRateBq: number;
  invD2PerCm2: number;
  solidAngleFraction: number;
  counts: number;
  totalRateCps: number;
  isValidInput: boolean;
  statusText: string;
}

export interface GmBetaReading {
  id: string;
  kind: GmBetaReadingKind;
  setup: GmBetaSetup;
  distanceCm: number;
  counts: number;
  /** Frozen total count rate = round(counts / gateTimeS, 2) in cps */
  totalRateCps: number;
}

export interface GmBetaSourceComputed {
  id: string;
  distanceCm: number;
  invD2PerCm2: number;
  solidAngleFraction: number;
  counts: number;
  gateTimeS: number;
  totalRateCps: number;
  bgRateCps: number;
  netRateCps: number;
  incidentRateBq: number;
  absEfficiencyPct: number;
  intrinsicEfficiencyPct: number;
}

export interface GmBetaValidation {
  ok: boolean;
  reason: string | null;
}

export interface GmBetaSummary {
  totalReadings: number;
  backgroundReadings: GmBetaReading[];
  sourceReadings: GmBetaSourceComputed[];
  recordedSetup: GmBetaSetup | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  meanBgRateCps: number | null;
  emissionRateBq: number | null;
  /** OLS linear regression of R_net (cps) vs 1/d^2 (cm^-2) */
  fitSlope: number | null;
  fitIntercept: number | null;
  fitR2: number | null;
  /** Mean solid-angle corrected intrinsic efficiency (%) across recorded distances */
  meanIntrinsicEffPct: number | null;
  /** Slope-derived intrinsic efficiency (%) from small-angle solid angle Omega/4pi ~ a^2 / (4 d^2) */
  slopeIntrinsicEffPct: number | null;
  /** Mean absolute efficiency (%) across recorded distances */
  meanAbsEffPct: number | null;
  /** Reference intrinsic efficiency (%) — revealed only when unlocked */
  referenceEffPct: number | null;
  referenceLabel: string | null;
  pctError: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Exact geometric solid-angle fraction Omega / (4 pi) for a circular end-window of radius a at distance d */
export function computeSolidAngleFraction(
  distanceCm: number,
  windowRadiusCm: number = GM_BETA_WINDOW_RADIUS_CM
): number {
  if (!Number.isFinite(distanceCm) || distanceCm <= 0) return 0;
  return 0.5 * (1 - distanceCm / Math.sqrt(distanceCm * distanceCm + windowRadiusCm * windowRadiusCm));
}

export function isValidGmBetaSetup(setup: GmBetaSetup): boolean {
  return (
    setup.sourceId in GM_BETA_SOURCES &&
    Number.isFinite(setup.activityMicroCi) &&
    setup.activityMicroCi >= 0.1 &&
    setup.activityMicroCi <= 20 &&
    Number.isFinite(setup.gateTimeS) &&
    setup.gateTimeS >= 10 &&
    setup.gateTimeS <= 300
  );
}

export function computeGmBetaLiveState(input: GmBetaLiveInput): GmBetaLiveState {
  const src = GM_BETA_SOURCES[input.setup.sourceId];
  const validSetup = isValidGmBetaSetup(input.setup);
  const validDist =
    Number.isFinite(input.distanceCm) && input.distanceCm >= 3 && input.distanceCm <= 25;
  const isValidInput = validSetup && validDist;

  const emissionRateBq = validSetup ? roundTo(input.setup.activityMicroCi * BQ_PER_MICROCURIE, 1) : 0;
  const invD2PerCm2 = validDist ? roundTo(1 / (input.distanceCm * input.distanceCm), 5) : 0;
  const solidAngleFraction = validDist ? roundTo(computeSolidAngleFraction(input.distanceCm), 6) : 0;

  if (!input.hvOn) {
    return {
      hvOn: false,
      setup: input.setup,
      sourceIn: input.sourceIn,
      distanceCm: input.distanceCm,
      emissionRateBq,
      invD2PerCm2,
      solidAngleFraction,
      counts: 0,
      totalRateCps: 0,
      isValidInput,
      statusText: `G-M EHT supply (${GM_BETA_OPERATING_HV} V) is OFF. Switch EHT ON to start counting.`,
    };
  }

  if (!isValidInput) {
    return {
      hvOn: true,
      setup: input.setup,
      sourceIn: input.sourceIn,
      distanceCm: input.distanceCm,
      emissionRateBq,
      invD2PerCm2,
      solidAngleFraction,
      counts: 0,
      totalRateCps: 0,
      isValidInput: false,
      statusText: 'Enter valid source activity (0.1–20 µCi), distance (3–25 cm), and gate time (10–300 s).',
    };
  }

  // Deterministic realistic count simulation with tiny ~0.35% statistical scatter
  const scatter = 1 + 0.0035 * Math.sin(input.distanceCm * 1.43 + input.setup.activityMicroCi * 0.7);
  const exactOmega = computeSolidAngleFraction(input.distanceCm);
  const trueNetRateCps = input.sourceIn
    ? (src.trueIntrinsicEffPct / 100) * emissionRateBq * exactOmega * scatter
    : 0;
  const trueTotalCps = trueNetRateCps + src.bgRateCps;
  const counts = Math.max(0, Math.round(trueTotalCps * input.setup.gateTimeS));
  const totalRateCps = roundTo(counts / input.setup.gateTimeS, 2);

  const statusText = input.sourceIn
    ? `Source IN at d = ${input.distanceCm.toFixed(1)} cm → ${counts} counts in ${input.setup.gateTimeS} s (${totalRateCps.toFixed(2)} cps).`
    : `Source OUT (Background) → ${counts} counts in ${input.setup.gateTimeS} s (${totalRateCps.toFixed(2)} cps).`;

  return {
    hvOn: true,
    setup: input.setup,
    sourceIn: input.sourceIn,
    distanceCm: input.distanceCm,
    emissionRateBq,
    invD2PerCm2,
    solidAngleFraction,
    counts,
    totalRateCps,
    isValidInput: true,
    statusText,
  };
}

export function setupsMatch(a: GmBetaSetup, b: GmBetaSetup): boolean {
  return (
    a.sourceId === b.sourceId &&
    Math.abs(a.activityMicroCi - b.activityMicroCi) < 1e-4 &&
    a.gateTimeS === b.gateTimeS
  );
}

export function validateGmBetaReading(
  live: GmBetaLiveState,
  existing: GmBetaReading[]
): GmBetaValidation {
  if (!live.hvOn) {
    return {
      ok: false,
      reason: 'Switch the G-M tube EHT power supply ON before recording counts.',
    };
  }
  if (!live.isValidInput) {
    return {
      ok: false,
      reason: 'Enter valid source activity (0.1–20 µCi), distance (3–25 cm), and timer setting (10–300 s).',
    };
  }
  if (existing.length > 0 && !setupsMatch(existing[0].setup, live.setup)) {
    return {
      ok: false,
      reason:
        'Source, activity, or counter timer changed after recording. Restore the recorded setup or clear the table first.',
    };
  }

  if (!live.sourceIn) {
    const bgCount = existing.filter((r) => r.kind === 'background').length;
    if (bgCount >= 3) {
      return {
        ok: false,
        reason: 'Background count is already recorded. Switch Source IN and measure across distinct distances d.',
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
      reason: `Duplicate reading at d = ${live.distanceCm.toFixed(1)} cm. Move the beta source to a distinct shelf distance.`,
    };
  }
  return { ok: true, reason: null };
}

export function createGmBetaReading(live: GmBetaLiveState): GmBetaReading {
  const totalRateCps = roundTo(live.counts / live.setup.gateTimeS, 2);
  return {
    id: `gmbeta-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: live.sourceIn ? 'source' : 'background',
    setup: { ...live.setup },
    distanceCm: live.sourceIn ? roundTo(live.distanceCm, 1) : 0,
    counts: live.counts,
    totalRateCps,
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

export function computeGmBetaSummary(
  readings: GmBetaReading[],
  activeSetup: GmBetaSetup
): GmBetaSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : null;
  const setupMismatch = recordedSetup !== null && !setupsMatch(recordedSetup, activeSetup);

  let mismatchDetail: string | null = null;
  if (setupMismatch && recordedSetup) {
    mismatchDetail = `Recorded setup used ${GM_BETA_SOURCES[recordedSetup.sourceId].safeLabel}, A = ${recordedSetup.activityMicroCi.toFixed(2)} µCi, t = ${recordedSetup.gateTimeS} s.`;
  }

  const backgroundReadings = readings.filter((r) => r.kind === 'background');
  const rawSource = readings
    .filter((r) => r.kind === 'source')
    .sort((a, b) => a.distanceCm - b.distanceCm);

  const meanBgRateCps =
    backgroundReadings.length > 0
      ? roundTo(
          backgroundReadings.reduce((s, r) => s + r.totalRateCps, 0) / backgroundReadings.length,
          2
        )
      : null;

  const bgSub = meanBgRateCps ?? 0;
  const emissionRateBq = recordedSetup
    ? roundTo(recordedSetup.activityMicroCi * BQ_PER_MICROCURIE, 1)
    : null;

  const sourceReadings: GmBetaSourceComputed[] = rawSource.map((r) => {
    const invD2PerCm2 = roundTo(1 / (r.distanceCm * r.distanceCm), 5);
    const solidAngleFraction = roundTo(computeSolidAngleFraction(r.distanceCm), 6);
    const netRateCps = roundTo(Math.max(0, r.totalRateCps - bgSub), 2);
    const sBq = roundTo(r.setup.activityMicroCi * BQ_PER_MICROCURIE, 1);
    const incidentRateBq = roundTo(sBq * solidAngleFraction, 2);
    const absEfficiencyPct = sBq > 0 ? roundTo((netRateCps / sBq) * 100, 4) : 0;
    const intrinsicEfficiencyPct =
      incidentRateBq > 0 ? roundTo((netRateCps / incidentRateBq) * 100, 2) : 0;

    return {
      id: r.id,
      distanceCm: r.distanceCm,
      invD2PerCm2,
      solidAngleFraction,
      counts: r.counts,
      gateTimeS: r.setup.gateTimeS,
      totalRateCps: r.totalRateCps,
      bgRateCps: bgSub,
      netRateCps,
      incidentRateBq,
      absEfficiencyPct,
      intrinsicEfficiencyPct,
    };
  });

  const validSource = sourceReadings.filter((r) => r.netRateCps > 0 && r.incidentRateBq > 0);

  let fitSlope: number | null = null;
  let fitIntercept: number | null = null;
  let fitR2: number | null = null;
  let meanIntrinsicEffPct: number | null = null;
  let slopeIntrinsicEffPct: number | null = null;
  let meanAbsEffPct: number | null = null;
  let referenceEffPct: number | null = null;
  let referenceLabel: string | null = null;
  let pctError: number | null = null;

  if (
    validSource.length >= GM_BETA_MIN_SOURCE_READINGS &&
    meanBgRateCps !== null &&
    recordedSetup !== null &&
    emissionRateBq !== null &&
    emissionRateBq > 0
  ) {
    const fit = olsFit(
      validSource.map((r) => r.invD2PerCm2),
      validSource.map((r) => r.netRateCps)
    );
    if (fit) {
      fitSlope = roundTo(fit.slope, 1);
      fitIntercept = roundTo(fit.intercept, 2);
      fitR2 = roundTo(fit.r2, 4);
      // From R_net = eff * S * (a^2 / 4) * (1 / d^2), eff = 4 * slope / (S * a^2)
      const geomConst = (GM_BETA_WINDOW_RADIUS_CM * GM_BETA_WINDOW_RADIUS_CM) / 4;
      slopeIntrinsicEffPct = roundTo((fitSlope / (emissionRateBq * geomConst)) * 100, 2);
    }

    meanIntrinsicEffPct = roundTo(
      validSource.reduce((s, r) => s + r.intrinsicEfficiencyPct, 0) / validSource.length,
      2
    );
    meanAbsEffPct = roundTo(
      validSource.reduce((s, r) => s + r.absEfficiencyPct, 0) / validSource.length,
      4
    );

    const spec = GM_BETA_SOURCES[recordedSetup.sourceId];
    referenceEffPct = spec.trueIntrinsicEffPct;
    referenceLabel = spec.revealedLabel;
    pctError = roundTo(
      (Math.abs(meanIntrinsicEffPct - referenceEffPct) / referenceEffPct) * 100,
      2
    );
  }

  let unlockReason: string | null = null;
  if (backgroundReadings.length === 0) {
    unlockReason =
      'Record at least 1 Background count (Source OUT) so net beta count rates can be computed.';
  } else if (validSource.length < GM_BETA_MIN_SOURCE_READINGS) {
    unlockReason = `Record at least ${GM_BETA_MIN_SOURCE_READINGS} distinct source-to-window distances d with positive net count rate.`;
  }

  const isUnlocked =
    unlockReason === null &&
    meanIntrinsicEffPct !== null &&
    fitSlope !== null &&
    pctError !== null;

  return {
    totalReadings: readings.length,
    backgroundReadings,
    sourceReadings,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    meanBgRateCps,
    emissionRateBq,
    fitSlope,
    fitIntercept,
    fitR2,
    meanIntrinsicEffPct,
    slopeIntrinsicEffPct,
    meanAbsEffPct,
    referenceEffPct: isUnlocked ? referenceEffPct : null,
    referenceLabel: isUnlocked ? referenceLabel : null,
    pctError: isUnlocked ? pctError : null,
    isUnlocked,
    unlockReason,
  };
}
