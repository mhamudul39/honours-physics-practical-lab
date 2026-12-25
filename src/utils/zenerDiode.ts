/**
 * Pure semiconductor physics, power-rating protection, and signed-axis analysis for:
 * V-I Characteristics of a Zener Diode (5.1 V / 400 mW safe lab rating)
 *
 * Circuit:
 * - DC power supply with Rheostat wired as a potential divider (potentiometer)
 * - Series current-limiting protection resistor R_s = 100 Ω
 * - Silicon Zener diode (1N4733A nominal 5.1 V breakdown in reverse, ~0.7 V knee in forward)
 * - DC Voltmeter (V) in parallel across the Zener diode
 * - DC Milliammeter (mA) in series with the Zener diode
 */

export type ZenerBiasMode = 'reverse' | 'forward';

export interface ZenerCircuitState {
  biasMode: ZenerBiasMode;
  powerOn: boolean;
  /** Rheostat potential-divider fraction in [0, 1] */
  rheostatFraction: number;
  /** Tapped open-circuit voltage V_tap (V) */
  tapVoltageV: number;
  /** Positive magnitude of voltage across Zener diode (V) */
  diodeVoltageV: number;
  /** Positive magnitude of diode current (mA) */
  currentMa: number;
  /** Power dissipated in Zener diode P = V * I (mW) */
  powerMw: number;
  /** True when power dissipation exceeds safe rating (400 mW) */
  isOverPower: boolean;
  /** True when power approaches safe rating (320–400 mW) */
  isNearPowerLimit: boolean;
  /** Human-readable operating region description */
  regionLabel: string;
}

export interface ZenerReading {
  id: string;
  index?: number;
  biasMode: ZenerBiasMode;
  /** Rheostat tap voltage (V) */
  tapVoltageV: number;
  /** Measured diode voltage magnitude (V) */
  voltageV: number;
  /** Measured diode current magnitude (mA) */
  currentMa: number;
  /** Power dissipated P = V * I (mW) */
  powerMw: number;
  /** Static DC resistance R_dc = V / I */
  staticResistanceLabel: string;
}

export interface ZenerValidationResult {
  allowed: boolean;
  reason?: string;
}

export interface ZenerSummary {
  reverseCount: number;
  distinctReverseCount: number;
  breakdownReverseCount: number;
  forwardCount: number;
  distinctForwardCount: number;
  conductingForwardCount: number;
  /** Experimental Zener breakdown voltage V_Z (V) from breakdown tangent x-intercept */
  zenerVoltageV: number | null;
  /** Percentage error vs standard 5.10 V Zener voltage */
  zenerErrorPercent: number | null;
  /** Dynamic resistance in breakdown region r_z = ΔV / ΔI (Ω) */
  dynamicZenerResistanceOhm: number | null;
  /** Breakdown linear slope m = ΔI / ΔV (mA/V) */
  breakdownSlopeMaPerV: number | null;
  /** Breakdown linear intercept c (mA) for I = m * V + c (magnitude form) */
  breakdownInterceptMa: number | null;
  /** Coefficient of determination R^2 for breakdown fit */
  breakdownRSquared: number | null;
  /** Fit voltage span in breakdown region */
  breakdownFitMinV: number | null;
  breakdownFitMaxV: number | null;
  /** Optional forward knee voltage (V) when >= 3 distinct forward readings (>= 2 conducting) exist */
  forwardKneeVoltageV: number | null;
  /** Optional forward dynamic resistance (Ω) */
  forwardDynamicResistanceOhm: number | null;
}

export interface SignedAlignedAxis {
  min: number;
  max: number;
  step: number;
  ticks: number[];
  decimals: number;
}

// Lab circuit constants & ratings
export const SERIES_RESISTOR_OHM = 100;
export const REVERSE_SUPPLY_MAX_V = 14.5; // Allows demonstrating > 400 mW power overload safely
export const FORWARD_SUPPLY_MAX_V = 6.5;
export const MAX_SAFE_POWER_MW = 400; // Safe lab power rating ceiling (on a 0.5 W Zener)
export const WARN_POWER_MW = 320;
export const MAX_SAFE_FORWARD_CURRENT_MA = 50;

/** Standard nominal silicon Zener breakdown voltage & forward knee (revealed ONLY after unlock!) */
export const STANDARD_ZENER_VOLTAGE_V = 5.1;
export const STANDARD_FORWARD_KNEE_V = 0.7;

/** Unlock thresholds */
export const MIN_REVERSE_READINGS = 5;
export const MIN_BREAKDOWN_POINTS = 2;
export const BREAKDOWN_CURRENT_THRESHOLD_MA = 5.0;
export const MIN_FORWARD_FOR_KNEE = 3;

// Reverse Zener physical model parameters (1N4733A nominal 5.1 V at 300 K)
const ZENER_KNEE_V0 = 5.07;
const ZENER_SHARPNESS_V = 0.042;
const ZENER_KNEE_CURRENT_A = 0.002; // 2 mA at V_j = 5.07 V
const ZENER_BULK_RESISTANCE_OHM = 8.2; // Yields realistic r_z ≈ 9–12 Ω in breakdown

// Forward silicon Shockley + bulk resistance model (knee ≈ 0.70 V)
const THERMAL_VOLTAGE_V = 0.02585;
const FORWARD_IDEALITY = 1.88;
const FORWARD_ETA_VT = FORWARD_IDEALITY * THERMAL_VOLTAGE_V;
const FORWARD_SAT_CURRENT_A = 2.6e-9;
const FORWARD_BULK_RESISTANCE_OHM = 7.2;

// Duplicate detection tolerances
export const REVERSE_TAP_DUP_TOL_V = 0.25;
export const REVERSE_V_DUP_TOL_V = 0.02;
export const REVERSE_I_DUP_TOL_MA = 1.5;
export const FORWARD_V_DUP_TOL_V = 0.015;
export const FORWARD_TAP_DUP_TOL_V = 0.04;

// Student-friendly rheostat potential-divider presets
export const REVERSE_ZENER_PRESETS = [
  { label: '2.0 V tap', fraction: 2.0 / REVERSE_SUPPLY_MAX_V },
  { label: '4.0 V tap', fraction: 4.0 / REVERSE_SUPPLY_MAX_V },
  { label: '5.2 V tap', fraction: 5.2 / REVERSE_SUPPLY_MAX_V },
  { label: '6.8 V tap', fraction: 6.8 / REVERSE_SUPPLY_MAX_V },
  { label: '8.5 V tap', fraction: 8.5 / REVERSE_SUPPLY_MAX_V },
  { label: '10.2 V tap', fraction: 10.2 / REVERSE_SUPPLY_MAX_V },
  { label: '11.8 V tap', fraction: 11.8 / REVERSE_SUPPLY_MAX_V },
];

export const FORWARD_ZENER_PRESETS = [
  { label: '0.30 V tap', fraction: 0.3 / FORWARD_SUPPLY_MAX_V },
  { label: '0.60 V tap', fraction: 0.6 / FORWARD_SUPPLY_MAX_V },
  { label: '1.40 V tap', fraction: 1.4 / FORWARD_SUPPLY_MAX_V },
  { label: '2.60 V tap', fraction: 2.6 / FORWARD_SUPPLY_MAX_V },
  { label: '4.00 V tap', fraction: 4.0 / FORWARD_SUPPLY_MAX_V },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function deterministicJitter(seed: number, amplitude: number): number {
  const raw = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  const frac = raw - Math.floor(raw);
  return (frac * 2 - 1) * amplitude;
}

/**
 * Solves reverse-bias operating point (V_r, I_r) for tap voltage V_tap in series with R_s.
 * Below ~4.8 V current is negligible leakage (~0.00 mA); past ~5.1 V sharp Zener breakdown clamps V_r.
 */
export function solveReverseZenerOperatingPoint(
  tapVoltageV: number,
  seriesResistorOhm: number = SERIES_RESISTOR_OHM
): { diodeVoltageV: number; currentMa: number } {
  if (tapVoltageV <= 0) {
    return { diodeVoltageV: 0, currentMa: 0 };
  }

  const totalSeriesOhm = seriesResistorOhm + ZENER_BULK_RESISTANCE_OHM;
  const currentAFromVj = (vj: number) => {
    const leakA = 2e-6 * (1 - Math.exp(-vj / 0.2)) + vj / 2.5e6;
    const expArg = clamp((vj - ZENER_KNEE_V0) / ZENER_SHARPNESS_V, -80, 30);
    const zenerA = ZENER_KNEE_CURRENT_A * Math.exp(expArg);
    return leakA + zenerA;
  };

  let lo = 0;
  let hi = Math.min(tapVoltageV, ZENER_KNEE_V0 + 0.6);

  const residual = (vj: number) => vj + currentAFromVj(vj) * totalSeriesOhm - tapVoltageV;

  while (residual(hi) < 0 && hi < tapVoltageV + 0.5) {
    hi += 0.2;
  }

  for (let iter = 0; iter < 68; iter++) {
    const mid = 0.5 * (lo + hi);
    if (residual(mid) > 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }

  const vj = 0.5 * (lo + hi);
  const iA = Math.max(0, currentAFromVj(vj));
  const diodeVoltageV = Math.min(tapVoltageV, vj + iA * ZENER_BULK_RESISTANCE_OHM);
  return {
    diodeVoltageV,
    currentMa: iA * 1000,
  };
}

/**
 * Solves forward-bias operating point (V_f, I_f) — behaves like a silicon diode (knee ≈ 0.70 V).
 */
export function solveForwardZenerOperatingPoint(
  tapVoltageV: number,
  seriesResistorOhm: number = SERIES_RESISTOR_OHM
): { diodeVoltageV: number; currentMa: number } {
  if (tapVoltageV <= 0) {
    return { diodeVoltageV: 0, currentMa: 0 };
  }

  const totalSeriesOhm = seriesResistorOhm + FORWARD_BULK_RESISTANCE_OHM;
  let lo = 0;
  let hi = Math.min(tapVoltageV, 1.35);

  const residual = (vj: number) => {
    const iA = FORWARD_SAT_CURRENT_A * (Math.exp(vj / FORWARD_ETA_VT) - 1);
    return vj + iA * totalSeriesOhm - tapVoltageV;
  };

  while (residual(hi) < 0 && hi < tapVoltageV + 0.5) {
    hi += 0.1;
  }

  for (let iter = 0; iter < 64; iter++) {
    const mid = 0.5 * (lo + hi);
    if (residual(mid) > 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }

  const vj = 0.5 * (lo + hi);
  const iA = Math.max(0, FORWARD_SAT_CURRENT_A * (Math.exp(vj / FORWARD_ETA_VT) - 1));
  const diodeVoltageV = Math.min(tapVoltageV, vj + iA * FORWARD_BULK_RESISTANCE_OHM);
  return {
    diodeVoltageV,
    currentMa: iA * 1000,
  };
}

/**
 * Evaluates full live Zener diode bench state (meters, power dissipation P = V·I, and safety flags).
 */
export function evaluateZenerCircuit(
  biasMode: ZenerBiasMode,
  powerOn: boolean,
  rheostatFraction: number
): ZenerCircuitState {
  const frac = clamp(rheostatFraction, 0, 1);
  const maxSupply = biasMode === 'reverse' ? REVERSE_SUPPLY_MAX_V : FORWARD_SUPPLY_MAX_V;
  const tapVoltageV = powerOn ? roundTo(frac * maxSupply, 2) : 0;

  if (!powerOn) {
    return {
      biasMode,
      powerOn: false,
      rheostatFraction: frac,
      tapVoltageV: 0,
      diodeVoltageV: 0,
      currentMa: 0,
      powerMw: 0,
      isOverPower: false,
      isNearPowerLimit: false,
      regionLabel: 'Power key open — zero voltage, current & power',
    };
  }

  if (biasMode === 'reverse') {
    const { diodeVoltageV, currentMa } = solveReverseZenerOperatingPoint(tapVoltageV);
    const powerMw = diodeVoltageV * currentMa; // V * mA = mW
    const isOverPower = powerMw > MAX_SAFE_POWER_MW;
    const isNearPowerLimit = !isOverPower && powerMw >= WARN_POWER_MW;

    let regionLabel = 'Reverse blocking region (negligible leakage before breakdown)';
    if (isOverPower) {
      regionLabel = `Over-power hazard (${powerMw.toFixed(0)} mW > ${MAX_SAFE_POWER_MW} mW rating!)`;
    } else if (currentMa >= BREAKDOWN_CURRENT_THRESHOLD_MA) {
      regionLabel = 'Zener breakdown & voltage regulation region (steep current rise)';
    } else if (currentMa >= 0.3) {
      regionLabel = 'Breakdown knee onset (current beginning to rise sharply)';
    }

    return {
      biasMode: 'reverse',
      powerOn: true,
      rheostatFraction: frac,
      tapVoltageV,
      diodeVoltageV: roundTo(diodeVoltageV, 3),
      currentMa: roundTo(currentMa, 2),
      powerMw: roundTo(powerMw, 1),
      isOverPower,
      isNearPowerLimit,
      regionLabel,
    };
  }

  // Forward bias
  const { diodeVoltageV, currentMa } = solveForwardZenerOperatingPoint(tapVoltageV);
  const powerMw = diodeVoltageV * currentMa;
  const isOverPower = powerMw > MAX_SAFE_POWER_MW || currentMa > MAX_SAFE_FORWARD_CURRENT_MA;
  const isNearPowerLimit =
    !isOverPower && (powerMw >= WARN_POWER_MW || currentMa >= 42);

  let regionLabel = 'Forward cut-in region (below silicon barrier)';
  if (isOverPower) {
    regionLabel = 'Safe forward rating exceeded — lower rheostat immediately';
  } else if (currentMa >= BREAKDOWN_CURRENT_THRESHOLD_MA) {
    regionLabel = 'Forward linear conducting region (normal silicon diode)';
  } else if (currentMa >= 0.4) {
    regionLabel = 'Forward knee transition region';
  }

  return {
    biasMode: 'forward',
    powerOn: true,
    rheostatFraction: frac,
    tapVoltageV,
    diodeVoltageV: roundTo(diodeVoltageV, 3),
    currentMa: roundTo(currentMa, 2),
    powerMw: roundTo(powerMw, 1),
    isOverPower,
    isNearPowerLimit,
    regionLabel,
  };
}

/**
 * Validates whether the current bench state can be recorded.
 * Strictly blocks power OFF, over-power rating (> 400 mW), and duplicate settings.
 */
export function validateZenerReading(
  state: ZenerCircuitState,
  existingReadings: ZenerReading[]
): ZenerValidationResult {
  if (!state.powerOn) {
    return {
      allowed: false,
      reason: 'Power key is OFF. Switch the DC power key ON before recording a reading.',
    };
  }

  if (state.isOverPower) {
    return {
      allowed: false,
      reason:
        state.biasMode === 'reverse'
          ? `Power rating exceeded (${state.powerMw.toFixed(0)} mW > ${MAX_SAFE_POWER_MW} mW max). Lower the rheostat to prevent Zener thermal burnout.`
          : `Safe forward rating exceeded (${state.currentMa.toFixed(1)} mA / ${state.powerMw.toFixed(0)} mW). Lower the rheostat before recording.`,
    };
  }

  const sameBias = existingReadings.filter((r) => r.biasMode === state.biasMode);

  if (state.biasMode === 'reverse') {
    const duplicate = sameBias.find(
      (r) =>
        Math.abs(r.tapVoltageV - state.tapVoltageV) < REVERSE_TAP_DUP_TOL_V ||
        (Math.abs(r.voltageV - state.diodeVoltageV) < REVERSE_V_DUP_TOL_V &&
          Math.abs(r.currentMa - state.currentMa) < REVERSE_I_DUP_TOL_MA)
    );
    if (duplicate) {
      return {
        allowed: false,
        reason: `Duplicate reverse setting (near V_tap = ${duplicate.tapVoltageV.toFixed(2)} V / V_r = ${duplicate.voltageV.toFixed(2)} V already recorded). Move the rheostat to a distinct setting.`,
      };
    }
  } else {
    const duplicate = sameBias.find(
      (r) =>
        Math.abs(r.voltageV - state.diodeVoltageV) < FORWARD_V_DUP_TOL_V ||
        Math.abs(r.tapVoltageV - state.tapVoltageV) < FORWARD_TAP_DUP_TOL_V
    );
    if (duplicate) {
      return {
        allowed: false,
        reason: `Duplicate forward setting (near V_f = ${duplicate.voltageV.toFixed(2)} V already recorded). Move the rheostat to a distinct forward voltage.`,
      };
    }
  }

  return { allowed: true };
}

/**
 * Creates a ZenerReading with subtle realistic meter jitter.
 */
export function createZenerReading(
  id: string,
  state: ZenerCircuitState,
  index?: number
): ZenerReading {
  const vAmp = state.biasMode === 'reverse' ? 0.012 : 0.004;
  const vJitter =
    state.diodeVoltageV > 0.1
      ? deterministicJitter(state.tapVoltageV * 29 + 5, vAmp)
      : 0;
  const iJitter =
    state.currentMa > 0.3
      ? deterministicJitter(
          state.tapVoltageV * 47 + 13,
          Math.min(0.35, state.currentMa * 0.012)
        )
      : 0;

  const voltageV = roundTo(Math.max(0, state.diodeVoltageV + vJitter), 3);
  const currentMa = roundTo(Math.max(0, state.currentMa + iJitter), 2);
  const powerMw = roundTo(voltageV * currentMa, 1);
  const staticResistanceLabel =
    currentMa >= 0.05
      ? `${roundTo((voltageV / currentMa) * 1000, 1).toFixed(1)} Ω`
      : 'High (> 100 kΩ)';

  return {
    id,
    index,
    biasMode: state.biasMode,
    tapVoltageV: roundTo(state.tapVoltageV, 2),
    voltageV,
    currentMa,
    powerMw,
    staticResistanceLabel,
  };
}

function fitLinearConductingPoints(
  points: ZenerReading[]
): {
  slopeMaPerV: number;
  interceptMa: number;
  dynamicOhm: number;
  voltageInterceptV: number;
  rSquared: number;
  minV: number;
  maxV: number;
} | null {
  if (points.length < MIN_BREAKDOWN_POINTS) return null;
  const sorted = [...points].sort((a, b) => a.voltageV - b.voltageV);
  const n = sorted.length;
  const meanV = sorted.reduce((s, r) => s + r.voltageV, 0) / n;
  const meanI = sorted.reduce((s, r) => s + r.currentMa, 0) / n;

  let sVV = 0;
  let sVI = 0;
  let sII = 0;
  for (const r of sorted) {
    const dv = r.voltageV - meanV;
    const di = r.currentMa - meanI;
    sVV += dv * dv;
    sVI += dv * di;
    sII += di * di;
  }

  if (sVV < 1e-7 || sVI <= 0) return null;

  const slopeMaPerV = sVI / sVV;
  const interceptMa = meanI - slopeMaPerV * meanV;
  const dynamicOhm = 1000 / slopeMaPerV;
  const voltageInterceptV = -interceptMa / slopeMaPerV;
  const rSquared = sII > 1e-8 ? clamp((sVI * sVI) / (sVV * sII), 0, 1) : 1;

  return {
    slopeMaPerV,
    interceptMa,
    dynamicOhm,
    voltageInterceptV,
    rSquared,
    minV: sorted[0].voltageV,
    maxV: sorted[sorted.length - 1].voltageV,
  };
}

function countDistinctReverse(readings: ZenerReading[]): number {
  const kept: ZenerReading[] = [];
  for (const r of readings) {
    const dup = kept.some(
      (k) =>
        Math.abs(k.tapVoltageV - r.tapVoltageV) < REVERSE_TAP_DUP_TOL_V ||
        (Math.abs(k.voltageV - r.voltageV) < REVERSE_V_DUP_TOL_V &&
          Math.abs(k.currentMa - r.currentMa) < REVERSE_I_DUP_TOL_MA)
    );
    if (!dup) kept.push(r);
  }
  return kept.length;
}

function countDistinctForward(readings: ZenerReading[]): number {
  const kept: number[] = [];
  for (const r of readings) {
    if (!kept.some((v) => Math.abs(v - r.voltageV) < FORWARD_V_DUP_TOL_V)) {
      kept.push(r.voltageV);
    }
  }
  return kept.length;
}

/**
 * Computes Zener breakdown voltage V_Z, dynamic breakdown resistance r_z = ΔV/ΔI,
 * percentage error vs standard 5.10 V, and optional forward knee voltage from actual readings.
 */
export function computeZenerSummary(readings: ZenerReading[]): ZenerSummary {
  const reverse = readings
    .filter((r) => r.biasMode === 'reverse')
    .sort((a, b) => a.tapVoltageV - b.tapVoltageV);
  const forward = readings
    .filter((r) => r.biasMode === 'forward')
    .sort((a, b) => a.voltageV - b.voltageV);

  const distinctReverseCount = countDistinctReverse(reverse);
  const distinctForwardCount = countDistinctForward(forward);

  const breakdownPoints = reverse.filter(
    (r) => r.currentMa >= BREAKDOWN_CURRENT_THRESHOLD_MA
  );
  const breakdownReverseCount = countDistinctReverse(breakdownPoints);

  const conductingForward = forward.filter(
    (r) => r.currentMa >= BREAKDOWN_CURRENT_THRESHOLD_MA
  );
  const conductingForwardCount = countDistinctForward(conductingForward);

  const fwdFit =
    distinctForwardCount >= MIN_FORWARD_FOR_KNEE &&
    conductingForwardCount >= MIN_BREAKDOWN_POINTS
      ? fitLinearConductingPoints(conductingForward)
      : null;

  const unlocked =
    distinctReverseCount >= MIN_REVERSE_READINGS &&
    breakdownReverseCount >= MIN_BREAKDOWN_POINTS;

  const revFit = unlocked ? fitLinearConductingPoints(breakdownPoints) : null;

  if (!revFit) {
    return {
      reverseCount: reverse.length,
      distinctReverseCount,
      breakdownReverseCount,
      forwardCount: forward.length,
      distinctForwardCount,
      conductingForwardCount,
      zenerVoltageV: null,
      zenerErrorPercent: null,
      dynamicZenerResistanceOhm: null,
      breakdownSlopeMaPerV: null,
      breakdownInterceptMa: null,
      breakdownRSquared: null,
      breakdownFitMinV: null,
      breakdownFitMaxV: null,
      forwardKneeVoltageV: fwdFit ? roundTo(fwdFit.voltageInterceptV, 3) : null,
      forwardDynamicResistanceOhm: fwdFit ? roundTo(fwdFit.dynamicOhm, 2) : null,
    };
  }

  const zenerErrorPercent =
    (Math.abs(revFit.voltageInterceptV - STANDARD_ZENER_VOLTAGE_V) /
      STANDARD_ZENER_VOLTAGE_V) *
    100;

  return {
    reverseCount: reverse.length,
    distinctReverseCount,
    breakdownReverseCount,
    forwardCount: forward.length,
    distinctForwardCount,
    conductingForwardCount,
    zenerVoltageV: roundTo(revFit.voltageInterceptV, 3),
    zenerErrorPercent: roundTo(zenerErrorPercent, 2),
    dynamicZenerResistanceOhm: roundTo(revFit.dynamicOhm, 2),
    breakdownSlopeMaPerV: roundTo(revFit.slopeMaPerV, 2),
    breakdownInterceptMa: roundTo(revFit.interceptMa, 2),
    breakdownRSquared: roundTo(revFit.rSquared, 4),
    breakdownFitMinV: revFit.minV,
    breakdownFitMaxV: revFit.maxV,
    forwardKneeVoltageV: fwdFit ? roundTo(fwdFit.voltageInterceptV, 3) : null,
    forwardDynamicResistanceOhm: fwdFit ? roundTo(fwdFit.dynamicOhm, 2) : null,
  };
}

export function isZenerResultUnlocked(summary: ZenerSummary): boolean {
  return (
    summary.distinctReverseCount >= MIN_REVERSE_READINGS &&
    summary.breakdownReverseCount >= MIN_BREAKDOWN_POINTS &&
    summary.zenerVoltageV !== null &&
    summary.dynamicZenerResistanceOhm !== null
  );
}

/**
 * Builds a strictly equal-step, non-skipping signed axis covering [minVal, maxVal]
 * and passing cleanly through 0 so bipolar (Quadrant I + Quadrant III) graphs never skip ticks.
 */
export function buildSignedAlignedAxis(
  minVal: number,
  maxVal: number,
  targetIntervals: number = 6
): SignedAlignedAxis {
  const safeMin = Math.min(0, minVal);
  const safeMax = Math.max(0, maxVal);
  const rawSpan = Math.max(1e-6, safeMax - safeMin);
  const roughStep = rawSpan / Math.max(3, targetIntervals);
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;

  let niceMult = 1;
  if (norm <= 1.0) niceMult = 1;
  else if (norm <= 2.0) niceMult = 2;
  else if (norm <= 2.5) niceMult = 2.5;
  else if (norm <= 5.0) niceMult = 5;
  else niceMult = 10;

  const step = niceMult * mag;
  const minSteps = Math.floor(safeMin / step - 1e-9);
  const maxSteps = Math.ceil(safeMax / step + 1e-9);

  const ticks: number[] = [];
  for (let k = minSteps; k <= maxSteps; k++) {
    const val = roundTo(k * step, 6);
    ticks.push(Object.is(val, -0) ? 0 : val);
  }

  const decimals = step < 0.1 ? 2 : step < 1 ? 1 : 0;
  return {
    min: ticks[0],
    max: ticks[ticks.length - 1],
    step,
    ticks,
    decimals,
  };
}
