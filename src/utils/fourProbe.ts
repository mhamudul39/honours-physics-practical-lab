/**
 * Pure physics and data-analysis engine for the Four Probe Resistivity experiment.
 *
 * Collinear equally-spaced four-probe method (Valdes, 1954):
 * - Constant current I passed through outer probes (1 & 4)
 * - Floating potential V measured across inner probes (2 & 3)
 * - Semi-infinite bulk resistivity: rho_0 = 2 * pi * s * (V / I)
 * - Finite-thickness wafer (insulating base):
 *     G_7(W/s) = 1 + 4 * sum_{n=1..N} [ 1/sqrt(1 + (2nW/s)^2) - 1/sqrt(4 + (2nW/s)^2) ]
 *     correction factor F(W/s) = 1 / G_7(W/s)
 *     rho = 2 * pi * s * (V / I) * F(W/s)   (ohm * cm)
 *     sigma = 1 / rho                       (S / cm)
 */

export type WaferSampleId = 'si-n' | 'ge-n' | 'si-p' | 'ge-p';

export interface WaferSampleSpec {
  id: WaferSampleId;
  name: string;
  shortLabel: string;
  material: string;
  dopantType: string;
  /** Standard room-temperature resistivity in ohm*cm */
  referenceRhoOhmCm: number;
  /** Typical default wafer thickness in mm */
  defaultThicknessMm: number;
}

export const WAFER_SAMPLES: Record<WaferSampleId, WaferSampleSpec> = {
  'si-n': {
    id: 'si-n',
    name: 'n-Type Silicon Wafer (Room Temp)',
    shortLabel: 'n-Si Wafer',
    material: 'Silicon (Si)',
    dopantType: 'n-type',
    referenceRhoOhmCm: 4.5,
    defaultThicknessMm: 0.5,
  },
  'ge-n': {
    id: 'ge-n',
    name: 'n-Type Germanium Wafer (Room Temp)',
    shortLabel: 'n-Ge Wafer',
    material: 'Germanium (Ge)',
    dopantType: 'n-type',
    referenceRhoOhmCm: 12.0,
    defaultThicknessMm: 0.5,
  },
  'si-p': {
    id: 'si-p',
    name: 'p-Type Silicon Wafer (Low-Doped)',
    shortLabel: 'p-Si Wafer',
    material: 'Silicon (Si)',
    dopantType: 'p-type',
    referenceRhoOhmCm: 8.2,
    defaultThicknessMm: 0.5,
  },
  'ge-p': {
    id: 'ge-p',
    name: 'p-Type Germanium Wafer (Room Temp)',
    shortLabel: 'p-Ge Wafer',
    material: 'Germanium (Ge)',
    dopantType: 'p-type',
    referenceRhoOhmCm: 18.5,
    defaultThicknessMm: 0.5,
  },
};

export const WAFER_SAMPLE_LIST: WaferSampleSpec[] = [
  WAFER_SAMPLES['si-n'],
  WAFER_SAMPLES['ge-n'],
  WAFER_SAMPLES['si-p'],
  WAFER_SAMPLES['ge-p'],
];

export const PROBE_SPACING_PRESETS_CM = [0.15, 0.2, 0.25] as const;
export const THICKNESS_PRESETS_MM = [0.3, 0.5, 1.0, 5.0] as const;

export const FOUR_PROBE_CURRENT_MIN_MA = 1.0;
export const FOUR_PROBE_CURRENT_MAX_MA = 20.0;
export const FOUR_PROBE_THICKNESS_MIN_MM = 0.1;
export const FOUR_PROBE_THICKNESS_MAX_MM = 10.0;
export const FOUR_PROBE_SPACING_MIN_CM = 0.05;
export const FOUR_PROBE_SPACING_MAX_CM = 0.5;
export const FOUR_PROBE_MIN_READINGS = 3;

export interface FourProbeSetup {
  sampleId: WaferSampleId;
  /** Equal spacing s between adjacent collinear probes in cm */
  probeSpacingCm: number;
  /** Wafer thickness W in mm (converted to cm as W/10 in formulas) */
  thicknessMm: number;
}

export interface FourProbeReading {
  id: string;
  sampleId: WaferSampleId;
  probeSpacingCm: number;
  thicknessMm: number;
  setupSignature: string;
  /** Outer-probe current I in mA */
  currentMa: number;
  /** Inner-probe voltage V in mV */
  voltageMv: number;
  /** V/I in ohms (since mV/mA = V/A) */
  vOverIOhm: number;
  /** Finite-thickness correction divisor G7(W/s) */
  g7Factor: number;
  /** Multiplicative correction factor F(W/s) = 1 / G7(W/s) */
  correctionFactor: number;
  /** Point-by-point resistivity rho = 2*pi*s*(V/I)*F(W/s) in ohm*cm */
  rhoOhmCm: number;
}

export interface FourProbeLiveState {
  powerOn: boolean;
  sampleId: WaferSampleId;
  probeSpacingCm: number;
  thicknessMm: number;
  validSetup: boolean;
  setupError: string | null;
  currentMa: number;
  /** Inner-probe voltage in mV, null while power is OFF or setup invalid */
  voltageMv: number | null;
  /** Ratio W / s (dimensionless) */
  wOverS: number;
  /** Valdes divisor G_7(W/s) */
  g7Factor: number;
  /** Multiplicative correction factor F(W/s) = 1 / G_7(W/s) */
  correctionFactor: number;
  /** Short regime label for UI display */
  thicknessRegime: string;
  statusText: string;
}

export interface FourProbeValidation {
  ok: boolean;
  reason: string | null;
}

export interface FourProbeSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: FourProbeReading[];
  recordedSetup: FourProbeSetup | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** Least-squares slope m = dV/dI in ohm (mV/mA) */
  slopeOhm: number | null;
  /** Least-squares intercept c in mV */
  interceptMv: number | null;
  /** Pearson R^2 of V vs I straight-line fit */
  rSquared: number | null;
  /** Mean of point-by-point V/I ratios in ohm */
  meanVOverIOhm: number | null;
  /** Resistivity from slope: rho = 2*pi*s*slope*F(W/s) in ohm*cm */
  rhoFromSlopeOhmCm: number | null;
  /** Mean of row resistivities in ohm*cm */
  meanRhoOhmCm: number | null;
  /** Conductivity sigma = 1 / rho in S/cm */
  conductivitySCm: number | null;
  referenceRhoOhmCm: number | null;
  referenceConductivitySCm: number | null;
  pctError: number | null;
  /** Correction factor F(W/s) for the recorded setup */
  recordedCorrectionFactor: number | null;
  recordedG7Factor: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function makeFourProbeSetupSignature(
  sampleId: WaferSampleId,
  probeSpacingCm: number,
  thicknessMm: number
): string {
  return `${sampleId}|s=${probeSpacingCm.toFixed(3)}|w=${thicknessMm.toFixed(3)}`;
}

/**
 * Computes Valdes (1954) finite-thickness correction divisor G_7(W/s)
 * for a wafer of thickness W on a non-conducting (insulating) bottom surface:
 *   G_7(W/s) = 1 + 4 * sum_{n=1..500} [ 1/sqrt(1 + (2n*W/s)^2) - 1/sqrt(4 + (2n*W/s)^2) ]
 * In the thin-wafer limit (W/s << 1), G_7(W/s) -> (2 * ln 2) / (W/s).
 * In the semi-infinite bulk limit (W/s >> 1), G_7(W/s) -> 1.
 */
export function computeValdesG7(wOverS: number): number {
  if (!Number.isFinite(wOverS) || wOverS <= 0) return 1;
  // For very small W/s (< 0.05), the analytical thin-sheet asymptote is exact to >6 sig figs
  if (wOverS < 0.05) {
    return (2 * Math.LN2) / wOverS;
  }
  let sum = 0;
  for (let n = 1; n <= 500; n++) {
    const a = 2 * n * wOverS;
    const a2 = a * a;
    const term = 1 / Math.sqrt(1 + a2) - 1 / Math.sqrt(4 + a2);
    sum += term;
    if (term < 1e-11) break;
  }
  return 1 + 4 * sum;
}

/**
 * Multiplicative thickness correction factor F(W/s) = 1 / G_7(W/s)
 * used directly in rho = 2 * pi * s * (V / I) * F(W/s).
 */
export function computeThicknessCorrectionFactor(
  thicknessMm: number,
  probeSpacingCm: number
): { wOverS: number; g7Factor: number; correctionFactor: number } {
  const thicknessCm = thicknessMm / 10;
  const wOverS = thicknessCm / probeSpacingCm;
  const g7Factor = computeValdesG7(wOverS);
  const correctionFactor = 1 / g7Factor;
  return { wOverS, g7Factor, correctionFactor };
}

/**
 * Deterministic tiny experimental jitter (±0.14%) so simulated voltmeter readings
 * reflect realistic laboratory instrument resolution without random jumping.
 */
function deterministicMeterFactor(sampleId: WaferSampleId, currentMa: number): number {
  const seed =
    sampleId.charCodeAt(0) * 17 +
    sampleId.charCodeAt(sampleId.length - 1) * 31 +
    Math.round(currentMa * 100);
  const wave = Math.sin(seed * 1.37) * 0.0014;
  return 1 + wave;
}

/**
 * Computes inner-probe voltage V (in mV) for outer-probe current I (in mA):
 * Since rho = 2 * pi * s * (V / I) * F(W/s),
 *   V(mV) = [ rho * I(mA) ] / [ 2 * pi * s * F(W/s) ]
 */
export function computeInnerProbeVoltageMv(
  sampleId: WaferSampleId,
  probeSpacingCm: number,
  thicknessMm: number,
  currentMa: number
): number {
  const spec = WAFER_SAMPLES[sampleId];
  const { correctionFactor } = computeThicknessCorrectionFactor(thicknessMm, probeSpacingCm);
  const idealV = (spec.referenceRhoOhmCm * currentMa) / (2 * Math.PI * probeSpacingCm * correctionFactor);
  return roundTo(idealV * deterministicMeterFactor(sampleId, currentMa), 2);
}

export function computeFourProbeLiveState(params: {
  powerOn: boolean;
  sampleId: WaferSampleId;
  probeSpacingCm: number;
  thicknessMm: number;
  currentMa: number;
}): FourProbeLiveState {
  const clampedI = roundTo(
    Math.min(FOUR_PROBE_CURRENT_MAX_MA, Math.max(FOUR_PROBE_CURRENT_MIN_MA, params.currentMa)),
    2
  );

  let setupError: string | null = null;
  if (
    !Number.isFinite(params.thicknessMm) ||
    params.thicknessMm < FOUR_PROBE_THICKNESS_MIN_MM ||
    params.thicknessMm > FOUR_PROBE_THICKNESS_MAX_MM
  ) {
    setupError = `Enter a valid wafer thickness W between ${FOUR_PROBE_THICKNESS_MIN_MM.toFixed(2)} mm and ${FOUR_PROBE_THICKNESS_MAX_MM.toFixed(1)} mm.`;
  } else if (
    !Number.isFinite(params.probeSpacingCm) ||
    params.probeSpacingCm < FOUR_PROBE_SPACING_MIN_CM ||
    params.probeSpacingCm > FOUR_PROBE_SPACING_MAX_CM
  ) {
    setupError = `Enter a valid probe spacing s between ${FOUR_PROBE_SPACING_MIN_CM.toFixed(2)} cm and ${FOUR_PROBE_SPACING_MAX_CM.toFixed(2)} cm.`;
  }

  const validSetup = setupError === null;
  const safeS = validSetup ? roundTo(params.probeSpacingCm, 3) : 0.2;
  const safeW = validSetup ? roundTo(params.thicknessMm, 3) : 0.5;
  const { wOverS, g7Factor, correctionFactor } = computeThicknessCorrectionFactor(safeW, safeS);

  const thicknessRegime =
    wOverS <= 0.5
      ? 'Thin Wafer (W/s ≤ 0.5)'
      : wOverS < 3.0
        ? 'Intermediate Thickness'
        : 'Bulk Limit (W ≫ s)';

  const voltageMv =
    params.powerOn && validSetup
      ? computeInnerProbeVoltageMv(params.sampleId, safeS, safeW, clampedI)
      : null;

  let statusText: string;
  if (!params.powerOn) {
    statusText = 'Constant current supply is OFF. Switch Power ON to pass current through outer probes 1 & 4.';
  } else if (!validSetup) {
    statusText = setupError ?? 'Check wafer thickness and probe spacing.';
  } else {
    statusText = `Steady current I = ${clampedI.toFixed(2)} mA flowing (1→4) · Inner-probe voltage V = ${voltageMv!.toFixed(2)} mV ready to record.`;
  }

  return {
    powerOn: params.powerOn,
    sampleId: params.sampleId,
    probeSpacingCm: safeS,
    thicknessMm: safeW,
    validSetup,
    setupError,
    currentMa: clampedI,
    voltageMv,
    wOverS,
    g7Factor,
    correctionFactor,
    thicknessRegime,
    statusText,
  };
}

export function validateFourProbeReading(
  live: FourProbeLiveState,
  existing: FourProbeReading[]
): FourProbeValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the Constant Current Supply ON before recording a voltage reading.',
    };
  }
  if (!live.validSetup || live.voltageMv === null) {
    return {
      ok: false,
      reason: live.setupError ?? 'Enter valid wafer thickness W and probe spacing s first.',
    };
  }

  const sig = makeFourProbeSetupSignature(live.sampleId, live.probeSpacingCm, live.thicknessMm);
  if (existing.length > 0 && existing[0].setupSignature !== sig) {
    return {
      ok: false,
      reason:
        'Wafer sample, thickness W, or probe spacing s changed after recording. Restore the recorded setup or clear readings to start a new wafer set.',
    };
  }

  const duplicate = existing.some(
    (r) => r.setupSignature === sig && Math.abs(r.currentMa - live.currentMa) < 0.05
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: I = ${live.currentMa.toFixed(2)} mA is already recorded. Adjust the constant current source to a different current.`,
    };
  }

  return { ok: true, reason: null };
}

export function createFourProbeReading(live: FourProbeLiveState): FourProbeReading {
  const voltageMv = live.voltageMv ?? 0;
  const vOverIOhm = voltageMv / live.currentMa;
  const rhoOhmCm = 2 * Math.PI * live.probeSpacingCm * vOverIOhm * live.correctionFactor;
  const sig = makeFourProbeSetupSignature(live.sampleId, live.probeSpacingCm, live.thicknessMm);

  return {
    id: `fp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sampleId: live.sampleId,
    probeSpacingCm: live.probeSpacingCm,
    thicknessMm: live.thicknessMm,
    setupSignature: sig,
    currentMa: live.currentMa,
    voltageMv,
    vOverIOhm: roundTo(vOverIOhm, 4),
    g7Factor: roundTo(live.g7Factor, 4),
    correctionFactor: roundTo(live.correctionFactor, 5),
    rhoOhmCm: roundTo(rhoOhmCm, 4),
  };
}

export function computeFourProbeSummary(
  readings: FourProbeReading[],
  currentSetupSignature: string
): FourProbeSummary {
  const sortedReadings = [...readings].sort((a, b) => a.currentMa - b.currentMa);
  const totalReadings = sortedReadings.length;

  const distinctKeys = new Set(
    sortedReadings.map((r) => `${r.setupSignature}|I=${r.currentMa.toFixed(2)}`)
  );
  const distinctReadingsCount = distinctKeys.size;

  const recordedSetup: FourProbeSetup | null =
    sortedReadings.length > 0
      ? {
          sampleId: sortedReadings[0].sampleId,
          probeSpacingCm: sortedReadings[0].probeSpacingCm,
          thicknessMm: sortedReadings[0].thicknessMm,
        }
      : null;

  const setupMismatch =
    sortedReadings.length > 0 && sortedReadings[0].setupSignature !== currentSetupSignature;

  const mismatchDetail =
    setupMismatch && recordedSetup
      ? `Recorded setup: ${WAFER_SAMPLES[recordedSetup.sampleId].shortLabel}, W = ${recordedSetup.thicknessMm.toFixed(2)} mm, s = ${recordedSetup.probeSpacingCm.toFixed(2)} cm.`
      : null;

  const isUnlocked = distinctReadingsCount >= FOUR_PROBE_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${FOUR_PROBE_MIN_READINGS} distinct current-voltage (I, V) readings (${distinctReadingsCount}/${FOUR_PROBE_MIN_READINGS} recorded) to compute V vs I slope, resistivity ρ, and conductivity σ.`;

  if (sortedReadings.length === 0 || !recordedSetup) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      sortedReadings: [],
      recordedSetup: null,
      setupMismatch: false,
      mismatchDetail: null,
      isUnlocked: false,
      unlockReason,
      slopeOhm: null,
      interceptMv: null,
      rSquared: null,
      meanVOverIOhm: null,
      rhoFromSlopeOhmCm: null,
      meanRhoOhmCm: null,
      conductivitySCm: null,
      referenceRhoOhmCm: null,
      referenceConductivitySCm: null,
      pctError: null,
      recordedCorrectionFactor: null,
      recordedG7Factor: null,
    };
  }

  const { g7Factor, correctionFactor } = computeThicknessCorrectionFactor(
    recordedSetup.thicknessMm,
    recordedSetup.probeSpacingCm
  );

  // Recompute exact displayed-value arithmetic so every step matches table values
  const n = sortedReadings.length;
  const sumI = sortedReadings.reduce((acc, r) => acc + r.currentMa, 0);
  const sumV = sortedReadings.reduce((acc, r) => acc + r.voltageMv, 0);
  const sumII = sortedReadings.reduce((acc, r) => acc + r.currentMa * r.currentMa, 0);
  const sumIV = sortedReadings.reduce((acc, r) => acc + r.currentMa * r.voltageMv, 0);
  const meanVOverIOhm =
    sortedReadings.reduce((acc, r) => acc + r.voltageMv / r.currentMa, 0) / n;
  const meanRhoOhmCm =
    sortedReadings.reduce(
      (acc, r) =>
        acc +
        2 * Math.PI * recordedSetup.probeSpacingCm * (r.voltageMv / r.currentMa) * correctionFactor,
      0
    ) / n;

  let slopeOhm: number | null = null;
  let interceptMv: number | null = null;
  let rSquared: number | null = null;
  let rhoFromSlopeOhmCm: number | null = null;
  let conductivitySCm: number | null = null;
  let pctError: number | null = null;

  const refRho = WAFER_SAMPLES[recordedSetup.sampleId].referenceRhoOhmCm;
  const refSigma = 1 / refRho;

  if (n >= 2) {
    const denom = n * sumII - sumI * sumI;
    if (Math.abs(denom) > 1e-12) {
      slopeOhm = (n * sumIV - sumI * sumV) / denom;
      interceptMv = (sumV - slopeOhm * sumI) / n;

      const meanV = sumV / n;
      const ssTot = sortedReadings.reduce((acc, r) => acc + (r.voltageMv - meanV) ** 2, 0);
      const ssRes = sortedReadings.reduce((acc, r) => {
        const pred = slopeOhm! * r.currentMa + interceptMv!;
        return acc + (r.voltageMv - pred) ** 2;
      }, 0);
      rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 1;

      if (isUnlocked && slopeOhm > 0) {
        rhoFromSlopeOhmCm =
          2 * Math.PI * recordedSetup.probeSpacingCm * slopeOhm * correctionFactor;
        conductivitySCm = 1 / rhoFromSlopeOhmCm;
        pctError = (Math.abs(rhoFromSlopeOhmCm - refRho) / refRho) * 100;
      }
    }
  }

  return {
    totalReadings,
    distinctReadingsCount,
    sortedReadings,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    slopeOhm,
    interceptMv,
    rSquared,
    meanVOverIOhm,
    rhoFromSlopeOhmCm,
    meanRhoOhmCm,
    conductivitySCm,
    referenceRhoOhmCm: refRho,
    referenceConductivitySCm: refSigma,
    pctError,
    recordedCorrectionFactor: correctionFactor,
    recordedG7Factor: g7Factor,
  };
}
