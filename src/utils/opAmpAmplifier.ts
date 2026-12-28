/**
 * Pure analog electronics physics & regression analysis for
 * Op-Amp (IC 741) Inverting and Non-Inverting Voltage Amplifier.
 *
 * Inverting Configuration:
 *   A_v(theory) = -Rf / R1   (phase shift = 180°, inverted)
 *
 * Non-Inverting Configuration:
 *   A_v(theory) = 1 + Rf / R1   (phase shift = 0°, in-phase)
 *
 * Saturation rail limit on ±15 V dual DC supply: ±13.5 V peak.
 */

export type OpAmpAmpMode = 'inverting' | 'non-inverting';

export interface OpAmpAmpModeSpec {
  id: OpAmpAmpMode;
  label: string;
  shortName: string;
  formula: string;
  phaseDeg: 180 | 0;
  phaseText: string;
}

export const OPAMP_R1_OPTIONS = [1.0, 2.0] as const; // kΩ
export type OpAmpR1Kohm = (typeof OPAMP_R1_OPTIONS)[number];

export const OPAMP_RF_PRESETS = [1.0, 2.0, 3.3, 4.7, 6.8, 10.0] as const; // kΩ
export const OPAMP_SUPPLY_V = 15.0; // ±15 V dual supply
export const OPAMP_VSAT_V = 13.5; // Linear output swing limit
export const OPAMP_AOL = 200000; // Typical IC 741 open-loop DC gain
export const OPAMP_MIN_READINGS = 3;

export const OPAMP_AMP_MODES: Record<OpAmpAmpMode, OpAmpAmpModeSpec> = {
  inverting: {
    id: 'inverting',
    label: 'Inverting Amplifier (A_v = −R_f / R₁ · 180° Phase Inversion)',
    shortName: 'Inverting',
    formula: 'A_v = V_out / V_in = −R_f / R₁  (φ = 180°)',
    phaseDeg: 180,
    phaseText: '180° (Inverted)',
  },
  'non-inverting': {
    id: 'non-inverting',
    label: 'Non-Inverting Amplifier (A_v = 1 + R_f / R₁ · 0° In-Phase)',
    shortName: 'Non-Inverting',
    formula: 'A_v = V_out / V_in = 1 + R_f / R₁  (φ = 0°)',
    phaseDeg: 0,
    phaseText: '0° (In-Phase)',
  },
};

export const OPAMP_AMP_MODE_LIST: OpAmpAmpModeSpec[] = [
  OPAMP_AMP_MODES.inverting,
  OPAMP_AMP_MODES['non-inverting'],
];

export interface OpAmpAmpLiveParams {
  powerOn: boolean;
  mode: OpAmpAmpMode;
  r1Kohm: OpAmpR1Kohm;
  rfKohm: number;
  vInPeak: number; // V peak (0.20..2.00)
}

export interface OpAmpAmpLiveState {
  powerOn: boolean;
  mode: OpAmpAmpMode;
  r1Kohm: OpAmpR1Kohm;
  rfKohm: number;
  ratio: number; // Rf / R1
  vInPeak: number;
  vOutSigned: number; // signed peak voltage (+ or -)
  vOutMag: number;
  measuredGainSigned: number; // exactly vOutSigned / vInPeak
  measuredGainMag: number;
  theoreticalGainSigned: number;
  theoreticalGainMag: number;
  phaseDeg: 180 | 0;
  isSaturated: boolean;
  statusText: string;
}

export interface OpAmpAmpReading {
  id: string;
  mode: OpAmpAmpMode;
  r1Kohm: OpAmpR1Kohm;
  rfKohm: number;
  ratio: number;
  vInPeak: number;
  vOutSigned: number;
  measuredGainSigned: number;
  measuredGainMag: number;
  theoreticalGainSigned: number;
  theoreticalGainMag: number;
  errorPct: number;
  phaseDeg: 180 | 0;
}

export interface OpAmpAmpValidation {
  ok: boolean;
  reason: string | null;
}

export interface ModeRegressionStats {
  count: number;
  slope: number | null;
  intercept: number | null;
  rSquared: number | null;
  meanErrorPct: number;
}

export interface OpAmpAmpSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: OpAmpAmpReading[];
  invertingReadings: OpAmpAmpReading[];
  nonInvertingReadings: OpAmpAmpReading[];
  recordedR1Kohm: OpAmpR1Kohm | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  meanErrorPct: number | null;
  invertingStats: ModeRegressionStats | null;
  nonInvertingStats: ModeRegressionStats | null;
  phaseInversionObserved: boolean;
  nonInvertingPhaseObserved: boolean;
}

export function theoreticalOpAmpGain(mode: OpAmpAmpMode, ratio: number): number {
  return mode === 'inverting' ? -ratio : 1 + ratio;
}

export function computeOpAmpAmpLiveState(params: OpAmpAmpLiveParams): OpAmpAmpLiveState {
  const { powerOn, mode, r1Kohm } = params;
  const rfKohm = Number(Math.max(0.5, Math.min(12.0, params.rfKohm)).toFixed(2));
  const vInPeak = Number(Math.max(0.1, Math.min(3.0, params.vInPeak)).toFixed(2));
  const ratio = Number((rfKohm / r1Kohm).toFixed(4));
  const theoreticalGainSigned = Number(theoreticalOpAmpGain(mode, ratio).toFixed(4));
  const theoreticalGainMag = Math.abs(theoreticalGainSigned);
  const phaseDeg: 180 | 0 = mode === 'inverting' ? 180 : 0;

  if (!powerOn) {
    return {
      powerOn: false,
      mode,
      r1Kohm,
      rfKohm,
      ratio,
      vInPeak,
      vOutSigned: 0,
      vOutMag: 0,
      measuredGainSigned: 0,
      measuredGainMag: 0,
      theoreticalGainSigned,
      theoreticalGainMag,
      phaseDeg,
      isSaturated: false,
      statusText: 'Power OFF — switch ±15 V dual DC supply ON to energize IC 741.',
    };
  }

  // Realistic closed-loop gain with finite IC 741 A_OL and tiny deterministic resistor tolerance (±0.4%)
  const loopFactor = 1 / (1 + (1 + ratio) / OPAMP_AOL);
  const tolFactor =
    1 + 0.004 * Math.sin(rfKohm * 1.17 + (mode === 'inverting' ? 0.6 : 1.9));
  const rawVout = vInPeak * theoreticalGainSigned * loopFactor * tolFactor;
  const isSaturated = Math.abs(rawVout) > OPAMP_VSAT_V;
  const clampedVout = isSaturated
    ? Math.sign(rawVout) * OPAMP_VSAT_V
    : rawVout;

  const vOutSigned = Number(clampedVout.toFixed(3));
  const vOutMag = Number(Math.abs(vOutSigned).toFixed(3));
  // Compute gain strictly from displayed V_out / V_in so table and calculation match identically
  const measuredGainSigned = Number((vOutSigned / vInPeak).toFixed(4));
  const measuredGainMag = Number(Math.abs(measuredGainSigned).toFixed(4));

  const statusText = isSaturated
    ? `Output clipping at ±${OPAMP_VSAT_V.toFixed(1)} V rail! Reduce V_in or R_f for linear amplification.`
    : `${OPAMP_AMP_MODES[mode].shortName}: V_in = ${vInPeak.toFixed(2)} V → V_out = ${vOutSigned >= 0 ? '+' : ''}${vOutSigned.toFixed(3)} V (A_v = ${measuredGainSigned >= 0 ? '+' : ''}${measuredGainSigned.toFixed(3)}, φ = ${phaseDeg}°)`;

  return {
    powerOn: true,
    mode,
    r1Kohm,
    rfKohm,
    ratio,
    vInPeak,
    vOutSigned,
    vOutMag,
    measuredGainSigned,
    measuredGainMag,
    theoreticalGainSigned,
    theoreticalGainMag,
    phaseDeg,
    isSaturated,
    statusText,
  };
}

export function validateOpAmpAmpReading(
  live: OpAmpAmpLiveState,
  readings: OpAmpAmpReading[]
): OpAmpAmpValidation {
  if (!live.powerOn) {
    return { ok: false, reason: 'Switch ±15 V Dual Power Supply ON before recording readings.' };
  }
  if (live.isSaturated) {
    return {
      ok: false,
      reason: `Output is saturated at ±${OPAMP_VSAT_V.toFixed(1)} V. Reduce V_in or R_f to stay in the linear region.`,
    };
  }
  if (readings.length > 0 && readings[0].r1Kohm !== live.r1Kohm) {
    return {
      ok: false,
      reason: `Input resistor R₁ changed after recording (recorded R₁ = ${readings[0].r1Kohm.toFixed(1)} kΩ). Restore R₁ or clear the table to start a new series.`,
    };
  }
  const dup = readings.some(
    (r) => r.mode === live.mode && Math.abs(r.rfKohm - live.rfKohm) < 0.05
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate setting: ${OPAMP_AMP_MODES[live.mode].shortName} at R_f = ${live.rfKohm.toFixed(1)} kΩ is already recorded. Choose a different R_f or switch amplifier mode.`,
    };
  }
  return { ok: true, reason: null };
}

export function createOpAmpAmpReading(live: OpAmpAmpLiveState): OpAmpAmpReading {
  const errorPct = Number(
    (
      (Math.abs(live.measuredGainMag - live.theoreticalGainMag) /
        Math.max(1e-9, live.theoreticalGainMag)) *
      100
    ).toFixed(2)
  );

  return {
    id: `opamp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode: live.mode,
    r1Kohm: live.r1Kohm,
    rfKohm: live.rfKohm,
    ratio: live.ratio,
    vInPeak: live.vInPeak,
    vOutSigned: live.vOutSigned,
    measuredGainSigned: live.measuredGainSigned,
    measuredGainMag: live.measuredGainMag,
    theoreticalGainSigned: live.theoreticalGainSigned,
    theoreticalGainMag: live.theoreticalGainMag,
    errorPct,
    phaseDeg: live.phaseDeg,
  };
}

function computeOlsForMode(rows: OpAmpAmpReading[]): ModeRegressionStats | null {
  if (rows.length === 0) return null;
  const meanErrorPct = Number(
    (rows.reduce((acc, r) => acc + r.errorPct, 0) / rows.length).toFixed(2)
  );
  if (rows.length < 2) {
    return { count: rows.length, slope: null, intercept: null, rSquared: null, meanErrorPct };
  }
  const xs = rows.map((r) => r.ratio);
  const ys = rows.map((r) => r.measuredGainMag);
  const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
  const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (let i = 0; i < xs.length; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  if (sxx <= 1e-9) {
    return { count: rows.length, slope: null, intercept: null, rSquared: null, meanErrorPct };
  }
  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const rSquared = syy > 1e-12 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;
  return { count: rows.length, slope, intercept, rSquared, meanErrorPct };
}

export function computeOpAmpAmpSummary(
  readings: OpAmpAmpReading[],
  currentR1Kohm: OpAmpR1Kohm
): OpAmpAmpSummary {
  const recordedR1Kohm = readings.length > 0 ? readings[0].r1Kohm : null;
  const activeRows =
    recordedR1Kohm !== null ? readings.filter((r) => r.r1Kohm === recordedR1Kohm) : [];

  const sortedReadings = [...activeRows].sort((a, b) => {
    if (a.mode !== b.mode) return a.mode === 'inverting' ? -1 : 1;
    return a.ratio - b.ratio;
  });

  const invertingReadings = sortedReadings.filter((r) => r.mode === 'inverting');
  const nonInvertingReadings = sortedReadings.filter((r) => r.mode === 'non-inverting');

  const distinctKeys = new Set(
    sortedReadings.map((r) => `${r.mode}-${r.rfKohm.toFixed(2)}`)
  );
  const distinctReadingsCount = distinctKeys.size;

  const setupMismatch = recordedR1Kohm !== null && recordedR1Kohm !== currentR1Kohm;
  const mismatchDetail = setupMismatch
    ? `Recorded with R₁ = ${recordedR1Kohm!.toFixed(1)} kΩ, currently viewing R₁ = ${currentR1Kohm.toFixed(1)} kΩ.`
    : null;

  const isUnlocked = distinctReadingsCount >= OPAMP_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${OPAMP_MIN_READINGS} distinct (Mode, R_f) gain readings (${distinctReadingsCount}/${OPAMP_MIN_READINGS} recorded).`;

  const meanErrorPct =
    isUnlocked && sortedReadings.length > 0
      ? Number(
          (
            sortedReadings.reduce((acc, r) => acc + r.errorPct, 0) /
            sortedReadings.length
          ).toFixed(2)
        )
      : null;

  return {
    totalReadings: sortedReadings.length,
    distinctReadingsCount,
    sortedReadings,
    invertingReadings,
    nonInvertingReadings,
    recordedR1Kohm,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    meanErrorPct,
    invertingStats: computeOlsForMode(invertingReadings),
    nonInvertingStats: computeOlsForMode(nonInvertingReadings),
    phaseInversionObserved: invertingReadings.length > 0,
    nonInvertingPhaseObserved: nonInvertingReadings.length > 0,
  };
}
