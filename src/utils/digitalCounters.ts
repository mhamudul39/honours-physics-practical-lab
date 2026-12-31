export type CounterTypeId =
  | 'ripple-4bit-7493'
  | 'decade-mod10-7490'
  | 'sync-4bit-jk'
  | 'mod6-ripple-7493'
  | 'sync-mod12-jk';

export type CounterArchitecture = 'asynchronous' | 'synchronous';

export interface CounterSetup {
  clockFreqKHz: number;
}

export interface CounterSpec {
  id: CounterTypeId;
  name: string;
  shortName: string;
  icLabel: string;
  architecture: CounterArchitecture;
  flipFlops: number; // n
  modulus: number; // N
  maxCount: number; // N - 1
  resetCode: string;
  tpdStageNs: number; // per flip-flop propagation delay (ns)
  totalDelayNs: number; // n * t_pd for ripple, 1 * t_pd for synchronous
  freqToleranceFactor: number; // deterministic tiny lab counter offset (~0.2-0.4%)
}

export const COUNTER_MIN_READINGS = 3;
export const CLOCK_FREQ_OPTIONS_KHZ = [10, 50, 100, 500] as const;
export const STAGE_TPD_NS = 15.0;

export const COUNTER_SPECS: Record<CounterTypeId, CounterSpec> = {
  'ripple-4bit-7493': {
    id: 'ripple-4bit-7493',
    name: '4-Bit Asynchronous Ripple Counter (IC 7493)',
    shortName: '4-Bit Ripple (7493)',
    icLabel: 'IC 7493 (Mod-16)',
    architecture: 'asynchronous',
    flipFlops: 4,
    modulus: 16,
    maxCount: 15,
    resetCode: 'Natural 2⁴ rollover (1111 → 0000)',
    tpdStageNs: STAGE_TPD_NS,
    totalDelayNs: 4 * STAGE_TPD_NS,
    freqToleranceFactor: 1.0024,
  },
  'decade-mod10-7490': {
    id: 'decade-mod10-7490',
    name: 'Mod-10 BCD Decade Counter (IC 7490)',
    shortName: 'Mod-10 Decade (7490)',
    icLabel: 'IC 7490 (BCD Mod-10)',
    architecture: 'asynchronous',
    flipFlops: 4,
    modulus: 10,
    maxCount: 9,
    resetCode: 'Async reset on 1010 (Q_3·Q_1 = 1)',
    tpdStageNs: STAGE_TPD_NS,
    totalDelayNs: 4 * STAGE_TPD_NS,
    freqToleranceFactor: 0.9978,
  },
  'sync-4bit-jk': {
    id: 'sync-4bit-jk',
    name: '4-Bit Synchronous Up Counter (Common-Clock JK)',
    shortName: '4-Bit Sync (JK)',
    icLabel: '2 × IC 7476 + AND Steering',
    architecture: 'synchronous',
    flipFlops: 4,
    modulus: 16,
    maxCount: 15,
    resetCode: 'Natural 2⁴ rollover (1111 → 0000)',
    tpdStageNs: STAGE_TPD_NS,
    totalDelayNs: 1 * STAGE_TPD_NS,
    freqToleranceFactor: 1.0012,
  },
  'mod6-ripple-7493': {
    id: 'mod6-ripple-7493',
    name: 'Mod-6 Truncated Ripple Counter (IC 7493)',
    shortName: 'Mod-6 Ripple (7493)',
    icLabel: 'IC 7493 (R_01=Q_2, R_02=Q_1)',
    architecture: 'asynchronous',
    flipFlops: 3,
    modulus: 6,
    maxCount: 5,
    resetCode: 'Async reset on 110 (Q_2·Q_1 = 1)',
    tpdStageNs: STAGE_TPD_NS,
    totalDelayNs: 3 * STAGE_TPD_NS,
    freqToleranceFactor: 0.9968,
  },
  'sync-mod12-jk': {
    id: 'sync-mod12-jk',
    name: 'Mod-12 Synchronous Counter (Common-Clock JK)',
    shortName: 'Mod-12 Sync (JK)',
    icLabel: '2 × IC 7476 Sync Mod-12',
    architecture: 'synchronous',
    flipFlops: 4,
    modulus: 12,
    maxCount: 11,
    resetCode: 'Sync clear after 1011 (11 → 0)',
    tpdStageNs: STAGE_TPD_NS,
    totalDelayNs: 1 * STAGE_TPD_NS,
    freqToleranceFactor: 1.0018,
  },
};

export interface CounterMeasurement {
  counterId: CounterTypeId;
  clockFreqKHz: number;
  flipFlops: number;
  maxStates2n: number;
  modulus: number;
  maxCount: number;
  fOutTheoryKHz: number;
  fOutMeasuredKHz: number;
  percentError: number;
  totalDelayNs: number;
  fMaxMHz: number;
  architecture: CounterArchitecture;
}

export interface CounterReading {
  id: string;
  counterId: CounterTypeId;
  shortName: string;
  architecture: CounterArchitecture;
  flipFlops: number;
  modulus: number;
  maxCount: number;
  fOutTheoryKHz: number;
  fOutMeasuredKHz: number;
  percentError: number;
  totalDelayNs: number;
  fMaxMHz: number;
  wrapVerified: boolean;
  setup: CounterSetup;
}

export interface CounterSummary {
  count: number;
  rippleCount: number;
  syncCount: number;
  modulusCount: number;
  unlocked: boolean;
  unlockReason: string | null;
  recordedSetup: CounterSetup;
  setupMismatch: boolean;
  meanPercentError: number;
  fastestSyncDelayNs: number | null;
  slowestRippleDelayNs: number | null;
  verdict: string;
}

/** True when counter uses truncated non-power-of-two modulus (e.g. Mod-10, Mod-6, Mod-12). */
export function isTruncatedModulusCounter(modulus: number, flipFlops: number): boolean {
  return modulus < (1 << flipFlops);
}

/**
 * Physically accurate frequency-division label for each flip-flop stage of a counter.
 * Prevents Mod-10 (IC 7490), Mod-6, or Mod-12 MSB stages from being mislabelled as ÷16 or ÷8.
 */
export function getStageDivisionLabel(spec: CounterSpec, stageIdx: number): string {
  const isMsb = stageIdx === spec.flipFlops - 1;
  if (!isTruncatedModulusCounter(spec.modulus, spec.flipFlops)) {
    return `÷${1 << (stageIdx + 1)}`;
  }
  if (isMsb) {
    return `÷${spec.modulus}`;
  }
  if (spec.id === 'decade-mod10-7490') {
    if (stageIdx === 0) return '÷2';
    if (stageIdx === 1) return 'BCD (2)';
    if (stageIdx === 2) return 'BCD (4)';
  }
  if (spec.id === 'mod6-ripple-7493') {
    if (stageIdx === 0) return '÷2';
    if (stageIdx === 1) return 'Mod-6 (2)';
  }
  if (spec.id === 'sync-mod12-jk') {
    if (stageIdx === 0) return '÷2';
    if (stageIdx === 1) return '÷4';
    if (stageIdx === 2) return 'Mod-12 (4)';
  }
  return `÷${1 << (stageIdx + 1)}`;
}

/** Computes minimum flip-flops n = ceil(log2(N)) required for modulus N. */
export function requiredFlipFlops(modulus: number): number {
  return Math.max(1, Math.ceil(Math.log2(modulus)));
}

/** Advances counter state by 1 clock pulse, wrapping from maxCount back to 0. */
export function nextCounterState(currentCount: number, modulus: number): {
  nextCount: number;
  wrapped: boolean;
} {
  const next = (currentCount + 1) % modulus;
  return { nextCount: next, wrapped: currentCount === modulus - 1 && next === 0 };
}

/** Returns binary bits [Q0, Q1, Q2, Q3] (LSB first) for a given decimal count. */
export function countToBits(count: number): [0 | 1, 0 | 1, 0 | 1, 0 | 1] {
  return [
    (count & 1 ? 1 : 0) as 0 | 1,
    (count & 2 ? 1 : 0) as 0 | 1,
    (count & 4 ? 1 : 0) as 0 | 1,
    (count & 8 ? 1 : 0) as 0 | 1,
  ];
}

/** Formats count as binary string of width n (MSB first). */
export function formatBinary(count: number, bits: number): string {
  return count.toString(2).padStart(bits, '0');
}

/** Computes theoretical and simulated bench counter measurements. */
export function evaluateCounter(params: {
  powerOn: boolean;
  counterId: CounterTypeId;
  clockFreqKHz: number;
}): CounterMeasurement | null {
  if (!params.powerOn) return null;
  const spec = COUNTER_SPECS[params.counterId];
  const fOutTheoryKHz = params.clockFreqKHz / spec.modulus;
  const fOutMeasuredKHz = Number((fOutTheoryKHz * spec.freqToleranceFactor).toFixed(4));
  const percentError = Number(
    ((Math.abs(fOutMeasuredKHz - fOutTheoryKHz) / Math.max(1e-9, fOutTheoryKHz)) * 100).toFixed(3)
  );
  const fMaxMHz = Number((1000 / spec.totalDelayNs).toFixed(2));

  return {
    counterId: spec.id,
    clockFreqKHz: params.clockFreqKHz,
    flipFlops: spec.flipFlops,
    maxStates2n: 1 << spec.flipFlops,
    modulus: spec.modulus,
    maxCount: spec.maxCount,
    fOutTheoryKHz,
    fOutMeasuredKHz,
    percentError,
    totalDelayNs: spec.totalDelayNs,
    fMaxMHz,
    architecture: spec.architecture,
  };
}

export function isDuplicateCounterReading(
  readings: CounterReading[],
  counterId: CounterTypeId
): boolean {
  return readings.some((r) => r.counterId === counterId);
}

export function summarizeCounterReadings(
  readings: CounterReading[],
  activeSetup: CounterSetup
): CounterSummary {
  const recordedSetup: CounterSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch =
    readings.length > 0 && Math.abs(recordedSetup.clockFreqKHz - activeSetup.clockFreqKHz) > 1e-6;
  const count = readings.length;
  const rippleCount = readings.filter((r) => r.architecture === 'asynchronous').length;
  const syncCount = readings.filter((r) => r.architecture === 'synchronous').length;
  const modulusCount = readings.filter((r) =>
    isTruncatedModulusCounter(r.modulus, r.flipFlops)
  ).length;

  const missingCategories: string[] = [];
  if (rippleCount < 1) missingCategories.push('≥1 ripple counter (e.g. 4-Bit Ripple 7493)');
  if (syncCount < 1) missingCategories.push('≥1 synchronous counter (e.g. 4-Bit Sync JK)');
  if (modulusCount < 1)
    missingCategories.push('≥1 truncated modulus counter (Mod-10 Decade 7490, Mod-6, or Mod-12)');

  const unlocked =
    count >= COUNTER_MIN_READINGS && rippleCount >= 1 && syncCount >= 1 && modulusCount >= 1;

  let unlockReason: string | null = null;
  if (!unlocked) {
    const parts: string[] = [];
    if (count < COUNTER_MIN_READINGS) {
      parts.push(`at least ${COUNTER_MIN_READINGS} distinct counter designs (current: ${count}/${COUNTER_MIN_READINGS})`);
    }
    if (missingCategories.length > 0) {
      parts.push(`covering ${missingCategories.join(', ')}`);
    }
    unlockReason = `Record ${parts.join(' ')} after verifying a full wrap-around cycle for each counter to unlock Result.`;
  }

  const meanPercentError =
    count > 0 ? readings.reduce((s, r) => s + r.percentError, 0) / count : 0;

  const syncDelays = readings
    .filter((r) => r.architecture === 'synchronous')
    .map((r) => r.totalDelayNs);
  const rippleDelays = readings
    .filter((r) => r.architecture === 'asynchronous')
    .map((r) => r.totalDelayNs);

  const fastestSyncDelayNs = syncDelays.length > 0 ? Math.min(...syncDelays) : null;
  const slowestRippleDelayNs = rippleDelays.length > 0 ? Math.max(...rippleDelays) : null;

  const verdict = !unlocked
    ? unlockReason ??
      `Record at least ${COUNTER_MIN_READINGS} distinct counter designs (≥1 ripple, ≥1 synchronous, ≥1 truncated modulus) to unlock frequency-division and propagation-delay analysis.`
    : `Verified ${count} counter circuits at f_clock = ${recordedSetup.clockFreqKHz} kHz with mean frequency-division error ${meanPercentError.toFixed(
        3
      )}%.${
        fastestSyncDelayNs !== null && slowestRippleDelayNs !== null
          ? ` Synchronous clocking reduced worst-case propagation delay from ${slowestRippleDelayNs.toFixed(
              1
            )} ns (ripple) to ${fastestSyncDelayNs.toFixed(1)} ns.`
          : ''
      }`;

  return {
    count,
    rippleCount,
    syncCount,
    modulusCount,
    unlocked,
    unlockReason,
    recordedSetup,
    setupMismatch,
    meanPercentError,
    fastestSyncDelayNs,
    slowestRippleDelayNs,
    verdict,
  };
}
