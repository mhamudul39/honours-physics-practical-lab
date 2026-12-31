export type FhTubeId = 'hg' | 'ne';

export const FH_MIN_READINGS = 3;
export const FH_MIN_PEAKS = 2;

export interface FhTubeSpec {
  id: FhTubeId;
  shortName: string;
  /** Safe label shown BEFORE unlock — zero excitation-potential leakage */
  safeLabel: string;
  /** Revealed specification shown ONLY after Result unlocks */
  revealedLabel: string;
  /** True first excitation potential (V / eV) */
  acceptedExcitationV: number;
  /** Contact potential offset V_c (V) */
  contactPotentialV: number;
  /** Number of observable peaks in sweep range */
  peakCount: number;
  maxVoltageV: number;
  stepV: number;
  ovenTempLabel: string;
  retardingPotentialV: number;
  /** Tolerance window for crest/trough detection (V) */
  peakTolV: number;
  /** Peak Gaussian width σ (V) */
  peakSigmaV: number;
  glowColor: string;
}

export const FH_TUBES: Record<FhTubeId, FhTubeSpec> = {
  hg: {
    id: 'hg',
    shortName: 'Mercury (Hg) Tube',
    safeLabel: 'Franck-Hertz Tube A (Mercury Vapor, Oven 180 °C)',
    revealedLabel: 'Mercury (Hg) Vapor Tube (Accepted 6¹S₀ → 6³P₁ = 4.90 eV)',
    acceptedExcitationV: 4.9,
    contactPotentialV: 1.2,
    peakCount: 5,
    maxVoltageV: 30.0,
    stepV: 0.1,
    ovenTempLabel: '180 °C',
    retardingPotentialV: 1.5,
    peakTolV: 0.25,
    peakSigmaV: 1.15,
    glowColor: '#38bdf8',
  },
  ne: {
    id: 'ne',
    shortName: 'Neon (Ne) Tube',
    safeLabel: 'Franck-Hertz Tube B (Neon Gas, Room Temp)',
    revealedLabel: 'Neon (Ne) Gas Tube (Accepted 2p⁶ → 2p⁵3p = 18.70 eV)',
    acceptedExcitationV: 18.7,
    contactPotentialV: 0.9,
    peakCount: 3,
    maxVoltageV: 65.0,
    stepV: 0.2,
    ovenTempLabel: '25 °C (Ambient)',
    retardingPotentialV: 2.0,
    peakTolV: 0.85,
    peakSigmaV: 4.2,
    glowColor: '#fb923c',
  },
};

export const FH_TUBE_LIST: FhTubeSpec[] = [FH_TUBES.hg, FH_TUBES.ne];

export type FhFeatureTag = 'peak' | 'dip' | 'sweep';

export interface FhLiveInput {
  powerOn: boolean;
  tubeId: FhTubeId;
  acceleratingVoltageV: number;
}

export interface FhLiveState {
  powerOn: boolean;
  tubeId: FhTubeId;
  acceleratingVoltageV: number;
  collectorCurrentNa: number;
  feature: FhFeatureTag;
  trendLabel: string;
  isValidInput: boolean;
  statusText: string;
}

export interface FhReading {
  id: string;
  tubeId: FhTubeId;
  acceleratingVoltageV: number;
  collectorCurrentNa: number;
  feature: FhFeatureTag;
}

export interface FhPeakSpacing {
  fromV: number;
  toV: number;
  deltaV: number;
}

export interface FhValidation {
  ok: boolean;
  reason: string | null;
}

export interface FhSummary {
  totalReadings: number;
  sortedReadings: FhReading[];
  recordedTubeId: FhTubeId | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  detectedPeaks: FhReading[];
  detectedDips: FhReading[];
  spacings: FhPeakSpacing[];
  meanExcitationV: number | null;
  acceptedExcitationV: number;
  errorPct: number | null;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

function truePeakVoltages(spec: FhTubeSpec): number[] {
  const peaks: number[] = [];
  for (let k = 1; k <= spec.peakCount; k++) {
    // Tiny deterministic ±0.03 V contact/thermal scatter
    const scatter = 0.03 * Math.sin(k * 2.1);
    peaks.push(roundTo(spec.contactPotentialV + k * spec.acceptedExcitationV + scatter, 2));
  }
  return peaks;
}

/** Smooth continuous physical collector current I_c(V) in nA */
export function evaluateFhCurrentNa(tubeId: FhTubeId, voltageV: number): number {
  const spec = FH_TUBES[tubeId];
  if (voltageV <= 0.1) return 0;
  const peaks = truePeakVoltages(spec);
  // Gradual space-charge baseline rising with V^1.1
  const vNorm = voltageV / spec.maxVoltageV;
  const baseline = 0.8 + 14.0 * Math.pow(vNorm, 1.35);

  let lobeSum = 0;
  peaks.forEach((vp, idx) => {
    const amp = 14 + idx * 12.5;
    const dist = (voltageV - vp) / spec.peakSigmaV;
    lobeSum += amp * Math.exp(-0.5 * dist * dist);
  });

  // Taper to 0 smoothly below contact potential
  const turnOn = 1 / (1 + Math.exp(-(voltageV - (spec.contactPotentialV + 0.6)) / (spec.peakSigmaV * 0.45)));
  return roundTo(Math.max(0, (baseline + lobeSum) * turnOn), 2);
}

export function computeFhLiveState(input: FhLiveInput): FhLiveState {
  const spec = FH_TUBES[input.tubeId];
  const v = roundTo(input.acceleratingVoltageV, 1);
  const isValidInput = Number.isFinite(v) && v >= 0 && v <= spec.maxVoltageV;

  if (!input.powerOn) {
    return {
      powerOn: false,
      tubeId: input.tubeId,
      acceleratingVoltageV: v,
      collectorCurrentNa: 0,
      feature: 'sweep',
      trendLabel: 'Power OFF',
      isValidInput,
      statusText:
        'Heater oven and accelerating DC supply are OFF. Switch Power ON to sweep accelerating voltage V.',
    };
  }

  if (!isValidInput) {
    return {
      powerOn: true,
      tubeId: input.tubeId,
      acceleratingVoltageV: v,
      collectorCurrentNa: 0,
      feature: 'sweep',
      trendLabel: 'Out of range',
      isValidInput: false,
      statusText: `Set accelerating voltage V within 0.0–${spec.maxVoltageV.toFixed(1)} V.`,
    };
  }

  const iCurr = evaluateFhCurrentNa(input.tubeId, v);
  const dv = spec.stepV * 2;
  const iLeft = evaluateFhCurrentNa(input.tubeId, Math.max(0, v - dv));
  const iRight = evaluateFhCurrentNa(input.tubeId, Math.min(spec.maxVoltageV, v + dv));

  // Also check wider neighborhood (±peakTolV) so slightly off-exact-crest/trough steps still register
  const wideDv = Math.max(dv, spec.peakTolV * 1.6);
  const iWideLeft = evaluateFhCurrentNa(input.tubeId, Math.max(0, v - wideDv));
  const iWideRight = evaluateFhCurrentNa(input.tubeId, Math.min(spec.maxVoltageV, v + wideDv));

  let feature: FhFeatureTag = 'sweep';
  let trendLabel = 'Sweeping';

  // Detect local maximum / minimum purely from observable collector current curve shape
  const isStrictPeak = v > spec.contactPotentialV + 1.0 && iCurr >= iLeft && iCurr >= iRight && iCurr > 6;
  const isNearPeak =
    v > spec.contactPotentialV + 1.0 &&
    iCurr > iWideLeft + 0.25 &&
    iCurr > iWideRight + 0.25 &&
    iCurr > 6;
  const isStrictDip =
    v > spec.contactPotentialV + spec.acceptedExcitationV * 0.8 &&
    iCurr <= iLeft &&
    iCurr <= iRight &&
    v < spec.maxVoltageV - dv;
  const isNearDip =
    v > spec.contactPotentialV + spec.acceptedExcitationV * 0.8 &&
    iCurr < iWideLeft - 0.25 &&
    iCurr < iWideRight - 0.25 &&
    v < spec.maxVoltageV - wideDv;

  if (isStrictPeak || isNearPeak) {
    feature = 'peak';
    trendLabel = 'Local Peak ▲';
  } else if (isStrictDip || isNearDip) {
    feature = 'dip';
    trendLabel = 'Local Dip ▼';
  } else if (iRight > iLeft + 0.15) {
    trendLabel = 'Current Rising ↑';
  } else if (iRight < iLeft - 0.15) {
    trendLabel = 'Current Falling ↓';
  } else {
    trendLabel = 'Near Inflection';
  }

  return {
    powerOn: true,
    tubeId: input.tubeId,
    acceleratingVoltageV: v,
    collectorCurrentNa: iCurr,
    feature,
    trendLabel,
    isValidInput: true,
    statusText: `V = ${v.toFixed(1)} V → Collector Current I = ${iCurr.toFixed(2)} nA (${trendLabel}). Record peaks and dips across the sweep.`,
  };
}

export function validateFhReading(live: FhLiveState, existing: FhReading[]): FhValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the Franck-Hertz tube heater and accelerating supply ON before recording.',
    };
  }
  if (!live.isValidInput) {
    return { ok: false, reason: 'Accelerating voltage is out of range.' };
  }
  if (existing.length > 0 && existing[0].tubeId !== live.tubeId) {
    return {
      ok: false,
      reason: 'Franck-Hertz tube changed after recording. Restore the recorded tube or clear the table first.',
    };
  }
  const dup = existing.some((r) => Math.abs(r.acceleratingVoltageV - live.acceleratingVoltageV) < 0.08);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading for V = ${live.acceleratingVoltageV.toFixed(1)} V. Move to a different accelerating voltage.`,
    };
  }
  return { ok: true, reason: null };
}

export function createFhReading(live: FhLiveState): FhReading {
  return {
    id: `fh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tubeId: live.tubeId,
    acceleratingVoltageV: roundTo(live.acceleratingVoltageV, 1),
    collectorCurrentNa: roundTo(live.collectorCurrentNa, 2),
    feature: live.feature,
  };
}

function extractDistinctPeaks(sorted: FhReading[], spec: FhTubeSpec): FhReading[] {
  // 1. Collect readings tagged as peak OR strict local maxima among recorded points
  const candidates: FhReading[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const r = sorted[i];
    const prev = sorted[i - 1];
    const next = sorted[i + 1];
    const isRecordedLocalMax =
      prev !== undefined &&
      next !== undefined &&
      r.collectorCurrentNa > prev.collectorCurrentNa &&
      r.collectorCurrentNa > next.collectorCurrentNa;
    if (r.feature === 'peak' || isRecordedLocalMax) {
      candidates.push(r);
    }
  }

  // 2. Cluster candidates within 0.45 * acceptedExcitationV so near-duplicate peak points merge to highest I
  const minSep = spec.acceptedExcitationV * 0.45;
  const merged: FhReading[] = [];
  for (const cand of candidates) {
    const last = merged[merged.length - 1];
    if (last && cand.acceleratingVoltageV - last.acceleratingVoltageV < minSep) {
      if (cand.collectorCurrentNa > last.collectorCurrentNa) {
        merged[merged.length - 1] = cand;
      }
    } else {
      merged.push(cand);
    }
  }
  return merged;
}

function extractDistinctDips(sorted: FhReading[], spec: FhTubeSpec, peakIds: Set<string>): FhReading[] {
  const candidates: FhReading[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const r = sorted[i];
    if (peakIds.has(r.id)) continue;
    const prev = sorted[i - 1];
    const next = sorted[i + 1];
    const isRecordedLocalMin =
      prev !== undefined &&
      next !== undefined &&
      r.collectorCurrentNa < prev.collectorCurrentNa &&
      r.collectorCurrentNa < next.collectorCurrentNa;
    if (r.feature === 'dip' || isRecordedLocalMin) {
      candidates.push(r);
    }
  }

  const minSep = spec.acceptedExcitationV * 0.45;
  const merged: FhReading[] = [];
  for (const cand of candidates) {
    const last = merged[merged.length - 1];
    if (last && cand.acceleratingVoltageV - last.acceleratingVoltageV < minSep) {
      if (cand.collectorCurrentNa < last.collectorCurrentNa) {
        merged[merged.length - 1] = cand;
      }
    } else {
      merged.push(cand);
    }
  }
  return merged;
}

export function computeFhSummary(readings: FhReading[], activeTubeId: FhTubeId): FhSummary {
  const recordedTubeId = readings.length > 0 ? readings[0].tubeId : null;
  const setupMismatch = recordedTubeId !== null && recordedTubeId !== activeTubeId;
  const mismatchDetail = setupMismatch
    ? `Recorded readings used ${FH_TUBES[recordedTubeId!].safeLabel}.`
    : null;

  const spec = FH_TUBES[recordedTubeId ?? activeTubeId];
  const sortedReadings = [...readings].sort((a, b) => a.acceleratingVoltageV - b.acceleratingVoltageV);
  const detectedPeaks = extractDistinctPeaks(sortedReadings, spec);
  const peakIds = new Set(detectedPeaks.map((p) => p.id));
  const detectedDips = extractDistinctDips(sortedReadings, spec, peakIds);

  const spacings: FhPeakSpacing[] = [];
  for (let i = 0; i < detectedPeaks.length - 1; i++) {
    const fromV = detectedPeaks[i].acceleratingVoltageV;
    const toV = detectedPeaks[i + 1].acceleratingVoltageV;
    spacings.push({
      fromV,
      toV,
      deltaV: roundTo(toV - fromV, 2),
    });
  }

  let meanExcitationV: number | null = null;
  let errorPct: number | null = null;
  if (sortedReadings.length >= FH_MIN_READINGS && spacings.length >= 1) {
    const avg = spacings.reduce((s, sp) => s + sp.deltaV, 0) / spacings.length;
    meanExcitationV = roundTo(avg, 2);
    errorPct = roundTo(
      (Math.abs(meanExcitationV - spec.acceptedExcitationV) / spec.acceptedExcitationV) * 100,
      2
    );
  }

  let unlockReason: string | null = null;
  if (sortedReadings.length < FH_MIN_READINGS || detectedPeaks.length < FH_MIN_PEAKS) {
    unlockReason = `Record at least ${FH_MIN_READINGS} distinct voltage readings including at least ${FH_MIN_PEAKS} successive current peaks (current: ${sortedReadings.length}/${FH_MIN_READINGS} points, ${detectedPeaks.length}/${FH_MIN_PEAKS} peaks) to measure peak spacing ΔV.`;
  }

  const isUnlocked = unlockReason === null && meanExcitationV !== null;

  return {
    totalReadings: readings.length,
    sortedReadings,
    recordedTubeId,
    setupMismatch,
    mismatchDetail,
    detectedPeaks,
    detectedDips,
    spacings,
    meanExcitationV,
    acceptedExcitationV: spec.acceptedExcitationV,
    errorPct,
    isUnlocked,
    unlockReason,
  };
}
