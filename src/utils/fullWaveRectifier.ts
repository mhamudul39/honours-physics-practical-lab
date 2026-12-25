/**
 * Pure physics, numerical waveform integration, validation, and half-wave comparison for:
 * Full-Wave Rectifier (Centre-Tapped 2-Diode OR 4-Diode Bridge + Optional 100 μF Capacitor Filter)
 *
 * Physics:
 * - Sinusoidal AC input v_in(t) = V_m sin(2πft), V_m = √2 V_rms, f = 50 Hz.
 * - Both positive and negative half-cycles deliver unidirectional pulses to R_L = 1000 Ω,
 *   doubling the output ripple frequency to 2f = 100 Hz.
 * - Centre-Tapped (2 diodes): 1 silicon diode conducts per half-cycle (V_drop = 0.70 V, r_f = 15 Ω).
 * - Bridge (4 diodes): 2 silicon diodes conduct in series per half-cycle (V_drop = 1.40 V, 2 r_f = 30 Ω).
 * - Unfiltered ideal theoretical references (revealed ONLY after >= 3 distinct readings!):
 *     V_dc = 2 V_p / π  (2× half-wave),  V_rms(out) = V_p / √2,
 *     Ripple Factor γ = √((π / (2√2))² - 1) ≈ 0.482  (< half of half-wave's 1.21),
 *     Rectification Efficiency η = (8 / π²) × 100% ≈ 81.2%  (2× half-wave's 40.6%).
 * - Filtered (C = 100 μF, 2f = 100 Hz):
 *     γ ≈ 1 / (4√3 f R_L C) ≈ 0.0289 (half the ripple of a filtered half-wave rectifier!).
 */

import type { ScopeSamplePoint } from '../components/RectifierScopeSvg';
import {
  IDEAL_HW_EFFICIENCY_PERCENT,
  IDEAL_HW_RIPPLE_FILTERED,
  IDEAL_HW_RIPPLE_UNFILTERED,
  IDEAL_HW_SLOPE_VDC_PER_VRMS,
} from './halfWaveRectifier';

export type FullWaveTopology = 'centre-tapped' | 'bridge';

export interface FullWaveCircuitState {
  topology: FullWaveTopology;
  powerOn: boolean;
  filterOn: boolean;
  inputVrms: number;
  inputVpeak: number;
  outputVpeak: number;
  diodeDropTotalV: number;
  vDc: number;
  vRmsOut: number;
  vRippleRms: number;
  vRipplePp: number;
  rippleFactor: number;
  efficiencyPercent: number;
  rippleFreqHz: number;
  statusLabel: string;
}

export interface FullWaveReading {
  id: string;
  index?: number;
  topology: FullWaveTopology;
  filterOn: boolean;
  inputVrms: number;
  inputVpeak: number;
  vDc: number;
  vRmsOut: number;
  vRippleRms: number;
  vRipplePp: number;
  rippleFactor: number;
  efficiencyPercent: number;
}

export interface FullWaveValidation {
  allowed: boolean;
  reason?: string;
}

export interface MeasuredHalfWaveReference {
  filterOn: boolean;
  rippleFactor: number;
  efficiencyPercent: number;
  slopeVdcPerVrms?: number | null;
  readingsCount: number;
}

export interface FullWaveSummary {
  totalCount: number;
  distinctBestGroupCount: number;
  unlockedGroup: { topology: FullWaveTopology; filterOn: boolean } | null;
  slopeVdcPerVrms: number | null;
  interceptVdc: number | null;
  rSquared: number | null;
  meanRippleFactor: number | null;
  rippleErrorPercent: number | null;
  meanEfficiencyPercent: number | null;
  efficiencyErrorPercent: number | null;
  /** Half-Wave comparison metrics (strictly null before unlock!) */
  halfWaveComparison: {
    source: 'measured' | 'ideal-theoretical';
    hwReadingsCount?: number;
    fwSlopeVsHwRatio: number;
    hwRefRipple: number;
    hwRefEfficiencyPercent: number;
    rippleReductionVsHwPercent: number;
    efficiencyGainVsHwFactor: number;
  } | null;
}

export const FW_AC_FREQUENCY_HZ = 50;
export const FW_RIPPLE_FREQUENCY_HZ = 100;
export const FW_LOAD_RESISTOR_OHM = 1000;
export const FW_FILTER_CAPACITOR_UF = 100;
export const FW_SINGLE_DIODE_DROP_V = 0.7;
export const FW_SINGLE_DIODE_OHM = 15;

export const FW_MIN_INPUT_VRMS = 3.0;
export const FW_MAX_INPUT_VRMS = 15.0;
export const FW_DEFAULT_INPUT_VRMS = 6.0;
export const FW_MIN_DISTINCT_READINGS = 3;
export const FW_INPUT_DUP_TOL_V = 0.2;

// Ideal theoretical full-wave references (revealed ONLY after unlock!)
export const IDEAL_FW_RIPPLE_UNFILTERED = 0.482;
export const IDEAL_FW_EFFICIENCY_PERCENT = 81.2;
export const IDEAL_FW_SLOPE_VDC_PER_VRMS = (2 * Math.SQRT2) / Math.PI; // ~0.9003
export const IDEAL_FW_RIPPLE_FILTERED =
  1 / (4 * Math.sqrt(3) * FW_AC_FREQUENCY_HZ * FW_LOAD_RESISTOR_OHM * (FW_FILTER_CAPACITOR_UF * 1e-6)); // ~0.0289

export const FW_INPUT_PRESETS = [
  { label: '4.0 V', vRms: 4.0 },
  { label: '6.0 V', vRms: 6.0 },
  { label: '8.0 V', vRms: 8.0 },
  { label: '10.0 V', vRms: 10.0 },
  { label: '12.0 V', vRms: 12.0 },
  { label: '14.0 V', vRms: 14.0 },
];

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

function deterministicJitter(seed: number, amplitude: number): number {
  const raw = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  const frac = raw - Math.floor(raw);
  return (frac * 2 - 1) * amplitude;
}

export function getTopologyLabel(topology: FullWaveTopology): string {
  return topology === 'centre-tapped' ? 'Centre-Tapped (2 Diodes)' : 'Bridge (4 Diodes)';
}

/**
 * Simulates steady-state full-wave rectifier waveforms over 2 complete 50 Hz input cycles
 * (4 rectified half-wave pulses at 100 Hz output ripple frequency).
 */
export function sampleFullWaveWaveforms(
  inputVrms: number,
  powerOn: boolean,
  filterOn: boolean,
  topology: FullWaveTopology,
  stepsPerCycle: number = 200
): ScopeSamplePoint[] {
  const periodS = 1 / FW_AC_FREQUENCY_HZ;
  const totalCycles = 2;
  const totalPoints = totalCycles * stepsPerCycle;

  if (!powerOn) {
    const out: ScopeSamplePoint[] = [];
    for (let i = 0; i <= totalPoints; i++) {
      out.push({
        timeMs: (i / stepsPerCycle) * 20,
        inputV: 0,
        outputV: 0,
      });
    }
    return out;
  }

  const vPeak = inputVrms * Math.SQRT2;
  const conductingDiodes = topology === 'bridge' ? 2 : 1;
  const vDrop = conductingDiodes * FW_SINGLE_DIODE_DROP_V;
  const rSeries = conductingDiodes * FW_SINGLE_DIODE_OHM;
  const dividerGain = FW_LOAD_RESISTOR_OHM / (FW_LOAD_RESISTOR_OHM + rSeries);

  const dt = periodS / stepsPerCycle;
  const tau = FW_LOAD_RESISTOR_OHM * (FW_FILTER_CAPACITOR_UF * 1e-6); // 0.1 s
  const decay = Math.exp(-dt / tau);

  const warmupCycles = filterOn ? 6 : 0;
  let vCap = 0;

  const totalSimSteps = (warmupCycles + totalCycles) * stepsPerCycle;
  const startRecord = warmupCycles * stepsPerCycle;
  const samples: ScopeSamplePoint[] = [];

  for (let i = 0; i <= totalSimSteps; i++) {
    const t = i * dt;
    const vIn = vPeak * Math.sin(2 * Math.PI * FW_AC_FREQUENCY_HZ * t);
    const vAbs = Math.abs(vIn);
    const vRectTarget = vAbs > vDrop ? (vAbs - vDrop) * dividerGain : 0;

    let vOut = 0;
    if (!filterOn) {
      vOut = vRectTarget;
    } else {
      if (i > 0) vCap *= decay;
      if (vRectTarget > vCap) vCap = vRectTarget;
      vOut = vCap;
    }

    if (i >= startRecord) {
      samples.push({
        timeMs: ((i - startRecord) / stepsPerCycle) * 20,
        inputV: vIn,
        outputV: vOut,
      });
    }
  }

  return samples;
}

/**
 * Evaluates full-wave rectifier meters directly from steady-state waveform integration.
 */
export function evaluateFullWaveCircuit(
  inputVrms: number,
  powerOn: boolean,
  filterOn: boolean,
  topology: FullWaveTopology
): FullWaveCircuitState {
  const safeVrms = roundTo(clamp(inputVrms, FW_MIN_INPUT_VRMS, FW_MAX_INPUT_VRMS), 1);
  const vPeak = safeVrms * Math.SQRT2;
  const conductingDiodes = topology === 'bridge' ? 2 : 1;
  const diodeDropTotalV = roundTo(conductingDiodes * FW_SINGLE_DIODE_DROP_V, 2);

  if (!powerOn) {
    return {
      topology,
      powerOn: false,
      filterOn,
      inputVrms: safeVrms,
      inputVpeak: roundTo(vPeak, 2),
      outputVpeak: 0,
      diodeDropTotalV,
      vDc: 0,
      vRmsOut: 0,
      vRippleRms: 0,
      vRipplePp: 0,
      rippleFactor: 0,
      efficiencyPercent: 0,
      rippleFreqHz: 0,
      statusLabel: `AC Power Switch is OFF — ${getTopologyLabel(topology)} de-energized (0.00 V)`,
    };
  }

  const samples = sampleFullWaveWaveforms(safeVrms, true, filterOn, topology, 400);
  const n = 400;
  let sumV = 0;
  let sumV2 = 0;
  let vMax = -Infinity;
  let vMin = Infinity;

  for (let i = 0; i < n; i++) {
    const v = samples[i].outputV;
    sumV += v;
    sumV2 += v * v;
    if (v > vMax) vMax = v;
    if (v < vMin) vMin = v;
  }

  const vDc = sumV / n;
  const vRmsOut = Math.sqrt(sumV2 / n);
  const vRippleRms = Math.sqrt(Math.max(0, vRmsOut * vRmsOut - vDc * vDc));
  const vRipplePp = Math.max(0, vMax - vMin);
  const rippleFactor = vDc > 1e-5 ? vRippleRms / vDc : 0;

  const rSeries = conductingDiodes * FW_SINGLE_DIODE_OHM;
  const lossFactor = 1 + rSeries / FW_LOAD_RESISTOR_OHM;
  const efficiencyPercent =
    vRmsOut > 1e-5 ? ((vDc * vDc) / (vRmsOut * vRmsOut * lossFactor)) * 100 : 0;

  return {
    topology,
    powerOn: true,
    filterOn,
    inputVrms: safeVrms,
    inputVpeak: roundTo(vPeak, 2),
    outputVpeak: roundTo(vMax, 2),
    diodeDropTotalV,
    vDc: roundTo(vDc, 3),
    vRmsOut: roundTo(vRmsOut, 3),
    vRippleRms: roundTo(vRippleRms, 3),
    vRipplePp: roundTo(vRipplePp, 2),
    rippleFactor: roundTo(rippleFactor, 3),
    efficiencyPercent: roundTo(efficiencyPercent, 1),
    rippleFreqHz: FW_RIPPLE_FREQUENCY_HZ,
    statusLabel: filterOn
      ? `${getTopologyLabel(topology)} + 100 μF Filter ON — 100 Hz charging gives very low ripple`
      : `${getTopologyLabel(topology)} (Filter OFF) — both half-cycles rectified at 100 Hz`,
  };
}

/**
 * Validates whether current full-wave bench state can be recorded.
 * Refuses Power OFF and duplicate (topology, filterOn, inputVrms) settings.
 */
export function validateFullWaveReading(
  state: FullWaveCircuitState,
  existingReadings: FullWaveReading[]
): FullWaveValidation {
  if (!state.powerOn) {
    return {
      allowed: false,
      reason: 'AC power is OFF. Switch the AC Power Key ON before recording a reading.',
    };
  }

  const sameGroup = existingReadings.filter(
    (r) => r.topology === state.topology && r.filterOn === state.filterOn
  );
  const dup = sameGroup.find(
    (r) => Math.abs(r.inputVrms - state.inputVrms) < FW_INPUT_DUP_TOL_V
  );
  if (dup) {
    return {
      allowed: false,
      reason: `Duplicate setting (${dup.inputVrms.toFixed(1)} V RMS in ${getTopologyLabel(dup.topology)}, Filter ${dup.filterOn ? 'ON' : 'OFF'} already recorded). Choose a different AC input voltage.`,
    };
  }

  return { allowed: true };
}

export function createFullWaveReading(
  id: string,
  state: FullWaveCircuitState,
  index?: number
): FullWaveReading {
  const seed =
    state.inputVrms * 37 +
    (state.filterOn ? 23 : 5) +
    (state.topology === 'bridge' ? 11 : 0);
  const dcNoise = 1 + deterministicJitter(seed, 0.007);
  const rmsNoise = 1 + deterministicJitter(seed + 13, 0.007);

  const vDc = roundTo(Math.max(0.01, state.vDc * dcNoise), 3);
  const vRmsOut = roundTo(Math.max(vDc, state.vRmsOut * rmsNoise), 3);
  const vRippleRms = roundTo(
    Math.sqrt(Math.max(0, vRmsOut * vRmsOut - vDc * vDc)),
    3
  );
  const rippleFactor = roundTo(vRippleRms / vDc, 3);
  const conductingDiodes = state.topology === 'bridge' ? 2 : 1;
  const lossFactor = 1 + (conductingDiodes * FW_SINGLE_DIODE_OHM) / FW_LOAD_RESISTOR_OHM;
  const efficiencyPercent = roundTo(
    ((vDc * vDc) / (vRmsOut * vRmsOut * lossFactor)) * 100,
    1
  );

  return {
    id,
    index,
    topology: state.topology,
    filterOn: state.filterOn,
    inputVrms: state.inputVrms,
    inputVpeak: state.inputVpeak,
    vDc,
    vRmsOut,
    vRippleRms,
    vRipplePp: state.vRipplePp,
    rippleFactor,
    efficiencyPercent,
  };
}

function countDistinctInputVoltages(list: FullWaveReading[]): number {
  const kept: number[] = [];
  for (const r of list) {
    if (!kept.some((v) => Math.abs(v - r.inputVrms) < FW_INPUT_DUP_TOL_V)) {
      kept.push(r.inputVrms);
    }
  }
  return kept.length;
}

function fitLinearVdc(
  list: FullWaveReading[]
): { slope: number; intercept: number; rSquared: number } | null {
  if (list.length < FW_MIN_DISTINCT_READINGS) return null;
  const n = list.length;
  const meanX = list.reduce((s, r) => s + r.inputVrms, 0) / n;
  const meanY = list.reduce((s, r) => s + r.vDc, 0) / n;

  let sXX = 0;
  let sXY = 0;
  let sYY = 0;
  for (const r of list) {
    const dx = r.inputVrms - meanX;
    const dy = r.vDc - meanY;
    sXX += dx * dx;
    sXY += dx * dy;
    sYY += dy * dy;
  }
  if (sXX < 1e-8) return null;
  const slope = sXY / sXX;
  const intercept = meanY - slope * meanX;
  const rSquared = sYY > 1e-8 ? clamp((sXY * sXY) / (sXX * sYY), 0, 1) : 1;
  return { slope, intercept, rSquared };
}

/**
 * Computes full-wave rectifier summary and Half-Wave comparison.
 * Strictly locked until >= 3 distinct AC input voltages exist in the same (topology, filterOn) group.
 */
export function computeFullWaveSummary(
  readings: FullWaveReading[],
  measuredHalfWave?: MeasuredHalfWaveReference | null
): FullWaveSummary {
  const groups: Array<{
    topology: FullWaveTopology;
    filterOn: boolean;
    items: FullWaveReading[];
    distinctCount: number;
  }> = [
    { topology: 'centre-tapped', filterOn: false, items: [], distinctCount: 0 },
    { topology: 'bridge', filterOn: false, items: [], distinctCount: 0 },
    { topology: 'centre-tapped', filterOn: true, items: [], distinctCount: 0 },
    { topology: 'bridge', filterOn: true, items: [], distinctCount: 0 },
  ];

  for (const g of groups) {
    g.items = readings
      .filter((r) => r.topology === g.topology && r.filterOn === g.filterOn)
      .sort((a, b) => a.inputVrms - b.inputVrms);
    g.distinctCount = countDistinctInputVoltages(g.items);
  }

  // Pick the group with the most distinct readings (preferring unfiltered on tie)
  const unlockedCandidates = groups.filter(
    (g) => g.distinctCount >= FW_MIN_DISTINCT_READINGS
  );
  unlockedCandidates.sort((a, b) => {
    if (b.distinctCount !== a.distinctCount) return b.distinctCount - a.distinctCount;
    if (a.filterOn !== b.filterOn) return a.filterOn ? 1 : -1;
    return 0;
  });

  const bestCount = Math.max(0, ...groups.map((g) => g.distinctCount));
  const bestGroup = unlockedCandidates[0] ?? null;

  if (!bestGroup) {
    return {
      totalCount: readings.length,
      distinctBestGroupCount: bestCount,
      unlockedGroup: null,
      slopeVdcPerVrms: null,
      interceptVdc: null,
      rSquared: null,
      meanRippleFactor: null,
      rippleErrorPercent: null,
      meanEfficiencyPercent: null,
      efficiencyErrorPercent: null,
      halfWaveComparison: null,
    };
  }

  const fit = fitLinearVdc(bestGroup.items);
  const meanRipple =
    bestGroup.items.reduce((s, r) => s + r.rippleFactor, 0) / bestGroup.items.length;
  const meanEff =
    bestGroup.items.reduce((s, r) => s + r.efficiencyPercent, 0) / bestGroup.items.length;

  const refRipple = bestGroup.filterOn
    ? IDEAL_FW_RIPPLE_FILTERED
    : IDEAL_FW_RIPPLE_UNFILTERED;
  const rippleErrorPercent =
    (Math.abs(meanRipple - refRipple) / refRipple) * 100;

  const efficiencyErrorPercent = !bestGroup.filterOn
    ? (Math.abs(meanEff - IDEAL_FW_EFFICIENCY_PERCENT) / IDEAL_FW_EFFICIENCY_PERCENT) * 100
    : null;

  // Use actual measured Half-Wave data when unlocked in the same filter mode; otherwise label Ideal Theoretical Reference
  const useMeasuredHw =
    measuredHalfWave != null &&
    measuredHalfWave.filterOn === bestGroup.filterOn &&
    measuredHalfWave.rippleFactor > 0 &&
    measuredHalfWave.efficiencyPercent > 0;

  const hwRefRipple = useMeasuredHw
    ? measuredHalfWave.rippleFactor
    : bestGroup.filterOn
    ? IDEAL_FW_RIPPLE_FILTERED
    : IDEAL_HW_RIPPLE_UNFILTERED;
  const hwRefEfficiencyPercent = useMeasuredHw
    ? measuredHalfWave.efficiencyPercent
    : IDEAL_HW_EFFICIENCY_PERCENT;
  const hwRefSlope =
    useMeasuredHw && measuredHalfWave.slopeVdcPerVrms && measuredHalfWave.slopeVdcPerVrms > 0
      ? measuredHalfWave.slopeVdcPerVrms
      : IDEAL_HW_SLOPE_VDC_PER_VRMS;

  const rippleReductionVsHwPercent =
    ((hwRefRipple - meanRipple) / hwRefRipple) * 100;
  const efficiencyGainVsHwFactor = meanEff / hwRefEfficiencyPercent;
  const fwSlopeVsHwRatio = fit ? fit.slope / hwRefSlope : 2.0;

  return {
    totalCount: readings.length,
    distinctBestGroupCount: bestGroup.distinctCount,
    unlockedGroup: {
      topology: bestGroup.topology,
      filterOn: bestGroup.filterOn,
    },
    slopeVdcPerVrms: fit ? roundTo(fit.slope, 4) : null,
    interceptVdc: fit ? roundTo(fit.intercept, 3) : null,
    rSquared: fit ? roundTo(fit.rSquared, 4) : null,
    meanRippleFactor: roundTo(meanRipple, 3),
    rippleErrorPercent: roundTo(rippleErrorPercent, 2),
    meanEfficiencyPercent: roundTo(meanEff, 1),
    efficiencyErrorPercent:
      efficiencyErrorPercent !== null ? roundTo(efficiencyErrorPercent, 2) : null,
    halfWaveComparison: {
      source: useMeasuredHw ? 'measured' : 'ideal-theoretical',
      hwReadingsCount: useMeasuredHw ? measuredHalfWave.readingsCount : undefined,
      fwSlopeVsHwRatio: roundTo(fwSlopeVsHwRatio, 2),
      hwRefRipple: roundTo(hwRefRipple, 3),
      hwRefEfficiencyPercent: roundTo(hwRefEfficiencyPercent, 1),
      rippleReductionVsHwPercent: roundTo(rippleReductionVsHwPercent, 1),
      efficiencyGainVsHwFactor: roundTo(efficiencyGainVsHwFactor, 2),
    },
  };
}

export function isFullWaveResultUnlocked(summary: FullWaveSummary): boolean {
  return (
    summary.unlockedGroup !== null &&
    summary.distinctBestGroupCount >= FW_MIN_DISTINCT_READINGS &&
    summary.meanRippleFactor !== null
  );
}
