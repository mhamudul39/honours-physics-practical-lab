/**
 * Pure physics, brass-plug rheostat solver, validation, and mean-resistance
 * statistics for Resistance by Post Office Box (Wheatstone bridge in a box).
 *
 * Balance condition:
 *   P / Q = R / X   ⇒   X = R · (Q / P)
 *
 * Ratio arms P and Q: selectable 10, 100, or 1000 Ω.
 * Rheostat arm R: standard brass-plug coils summing from 0 to 11,110 Ω (1 Ω steps).
 */

export type PobCoilId = 'coil-a' | 'coil-b' | 'coil-c';

export const POB_RATIO_OPTIONS = [10, 100, 1000] as const;
export type PobRatioOhm = (typeof POB_RATIO_OPTIONS)[number];

/** Standard Post Office Box third-arm (rheostat R) brass plug coils in Ω (total = 11,110 Ω) */
export const POB_RHEOSTAT_PLUGS = [
  { id: 'r-1', ohm: 1 },
  { id: 'r-2a', ohm: 2 },
  { id: 'r-2b', ohm: 2 },
  { id: 'r-5', ohm: 5 },
  { id: 'r-10', ohm: 10 },
  { id: 'r-20a', ohm: 20 },
  { id: 'r-20b', ohm: 20 },
  { id: 'r-50', ohm: 50 },
  { id: 'r-100', ohm: 100 },
  { id: 'r-200a', ohm: 200 },
  { id: 'r-200b', ohm: 200 },
  { id: 'r-500', ohm: 500 },
  { id: 'r-1000', ohm: 1000 },
  { id: 'r-2000a', ohm: 2000 },
  { id: 'r-2000b', ohm: 2000 },
  { id: 'r-5000', ohm: 5000 },
] as const;

export const POB_R_MIN_OHM = 0;
export const POB_R_MAX_OHM = 11110;

/** Minimum distinct (P, Q) ratio settings required to unlock final result & mean line */
export const MIN_READINGS_FOR_POB = 3;

export interface PobCoilSpec {
  id: PobCoilId;
  label: string;
  shortLabel: string;
  /** Standard true resistance X₀ in Ω (NEVER display before 3 distinct ratio settings unlock) */
  standardXOhm: number;
  /** Non-leaking physical coil note */
  coilNote: string;
  /** Distinct metallic spool color for SVG */
  wireHex: string;
}

export const POB_COILS: Record<PobCoilId, PobCoilSpec> = {
  'coil-a': {
    id: 'coil-a',
    label: 'Coil A (Manganin)',
    shortLabel: 'Coil A',
    standardXOhm: 14.65,
    coilNote: 'Low-range standard resistance spool',
    wireHex: '#f59e0b',
  },
  'coil-b': {
    id: 'coil-b',
    label: 'Coil B (Constantan)',
    shortLabel: 'Coil B',
    standardXOhm: 37.42,
    coilNote: 'Medium-range non-inductive coil',
    wireHex: '#38bdf8',
  },
  'coil-c': {
    id: 'coil-c',
    label: 'Coil C (Nichrome)',
    shortLabel: 'Coil C',
    standardXOhm: 82.64,
    coilNote: 'Higher-range alloy resistance coil',
    wireHex: '#a78bfa',
  },
};

export const POB_COIL_LIST: PobCoilSpec[] = [
  POB_COILS['coil-a'],
  POB_COILS['coil-b'],
  POB_COILS['coil-c'],
];

export interface PobBridgeState {
  coilId: PobCoilId;
  ratioPOhm: PobRatioOhm;
  ratioQOhm: PobRatioOhm;
  rheostatROhm: number;
  batteryKeyClosed: boolean;
  galvKeyClosed: boolean;
  /** Exact required rheostat R_exact = X₀ · (P / Q) (internal physics only) */
  exactRequiredROhm: number;
  /** Nearest achievable integer plug setting R_null within [1, 11110] */
  nearestNullROhm: number;
  /** True if exactRequiredROhm falls outside achievable 1..11,110 Ω box range */
  outOfBoxRange: boolean;
  /** Signed galvanometer deflection (-30 to +30 div; 0 at null or when either key is open) */
  galvanometerDiv: number;
  /** True when both K₁ and K₂ are closed, ratio is in range, and R equals nearestNullROhm */
  isBalanced: boolean;
  /** Step resolution ΔX = Q / P in Ω for this ratio setting */
  resolutionOhm: number;
}

export interface PobReading {
  id: string;
  index: number;
  coilId: PobCoilId;
  ratioPOhm: PobRatioOhm;
  ratioQOhm: PobRatioOhm;
  ratioLabel: string;
  rheostatROhm: number;
  /** Measured unknown resistance X = R · (Q / P) in Ω */
  measuredXOhm: number;
}

export interface PobValidation {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface PobSummary {
  count: number;
  distinctCount: number;
  coilId: PobCoilId | null;
  meanXOhm: number | null;
  minXOhm: number | null;
  maxXOhm: number | null;
  standardXOhm: number | null;
  percentError: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Decomposes any integer resistance R in [0, 11110] Ω into the exact subset of
 * removed Post Office Box brass plug IDs (greedy from 5000 Ω down to 1 Ω).
 */
export function decomposeRToRemovedPlugIds(targetROhm: number): string[] {
  let remaining = Math.round(clamp(targetROhm, POB_R_MIN_OHM, POB_R_MAX_OHM));
  const removed: string[] = [];
  for (let i = POB_RHEOSTAT_PLUGS.length - 1; i >= 0; i--) {
    const plug = POB_RHEOSTAT_PLUGS[i];
    if (remaining >= plug.ohm) {
      removed.push(plug.id);
      remaining -= plug.ohm;
    }
  }
  return removed;
}

/**
 * Sums the ohms of all removed brass plugs to obtain total rheostat resistance R.
 */
export function sumRemovedPlugsOhm(removedPlugIds: Iterable<string>): number {
  const set = new Set(removedPlugIds);
  let total = 0;
  for (const plug of POB_RHEOSTAT_PLUGS) {
    if (set.has(plug.id)) {
      total += plug.ohm;
    }
  }
  return total;
}

export function makePobRatioLabel(
  ratioPOhm: PobRatioOhm,
  ratioQOhm: PobRatioOhm
): string {
  return `${ratioPOhm}:${ratioQOhm}`;
}

export function makePobSettingKey(
  coilId: PobCoilId,
  ratioPOhm: PobRatioOhm,
  ratioQOhm: PobRatioOhm
): string {
  return `${coilId}|${ratioPOhm}|${ratioQOhm}`;
}

/**
 * Evaluates live Post Office Box Wheatstone bridge state.
 * Null occurs at R = round(X₀ · P / Q) when both battery key K₁ and galvanometer key K₂ are closed.
 */
export function evaluatePobBridgeState(
  coilId: PobCoilId,
  ratioPOhm: PobRatioOhm,
  ratioQOhm: PobRatioOhm,
  rheostatROhm: number,
  batteryKeyClosed: boolean,
  galvKeyClosed: boolean
): PobBridgeState {
  const spec = POB_COILS[coilId];
  const rInt = Math.round(clamp(rheostatROhm, POB_R_MIN_OHM, POB_R_MAX_OHM));
  const exactRequiredROhm = spec.standardXOhm * (ratioPOhm / ratioQOhm);
  const outOfBoxRange = exactRequiredROhm < 1 || exactRequiredROhm > POB_R_MAX_OHM;
  const nearestNullROhm = clamp(Math.round(exactRequiredROhm), 1, POB_R_MAX_OHM);
  const resolutionOhm = ratioQOhm / ratioPOhm;

  const bothKeysClosed = batteryKeyClosed && galvKeyClosed;
  const isBalanced =
    bothKeysClosed && !outOfBoxRange && rInt === nearestNullROhm;

  let galvanometerDiv = 0;
  if (bothKeysClosed) {
    if (isBalanced) {
      galvanometerDiv = 0;
    } else {
      const diff = rInt - exactRequiredROhm;
      // Realistic Wheatstone bridge sensitivity: scales smoothly with fractional imbalance,
      // while ensuring even a 1 Ω mismatch produces a clear visible deflection (>= 0.6 div)
      const relImbalance = diff / Math.max(10, exactRequiredROhm);
      const rawDiv = relImbalance * 48;
      const signedMin = Math.sign(diff) * Math.max(0.6, Math.abs(rawDiv));
      galvanometerDiv = roundTo(clamp(signedMin, -30, 30), 1);
    }
  }

  return {
    coilId,
    ratioPOhm,
    ratioQOhm,
    rheostatROhm: rInt,
    batteryKeyClosed,
    galvKeyClosed,
    exactRequiredROhm: roundTo(exactRequiredROhm, 3),
    nearestNullROhm,
    outOfBoxRange,
    galvanometerDiv,
    isBalanced,
    resolutionOhm,
  };
}

/**
 * Validates whether the current Post Office Box balance reading can be recorded.
 * - Refuses open battery key K₁ or open galvanometer key K₂.
 * - Refuses out-of-range P:Q ratio combinations where R_null falls outside 1–11,110 Ω.
 * - Refuses R = 0 Ω (no rheostat plugs removed).
 * - Refuses unbalanced galvanometer with clear increase/decrease R guidance.
 * - Refuses mixing different unknown coils in the same observation table.
 * - Refuses duplicate readings at the exact same (P, Q) ratio setting.
 */
export function validatePobReading(
  state: PobBridgeState,
  existingReadings: PobReading[]
): PobValidation {
  if (!state.batteryKeyClosed) {
    return {
      allowed: false,
      warning:
        'Battery key K₁ is open (no bridge current). Press K₁ first and then K₂ to test galvanometer balance.',
      isDuplicate: false,
    };
  }

  if (!state.galvKeyClosed) {
    return {
      allowed: false,
      warning:
        'Galvanometer key K₂ is open. Press K₂ after K₁ so the galvanometer can detect null balance.',
      isDuplicate: false,
    };
  }

  if (state.outOfBoxRange) {
    return {
      allowed: false,
      warning: `Ratio P:Q = ${state.ratioPOhm}:${state.ratioQOhm} requires R outside the 1–11,110 Ω rheostat box range for ${POB_COILS[state.coilId].shortLabel}. Choose a ratio with P ≥ Q (such as 10:10, 100:10, or 1000:10).`,
      isDuplicate: false,
    };
  }

  if (state.rheostatROhm <= 0) {
    return {
      allowed: false,
      warning:
        'Rheostat arm R is 0 Ω (all plugs inserted). Pull out brass plugs cleanly to add resistance R and balance the galvanometer.',
      isDuplicate: false,
    };
  }

  if (!state.isBalanced) {
    const hint =
      state.rheostatROhm < state.nearestNullROhm
        ? 'increase rheostat resistance R (remove larger plugs)'
        : 'decrease rheostat resistance R (re-insert plugs firmly)';
    return {
      allowed: false,
      warning: `Galvanometer is not at null (G = ${state.galvanometerDiv > 0 ? '+' : ''}${state.galvanometerDiv.toFixed(1)} div). To reach zero deflection, ${hint} until G reads 0.0 div.`,
      isDuplicate: false,
    };
  }

  if (
    existingReadings.length > 0 &&
    existingReadings[0].coilId !== state.coilId
  ) {
    const activeCoil = POB_COILS[existingReadings[0].coilId].shortLabel;
    return {
      allowed: false,
      warning: `Table already contains readings for ${activeCoil}. Clear the observation table before testing ${POB_COILS[state.coilId].shortLabel}.`,
      isDuplicate: false,
    };
  }

  const key = makePobSettingKey(state.coilId, state.ratioPOhm, state.ratioQOhm);
  const isDuplicate = existingReadings.some(
    (r) => makePobSettingKey(r.coilId, r.ratioPOhm, r.ratioQOhm) === key
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate ratio setting refused: A reading for ${POB_COILS[state.coilId].shortLabel} at P:Q = ${state.ratioPOhm}:${state.ratioQOhm} is already recorded. Select a different P or Q ratio plug setting.`,
      isDuplicate: true,
    };
  }

  return {
    allowed: true,
    warning: null,
    isDuplicate: false,
  };
}

/**
 * Creates a recorded Post Office Box reading with exact Wheatstone formula X = R · (Q / P).
 */
export function createPobReading(
  id: string,
  index: number,
  state: PobBridgeState
): PobReading {
  const measuredXOhm = roundTo(
    (state.rheostatROhm * state.ratioQOhm) / state.ratioPOhm,
    2
  );
  return {
    id,
    index,
    coilId: state.coilId,
    ratioPOhm: state.ratioPOhm,
    ratioQOhm: state.ratioQOhm,
    ratioLabel: makePobRatioLabel(state.ratioPOhm, state.ratioQOhm),
    rheostatROhm: state.rheostatROhm,
    measuredXOhm,
  };
}

/**
 * Aggregates distinct (P, Q) ratio settings and computes mean unknown resistance X
 * and percentage error against the standard coil value.
 */
export function computePobSummary(readings: PobReading[]): PobSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      distinctCount: 0,
      coilId: null,
      meanXOhm: null,
      minXOhm: null,
      maxXOhm: null,
      standardXOhm: null,
      percentError: null,
    };
  }

  const coilId = readings[0].coilId;
  const sameCoil = readings.filter((r) => r.coilId === coilId);

  // Group by distinct (P, Q) ratio so duplicates never double-count
  const byRatio = new Map<string, PobReading[]>();
  for (const r of sameCoil) {
    const key = makePobSettingKey(r.coilId, r.ratioPOhm, r.ratioQOhm);
    const list = byRatio.get(key) ?? [];
    list.push(r);
    byRatio.set(key, list);
  }

  const distinctX = Array.from(byRatio.values()).map((grp) =>
    roundTo(
      grp.reduce((acc, r) => acc + roundTo(r.measuredXOhm, 2), 0) / grp.length,
      2
    )
  );

  const distinctCount = distinctX.length;
  const meanXOhm = roundTo(
    distinctX.reduce((acc, v) => acc + v, 0) / distinctCount,
    2
  );
  const minXOhm = roundTo(Math.min(...distinctX), 2);
  const maxXOhm = roundTo(Math.max(...distinctX), 2);
  const standardXOhm = POB_COILS[coilId].standardXOhm;
  const percentError = roundTo(
    (Math.abs(meanXOhm - standardXOhm) / standardXOhm) * 100,
    2
  );

  return {
    count: readings.length,
    distinctCount,
    coilId,
    meanXOhm,
    minXOhm,
    maxXOhm,
    standardXOhm,
    percentError,
  };
}

export function isPobResultUnlocked(summary: PobSummary): boolean {
  return (
    summary.distinctCount >= MIN_READINGS_FOR_POB && summary.meanXOhm !== null
  );
}
