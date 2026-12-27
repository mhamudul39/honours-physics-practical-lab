export type GmTubeId = 'gm-tube-a' | 'gm-tube-b';
export type GmReadingKind = 'source' | 'background';
export type GmRegion =
  | 'Below Starting Voltage'
  | 'Threshold Knee'
  | 'Geiger Plateau'
  | 'Continuous Discharge';

export interface GmTubeSpec {
  id: GmTubeId;
  shortName: string;
  /** Label shown BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Label revealed ONLY after Result unlocks */
  revealedLabel: string;
  /** Starting voltage V_s (V) where counts first register */
  vStartV: number;
  /** Plateau lower knee V_1 (V) */
  vPlateauStartV: number;
  /** Plateau upper knee V_2 (V) */
  vPlateauEndV: number;
  /** True net count rate at plateau midpoint (counts/min) */
  plateauMidRateCpm: number;
  /** True plateau slope (% per 100 V) */
  slopePctPer100V: number;
  /** True background count rate on plateau (counts/min) */
  bgRateCpm: number;
  /** Suggested voltage presets spanning below start, threshold, plateau, and breakdown */
  voltagePresets: readonly number[];
}

export const GM_TUBES: Record<GmTubeId, GmTubeSpec> = {
  'gm-tube-a': {
    id: 'gm-tube-a',
    shortName: 'GM Tube A (Cs-137)',
    safeLabel: 'GM Tube A (Halogen-Quenched) + Cs-137 Source',
    revealedLabel:
      'GM Tube A + Cs-137 (V_start ≈ 340 V, Plateau 380–580 V, Length 200 V, V_op = 480 V, Slope ≈ 3.2%/100 V)',
    vStartV: 340,
    vPlateauStartV: 380,
    vPlateauEndV: 580,
    plateauMidRateCpm: 1220,
    slopePctPer100V: 3.2,
    bgRateCpm: 24,
    voltagePresets: [300, 320, 340, 360, 380, 420, 460, 500, 540, 580, 600, 620],
  },
  'gm-tube-b': {
    id: 'gm-tube-b',
    shortName: 'GM Tube B (Sr-90)',
    safeLabel: 'GM Tube B (End-Window) + Sr-90 Beta Source',
    revealedLabel:
      'GM Tube B + Sr-90 (V_start ≈ 380 V, Plateau 420–620 V, Length 200 V, V_op = 520 V, Slope ≈ 2.8%/100 V)',
    vStartV: 380,
    vPlateauStartV: 420,
    vPlateauEndV: 620,
    plateauMidRateCpm: 1500,
    slopePctPer100V: 2.8,
    bgRateCpm: 28,
    voltagePresets: [340, 360, 380, 400, 420, 460, 500, 540, 580, 620, 640, 660],
  },
};

export const GM_TUBE_LIST: GmTubeSpec[] = [GM_TUBES['gm-tube-a'], GM_TUBES['gm-tube-b']];
export const GM_GATE_TIME_OPTIONS = [30, 60] as const;
export const GM_MIN_PLATEAU_POINTS = 3;
export const GM_MIN_PLATEAU_SPAN_V = 80;

export interface GmLiveInput {
  hvOn: boolean;
  tubeId: GmTubeId;
  sourceIn: boolean;
  voltageV: number;
  gateTimeS: number;
}

export interface GmLiveState {
  hvOn: boolean;
  tubeId: GmTubeId;
  sourceIn: boolean;
  voltageV: number;
  gateTimeS: number;
  counts: number;
  totalRateCpm: number;
  region: GmRegion;
  isValidInput: boolean;
  statusText: string;
}

export interface GmReading {
  id: string;
  kind: GmReadingKind;
  tubeId: GmTubeId;
  voltageV: number;
  gateTimeS: number;
  counts: number;
  /** Frozen total count rate = round((counts / gateTimeS) * 60, 1) */
  totalRateCpm: number;
}

export interface GmValidation {
  ok: boolean;
  reason: string | null;
}

export interface GmSourceRowComputed {
  id: string;
  voltageV: number;
  counts: number;
  gateTimeS: number;
  totalRateCpm: number;
  bgRateCpm: number;
  netRateCpm: number;
}

export interface GmSummary {
  totalReadings: number;
  backgroundReadings: GmReading[];
  sourceReadings: GmSourceRowComputed[];
  recordedTubeId: GmTubeId | null;
  recordedGateTimeS: number | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  /** Mean background rate (cpm) from recorded background readings */
  meanBgRateCpm: number | null;
  /** Measured starting voltage V_s (first voltage with net count rate > 0) */
  measuredVStartV: number | null;
  /** Detected plateau lower & upper voltages and their exact net count rates */
  plateauStartV: number | null;
  plateauEndV: number | null;
  plateauStartNetRateCpm: number | null;
  plateauEndNetRateCpm: number | null;
  plateauPointCount: number;
  /** Measured plateau length L = V_2 - V_1 (V) */
  plateauLengthV: number | null;
  /** Measured plateau slope (% per 100 V) reproduced strictly from displayed R_1, R_2, V_1, V_2 */
  plateauSlopePctPer100V: number | null;
  /** Recommended operating voltage V_op = (V_1 + V_2) / 2 */
  operatingVoltageV: number | null;
  /** Nominal reference values (for percentage error AFTER unlock) */
  truePlateauLengthV: number;
  trueSlopePctPer100V: number;
  trueOperatingVoltageV: number;
  lengthErrorPct: number | null;
  slopeErrorPct: number | null;
  vopErrorPct: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

/**
 * Deterministic GM tube physical response returning true total count rate (cpm)
 * and operating region for a given applied EHT voltage and source presence.
 */
export function computeGmTrueRateCpm(
  tube: GmTubeSpec,
  voltageV: number,
  sourceIn: boolean
): { rateCpm: number; region: GmRegion } {
  if (voltageV < tube.vStartV) {
    return { rateCpm: 0, region: 'Below Starting Voltage' };
  }

  const vMid = (tube.vPlateauStartV + tube.vPlateauEndV) / 2;

  // Threshold knee rise between vStartV and vPlateauStartV
  if (voltageV < tube.vPlateauStartV) {
    const frac = (voltageV - tube.vStartV) / Math.max(1, tube.vPlateauStartV - tube.vStartV);
    const kneeFactor = 0.04 + 0.96 * Math.pow(frac, 1.35);
    const plateauStartNet =
      tube.plateauMidRateCpm *
      (1 + (tube.slopePctPer100V / 100) * ((tube.vPlateauStartV - vMid) / 100));
    const bgAtKnee = tube.bgRateCpm * (0.2 + 0.8 * frac);
    const total = sourceIn ? plateauStartNet * kneeFactor + bgAtKnee : bgAtKnee;
    return { rateCpm: total, region: 'Threshold Knee' };
  }

  // Geiger Plateau region [vPlateauStartV, vPlateauEndV]
  if (voltageV <= tube.vPlateauEndV) {
    const delta100 = (voltageV - vMid) / 100;
    const slopeFactor = 1 + (tube.slopePctPer100V / 100) * delta100;
    // Tiny deterministic micro-variation (<= 0.25%) for realistic lab scatter
    const microScatter = 1 + 0.002 * Math.sin(voltageV * 0.13);
    const netRate = tube.plateauMidRateCpm * slopeFactor * microScatter;
    const bgRate = tube.bgRateCpm * slopeFactor;
    return {
      rateCpm: sourceIn ? netRate + bgRate : bgRate,
      region: 'Geiger Plateau',
    };
  }

  // Continuous discharge breakdown above vPlateauEndV
  const excessV = voltageV - tube.vPlateauEndV;
  const plateauEndNet =
    tube.plateauMidRateCpm *
    (1 + (tube.slopePctPer100V / 100) * ((tube.vPlateauEndV - vMid) / 100));
  const dischargeSurge = plateauEndNet * (0.006 * excessV + 0.00055 * excessV * excessV);
  const bgSurge = tube.bgRateCpm * (1 + 0.02 * excessV);
  return {
    rateCpm: sourceIn ? plateauEndNet + dischargeSurge + bgSurge : bgSurge,
    region: 'Continuous Discharge',
  };
}

export function computeGmLiveState(input: GmLiveInput): GmLiveState {
  const tube = GM_TUBES[input.tubeId];
  const isValidInput =
    Number.isFinite(input.voltageV) &&
    input.voltageV >= 250 &&
    input.voltageV <= 700 &&
    Number.isFinite(input.gateTimeS) &&
    input.gateTimeS >= 10 &&
    input.gateTimeS <= 300;

  if (!input.hvOn) {
    return {
      hvOn: false,
      tubeId: input.tubeId,
      sourceIn: input.sourceIn,
      voltageV: input.voltageV,
      gateTimeS: input.gateTimeS,
      counts: 0,
      totalRateCpm: 0,
      region: 'Below Starting Voltage',
      isValidInput,
      statusText: 'High Voltage (EHT) supply is OFF. Switch EHT ON to measure counts.',
    };
  }

  if (!isValidInput) {
    return {
      hvOn: true,
      tubeId: input.tubeId,
      sourceIn: input.sourceIn,
      voltageV: input.voltageV,
      gateTimeS: input.gateTimeS,
      counts: 0,
      totalRateCpm: 0,
      region: 'Below Starting Voltage',
      isValidInput: false,
      statusText: 'Applied EHT voltage or gate time is out of range.',
    };
  }

  const { rateCpm, region } = computeGmTrueRateCpm(tube, input.voltageV, input.sourceIn);
  const counts = Math.max(0, Math.round((rateCpm * input.gateTimeS) / 60));
  const totalRateCpm = roundTo((counts / input.gateTimeS) * 60, 1);

  const statusText = input.sourceIn
    ? `Source IN · V = ${input.voltageV} V · Scaler counted ${counts} pulses in ${input.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`
    : `Source OUT (Background) · V = ${input.voltageV} V · Scaler counted ${counts} pulses in ${input.gateTimeS} s (${totalRateCpm.toFixed(1)} cpm).`;

  return {
    hvOn: true,
    tubeId: input.tubeId,
    sourceIn: input.sourceIn,
    voltageV: input.voltageV,
    gateTimeS: input.gateTimeS,
    counts,
    totalRateCpm,
    region,
    isValidInput: true,
    statusText,
  };
}

export function validateGmReading(live: GmLiveState, existing: GmReading[]): GmValidation {
  if (!live.hvOn) {
    return { ok: false, reason: 'Switch the High Voltage (EHT) supply ON before recording counts.' };
  }
  if (!live.isValidInput) {
    return { ok: false, reason: 'EHT voltage or counting time is out of range.' };
  }
  if (existing.length > 0) {
    const first = existing[0];
    if (first.tubeId !== live.tubeId || first.gateTimeS !== live.gateTimeS) {
      return {
        ok: false,
        reason:
          'GM tube or counting time changed after recording. Restore the recorded setup or clear the table first.',
      };
    }
  }

  const kind: GmReadingKind = live.sourceIn ? 'source' : 'background';

  if (kind === 'background' && live.counts <= 0) {
    return {
      ok: false,
      reason:
        'Background count is 0 below the starting voltage. Raise EHT into the active counting region (e.g., 460–500 V) before recording background.',
    };
  }

  const duplicate = existing.some(
    (r) => r.kind === kind && Math.abs(r.voltageV - live.voltageV) < 1
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate ${kind === 'source' ? 'Source' : 'Background'} reading at V = ${live.voltageV} V. Choose a distinct EHT voltage.`,
    };
  }

  return { ok: true, reason: null };
}

export function createGmReading(live: GmLiveState): GmReading {
  const totalRateCpm = roundTo((live.counts / live.gateTimeS) * 60, 1);
  return {
    id: `gm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: live.sourceIn ? 'source' : 'background',
    tubeId: live.tubeId,
    voltageV: live.voltageV,
    gateTimeS: live.gateTimeS,
    counts: live.counts,
    totalRateCpm,
  };
}

/**
 * Finds the longest contiguous Geiger plateau segment among sorted active source readings.
 * Uses local adjacent slope (% per 100 V) threshold [-12%, +15%] to exclude the steep threshold
 * knee and the rapid continuous-discharge breakdown region.
 */
function detectPlateauSegment(rows: GmSourceRowComputed[]): GmSourceRowComputed[] {
  const active = rows.filter((r) => r.netRateCpm > 50);
  if (active.length < GM_MIN_PLATEAU_POINTS) return [];

  // Reference upper count level (ignore near-threshold low points < 45% of median active top half)
  const sortedRates = [...active].map((r) => r.netRateCpm).sort((a, b) => a - b);
  const medianRate = sortedRates[Math.floor(sortedRates.length / 2)];
  const minCandidateRate = medianRate * 0.55;

  let bestRun: GmSourceRowComputed[] = [];

  for (let start = 0; start < active.length; start++) {
    if (active[start].netRateCpm < minCandidateRate) continue;
    const run: GmSourceRowComputed[] = [active[start]];
    for (let j = start + 1; j < active.length; j++) {
      const prev = run[run.length - 1];
      const curr = active[j];
      const dv = curr.voltageV - prev.voltageV;
      if (dv <= 0) continue;
      const avgR = (prev.netRateCpm + curr.netRateCpm) / 2;
      if (avgR <= 0) break;
      const localSlopePct100 = ((curr.netRateCpm - prev.netRateCpm) / avgR) * (100 / dv) * 100;
      if (localSlopePct100 >= -12 && localSlopePct100 <= 15) {
        run.push(curr);
      } else {
        break;
      }
    }
    const runSpan = run[run.length - 1].voltageV - run[0].voltageV;
    const bestSpan = bestRun.length > 0 ? bestRun[bestRun.length - 1].voltageV - bestRun[0].voltageV : -1;
    if (
      run.length >= GM_MIN_PLATEAU_POINTS &&
      (runSpan > bestSpan || (runSpan === bestSpan && run.length > bestRun.length))
    ) {
      bestRun = run;
    }
  }

  return bestRun;
}

export function computeGmSummary(
  readings: GmReading[],
  activeTubeId: GmTubeId,
  activeGateTimeS: number
): GmSummary {
  const recordedTubeId = readings.length > 0 ? readings[0].tubeId : null;
  const recordedGateTimeS = readings.length > 0 ? readings[0].gateTimeS : null;

  const tubeMismatch = recordedTubeId !== null && recordedTubeId !== activeTubeId;
  const timeMismatch = recordedGateTimeS !== null && recordedGateTimeS !== activeGateTimeS;
  const setupMismatch = tubeMismatch || timeMismatch;

  let mismatchDetail: string | null = null;
  if (tubeMismatch && timeMismatch) {
    mismatchDetail = `Recorded setup used ${GM_TUBES[recordedTubeId!].safeLabel} with t = ${recordedGateTimeS} s.`;
  } else if (tubeMismatch) {
    mismatchDetail = `Recorded setup used ${GM_TUBES[recordedTubeId!].safeLabel}.`;
  } else if (timeMismatch) {
    mismatchDetail = `Recorded setup used counting time t = ${recordedGateTimeS} s.`;
  }

  const tube = GM_TUBES[recordedTubeId ?? activeTubeId];
  const backgroundReadings = readings.filter((r) => r.kind === 'background');
  const rawSource = readings
    .filter((r) => r.kind === 'source')
    .sort((a, b) => a.voltageV - b.voltageV);

  const meanBgRateCpm =
    backgroundReadings.length > 0
      ? roundTo(
          backgroundReadings.reduce((s, r) => s + r.totalRateCpm, 0) / backgroundReadings.length,
          1
        )
      : null;

  const bgSubtract = meanBgRateCpm ?? 0;

  const sourceReadings: GmSourceRowComputed[] = rawSource.map((r) => ({
    id: r.id,
    voltageV: r.voltageV,
    counts: r.counts,
    gateTimeS: r.gateTimeS,
    totalRateCpm: r.totalRateCpm,
    bgRateCpm: bgSubtract,
    netRateCpm: roundTo(Math.max(0, r.totalRateCpm - bgSubtract), 1),
  }));

  const firstActive = sourceReadings.find((r) => r.netRateCpm > 0);
  const measuredVStartV = firstActive ? firstActive.voltageV : null;

  const plateauRun = detectPlateauSegment(sourceReadings);
  let plateauStartV: number | null = null;
  let plateauEndV: number | null = null;
  let plateauStartNetRateCpm: number | null = null;
  let plateauEndNetRateCpm: number | null = null;
  let plateauLengthV: number | null = null;
  let plateauSlopePctPer100V: number | null = null;
  let operatingVoltageV: number | null = null;

  if (plateauRun.length >= GM_MIN_PLATEAU_POINTS) {
    const first = plateauRun[0];
    const last = plateauRun[plateauRun.length - 1];
    const span = last.voltageV - first.voltageV;
    if (span >= GM_MIN_PLATEAU_SPAN_V) {
      plateauStartV = first.voltageV;
      plateauEndV = last.voltageV;
      plateauStartNetRateCpm = first.netRateCpm;
      plateauEndNetRateCpm = last.netRateCpm;
      plateauLengthV = span;
      const rAvg = (first.netRateCpm + last.netRateCpm) / 2;
      plateauSlopePctPer100V =
        rAvg > 0
          ? roundTo(((last.netRateCpm - first.netRateCpm) / rAvg) * (100 / span) * 100, 2)
          : null;
      operatingVoltageV = roundTo((first.voltageV + last.voltageV) / 2, 1);
    }
  }

  const truePlateauLengthV = tube.vPlateauEndV - tube.vPlateauStartV;
  const trueSlopePctPer100V = tube.slopePctPer100V;
  const trueOperatingVoltageV = (tube.vPlateauStartV + tube.vPlateauEndV) / 2;

  const lengthErrorPct =
    plateauLengthV !== null
      ? roundTo((Math.abs(plateauLengthV - truePlateauLengthV) / truePlateauLengthV) * 100, 2)
      : null;
  const slopeErrorPct =
    plateauSlopePctPer100V !== null
      ? roundTo(
          (Math.abs(plateauSlopePctPer100V - trueSlopePctPer100V) / trueSlopePctPer100V) * 100,
          2
        )
      : null;
  const vopErrorPct =
    operatingVoltageV !== null
      ? roundTo(
          (Math.abs(operatingVoltageV - trueOperatingVoltageV) / trueOperatingVoltageV) * 100,
          2
        )
      : null;

  let unlockReason: string | null = null;
  if (setupMismatch) {
    unlockReason =
      'GM tube or counting time changed after recording. Restore the recorded setup or clear the table to unlock results.';
  } else if (backgroundReadings.length === 0) {
    unlockReason =
      'Record at least 1 Background count (Source OUT at an active EHT voltage) so net count rate can be computed.';
  } else if (sourceReadings.length < GM_MIN_PLATEAU_POINTS) {
    unlockReason = `Record at least ${GM_MIN_PLATEAU_POINTS} distinct Source IN voltage readings across the plateau region.`;
  } else if (plateauLengthV === null || operatingVoltageV === null || plateauSlopePctPer100V === null) {
    unlockReason = `Record at least ${GM_MIN_PLATEAU_POINTS} distinct Source IN readings spanning at least ${GM_MIN_PLATEAU_SPAN_V} V along the flat Geiger plateau to determine plateau length, slope, and operating voltage.`;
  }

  const isUnlocked =
    unlockReason === null &&
    plateauLengthV !== null &&
    plateauSlopePctPer100V !== null &&
    operatingVoltageV !== null;

  return {
    totalReadings: readings.length,
    backgroundReadings,
    sourceReadings,
    recordedTubeId,
    recordedGateTimeS,
    setupMismatch,
    mismatchDetail,
    meanBgRateCpm,
    measuredVStartV,
    plateauStartV,
    plateauEndV,
    plateauStartNetRateCpm,
    plateauEndNetRateCpm,
    plateauPointCount: plateauRun.length,
    plateauLengthV,
    plateauSlopePctPer100V,
    operatingVoltageV,
    truePlateauLengthV,
    trueSlopePctPer100V,
    trueOperatingVoltageV,
    lengthErrorPct,
    slopeErrorPct,
    vopErrorPct,
    isUnlocked,
    unlockReason,
  };
}
