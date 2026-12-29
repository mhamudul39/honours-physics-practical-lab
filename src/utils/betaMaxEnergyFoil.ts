export type BetaFoilSourceId = 'p32-a' | 'sr90-b' | 'tl204-c';
export type BetaFoilReadingKind = 'source' | 'background';

export interface BetaFoilSourceSpec {
  id: BetaFoilSourceId;
  shortName: string;
  /** Safe label shown BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Revealed ONLY after Result unlocks */
  revealedLabel: string;
  /** True reference maximum beta kinetic energy E_max (MeV) */
  trueEmaxMeV: number;
  /** True reference beta range in aluminium R = 542 * E_max - 133 (mg/cm^2) */
  trueRangeMgCm2: number;
  /** Unattenuated (x = 0) net beta count rate (cpm) */
  r0Cpm: number;
  /** Ambient background rate (cpm) */
  bgRateCpm: number;
  /** Suggested foil stack presets (mg/cm^2) spanning absorption curve cleanly */
  suggestedFoilsMgCm2: readonly number[];
  accentHex: string;
}

/** Aluminium density rho = 2.70 g/cm^3 = 270 mg/(cm^2 * mm) */
export const AL_MG_PER_CM2_PER_MM = 270;
export const BETA_FOIL_OPERATING_HV = 480;
export const BETA_FOIL_GATE_TIMES_S = [30, 60, 120] as const;
export const BETA_FOIL_MIN_ACTIVE_READINGS = 3;
export const BETA_FOIL_COMMON_PRESETS_MG_CM2 = [
  0, 50, 100, 150, 200, 300, 450, 600, 750, 900, 1100, 1300,
] as const;

export const BETA_FOIL_SOURCES: Record<BetaFoilSourceId, BetaFoilSourceSpec> = {
  'p32-a': {
    id: 'p32-a',
    shortName: 'Beta Source A',
    safeLabel: 'Beta Source A (Sealed Beta Disc I)',
    revealedLabel: 'P-32 Beta Emitter (Reference R = 793.8 mg/cm², E_max = 1.710 MeV)',
    trueEmaxMeV: 1.71,
    trueRangeMgCm2: 793.8,
    r0Cpm: 4800,
    bgRateCpm: 24,
    suggestedFoilsMgCm2: [0, 150, 300, 450, 600, 900],
    accentHex: '#38bdf8',
  },
  'sr90-b': {
    id: 'sr90-b',
    shortName: 'Beta Source B',
    safeLabel: 'Beta Source B (Sealed Beta Disc II)',
    revealedLabel: 'Sr-90 / Y-90 Beta Emitter (Reference R = 1102.8 mg/cm², E_max = 2.280 MeV)',
    trueEmaxMeV: 2.28,
    trueRangeMgCm2: 1102.8,
    r0Cpm: 5400,
    bgRateCpm: 24,
    suggestedFoilsMgCm2: [0, 200, 400, 600, 800, 1200],
    accentHex: '#f59e0b',
  },
  'tl204-c': {
    id: 'tl204-c',
    shortName: 'Beta Source C',
    safeLabel: 'Beta Source C (Sealed Beta Disc III)',
    revealedLabel: 'Tl-204 Beta Emitter (Reference R = 281.1 mg/cm², E_max = 0.764 MeV)',
    trueEmaxMeV: 0.764,
    trueRangeMgCm2: 281.1,
    r0Cpm: 3600,
    bgRateCpm: 24,
    suggestedFoilsMgCm2: [0, 50, 100, 150, 200, 350],
    accentHex: '#a78bfa',
  },
};

export const BETA_FOIL_SOURCE_LIST: BetaFoilSourceSpec[] = [
  BETA_FOIL_SOURCES['p32-a'],
  BETA_FOIL_SOURCES['sr90-b'],
  BETA_FOIL_SOURCES['tl204-c'],
];

export interface BetaFoilSetup {
  sourceId: BetaFoilSourceId;
  gateTimeS: number;
}

export interface BetaFoilLiveInput {
  hvOn: boolean;
  setup: BetaFoilSetup;
  sourceIn: boolean;
  thicknessMgCm2: number;
}

export interface BetaFoilLiveState {
  hvOn: boolean;
  setup: BetaFoilSetup;
  sourceIn: boolean;
  thicknessMgCm2: number;
  thicknessMm: number;
  counts: number;
  totalRateCpm: number;
  isValidInput: boolean;
  statusText: string;
}

export interface BetaFoilReading {
  id: string;
  kind: BetaFoilReadingKind;
  setup: BetaFoilSetup;
  thicknessMgCm2: number;
  counts: number;
  /** Frozen gross count rate = round((counts / gateTimeS) * 60, 1) in cpm */
  totalRateCpm: number;
}

export interface BetaFoilComputedRow {
  id: string;
  thicknessMgCm2: number;
  thicknessMm: number;
  counts: number;
  gateTimeS: number;
  totalRateCpm: number;
  bgRateCpm: number;
  netRateCpm: number;
  log10TotalRate: number | null;
  log10NetRate: number | null;
  /** True when point lies clearly in active beta absorption region above background floor */
  isActiveBetaRegion: boolean;
}

export interface BetaFoilValidation {
  ok: boolean;
  reason: string | null;
}

export interface BetaFoilSummary {
  totalReadings: number;
  backgroundReadings: BetaFoilReading[];
  foilReadings: BetaFoilComputedRow[];
  activeBetaReadings: BetaFoilComputedRow[];
  recordedSetup: BetaFoilSetup | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  meanBgRateCpm: number | null;
  log10BgRate: number | null;
  /** OLS fit of log10(R_net) vs x (mg/cm^2) over active beta region */
  fitSlope: number | null;
  fitIntercept: number | null;
  fitR2: number | null;
  /** Mass absorption coefficient mu_m = -slope * ln(10) (cm^2/mg) */
  massAbsCoeffCm2Mg: number | null;
  /** Maximum beta range R (mg/cm^2) from extrapolating linear absorption line to background level */
  measuredRangeMgCm2: number | null;
  /** Equivalent range in mm of Aluminium */
  measuredRangeMm: number | null;
  /** Maximum beta energy E_max (MeV) from Feather's range-energy relation: E_max = (R + 133) / 542 */
  measuredEmaxMeV: number | null;
  /** Reference values revealed ONLY when unlocked */
  referenceRangeMgCm2: number | null;
  referenceEmaxMeV: number | null;
  referenceLabel: string | null;
  rangePctError: number | null;
  emaxPctError: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Feather's empirical range-energy relation for beta particles in Aluminium (R >= 200 mg/cm^2, E >= 0.6 MeV) */
export function computeEmaxFromRangeFeather(rangeMgCm2: number): number {
  return (rangeMgCm2 + 133) / 542;
}

export function betaFoilSetupsMatch(a: BetaFoilSetup, b: BetaFoilSetup): boolean {
  return a.sourceId === b.sourceId && a.gateTimeS === b.gateTimeS;
}

export function computeBetaFoilLiveState(input: BetaFoilLiveInput): BetaFoilLiveState {
  const src = BETA_FOIL_SOURCES[input.setup.sourceId];
  const validThickness =
    Number.isFinite(input.thicknessMgCm2) &&
    input.thicknessMgCm2 >= 0 &&
    input.thicknessMgCm2 <= 1600;
  const validTime =
    Number.isFinite(input.setup.gateTimeS) &&
    input.setup.gateTimeS >= 10 &&
    input.setup.gateTimeS <= 300;
  const isValidInput = validThickness && validTime;
  const thicknessMm = validThickness ? roundTo(input.thicknessMgCm2 / AL_MG_PER_CM2_PER_MM, 3) : 0;

  if (!input.hvOn) {
    return {
      hvOn: false,
      setup: input.setup,
      sourceIn: input.sourceIn,
      thicknessMgCm2: input.thicknessMgCm2,
      thicknessMm,
      counts: 0,
      totalRateCpm: 0,
      isValidInput,
      statusText: `G-M EHT supply (${BETA_FOIL_OPERATING_HV} V) is OFF. Switch EHT ON to start counting.`,
    };
  }

  if (!isValidInput) {
    return {
      hvOn: true,
      setup: input.setup,
      sourceIn: input.sourceIn,
      thicknessMgCm2: input.thicknessMgCm2,
      thicknessMm: 0,
      counts: 0,
      totalRateCpm: 0,
      isValidInput: false,
      statusText: 'Enter valid aluminium foil thickness (0–1600 mg/cm²) and gate time (10–300 s).',
    };
  }

  let trueTotalCpm = src.bgRateCpm;
  if (input.sourceIn) {
    const muMass = Math.log(src.r0Cpm / src.bgRateCpm) / src.trueRangeMgCm2;
    if (input.thicknessMgCm2 < src.trueRangeMgCm2) {
      // Deterministic tiny ~0.35% scatter around clean semi-log beta attenuation curve
      const scatter = 1 + 0.0035 * Math.sin(input.thicknessMgCm2 * 0.037 + 0.4);
      const betaNet = src.r0Cpm * Math.exp(-muMass * input.thicknessMgCm2) * scatter;
      trueTotalCpm = src.bgRateCpm + betaNet;
    } else {
      // Beyond maximum beta range R: only ambient background + negligible bremsstrahlung floor
      trueTotalCpm = src.bgRateCpm;
    }
  }

  const counts = Math.max(0, Math.round((trueTotalCpm * input.setup.gateTimeS) / 60));
  const totalRateCpm = roundTo((counts / input.setup.gateTimeS) * 60, 1);

  const statusText = input.sourceIn
    ? `Source IN · Al foil x = ${input.thicknessMgCm2.toFixed(1)} mg/cm² → ${counts} counts in ${input.setup.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`
    : `Source OUT (Background) → ${counts} counts in ${input.setup.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`;

  return {
    hvOn: true,
    setup: input.setup,
    sourceIn: input.sourceIn,
    thicknessMgCm2: input.thicknessMgCm2,
    thicknessMm,
    counts,
    totalRateCpm,
    isValidInput: true,
    statusText,
  };
}

export function validateBetaFoilReading(
  live: BetaFoilLiveState,
  existing: BetaFoilReading[]
): BetaFoilValidation {
  if (!live.hvOn) {
    return {
      ok: false,
      reason: 'Switch the G-M tube EHT supply ON before recording counts.',
    };
  }
  if (!live.isValidInput) {
    return {
      ok: false,
      reason: 'Enter valid aluminium foil thickness (0–1600 mg/cm²) and timer gate (10–300 s).',
    };
  }
  if (existing.length > 0 && !betaFoilSetupsMatch(existing[0].setup, live.setup)) {
    return {
      ok: false,
      reason:
        'Beta source or timer gate changed after recording. Restore the recorded setup or clear the table first.',
    };
  }

  if (!live.sourceIn) {
    const bgCount = existing.filter((r) => r.kind === 'background').length;
    if (bgCount >= 3) {
      return {
        ok: false,
        reason: 'Background rate is already recorded. Switch Source IN and measure across distinct Al foil thicknesses.',
      };
    }
    return { ok: true, reason: null };
  }

  const dup = existing.some(
    (r) => r.kind === 'source' && Math.abs(r.thicknessMgCm2 - live.thicknessMgCm2) < 1
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate foil reading at x = ${live.thicknessMgCm2.toFixed(1)} mg/cm². Enter a distinct aluminium foil thickness.`,
    };
  }

  return { ok: true, reason: null };
}

export function createBetaFoilReading(live: BetaFoilLiveState): BetaFoilReading {
  const totalRateCpm = roundTo((live.counts / live.setup.gateTimeS) * 60, 1);
  return {
    id: `bfoil-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: live.sourceIn ? 'source' : 'background',
    setup: { ...live.setup },
    thicknessMgCm2: live.sourceIn ? roundTo(live.thicknessMgCm2, 1) : 0,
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

export function computeBetaFoilSummary(
  readings: BetaFoilReading[],
  activeSetup: BetaFoilSetup
): BetaFoilSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : null;
  const setupMismatch = recordedSetup !== null && !betaFoilSetupsMatch(recordedSetup, activeSetup);

  let mismatchDetail: string | null = null;
  if (setupMismatch && recordedSetup) {
    mismatchDetail = `Recorded setup used ${BETA_FOIL_SOURCES[recordedSetup.sourceId].safeLabel} with t = ${recordedSetup.gateTimeS} s.`;
  }

  const backgroundReadings = readings.filter((r) => r.kind === 'background');
  const rawFoils = readings
    .filter((r) => r.kind === 'source')
    .sort((a, b) => a.thicknessMgCm2 - b.thicknessMgCm2);

  const meanBgRateCpm =
    backgroundReadings.length > 0
      ? roundTo(
          backgroundReadings.reduce((s, r) => s + r.totalRateCpm, 0) / backgroundReadings.length,
          1
        )
      : null;

  const log10BgRate =
    meanBgRateCpm !== null && meanBgRateCpm > 0 ? roundTo(Math.log10(meanBgRateCpm), 4) : null;

  const bgSub = meanBgRateCpm ?? 0;
  const activeThreshold = Math.max(8, bgSub * 0.6);

  const foilReadings: BetaFoilComputedRow[] = rawFoils.map((r) => {
    const thicknessMm = roundTo(r.thicknessMgCm2 / AL_MG_PER_CM2_PER_MM, 3);
    const netRateCpm = roundTo(Math.max(0, r.totalRateCpm - bgSub), 1);
    const log10TotalRate = r.totalRateCpm > 0 ? roundTo(Math.log10(r.totalRateCpm), 4) : null;
    const log10NetRate = netRateCpm > 0 ? roundTo(Math.log10(netRateCpm), 4) : null;
    const isActiveBetaRegion = meanBgRateCpm !== null && netRateCpm > activeThreshold && log10NetRate !== null;

    return {
      id: r.id,
      thicknessMgCm2: r.thicknessMgCm2,
      thicknessMm,
      counts: r.counts,
      gateTimeS: r.setup.gateTimeS,
      totalRateCpm: r.totalRateCpm,
      bgRateCpm: bgSub,
      netRateCpm,
      log10TotalRate,
      log10NetRate,
      isActiveBetaRegion,
    };
  });

  const activeBetaReadings = foilReadings.filter((r) => r.isActiveBetaRegion);

  let fitSlope: number | null = null;
  let fitIntercept: number | null = null;
  let fitR2: number | null = null;
  let massAbsCoeffCm2Mg: number | null = null;
  let measuredRangeMgCm2: number | null = null;
  let measuredRangeMm: number | null = null;
  let measuredEmaxMeV: number | null = null;
  let referenceRangeMgCm2: number | null = null;
  let referenceEmaxMeV: number | null = null;
  let referenceLabel: string | null = null;
  let rangePctError: number | null = null;
  let emaxPctError: number | null = null;

  if (
    activeBetaReadings.length >= BETA_FOIL_MIN_ACTIVE_READINGS &&
    meanBgRateCpm !== null &&
    log10BgRate !== null &&
    recordedSetup !== null
  ) {
    const fit = olsFit(
      activeBetaReadings.map((r) => r.thicknessMgCm2),
      activeBetaReadings.map((r) => r.log10NetRate!)
    );

    if (fit && fit.slope < -1e-6) {
      // Round displayed slope & intercept so displayed formula reproduces R and E_max exactly
      fitSlope = roundTo(fit.slope, 6);
      fitIntercept = roundTo(fit.intercept, 4);
      fitR2 = roundTo(fit.r2, 4);
      massAbsCoeffCm2Mg = roundTo(-fitSlope * Math.LN10, 5);

      const rangeRaw = (log10BgRate - fitIntercept) / fitSlope;
      if (Number.isFinite(rangeRaw) && rangeRaw > 0) {
        measuredRangeMgCm2 = roundTo(rangeRaw, 1);
        measuredRangeMm = roundTo(measuredRangeMgCm2 / AL_MG_PER_CM2_PER_MM, 3);
        measuredEmaxMeV = roundTo(computeEmaxFromRangeFeather(measuredRangeMgCm2), 3);

        const spec = BETA_FOIL_SOURCES[recordedSetup.sourceId];
        referenceRangeMgCm2 = spec.trueRangeMgCm2;
        referenceEmaxMeV = spec.trueEmaxMeV;
        referenceLabel = spec.revealedLabel;
        rangePctError = roundTo(
          (Math.abs(measuredRangeMgCm2 - referenceRangeMgCm2) / referenceRangeMgCm2) * 100,
          2
        );
        emaxPctError = roundTo(
          (Math.abs(measuredEmaxMeV - referenceEmaxMeV) / referenceEmaxMeV) * 100,
          2
        );
      }
    }
  }

  let unlockReason: string | null = null;
  if (backgroundReadings.length === 0) {
    unlockReason =
      'Record at least 1 Background count (Source OUT) to establish the background floor R_bg.';
  } else if (activeBetaReadings.length < BETA_FOIL_MIN_ACTIVE_READINGS) {
    unlockReason = `Record at least ${BETA_FOIL_MIN_ACTIVE_READINGS} distinct aluminium foil thicknesses with count rate clearly above background to extrapolate range R.`;
  } else if (measuredRangeMgCm2 === null || measuredEmaxMeV === null) {
    unlockReason = 'Count rate must decrease with increasing foil thickness to determine beta range R.';
  }

  const isUnlocked =
    unlockReason === null &&
    measuredRangeMgCm2 !== null &&
    measuredEmaxMeV !== null &&
    emaxPctError !== null;

  return {
    totalReadings: readings.length,
    backgroundReadings,
    foilReadings,
    activeBetaReadings,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    meanBgRateCpm,
    log10BgRate,
    fitSlope,
    fitIntercept,
    fitR2,
    massAbsCoeffCm2Mg,
    measuredRangeMgCm2,
    measuredRangeMm,
    measuredEmaxMeV,
    referenceRangeMgCm2: isUnlocked ? referenceRangeMgCm2 : null,
    referenceEmaxMeV: isUnlocked ? referenceEmaxMeV : null,
    referenceLabel: isUnlocked ? referenceLabel : null,
    rangePctError: isUnlocked ? rangePctError : null,
    emaxPctError: isUnlocked ? emaxPctError : null,
    isUnlocked,
    unlockReason,
  };
}
