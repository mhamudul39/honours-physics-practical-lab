/**
 * Pure physics model for NPN Bipolar Junction Transistor (BJT) in
 * Common-Emitter (CE) configuration (BC547 / 2N2222 silicon NPN class).
 *
 * Supports:
 * - Output Characteristics: I_C (mA) vs V_CE (V) for selectable base current I_B (μA)
 * - Input Characteristics: I_B (μA) vs V_BE (V) for fixed collector-emitter voltage V_CE (V)
 * - Current gain β_dc = I_C / I_B and AC current gain β_ac = ΔI_C / ΔI_B
 * - Safe operating limits: V_CE <= 12.0 V, I_C <= 15.0 mA, P_C <= 150 mW
 */

export type TransistorMode = 'output' | 'input';

export const TRANSISTOR_MODEL_NAME = 'BC547 / 2N2222 (Si NPN)';
export const STANDARD_BETA_DC = 100;
export const EARLY_VOLTAGE_V = 100;
export const SATURATION_KNEE_V = 0.085;
export const VBE_KNEE_V = 0.65;

export const SAFE_MAX_VCE_V = 12.0;
export const SAFE_MAX_IC_MA = 15.0;
export const SAFE_MAX_POWER_MW = 150;

export const MIN_VCE_V = 0.0;
export const MAX_SLIDER_VCE_V = 14.0; // Allows testing safety limit (> 12 V)
export const MIN_IB_UA = 0;
export const MAX_SLIDER_IB_UA = 160; // Allows testing I_C > 15 mA safety limit

export const MIN_VBE_V = 0.0;
export const MAX_VBE_V = 0.80;

export const OUTPUT_IB_PRESETS_UA = [0, 20, 40, 60, 80, 100] as const;
export const OUTPUT_VCE_PRESETS_V = [0.2, 0.6, 1.0, 2.0, 4.0, 6.0, 8.0, 10.0] as const;
export const INPUT_VCE_PRESETS_V = [1.0, 5.0, 10.0] as const;
export const INPUT_VBE_PRESETS_V = [0.0, 0.4, 0.55, 0.62, 0.68, 0.72, 0.76] as const;

export const MIN_DISTINCT_IB_VALUES = 3;
export const MIN_DISTINCT_OUTPUT_VCE_VALUES = 3;
export const MIN_INPUT_READINGS = 3;
export const MIN_CONDUCTING_INPUT_POINTS = 2;
export const ACTIVE_REGION_MIN_VCE_V = 1.0;

export const DEFAULT_OUTPUT_IB_UA = 40;
export const DEFAULT_OUTPUT_VCE_V = 6.0;
export const DEFAULT_INPUT_VCE_V = 5.0;
export const DEFAULT_INPUT_VBE_V = 0.68;

export interface TransistorCircuitState {
  mode: TransistorMode;
  powerOn: boolean;
  vbeV: number;
  ibUa: number;
  vceV: number;
  icMa: number;
  powerMw: number;
  region: 'off' | 'cutoff' | 'saturation' | 'active';
  overVceLimit: boolean;
  overIcLimit: boolean;
  overPowerLimit: boolean;
  overLimit: boolean;
  instantBeta: number | null;
}

export interface TransistorReading {
  id: number;
  mode: TransistorMode;
  vbeV: number;
  ibUa: number;
  vceV: number;
  icMa: number;
  betaDc: number | null;
}

export interface TransistorValidationResult {
  allowed: boolean;
  reason?: string;
}

export interface TransistorSummary {
  totalReadings: number;
  outputCount: number;
  inputCount: number;
  distinctActiveIbCount: number;
  distinctActiveIbValues: number[];
  distinctOutputVceCount: number;
  hasOutputVceSweep: boolean;
  distinctInputVbeCount: number;
  conductingInputCount: number;
  hasInputCharacteristics: boolean;
  unlocked: boolean;
  meanBetaDc: number | null;
  acBetaFromSlope: number | null;
  percentErrorBeta: number | null;
  outputResistanceKOhm: number | null;
  inputDynamicResistanceOhm: number | null;
  inputKneeV: number | null;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function roundTo(val: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(val * f) / f;
}

/**
 * Forward-biased silicon Base-Emitter diode curve: I_B (μA) from V_BE (V) and V_CE (V).
 * Includes subtle Early base-width modulation shift (~15 mV right shift per 10 V V_CE).
 */
export function computeBaseCurrentUa(vbeV: number, vceV: number): number {
  if (vbeV <= 0.01) return 0;
  // Subtle Early feedback shift: higher V_CE narrows base slightly -> slightly lower I_B at same V_BE
  const vceShift = 0.002 * clamp(vceV, 0, 14);
  const vEff = Math.max(0, vbeV - vceShift);
  const vtEff = 0.036; // Effective thermal voltage (n * V_T for lab BJT)
  const iS = 1.6e-7; // μA scale saturation factor calibrated so V_BE=0.68 V -> ~40 μA, 0.74 V -> ~120 μA
  const raw = iS * (Math.exp(Math.min(vEff / vtEff, 24)) - 1);
  // Soft series base spreading resistance limiting above ~100 μA
  const ib = raw / (1 + raw / 420);
  return roundTo(clamp(ib, 0, 180), 1);
}

/**
 * Inverse of computeBaseCurrentUa: given desired I_B (μA) and V_CE (V) in output mode,
 * returns the corresponding steady base-emitter voltage V_BE (V).
 */
export function computeBaseEmitterVoltageV(ibUa: number, vceV: number): number {
  if (ibUa <= 0.05) return 0.0;
  let lo = 0.0;
  let hi = 0.90;
  for (let i = 0; i < 30; i++) {
    const mid = 0.5 * (lo + hi);
    if (computeBaseCurrentUa(mid, vceV) < ibUa) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return roundTo(0.5 * (lo + hi), 3);
}

/**
 * Collector current I_C (mA) for an NPN transistor in CE configuration as a function
 * of base current I_B (μA) and collector-emitter voltage V_CE (V).
 *
 * Models:
 * - Small cutoff leakage I_CEO ≈ 0.02 mA when I_B = 0 and V_CE > 0
 * - Saturation knee rising steeply from 0 to ~0.4 V: 1 - exp(-V_CE / 0.085)
 * - Active region amplification with Early effect: I_C = β_0 * I_B * (1 + V_CE / V_A)
 */
export function computeCollectorCurrentMa(ibUa: number, vceV: number): number {
  if (vceV <= 0.001) return 0;
  const satFactor = 1 - Math.exp(-vceV / SATURATION_KNEE_V);
  const earlyFactor = 1 + vceV / EARLY_VOLTAGE_V;
  const iCeoMa = 0.015 * satFactor * earlyFactor;
  const ibMa = Math.max(0, ibUa) / 1000;
  const icActiveMa = STANDARD_BETA_DC * ibMa * satFactor * earlyFactor;
  return roundTo(iCeoMa + icActiveMa, 2);
}

export function evaluateTransistorCircuit(params: {
  mode: TransistorMode;
  powerOn: boolean;
  outputIbUa: number;
  outputVceV: number;
  inputVceV: number;
  inputVbeV: number;
}): TransistorCircuitState {
  const { mode, powerOn } = params;

  if (!powerOn) {
    return {
      mode,
      powerOn: false,
      vbeV: 0,
      ibUa: 0,
      vceV: 0,
      icMa: 0,
      powerMw: 0,
      region: 'off',
      overVceLimit: false,
      overIcLimit: false,
      overPowerLimit: false,
      overLimit: false,
      instantBeta: null,
    };
  }

  let vbeV: number;
  let ibUa: number;
  let vceV: number;

  if (mode === 'output') {
    ibUa = roundTo(clamp(params.outputIbUa, MIN_IB_UA, MAX_SLIDER_IB_UA), 1);
    vceV = roundTo(clamp(params.outputVceV, MIN_VCE_V, MAX_SLIDER_VCE_V), 2);
    vbeV = computeBaseEmitterVoltageV(ibUa, vceV);
  } else {
    vceV = roundTo(clamp(params.inputVceV, MIN_VCE_V, MAX_SLIDER_VCE_V), 2);
    vbeV = roundTo(clamp(params.inputVbeV, MIN_VBE_V, MAX_VBE_V), 3);
    ibUa = computeBaseCurrentUa(vbeV, vceV);
  }

  const icMa = computeCollectorCurrentMa(ibUa, vceV);
  const powerMw = roundTo(vceV * icMa, 1);

  const overVceLimit = vceV > SAFE_MAX_VCE_V + 1e-6;
  const overIcLimit = icMa > SAFE_MAX_IC_MA + 1e-6;
  const overPowerLimit = powerMw > SAFE_MAX_POWER_MW + 1e-6;
  const overLimit = overVceLimit || overIcLimit || overPowerLimit;

  let region: TransistorCircuitState['region'];
  if (ibUa < 1.0) {
    region = 'cutoff';
  } else if (vceV < 0.5) {
    region = 'saturation';
  } else {
    region = 'active';
  }

  const instantBeta =
    ibUa >= 5 && vceV >= ACTIVE_REGION_MIN_VCE_V
      ? roundTo(icMa / (ibUa / 1000), 1)
      : null;

  return {
    mode,
    powerOn: true,
    vbeV,
    ibUa,
    vceV,
    icMa,
    powerMw,
    region,
    overVceLimit,
    overIcLimit,
    overPowerLimit,
    overLimit,
    instantBeta,
  };
}

export function validateTransistorReading(
  state: TransistorCircuitState,
  existing: TransistorReading[]
): TransistorValidationResult {
  if (!state.powerOn) {
    return {
      allowed: false,
      reason: 'DC Power is OFF. Switch Power ON before recording a reading.',
    };
  }

  if (state.overLimit) {
    const violated: string[] = [];
    if (state.overVceLimit) violated.push(`V_CE > ${SAFE_MAX_VCE_V.toFixed(0)} V`);
    if (state.overIcLimit) violated.push(`I_C > ${SAFE_MAX_IC_MA.toFixed(0)} mA`);
    if (state.overPowerLimit) violated.push(`P_C > ${SAFE_MAX_POWER_MW} mW`);
    return {
      allowed: false,
      reason: `Safety rating exceeded (${violated.join(', ')}). Reduce V_CE or I_B to protect the NPN transistor.`,
    };
  }

  if (state.mode === 'output') {
    const duplicate = existing.some(
      (r) =>
        r.mode === 'output' &&
        Math.abs(r.ibUa - state.ibUa) < 0.5 &&
        Math.abs(r.vceV - state.vceV) < 0.05
    );
    if (duplicate) {
      return {
        allowed: false,
        reason: `Duplicate output reading (I_B = ${state.ibUa.toFixed(0)} μA, V_CE = ${state.vceV.toFixed(1)} V already recorded). Change I_B or V_CE.`,
      };
    }
  } else {
    const duplicate = existing.some(
      (r) =>
        r.mode === 'input' &&
        Math.abs(r.vceV - state.vceV) < 0.1 &&
        Math.abs(r.vbeV - state.vbeV) < 0.005
    );
    if (duplicate) {
      return {
        allowed: false,
        reason: `Duplicate input reading (V_CE = ${state.vceV.toFixed(1)} V, V_BE = ${state.vbeV.toFixed(2)} V already recorded). Change V_BE or V_CE.`,
      };
    }
  }

  return { allowed: true };
}

export function createTransistorReading(
  id: number,
  state: TransistorCircuitState
): TransistorReading {
  const betaDc =
    state.ibUa >= 5 && state.vceV >= ACTIVE_REGION_MIN_VCE_V
      ? roundTo(state.icMa / (state.ibUa / 1000), 1)
      : null;

  return {
    id,
    mode: state.mode,
    vbeV: roundTo(state.vbeV, 3),
    ibUa: roundTo(state.ibUa, 1),
    vceV: roundTo(state.vceV, 2),
    icMa: roundTo(state.icMa, 2),
    betaDc,
  };
}

/**
 * Computes summary results strictly from user-recorded readings.
 * Current gain β stays locked (null) until the student has recorded active-region
 * output readings (V_CE >= 1.0 V, I_B > 0) for at least 3 distinct I_B values.
 */
export function computeTransistorSummary(
  readings: TransistorReading[]
): TransistorSummary {
  const outputReadings = readings.filter((r) => r.mode === 'output');
  const inputReadings = readings.filter((r) => r.mode === 'input');

  // Active region output readings with non-zero I_B
  const activeOutput = outputReadings.filter(
    (r) => r.ibUa >= 5 && r.vceV >= ACTIVE_REGION_MIN_VCE_V
  );

  // Distinct I_B levels (rounded to nearest μA)
  const ibMap = new Map<number, TransistorReading[]>();
  for (const r of activeOutput) {
    const key = Math.round(r.ibUa);
    const list = ibMap.get(key) ?? [];
    list.push(r);
    ibMap.set(key, list);
  }
  const distinctActiveIbValues = Array.from(ibMap.keys()).sort((a, b) => a - b);
  const distinctActiveIbCount = distinctActiveIbValues.length;

  // Output V_CE sweep requirement: >= 3 distinct V_CE values across output readings
  // AND at least one active I_B curve spanning >= 1.5 V in V_CE
  const distinctOutputVceCount = new Set(
    outputReadings.map((r) => Math.round(r.vceV * 10))
  ).size;
  let hasActiveVceSpan = false;
  for (const grp of ibMap.values()) {
    if (grp.length >= 2) {
      const vces = grp.map((r) => r.vceV);
      if (Math.max(...vces) - Math.min(...vces) >= 1.5) {
        hasActiveVceSpan = true;
        break;
      }
    }
  }
  const hasOutputVceSweep =
    distinctOutputVceCount >= MIN_DISTINCT_OUTPUT_VCE_VALUES && hasActiveVceSpan;

  // Input characteristic requirement: >= 3 distinct V_BE points with >= 2 conducting points (I_B >= 5 μA)
  const distinctInputVbeCount = new Set(
    inputReadings.map((r) => Math.round(r.vbeV * 100))
  ).size;
  const conductingInput = inputReadings
    .filter((r) => r.ibUa >= 5)
    .sort((a, b) => a.vbeV - b.vbeV);
  const conductingInputCount = conductingInput.length;
  const hasInputCharacteristics =
    distinctInputVbeCount >= MIN_INPUT_READINGS &&
    conductingInputCount >= MIN_CONDUCTING_INPUT_POINTS;

  const unlocked =
    distinctActiveIbCount >= MIN_DISTINCT_IB_VALUES &&
    hasOutputVceSweep &&
    hasInputCharacteristics;

  let meanBetaDc: number | null = null;
  let acBetaFromSlope: number | null = null;
  let percentErrorBeta: number | null = null;
  let outputResistanceKOhm: number | null = null;

  if (unlocked) {
    // Mean DC current gain β_dc = I_C / I_B across active readings
    const betas = activeOutput.map((r) => r.icMa / (r.ibUa / 1000));
    meanBetaDc = roundTo(
      betas.reduce((acc, b) => acc + b, 0) / betas.length,
      1
    );

    // OLS slope ΔI_C / ΔI_B across per-I_B averaged active I_C values
    const pts = distinctActiveIbValues.map((ibKey) => {
      const grp = ibMap.get(ibKey)!;
      const avgIcMa = grp.reduce((s, r) => s + r.icMa, 0) / grp.length;
      return { xMa: ibKey / 1000, yMa: avgIcMa };
    });
    const meanX = pts.reduce((s, p) => s + p.xMa, 0) / pts.length;
    const meanY = pts.reduce((s, p) => s + p.yMa, 0) / pts.length;
    let num = 0;
    let den = 0;
    for (const p of pts) {
      num += (p.xMa - meanX) * (p.yMa - meanY);
      den += (p.xMa - meanX) ** 2;
    }
    if (den > 1e-12) {
      acBetaFromSlope = roundTo(num / den, 1);
    }

    percentErrorBeta = roundTo(
      (Math.abs(meanBetaDc - STANDARD_BETA_DC) / STANDARD_BETA_DC) * 100,
      2
    );

    // Output dynamic resistance r_o = ΔV_CE / ΔI_C (in kΩ) across multi-V_CE active curves
    const roEstimates: number[] = [];
    for (const grp of ibMap.values()) {
      const sorted = [...grp].sort((a, b) => a.vceV - b.vceV);
      if (sorted.length >= 2) {
        const dv = sorted[sorted.length - 1].vceV - sorted[0].vceV;
        const diMa = sorted[sorted.length - 1].icMa - sorted[0].icMa;
        if (dv >= 1.5 && diMa > 0.01) {
          roEstimates.push(dv / diMa); // V / mA = kΩ
        }
      }
    }
    if (roEstimates.length > 0) {
      outputResistanceKOhm = roundTo(
        roEstimates.reduce((s, v) => s + v, 0) / roEstimates.length,
        1
      );
    }
  }

  // Input dynamic resistance r_i = ΔV_BE / ΔI_B (in Ω) when conducting input points exist
  let inputDynamicResistanceOhm: number | null = null;
  let inputKneeV: number | null = null;
  if (conductingInput.length >= 2) {
    const first = conductingInput[0];
    const last = conductingInput[conductingInput.length - 1];
    const dv = last.vbeV - first.vbeV;
    const diA = (last.ibUa - first.ibUa) * 1e-6;
    if (dv > 0.01 && diA > 1e-6) {
      inputDynamicResistanceOhm = Math.round(dv / diA);
      // Approximate knee x-intercept from conducting slope
      const slopeUaPerV = (last.ibUa - first.ibUa) / dv;
      if (slopeUaPerV > 1) {
        inputKneeV = roundTo(clamp(first.vbeV - first.ibUa / slopeUaPerV, 0.4, 0.75), 2);
      }
    }
  }

  return {
    totalReadings: readings.length,
    outputCount: outputReadings.length,
    inputCount: inputReadings.length,
    distinctActiveIbCount,
    distinctActiveIbValues,
    distinctOutputVceCount,
    hasOutputVceSweep,
    distinctInputVbeCount,
    conductingInputCount,
    hasInputCharacteristics,
    unlocked,
    meanBetaDc,
    acBetaFromSlope,
    percentErrorBeta,
    outputResistanceKOhm,
    inputDynamicResistanceOhm,
    inputKneeV,
  };
}

export function isTransistorResultUnlocked(
  readings: TransistorReading[]
): boolean {
  return computeTransistorSummary(readings).unlocked;
}

/**
 * Sample theoretical output characteristic curve I_C vs V_CE for a given I_B (μA).
 * Shown on the live graph only AFTER the student unlocks results.
 */
export function sampleOutputCurve(
  ibUa: number,
  maxVceV: number = SAFE_MAX_VCE_V
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  // Fine sampling in saturation knee [0, 1.0 V], coarser across active region [1.0, maxVceV]
  for (let v = 0; v <= 1.0; v += 0.05) {
    pts.push({ x: roundTo(v, 2), y: computeCollectorCurrentMa(ibUa, v) });
  }
  for (let v = 1.5; v <= maxVceV + 1e-6; v += 0.5) {
    pts.push({ x: roundTo(v, 2), y: computeCollectorCurrentMa(ibUa, v) });
  }
  return pts;
}

/**
 * Sample theoretical input characteristic curve I_B (μA) vs V_BE (V) for a fixed V_CE (V).
 */
export function sampleInputCurve(
  vceV: number
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  for (let v = 0; v <= MAX_VBE_V + 1e-6; v += 0.02) {
    pts.push({ x: roundTo(v, 3), y: computeBaseCurrentUa(v, vceV) });
  }
  return pts;
}
