/**
 * Pure physics and numerical loop-analysis engine for the
 * B-H Curve and Hysteresis Loss experiment.
 *
 * Setup:
 * - Primary solenoid (n1 = 1000 turns/m) with ferromagnetic core & sense resistor R1 = 2.0 ohm
 * - AC supply (50/60 Hz) drives sinusoidal magnetizing field H(phi) = H_max * cos(phi)
 * - Secondary pickup coil (N2 = 200 turns, core area A = 2.0e-4 m^2) feeds RC integrator (R2, C)
 * - Oscilloscope X-channel: V_X = (R1 / n1) * H  (proportional to H)
 * - Oscilloscope Y-channel: V_Y = (N2 * A / (R2 * C)) * B  (proportional to B)
 * - Energy loss per unit volume per cycle: W_h = \oint H dB (J/m^3 per cycle)
 */

export type CoreMaterialId = 'soft-iron' | 'silicon-steel' | 'hard-steel';

export interface CoreMaterialSpec {
  id: CoreMaterialId;
  name: string;
  shortLabel: string;
  description: string;
  /** Saturation flux density amplitude B_s in Tesla (T) */
  bsTesla: number;
  /** Nominal coercive field parameter H_c in A/m */
  hcParamAm: number;
  /** Knee steepness scale H_0 in A/m */
  h0Am: number;
  /** Peak AC magnetizing field H_max in A/m */
  hMaxAm: number;
}

export const CORE_MATERIALS: Record<CoreMaterialId, CoreMaterialSpec> = {
  'soft-iron': {
    id: 'soft-iron',
    name: 'Soft Iron Core (Annealed)',
    shortLabel: 'Soft Iron',
    description: 'High permeability, moderate remanence, narrow low-loss loop.',
    bsTesla: 1.4,
    hcParamAm: 120,
    h0Am: 160,
    hMaxAm: 800,
  },
  'silicon-steel': {
    id: 'silicon-steel',
    name: 'Silicon Steel Core (Laminated)',
    shortLabel: 'Silicon Steel',
    description: 'Transformer steel with high saturation and very low hysteresis loss.',
    bsTesla: 1.55,
    hcParamAm: 65,
    h0Am: 110,
    hMaxAm: 600,
  },
  'hard-steel': {
    id: 'hard-steel',
    name: 'Hard Carbon Steel Core',
    shortLabel: 'Hard Steel',
    description: 'High coercivity and wide hysteresis loop with large energy loss per cycle.',
    bsTesla: 1.15,
    hcParamAm: 420,
    h0Am: 260,
    hMaxAm: 1400,
  },
};

export const CORE_MATERIAL_LIST: CoreMaterialSpec[] = [
  CORE_MATERIALS['soft-iron'],
  CORE_MATERIALS['silicon-steel'],
  CORE_MATERIALS['hard-steel'],
];

export interface IntegratorPreset {
  id: string;
  label: string;
  rKohm: number;
  cMicroF: number;
  tauSec: number;
}

export const INTEGRATOR_PRESETS: IntegratorPreset[] = [
  { id: 'rc-100ms', label: '100 kΩ · 1.0 µF (τ = 0.10 s)', rKohm: 100, cMicroF: 1.0, tauSec: 0.1 },
  { id: 'rc-200ms', label: '200 kΩ · 1.0 µF (τ = 0.20 s)', rKohm: 200, cMicroF: 1.0, tauSec: 0.2 },
  { id: 'rc-50ms', label: '50 kΩ · 1.0 µF (τ = 0.05 s)', rKohm: 50, cMicroF: 1.0, tauSec: 0.05 },
];

export const AC_FREQ_OPTIONS_HZ = [50, 60] as const;

export const SOLENOID_TURNS_PER_M = 1000;
export const SENSE_RESISTOR_OHM = 2.0;
export const PICKUP_TURNS = 200;
export const CORE_AREA_M2 = 2.0e-4; // 2.0 cm^2

export const BH_PHASE_MIN_DEG = 0;
export const BH_PHASE_MAX_DEG = 355;
export const BH_MIN_READINGS = 8;
export const BH_MIN_PER_BRANCH = 3;

export interface BhSetup {
  coreId: CoreMaterialId;
  integratorId: string;
  acFreqHz: number;
}

export interface BhReading {
  id: string;
  coreId: CoreMaterialId;
  integratorId: string;
  acFreqHz: number;
  setupSignature: string;
  /** AC cycle phase angle in degrees [0, 360) */
  phaseDeg: number;
  /** 'upper' for 0 <= phi < 180 (H decreasing), 'lower' for 180 <= phi < 360 (H increasing) */
  branch: 'upper' | 'lower';
  /** Magnetizing field H in A/m */
  hAm: number;
  /** Magnetic flux density B in Tesla */
  bTesla: number;
  /** Oscilloscope X-channel voltage V_X in Volts */
  vXVolts: number;
  /** Oscilloscope Y-channel integrator voltage V_Y in mV */
  vYMv: number;
}

export interface BhReferenceMetrics {
  saturationBTesla: number;
  remanenceBTesla: number;
  coercivityHAm: number;
  energyLossJm3: number;
}

export interface BhLiveState {
  powerOn: boolean;
  coreId: CoreMaterialId;
  integratorId: string;
  tauSec: number;
  acFreqHz: number;
  phaseDeg: number;
  branch: 'upper' | 'lower';
  /** null while AC supply is OFF (zero leakage) */
  hAm: number | null;
  bTesla: number | null;
  vXVolts: number | null;
  vYMv: number | null;
  statusText: string;
}

export interface BhValidation {
  ok: boolean;
  reason: string | null;
}

export interface BhSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  upperBranchCount: number;
  lowerBranchCount: number;
  sortedReadings: BhReading[];
  recordedSetup: BhSetup | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** Shoelace polygon loop area = energy loss per unit volume per cycle (J/m^3) */
  energyLossJm3: number | null;
  /** Power loss per unit volume at recorded AC frequency (W/m^3 = f * W_h) */
  powerLossWm3: number | null;
  /** Measured remanence B_r (T) interpolated from polygon H=0 crossings, or null if H=0 not crossed */
  measuredBrTesla: number | null;
  /** Measured coercivity H_c (A/m) interpolated from polygon B=0 crossings, or null if B=0 not crossed */
  measuredHcAm: number | null;
  /** Peak |B| among recorded points (T) */
  measuredBmaxTesla: number | null;
  /** Reference theoretical loop parameters for recorded core */
  reference: BhReferenceMetrics | null;
  pctErrorLoss: number | null;
  pctErrorBr: number | null;
  pctErrorHc: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function getIntegratorPreset(id: string): IntegratorPreset {
  return INTEGRATOR_PRESETS.find((p) => p.id === id) ?? INTEGRATOR_PRESETS[0];
}

export function makeBhSetupSignature(
  coreId: CoreMaterialId,
  integratorId: string,
  acFreqHz: number
): string {
  return `${coreId}|${integratorId}|f=${acFreqHz}`;
}

/**
 * Evaluates B(H) on the closed symmetric upper (descending) or lower (ascending) branch
 * of a ferromagnetic hysteresis loop.
 * Exact closure at H = ±H_max; exact odd/even symmetry B_up(-H) = -B_dn(H).
 */
export function evaluateBranchB(
  coreId: CoreMaterialId,
  hAm: number,
  branch: 'upper' | 'lower'
): number {
  const spec = CORE_MATERIALS[coreId];
  const clampedH = Math.max(-spec.hMaxAm, Math.min(spec.hMaxAm, hAm));

  const u = Math.tanh((clampedH + spec.hcParamAm) / spec.h0Am);
  const l = Math.tanh((clampedH - spec.hcParamAm) / spec.h0Am);
  const g = 0.5 * (u + l);
  const w = 0.5 * (u - l);

  const uMax = Math.tanh((spec.hMaxAm + spec.hcParamAm) / spec.h0Am);
  const lMax = Math.tanh((spec.hMaxAm - spec.hcParamAm) / spec.h0Am);
  const wMax = 0.5 * (uMax - lMax);

  const normH = clampedH / spec.hMaxAm;
  const wClosed = Math.max(0, w - wMax * normH * normH);

  return spec.bsTesla * (branch === 'upper' ? g + wClosed : g - wClosed);
}

/**
 * Evaluates (H, B) at AC cycle phase angle phi in [0, 360) degrees.
 * - phi = 0°:   (+H_max, +B_sat) positive saturation
 * - phi = 90°:  (0, +B_r) positive remanence
 * - phi = 180°: (-H_max, -B_sat) negative saturation
 * - phi = 270°: (0, -B_r) negative remanence
 */
export function evaluateLoopAtPhase(
  coreId: CoreMaterialId,
  phaseDeg: number
): { hAm: number; bTesla: number; branch: 'upper' | 'lower' } {
  const normPhase = ((phaseDeg % 360) + 360) % 360;
  const spec = CORE_MATERIALS[coreId];
  const rad = (normPhase * Math.PI) / 180;
  const hAm = spec.hMaxAm * Math.cos(rad);
  const branch: 'upper' | 'lower' = normPhase < 180 ? 'upper' : 'lower';
  const bTesla = evaluateBranchB(coreId, hAm, branch);
  return { hAm, bTesla, branch };
}

/**
 * Samples the smooth closed theoretical loop (for oscilloscope live display ONLY while power ON).
 */
export function sampleOscilloscopeLoop(
  coreId: CoreMaterialId,
  steps = 120
): { hAm: number; bTesla: number }[] {
  const pts: { hAm: number; bTesla: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const phi = (i / steps) * 360;
    const { hAm, bTesla } = evaluateLoopAtPhase(coreId, phi);
    pts.push({ hAm, bTesla });
  }
  return pts;
}

/**
 * Computes exact reference metrics (B_sat, B_r, H_c, and integral \oint H dB)
 * for a core material via high-resolution trapezoidal integration & bisection.
 */
export function getCoreReferenceMetrics(coreId: CoreMaterialId): BhReferenceMetrics {
  const spec = CORE_MATERIALS[coreId];
  const saturationBTesla = evaluateBranchB(coreId, spec.hMaxAm, 'upper');
  const remanenceBTesla = evaluateBranchB(coreId, 0, 'upper');

  // Bisection on lower branch [0, H_max] for exact H_c where B_dn(H_c) = 0
  let lo = 0;
  let hi = spec.hMaxAm;
  for (let iter = 0; iter < 50; iter++) {
    const mid = 0.5 * (lo + hi);
    if (evaluateBranchB(coreId, mid, 'lower') < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const coercivityHAm = 0.5 * (lo + hi);

  // High-resolution integration of \int_{-H_max}^{H_max} [B_up(H) - B_dn(H)] dH
  const N = 800;
  const dH = (2 * spec.hMaxAm) / N;
  let area = 0;
  for (let i = 0; i < N; i++) {
    const h0 = -spec.hMaxAm + i * dH;
    const h1 = h0 + dH;
    const diff0 = evaluateBranchB(coreId, h0, 'upper') - evaluateBranchB(coreId, h0, 'lower');
    const diff1 = evaluateBranchB(coreId, h1, 'upper') - evaluateBranchB(coreId, h1, 'lower');
    area += 0.5 * (diff0 + diff1) * dH;
  }

  return {
    saturationBTesla,
    remanenceBTesla,
    coercivityHAm,
    energyLossJm3: Math.abs(area),
  };
}

export function computeBhLiveState(params: {
  powerOn: boolean;
  coreId: CoreMaterialId;
  integratorId: string;
  acFreqHz: number;
  phaseDeg: number;
}): BhLiveState {
  const normPhase = roundTo(
    Math.min(BH_PHASE_MAX_DEG, Math.max(BH_PHASE_MIN_DEG, params.phaseDeg)),
    1
  );
  const preset = getIntegratorPreset(params.integratorId);
  const { hAm, bTesla, branch } = evaluateLoopAtPhase(params.coreId, normPhase);

  if (!params.powerOn) {
    return {
      powerOn: false,
      coreId: params.coreId,
      integratorId: preset.id,
      tauSec: preset.tauSec,
      acFreqHz: params.acFreqHz,
      phaseDeg: normPhase,
      branch,
      hAm: null,
      bTesla: null,
      vXVolts: null,
      vYMv: null,
      statusText:
        'AC supply and oscilloscope are OFF. Switch AC Power ON to magnetize the core and view the B–H loop.',
    };
  }

  const roundedH = roundTo(hAm, 1);
  const roundedB = roundTo(bTesla, 3);
  const vXVolts = roundTo((SENSE_RESISTOR_OHM / SOLENOID_TURNS_PER_M) * roundedH, 3);
  const vYMv = roundTo(((PICKUP_TURNS * CORE_AREA_M2) / preset.tauSec) * roundedB * 1000, 2);

  return {
    powerOn: true,
    coreId: params.coreId,
    integratorId: preset.id,
    tauSec: preset.tauSec,
    acFreqHz: params.acFreqHz,
    phaseDeg: normPhase,
    branch,
    hAm: roundedH,
    bTesla: roundedB,
    vXVolts,
    vYMv,
    statusText: `Cursor φ = ${normPhase.toFixed(1)}° (${branch === 'upper' ? 'Upper descending' : 'Lower ascending'} branch) · H = ${roundedH.toFixed(1)} A/m, B = ${roundedB.toFixed(3)} T.`,
  };
}

export function validateBhReading(live: BhLiveState, existing: BhReading[]): BhValidation {
  if (!live.powerOn || live.hAm === null || live.bTesla === null) {
    return {
      ok: false,
      reason: 'Switch AC Supply Power ON before recording oscilloscope (H, B) points.',
    };
  }

  const sig = makeBhSetupSignature(live.coreId, live.integratorId, live.acFreqHz);
  if (existing.length > 0 && existing[0].setupSignature !== sig) {
    return {
      ok: false,
      reason:
        'Core material, RC integrator, or AC frequency changed after recording. Restore the recorded setup or clear readings to start a new loop.',
    };
  }

  const duplicate = existing.some(
    (r) =>
      r.setupSignature === sig &&
      Math.min(
        Math.abs(r.phaseDeg - live.phaseDeg),
        360 - Math.abs(r.phaseDeg - live.phaseDeg)
      ) < 2.0
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: phase cursor φ = ${live.phaseDeg.toFixed(1)}° is already recorded. Move the cursor to another point around the B–H loop.`,
    };
  }

  return { ok: true, reason: null };
}

export function createBhReading(live: BhLiveState): BhReading {
  const sig = makeBhSetupSignature(live.coreId, live.integratorId, live.acFreqHz);
  return {
    id: `bh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    coreId: live.coreId,
    integratorId: live.integratorId,
    acFreqHz: live.acFreqHz,
    setupSignature: sig,
    phaseDeg: live.phaseDeg,
    branch: live.branch,
    hAm: live.hAm ?? 0,
    bTesla: live.bTesla ?? 0,
    vXVolts: live.vXVolts ?? 0,
    vYMv: live.vYMv ?? 0,
  };
}

/**
 * Computes exact polygon Shoelace area = |1/2 sum (H_i B_{i+1} - H_{i+1} B_i)|
 * and exact linear-interpolated H=0 (remanence B_r) and B=0 (coercivity H_c) intercepts
 * directly from the ordered recorded (H, B) points.
 */
export function computePolygonLoopMetrics(sorted: BhReading[]): {
  areaJm3: number;
  measuredBrTesla: number | null;
  measuredHcAm: number | null;
} {
  const n = sorted.length;
  if (n < 3) {
    return { areaJm3: 0, measuredBrTesla: null, measuredHcAm: null };
  }

  let twiceArea = 0;
  const brCrossings: number[] = [];
  const hcCrossings: number[] = [];

  for (let i = 0; i < n; i++) {
    const p1 = sorted[i];
    const p2 = sorted[(i + 1) % n];

    twiceArea += p1.hAm * p2.bTesla - p2.hAm * p1.bTesla;

    // Exact vertex on H = 0
    if (Math.abs(p1.hAm) < 1e-6 && Math.abs(p1.bTesla) > 1e-6) {
      brCrossings.push(Math.abs(p1.bTesla));
    } else if ((p1.hAm > 0 && p2.hAm < 0) || (p1.hAm < 0 && p2.hAm > 0)) {
      const t = (0 - p1.hAm) / (p2.hAm - p1.hAm);
      const bAtZero = p1.bTesla + t * (p2.bTesla - p1.bTesla);
      if (Math.abs(bAtZero) > 1e-6) {
        brCrossings.push(Math.abs(bAtZero));
      }
    }

    // Exact vertex on B = 0
    if (Math.abs(p1.bTesla) < 1e-6 && Math.abs(p1.hAm) > 1e-6) {
      hcCrossings.push(Math.abs(p1.hAm));
    } else if ((p1.bTesla > 0 && p2.bTesla < 0) || (p1.bTesla < 0 && p2.bTesla > 0)) {
      const t = (0 - p1.bTesla) / (p2.bTesla - p1.bTesla);
      const hAtZero = p1.hAm + t * (p2.hAm - p1.hAm);
      if (Math.abs(hAtZero) > 1e-6) {
        hcCrossings.push(Math.abs(hAtZero));
      }
    }
  }

  const areaJm3 = Math.abs(twiceArea) / 2;
  const measuredBrTesla =
    brCrossings.length > 0
      ? brCrossings.reduce((a, b) => a + b, 0) / brCrossings.length
      : null;
  const measuredHcAm =
    hcCrossings.length > 0
      ? hcCrossings.reduce((a, b) => a + b, 0) / hcCrossings.length
      : null;

  return { areaJm3, measuredBrTesla, measuredHcAm };
}

export function computeBhSummary(
  readings: BhReading[],
  currentSetupSignature: string
): BhSummary {
  const sortedReadings = [...readings].sort((a, b) => a.phaseDeg - b.phaseDeg);
  const totalReadings = sortedReadings.length;

  const distinctKeys = new Set(
    sortedReadings.map((r) => `${r.setupSignature}|phi=${Math.round(r.phaseDeg)}`)
  );
  const distinctReadingsCount = distinctKeys.size;

  const recordedSetup: BhSetup | null =
    sortedReadings.length > 0
      ? {
          coreId: sortedReadings[0].coreId,
          integratorId: sortedReadings[0].integratorId,
          acFreqHz: sortedReadings[0].acFreqHz,
        }
      : null;

  const setupMismatch =
    sortedReadings.length > 0 && sortedReadings[0].setupSignature !== currentSetupSignature;

  const mismatchDetail =
    setupMismatch && recordedSetup
      ? `Recorded setup: ${CORE_MATERIALS[recordedSetup.coreId].shortLabel}, ${getIntegratorPreset(recordedSetup.integratorId).label}, ${recordedSetup.acFreqHz} Hz.`
      : null;

  const upperBranchCount = sortedReadings.filter((r) => r.branch === 'upper').length;
  const lowerBranchCount = sortedReadings.filter((r) => r.branch === 'lower').length;

  const hasEnoughTotal = distinctReadingsCount >= BH_MIN_READINGS;
  const hasBothBranches =
    upperBranchCount >= BH_MIN_PER_BRANCH && lowerBranchCount >= BH_MIN_PER_BRANCH;

  if (sortedReadings.length === 0 || !recordedSetup) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      upperBranchCount: 0,
      lowerBranchCount: 0,
      sortedReadings: [],
      recordedSetup: null,
      setupMismatch: false,
      mismatchDetail: null,
      isUnlocked: false,
      unlockReason: `Record at least ${BH_MIN_READINGS} distinct (H, B) points covering both branches (≥${BH_MIN_PER_BRANCH} upper descending 0°–179° and ≥${BH_MIN_PER_BRANCH} lower ascending 180°–355°) to trace a real closed loop (current: 0/${BH_MIN_READINGS}, upper: 0/${BH_MIN_PER_BRANCH}, lower: 0/${BH_MIN_PER_BRANCH}).`,
      energyLossJm3: null,
      powerLossWm3: null,
      measuredBrTesla: null,
      measuredHcAm: null,
      measuredBmaxTesla: null,
      reference: null,
      pctErrorLoss: null,
      pctErrorBr: null,
      pctErrorHc: null,
    };
  }

  const reference = getCoreReferenceMetrics(recordedSetup.coreId);
  const measuredBmaxTesla = Math.max(...sortedReadings.map((r) => Math.abs(r.bTesla)));
  const poly = computePolygonLoopMetrics(sortedReadings);
  const crossesAxes = poly.measuredBrTesla !== null && poly.measuredHcAm !== null;

  const isUnlocked = hasEnoughTotal && hasBothBranches && crossesAxes;

  let unlockReason: string | null = null;
  if (!hasEnoughTotal || !hasBothBranches) {
    unlockReason = `Record at least ${BH_MIN_READINGS} distinct (H, B) points covering both branches (≥${BH_MIN_PER_BRANCH} upper descending 0°–179° and ≥${BH_MIN_PER_BRANCH} lower ascending 180°–355°) to trace a closed loop before unlocking Result (current: ${distinctReadingsCount}/${BH_MIN_READINGS} points · upper: ${upperBranchCount}/${BH_MIN_PER_BRANCH} · lower: ${lowerBranchCount}/${BH_MIN_PER_BRANCH}).`;
  } else if (!crossesAxes) {
    unlockReason =
      'Extend your points across both H > 0 / H < 0 and B > 0 / B < 0 quadrants so the closed hysteresis loop crosses both axes (for B_r and H_c) before unlocking Result.';
  }

  if (!isUnlocked) {
    return {
      totalReadings,
      distinctReadingsCount,
      upperBranchCount,
      lowerBranchCount,
      sortedReadings,
      recordedSetup,
      setupMismatch,
      mismatchDetail,
      isUnlocked: false,
      unlockReason,
      energyLossJm3: null,
      powerLossWm3: null,
      measuredBrTesla: null,
      measuredHcAm: null,
      measuredBmaxTesla,
      reference,
      pctErrorLoss: null,
      pctErrorBr: null,
      pctErrorHc: null,
    };
  }

  const { areaJm3, measuredBrTesla, measuredHcAm } = poly;
  const powerLossWm3 = areaJm3 * recordedSetup.acFreqHz;
  const pctErrorLoss =
    reference.energyLossJm3 > 0
      ? (Math.abs(areaJm3 - reference.energyLossJm3) / reference.energyLossJm3) * 100
      : null;
  const pctErrorBr =
    measuredBrTesla !== null && reference.remanenceBTesla > 0
      ? (Math.abs(measuredBrTesla - reference.remanenceBTesla) / reference.remanenceBTesla) * 100
      : null;
  const pctErrorHc =
    measuredHcAm !== null && reference.coercivityHAm > 0
      ? (Math.abs(measuredHcAm - reference.coercivityHAm) / reference.coercivityHAm) * 100
      : null;

  return {
    totalReadings,
    distinctReadingsCount,
    upperBranchCount,
    lowerBranchCount,
    sortedReadings,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    isUnlocked: true,
    unlockReason: null,
    energyLossJm3: areaJm3,
    powerLossWm3,
    measuredBrTesla,
    measuredHcAm,
    measuredBmaxTesla,
    reference,
    pctErrorLoss,
    pctErrorBr,
    pctErrorHc,
  };
}
