/**
 * Pure physics, numerical waveform integration, validation, and linear regression for:
 * Half-Wave Rectifier (Single Silicon Diode + Load Resistor + Optional Capacitor Filter)
 *
 * Physics:
 * - Step-down transformer supplies sinusoidal AC secondary voltage v_in(t) = V_m sin(2πft),
 *   where V_m = √2 V_rms and f = 50 Hz (T = 20 ms).
 * - Silicon diode (1N4007): forward cut-in drop V_γ = 0.70 V, dynamic forward resistance r_f = 15 Ω.
 * - Load resistor R_L = 1000 Ω; selectable electrolytic filter capacitor C = 100 μF across R_L.
 * - Filter OFF:
 *     Conducts during positive half-cycles only (when v_in > V_γ).
 *     Ideal theoretical references (revealed ONLY after >= 3 distinct readings!):
 *       V_dc ≈ V_p / π,  V_rms(out) ≈ V_p / 2,  Ripple Factor γ = √((π/2)² - 1) ≈ 1.211,
 *       Rectification Efficiency η = P_dc / P_ac ≈ 40.6% (ideal).
 * - Filter ON (C = 100 μF, R_L = 1000 Ω, f = 50 Hz):
 *     Capacitor charges to V_p near positive peak and discharges exponentially with τ = R_L C = 100 ms
 *     until the next positive half-cycle, cutting ripple dramatically and raising V_dc near V_p.
 */

import type { ScopeSamplePoint } from '../components/RectifierScopeSvg';

export interface HalfWaveCircuitState {
  powerOn: boolean;
  filterOn: boolean;
  /** Transformer secondary RMS input voltage (V) */
  inputVrms: number;
  /** Peak secondary voltage V_m = √2 * V_rms (V) */
  inputVpeak: number;
  /** Peak output voltage across load V_p (V) */
  outputVpeak: number;
  /** Average DC output voltage V_dc (V) */
  vDc: number;
  /** Total RMS output voltage across load V_rms(out) (V) */
  vRmsOut: number;
  /** AC ripple RMS component V_r(rms) = √(V_rms(out)² - V_dc²) (V) */
  vRippleRms: number;
  /** Peak-to-peak ripple voltage V_r(pp) (V) */
  vRipplePp: number;
  /** Ripple factor γ = V_r(rms) / V_dc */
  rippleFactor: number;
  /** Rectification efficiency η (%) = (P_dc / P_ac_in) * 100 */
  efficiencyPercent: number;
  /** Output ripple frequency (50 Hz for half-wave) */
  rippleFreqHz: number;
  /** Human-readable status summary */
  statusLabel: string;
}

export interface HalfWaveReading {
  id: string;
  index?: number;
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

export interface HalfWaveValidation {
  allowed: boolean;
  reason?: string;
}

export interface HalfWaveSummary {
  totalCount: number;
  unfilteredCount: number;
  filteredCount: number;
  /** Dominant mode that reached >= 3 distinct readings ('unfiltered' | 'filtered' | null) */
  unlockedMode: 'unfiltered' | 'filtered' | null;
  distinctUnlockedCount: number;
  /** Linear slope of V_dc vs V_rms for unlocked mode */
  slopeVdcPerVrms: number | null;
  interceptVdc: number | null;
  rSquared: number | null;
  meanRippleFactor: number | null;
  rippleErrorPercent: number | null;
  meanEfficiencyPercent: number | null;
  efficiencyErrorPercent: number | null;
  /** Optional filter comparison when readings exist in both modes */
  unfilteredMeanRipple: number | null;
  filteredMeanRipple: number | null;
  unfilteredMeanEfficiency: number | null;
  filteredMeanEfficiency: number | null;
}

// Circuit constants
export const AC_FREQUENCY_HZ = 50;
export const LOAD_RESISTOR_OHM = 1000;
export const FILTER_CAPACITOR_UF = 100;
export const DIODE_DROP_V = 0.7;
export const DIODE_FORWARD_OHM = 15;

export const MIN_INPUT_VRMS = 3.0;
export const MAX_INPUT_VRMS = 15.0;
export const DEFAULT_INPUT_VRMS = 6.0;
export const MIN_DISTINCT_READINGS = 3;
export const INPUT_DUP_TOL_V = 0.2;

// Ideal theoretical half-wave references (revealed ONLY after unlock!)
export const IDEAL_HW_RIPPLE_UNFILTERED = 1.21;
export const IDEAL_HW_EFFICIENCY_PERCENT = 40.6;
export const IDEAL_HW_SLOPE_VDC_PER_VRMS = Math.SQRT2 / Math.PI; // ~0.4502
export const IDEAL_HW_RIPPLE_FILTERED =
  1 / (2 * Math.sqrt(3) * AC_FREQUENCY_HZ * LOAD_RESISTOR_OHM * (FILTER_CAPACITOR_UF * 1e-6)); // ~0.0577

export const HW_INPUT_PRESETS = [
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

/**
 * Simulates steady-state half-wave rectifier waveform over 3 cycles and returns the last
 * 2 full cycles (0..40 ms) so capacitor filter charging/discharging is exact steady-state.
 */
export function sampleHalfWaveWaveforms(
  inputVrms: number,
  powerOn: boolean,
  filterOn: boolean,
  stepsPerCycle: number = 200
): ScopeSamplePoint[] {
  const periodS = 1 / AC_FREQUENCY_HZ; // 0.02 s = 20 ms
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
  const dividerGain = LOAD_RESISTOR_OHM / (LOAD_RESISTOR_OHM + DIODE_FORWARD_OHM);
  const dt = periodS / stepsPerCycle;
  const tau = LOAD_RESISTOR_OHM * (FILTER_CAPACITOR_UF * 1e-6); // 0.1 s
  const decay = Math.exp(-dt / tau);

  // Warm up 6 cycles for filtered steady-state capacitor voltage
  const warmupCycles = filterOn ? 6 : 0;
  let vCap = 0;

  const totalSimSteps = (warmupCycles + totalCycles) * stepsPerCycle;
  const startRecord = warmupCycles * stepsPerCycle;
  const samples: ScopeSamplePoint[] = [];

  for (let i = 0; i <= totalSimSteps; i++) {
    const t = i * dt;
    const vIn = vPeak * Math.sin(2 * Math.PI * AC_FREQUENCY_HZ * t);
    const vDiodeTarget = vIn > DIODE_DROP_V ? (vIn - DIODE_DROP_V) * dividerGain : 0;

    let vOut = 0;
    if (!filterOn) {
      vOut = vDiodeTarget;
    } else {
      if (i > 0) {
        vCap *= decay;
      }
      if (vDiodeTarget > vCap) {
        vCap = vDiodeTarget;
      }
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
 * Evaluates live half-wave rectifier meters directly from steady-state numerical integration.
 */
export function evaluateHalfWaveCircuit(
  inputVrms: number,
  powerOn: boolean,
  filterOn: boolean
): HalfWaveCircuitState {
  const safeVrms = roundTo(clamp(inputVrms, MIN_INPUT_VRMS, MAX_INPUT_VRMS), 1);
  const vPeak = safeVrms * Math.SQRT2;

  if (!powerOn) {
    return {
      powerOn: false,
      filterOn,
      inputVrms: safeVrms,
      inputVpeak: roundTo(vPeak, 2),
      outputVpeak: 0,
      vDc: 0,
      vRmsOut: 0,
      vRippleRms: 0,
      vRipplePp: 0,
      rippleFactor: 0,
      efficiencyPercent: 0,
      rippleFreqHz: 0,
      statusLabel: 'AC Power Switch is OFF — circuit de-energized (0.00 V)',
    };
  }

  const samples = sampleHalfWaveWaveforms(safeVrms, true, filterOn, 400);
  // Integrate over 1 exact steady-state cycle (samples 0..399)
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

  // Efficiency η = P_dc / P_ac_total where P_dc = V_dc^2 / R_L and P_ac_total = (V_rmsOut^2 / R_L) * (1 + r_f / R_L)
  const lossFactor = 1 + DIODE_FORWARD_OHM / LOAD_RESISTOR_OHM;
  const efficiencyPercent =
    vRmsOut > 1e-5 ? ((vDc * vDc) / (vRmsOut * vRmsOut * lossFactor)) * 100 : 0;

  return {
    powerOn: true,
    filterOn,
    inputVrms: safeVrms,
    inputVpeak: roundTo(vPeak, 2),
    outputVpeak: roundTo(vMax, 2),
    vDc: roundTo(vDc, 3),
    vRmsOut: roundTo(vRmsOut, 3),
    vRippleRms: roundTo(vRippleRms, 3),
    vRipplePp: roundTo(vRipplePp, 2),
    rippleFactor: roundTo(rippleFactor, 3),
    efficiencyPercent: roundTo(efficiencyPercent, 1),
    rippleFreqHz: AC_FREQUENCY_HZ,
    statusLabel: filterOn
      ? 'Half-Wave + 100 μF Filter ON — capacitor smooths pulses and reduces ripple'
      : 'Half-Wave (Filter OFF) — single diode conducts positive half-cycles only',
  };
}

/**
 * Validates whether current state can be recorded.
 * Strictly blocks Power OFF and duplicate input voltages under the same filter mode.
 */
export function validateHalfWaveReading(
  state: HalfWaveCircuitState,
  existingReadings: HalfWaveReading[]
): HalfWaveValidation {
  if (!state.powerOn) {
    return {
      allowed: false,
      reason: 'AC power is OFF. Switch the AC Power Key ON before recording a reading.',
    };
  }

  const sameMode = existingReadings.filter((r) => r.filterOn === state.filterOn);
  const dup = sameMode.find(
    (r) => Math.abs(r.inputVrms - state.inputVrms) < INPUT_DUP_TOL_V
  );
  if (dup) {
    return {
      allowed: false,
      reason: `Duplicate setting (${dup.inputVrms.toFixed(1)} V RMS with Filter ${dup.filterOn ? 'ON' : 'OFF'} already recorded). Select a different AC input voltage.`,
    };
  }

  return { allowed: true };
}

/**
 * Creates a reading with tiny realistic lab meter uncertainty (~±0.6%).
 */
export function createHalfWaveReading(
  id: string,
  state: HalfWaveCircuitState,
  index?: number
): HalfWaveReading {
  const seed = state.inputVrms * 31 + (state.filterOn ? 17 : 3);
  const dcNoise = 1 + deterministicJitter(seed, 0.008);
  const rmsNoise = 1 + deterministicJitter(seed + 19, 0.008);

  const vDc = roundTo(Math.max(0.01, state.vDc * dcNoise), 3);
  const vRmsOut = roundTo(Math.max(vDc, state.vRmsOut * rmsNoise), 3);
  const vRippleRms = roundTo(
    Math.sqrt(Math.max(0, vRmsOut * vRmsOut - vDc * vDc)),
    3
  );
  const rippleFactor = roundTo(vRippleRms / vDc, 3);
  const lossFactor = 1 + DIODE_FORWARD_OHM / LOAD_RESISTOR_OHM;
  const efficiencyPercent = roundTo(
    ((vDc * vDc) / (vRmsOut * vRmsOut * lossFactor)) * 100,
    1
  );

  return {
    id,
    index,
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

function countDistinctVoltages(list: HalfWaveReading[]): number {
  const kept: number[] = [];
  for (const r of list) {
    if (!kept.some((v) => Math.abs(v - r.inputVrms) < INPUT_DUP_TOL_V)) {
      kept.push(r.inputVrms);
    }
  }
  return kept.length;
}

function fitLinearVdcVsVrms(
  list: HalfWaveReading[]
): { slope: number; intercept: number; rSquared: number } | null {
  if (list.length < MIN_DISTINCT_READINGS) return null;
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
 * Computes half-wave rectifier summary.
 * Strictly locks results until >= 3 distinct AC input voltages exist in the same filter condition.
 */
export function computeHalfWaveSummary(readings: HalfWaveReading[]): HalfWaveSummary {
  const unfiltered = readings
    .filter((r) => !r.filterOn)
    .sort((a, b) => a.inputVrms - b.inputVrms);
  const filtered = readings
    .filter((r) => r.filterOn)
    .sort((a, b) => a.inputVrms - b.inputVrms);

  const unfilteredCount = countDistinctVoltages(unfiltered);
  const filteredCount = countDistinctVoltages(filtered);

  // Prefer unfiltered (standard textbook half-wave) if >= 3 distinct readings; otherwise filtered if >= 3
  const unlockedMode: 'unfiltered' | 'filtered' | null =
    unfilteredCount >= MIN_DISTINCT_READINGS
      ? 'unfiltered'
      : filteredCount >= MIN_DISTINCT_READINGS
      ? 'filtered'
      : null;

  const unfilteredMeanRipple =
    unfiltered.length > 0
      ? roundTo(unfiltered.reduce((s, r) => s + r.rippleFactor, 0) / unfiltered.length, 3)
      : null;
  const filteredMeanRipple =
    filtered.length > 0
      ? roundTo(filtered.reduce((s, r) => s + r.rippleFactor, 0) / filtered.length, 3)
      : null;
  const unfilteredMeanEfficiency =
    unfiltered.length > 0
      ? roundTo(unfiltered.reduce((s, r) => s + r.efficiencyPercent, 0) / unfiltered.length, 1)
      : null;
  const filteredMeanEfficiency =
    filtered.length > 0
      ? roundTo(filtered.reduce((s, r) => s + r.efficiencyPercent, 0) / filtered.length, 1)
      : null;

  if (!unlockedMode) {
    return {
      totalCount: readings.length,
      unfilteredCount,
      filteredCount,
      unlockedMode: null,
      distinctUnlockedCount: Math.max(unfilteredCount, filteredCount),
      slopeVdcPerVrms: null,
      interceptVdc: null,
      rSquared: null,
      meanRippleFactor: null,
      rippleErrorPercent: null,
      meanEfficiencyPercent: null,
      efficiencyErrorPercent: null,
      unfilteredMeanRipple: null,
      filteredMeanRipple: null,
      unfilteredMeanEfficiency: null,
      filteredMeanEfficiency: null,
    };
  }

  const activeList = unlockedMode === 'unfiltered' ? unfiltered : filtered;
  const fit = fitLinearVdcVsVrms(activeList);
  const meanRipple =
    activeList.reduce((s, r) => s + r.rippleFactor, 0) / activeList.length;
  const meanEff =
    activeList.reduce((s, r) => s + r.efficiencyPercent, 0) / activeList.length;

  const refRipple =
    unlockedMode === 'unfiltered'
      ? IDEAL_HW_RIPPLE_UNFILTERED
      : IDEAL_HW_RIPPLE_FILTERED;
  const rippleErrorPercent =
    (Math.abs(meanRipple - refRipple) / refRipple) * 100;

  const efficiencyErrorPercent =
    unlockedMode === 'unfiltered'
      ? (Math.abs(meanEff - IDEAL_HW_EFFICIENCY_PERCENT) / IDEAL_HW_EFFICIENCY_PERCENT) * 100
      : null;

  return {
    totalCount: readings.length,
    unfilteredCount,
    filteredCount,
    unlockedMode,
    distinctUnlockedCount: activeList.length,
    slopeVdcPerVrms: fit ? roundTo(fit.slope, 4) : null,
    interceptVdc: fit ? roundTo(fit.intercept, 3) : null,
    rSquared: fit ? roundTo(fit.rSquared, 4) : null,
    meanRippleFactor: roundTo(meanRipple, 3),
    rippleErrorPercent: roundTo(rippleErrorPercent, 2),
    meanEfficiencyPercent: roundTo(meanEff, 1),
    efficiencyErrorPercent:
      efficiencyErrorPercent !== null ? roundTo(efficiencyErrorPercent, 2) : null,
    unfilteredMeanRipple,
    filteredMeanRipple,
    unfilteredMeanEfficiency,
    filteredMeanEfficiency,
  };
}

export function isHalfWaveResultUnlocked(summary: HalfWaveSummary): boolean {
  return (
    summary.unlockedMode !== null &&
    summary.distinctUnlockedCount >= MIN_DISTINCT_READINGS &&
    summary.meanRippleFactor !== null
  );
}
