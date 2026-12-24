/**
 * Pure semiconductor physics and lab measurement engine for:
 * V-I Characteristics of a Silicon Diode (p-n Junction)
 *
 * Circuit:
 * - DC supply with Rheostat wired as a potential divider (potentiometer)
 * - Series current-limiting protection resistor R_s = 100 Ω
 * - Silicon p-n junction diode (room temperature T = 300 K)
 * - Voltmeter (V) connected in parallel across the diode
 * - Milliammeter (mA in forward bias) / Microammeter (μA in reverse bias) in series
 */

export type DiodeBiasMode = 'forward' | 'reverse';

export interface DiodeCircuitState {
  biasMode: DiodeBiasMode;
  powerOn: boolean;
  /** Rheostat potential-divider tap fraction in [0, 1] */
  rheostatFraction: number;
  /** Tapped open-circuit potentiometer voltage V_tap (V) */
  tapVoltageV: number;
  /** True voltage across the diode (V, positive magnitude in active bias) */
  diodeVoltageV: number;
  /** True forward current in mA (0 in reverse bias) */
  forwardCurrentMa: number;
  /** True reverse leakage current in μA (0 in forward bias) */
  reverseCurrentUa: number;
  /** True power dissipated in the diode (mW) */
  diodePowerMw: number;
  /** True when forward current exceeds safe maximum (50 mA) */
  isOvercurrent: boolean;
  /** True when forward current approaches the safe limit (42–50 mA) */
  isNearMaxCurrent: boolean;
  /** Conducting region status for forward bias */
  regionLabel: string;
}

export interface DiodeReading {
  id: string;
  index?: number;
  biasMode: DiodeBiasMode;
  /** Rheostat tap voltage (V) */
  tapVoltageV: number;
  /** Measured diode voltage (V, positive magnitude for each bias table) */
  voltageV: number;
  /** Measured current in mA (forward) or μA (reverse) */
  currentValue: number;
  /** Unit of currentValue */
  currentUnit: 'mA' | 'μA';
  /** Static DC resistance R_dc = V / I (Ω in forward, MΩ in reverse, or null when I ≈ 0) */
  staticResistanceLabel: string;
}

export interface DiodeValidationResult {
  allowed: boolean;
  reason?: string;
}

export interface DiodeSummary {
  forwardCount: number;
  distinctForwardCount: number;
  conductingForwardCount: number;
  reverseCount: number;
  distinctReverseCount: number;
  /** Dynamic forward resistance r_d = ΔV / ΔI (Ω) from linear conducting slope */
  dynamicResistanceOhm: number | null;
  /** Linear-region slope m = ΔI / ΔV (mA/V) */
  linearSlopeMaPerV: number | null;
  /** Linear-region y-intercept c (mA) for I = m * V + c */
  linearInterceptMa: number | null;
  /** Experimental knee / cut-in voltage V_knee = -c / m (V) */
  kneeVoltageV: number | null;
  /** Percentage error of V_knee compared with standard Si knee voltage (0.70 V) */
  kneeErrorPercent: number | null;
  /** Coefficient of determination R^2 for linear conducting fit */
  linearRSquared: number | null;
  /** Static DC resistance R_dc = V / I (Ω) at highest recorded forward current */
  staticResistanceAtMaxOhm: number | null;
  /** Mean reverse leakage current (μA) from recorded reverse readings */
  meanReverseCurrentUa: number | null;
  /** Minimum voltage used in the linear conducting region fit */
  linearFitMinV: number | null;
  /** Maximum voltage used in the linear conducting region fit */
  linearFitMaxV: number | null;
}

// Physical constants & lab component ratings
export const SERIES_PROTECTION_RESISTOR_OHM = 100;
export const FORWARD_SUPPLY_MAX_V = 6.5; // Allows demonstrating >50 mA overcurrent safely
export const REVERSE_SUPPLY_MAX_V = 15.0; // Standard safe reverse sweep well below breakdown
export const MAX_SAFE_FORWARD_CURRENT_MA = 50.0;
export const WARN_FORWARD_CURRENT_MA = 42.0;

/** Standard reference silicon diode knee voltage at 300 K (only shown after unlock!) */
export const STANDARD_SI_KNEE_V = 0.7;

/** Minimum distinct forward readings required to unlock knee voltage & dynamic resistance */
export const MIN_FORWARD_READINGS = 5;
/** Minimum distinct conducting-region points (I_f >= 5 mA) needed for tangent slope */
export const MIN_CONDUCTING_POINTS = 2;
/** Minimum current threshold (mA) considered inside the linear conducting region */
export const CONDUCTING_CURRENT_THRESHOLD_MA = 5.0;

// Internal Shockley + bulk resistance model for a realistic 1N4007 silicon diode at 300 K
const THERMAL_VOLTAGE_V = 0.02585; // kT / q at 300 K
const IDEALITY_FACTOR = 1.88;
const ETA_VT = IDEALITY_FACTOR * THERMAL_VOLTAGE_V; // ≈ 0.0486 V
const SATURATION_CURRENT_A = 2.6e-9; // Gives knee bend right around 0.68–0.71 V
const BULK_SERIES_RESISTANCE_OHM = 7.2; // Gives realistic r_d ≈ 9–12 Ω in conducting region

// Reverse saturation & surface leakage model (small μA current)
const REVERSE_SATURATION_UA = 1.8;
const REVERSE_LEAKAGE_MOHM = 4.0; // 15 V / 4 MΩ = 3.75 μA additional surface leakage

// Duplicate tolerances
export const FORWARD_DUPLICATE_TOLERANCE_V = 0.015;
export const FORWARD_TAP_DUPLICATE_TOLERANCE_V = 0.04;
export const REVERSE_DUPLICATE_TOLERANCE_V = 0.25;

// Quick preset rheostat fractions for student convenience
export const FORWARD_RHEOSTAT_PRESETS = [
  { label: '0.25 V tap', fraction: 0.25 / FORWARD_SUPPLY_MAX_V },
  { label: '0.50 V tap', fraction: 0.5 / FORWARD_SUPPLY_MAX_V },
  { label: '0.70 V tap', fraction: 0.7 / FORWARD_SUPPLY_MAX_V },
  { label: '1.20 V tap', fraction: 1.2 / FORWARD_SUPPLY_MAX_V },
  { label: '2.20 V tap', fraction: 2.2 / FORWARD_SUPPLY_MAX_V },
  { label: '3.50 V tap', fraction: 3.5 / FORWARD_SUPPLY_MAX_V },
  { label: '4.80 V tap', fraction: 4.8 / FORWARD_SUPPLY_MAX_V },
];

export const REVERSE_RHEOSTAT_PRESETS = [
  { label: '2.0 V', fraction: 2.0 / REVERSE_SUPPLY_MAX_V },
  { label: '5.0 V', fraction: 5.0 / REVERSE_SUPPLY_MAX_V },
  { label: '8.0 V', fraction: 8.0 / REVERSE_SUPPLY_MAX_V },
  { label: '11.0 V', fraction: 11.0 / REVERSE_SUPPLY_MAX_V },
  { label: '14.0 V', fraction: 14.0 / REVERSE_SUPPLY_MAX_V },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Deterministic small measurement noise (simulates real voltmeter / milliammeter least-count jitter)
 * keyed strictly by bias mode and tap voltage so repeated queries are reproducible.
 */
function deterministicJitter(seed: number, amplitude: number): number {
  const raw = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  const frac = raw - Math.floor(raw); // [0, 1)
  return (frac * 2 - 1) * amplitude;
}

/**
 * Solves forward diode current I_f (A) and diode terminal voltage V_d (V)
 * for a Thevenin tap voltage V_tap in series with protection resistor R_s:
 *
 *   V_tap = V_j + I * (R_s + r_b)
 *   I     = I_s * (exp(V_j / (eta * V_T)) - 1)
 *   V_d   = V_j + I * r_b
 *
 * Solved robustly via monotone bisection on junction voltage V_j.
 */
export function solveForwardDiodeOperatingPoint(
  tapVoltageV: number,
  seriesResistorOhm: number = SERIES_PROTECTION_RESISTOR_OHM
): { diodeVoltageV: number; currentMa: number } {
  if (tapVoltageV <= 0) {
    return { diodeVoltageV: 0, currentMa: 0 };
  }

  const totalSeriesOhm = seriesResistorOhm + BULK_SERIES_RESISTANCE_OHM;
  let lo = 0;
  let hi = Math.min(tapVoltageV, 1.35);

  const residual = (vj: number) => {
    const iA = SATURATION_CURRENT_A * (Math.exp(vj / ETA_VT) - 1);
    return vj + iA * totalSeriesOhm - tapVoltageV;
  };

  // Expand upper bound if needed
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
  const currentA = Math.max(0, SATURATION_CURRENT_A * (Math.exp(vj / ETA_VT) - 1));
  const diodeVoltageV = Math.min(tapVoltageV, vj + currentA * BULK_SERIES_RESISTANCE_OHM);
  return {
    diodeVoltageV,
    currentMa: currentA * 1000,
  };
}

/**
 * Computes reverse leakage current I_r (μA) for a reverse bias voltage V_r (V).
 * Remains tiny (few microamperes) well below reverse breakdown.
 */
export function computeReverseLeakageUa(reverseVoltageV: number): number {
  if (reverseVoltageV <= 0) return 0;
  const thermalSat = REVERSE_SATURATION_UA * (1 - Math.exp(-reverseVoltageV / 0.15));
  const surfaceLeakage = reverseVoltageV / REVERSE_LEAKAGE_MOHM; // V / MΩ = μA
  return thermalSat + surfaceLeakage;
}

/**
 * Evaluates full real-time circuit state (meters, safety flags, operating region).
 */
export function evaluateDiodeCircuit(
  biasMode: DiodeBiasMode,
  powerOn: boolean,
  rheostatFraction: number
): DiodeCircuitState {
  const frac = clamp(rheostatFraction, 0, 1);
  const maxSupply = biasMode === 'forward' ? FORWARD_SUPPLY_MAX_V : REVERSE_SUPPLY_MAX_V;
  const tapVoltageV = powerOn ? roundTo(frac * maxSupply, 2) : 0;

  if (!powerOn) {
    return {
      biasMode,
      powerOn: false,
      rheostatFraction: frac,
      tapVoltageV: 0,
      diodeVoltageV: 0,
      forwardCurrentMa: 0,
      reverseCurrentUa: 0,
      diodePowerMw: 0,
      isOvercurrent: false,
      isNearMaxCurrent: false,
      regionLabel: 'Power key open — zero voltage & current',
    };
  }

  if (biasMode === 'forward') {
    const { diodeVoltageV, currentMa } = solveForwardDiodeOperatingPoint(tapVoltageV);
    const isOvercurrent = currentMa > MAX_SAFE_FORWARD_CURRENT_MA;
    const isNearMaxCurrent = !isOvercurrent && currentMa >= WARN_FORWARD_CURRENT_MA;

    let regionLabel = 'Cut-in region (depletion barrier active)';
    if (isOvercurrent) {
      regionLabel = 'Overcurrent hazard — exceeds 50 mA limit';
    } else if (currentMa >= CONDUCTING_CURRENT_THRESHOLD_MA) {
      regionLabel = 'Linear conducting region (low dynamic resistance)';
    } else if (currentMa >= 0.4) {
      regionLabel = 'Knee transition region (current rising steeply)';
    }

    return {
      biasMode: 'forward',
      powerOn: true,
      rheostatFraction: frac,
      tapVoltageV,
      diodeVoltageV: roundTo(diodeVoltageV, 3),
      forwardCurrentMa: roundTo(currentMa, 2),
      reverseCurrentUa: 0,
      diodePowerMw: roundTo(diodeVoltageV * currentMa, 2),
      isOvercurrent,
      isNearMaxCurrent,
      regionLabel,
    };
  }

  // Reverse bias: voltage drop across R_s = 100 Ω at ~5 μA is < 0.0005 V, so V_r ≈ V_tap
  const reverseCurrentUa = computeReverseLeakageUa(tapVoltageV);
  const diodeVoltageV = Math.max(
    0,
    tapVoltageV - (reverseCurrentUa * 1e-6) * SERIES_PROTECTION_RESISTOR_OHM
  );

  return {
    biasMode: 'reverse',
    powerOn: true,
    rheostatFraction: frac,
    tapVoltageV,
    diodeVoltageV: roundTo(diodeVoltageV, 2),
    forwardCurrentMa: 0,
    reverseCurrentUa: roundTo(reverseCurrentUa, 2),
    diodePowerMw: roundTo((diodeVoltageV * reverseCurrentUa) / 1000, 4),
    isOvercurrent: false,
    isNearMaxCurrent: false,
    regionLabel:
      tapVoltageV < 0.05
        ? 'Zero reverse bias'
        : 'Reverse blocking region (tiny saturation current)',
  };
}

/**
 * Validates whether the current bench state can be recorded as a new distinct reading.
 * Enforces: power ON, safe current (<= 50 mA), and strict duplicate refusal.
 */
export function validateDiodeReading(
  state: DiodeCircuitState,
  existingReadings: DiodeReading[]
): DiodeValidationResult {
  if (!state.powerOn) {
    return {
      allowed: false,
      reason: 'Power key is OFF. Switch the DC power key ON before recording a reading.',
    };
  }

  if (state.biasMode === 'forward' && state.isOvercurrent) {
    return {
      allowed: false,
      reason: `Unsafe current (${state.forwardCurrentMa.toFixed(1)} mA > ${MAX_SAFE_FORWARD_CURRENT_MA.toFixed(0)} mA limit). Reduce the rheostat slider before recording.`,
    };
  }

  const sameBiasReadings = existingReadings.filter((r) => r.biasMode === state.biasMode);

  if (state.biasMode === 'forward') {
    const duplicate = sameBiasReadings.find(
      (r) =>
        Math.abs(r.voltageV - state.diodeVoltageV) < FORWARD_DUPLICATE_TOLERANCE_V ||
        Math.abs(r.tapVoltageV - state.tapVoltageV) < FORWARD_TAP_DUPLICATE_TOLERANCE_V
    );
    if (duplicate) {
      return {
        allowed: false,
        reason: `Duplicate forward setting (near V_f = ${duplicate.voltageV.toFixed(2)} V already recorded). Move the rheostat slider to a distinct voltage.`,
      };
    }
  } else {
    const duplicate = sameBiasReadings.find(
      (r) => Math.abs(r.voltageV - state.diodeVoltageV) < REVERSE_DUPLICATE_TOLERANCE_V
    );
    if (duplicate) {
      return {
        allowed: false,
        reason: `Duplicate reverse voltage (near V_r = ${duplicate.voltageV.toFixed(1)} V already recorded). Adjust the rheostat to a distinct reverse voltage.`,
      };
    }
  }

  return { allowed: true };
}

/**
 * Creates a measured DiodeReading with subtle realistic meter jitter (preserving physical monotonicity).
 */
export function createDiodeReading(
  id: string,
  state: DiodeCircuitState,
  index?: number
): DiodeReading {
  if (state.biasMode === 'forward') {
    const vJitter =
      state.diodeVoltageV > 0.05
        ? deterministicJitter(state.tapVoltageV * 31 + 7, 0.004)
        : 0;
    const iJitter =
      state.forwardCurrentMa > 0.2
        ? deterministicJitter(state.tapVoltageV * 53 + 11, Math.min(0.25, state.forwardCurrentMa * 0.012))
        : 0;

    const voltageV = roundTo(Math.max(0, state.diodeVoltageV + vJitter), 3);
    const currentMa = roundTo(Math.max(0, state.forwardCurrentMa + iJitter), 2);
    const staticResistanceLabel =
      currentMa >= 0.05 ? `${roundTo((voltageV / currentMa) * 1000, 1).toFixed(1)} Ω` : 'High (> 10 kΩ)';

    return {
      id,
      index,
      biasMode: 'forward',
      tapVoltageV: roundTo(state.tapVoltageV, 2),
      voltageV,
      currentValue: currentMa,
      currentUnit: 'mA',
      staticResistanceLabel,
    };
  }

  const vJitter =
    state.diodeVoltageV > 0.2
      ? deterministicJitter(state.tapVoltageV * 19 + 3, 0.03)
      : 0;
  const iJitter =
    state.reverseCurrentUa > 0.2
      ? deterministicJitter(state.tapVoltageV * 41 + 5, 0.06)
      : 0;

  const voltageV = roundTo(Math.max(0, state.diodeVoltageV + vJitter), 2);
  const currentUa = roundTo(Math.max(0, state.reverseCurrentUa + iJitter), 2);
  const staticResistanceLabel =
    currentUa >= 0.1 ? `${roundTo(voltageV / currentUa, 2).toFixed(2)} MΩ` : 'Very High';

  return {
    id,
    index,
    biasMode: 'reverse',
    tapVoltageV: roundTo(state.tapVoltageV, 2),
    voltageV,
    currentValue: currentUa,
    currentUnit: 'μA',
    staticResistanceLabel,
  };
}

/**
 * Counts distinct forward readings by voltage tolerance.
 */
function countDistinctByVoltage(readings: DiodeReading[], tol: number): number {
  const kept: number[] = [];
  for (const r of readings) {
    if (!kept.some((v) => Math.abs(v - r.voltageV) < tol)) {
      kept.push(r.voltageV);
    }
  }
  return kept.length;
}

/**
 * Computes knee voltage V_knee (from linear conducting tangent x-intercept),
 * dynamic resistance r_d = ΔV / ΔI (Ω), static resistance at max current,
 * and reverse saturation current summary strictly from recorded observations.
 */
export function computeDiodeSummary(readings: DiodeReading[]): DiodeSummary {
  const forward = readings
    .filter((r) => r.biasMode === 'forward')
    .sort((a, b) => a.voltageV - b.voltageV);
  const reverse = readings
    .filter((r) => r.biasMode === 'reverse')
    .sort((a, b) => a.voltageV - b.voltageV);

  const distinctForwardCount = countDistinctByVoltage(
    forward,
    FORWARD_DUPLICATE_TOLERANCE_V
  );
  const distinctReverseCount = countDistinctByVoltage(
    reverse,
    REVERSE_DUPLICATE_TOLERANCE_V
  );

  // Conducting-region points for linear tangent fit: I_f >= 5 mA
  const conducting = forward.filter(
    (r) => r.currentValue >= CONDUCTING_CURRENT_THRESHOLD_MA
  );
  const conductingForwardCount = countDistinctByVoltage(
    conducting,
    FORWARD_DUPLICATE_TOLERANCE_V
  );

  const meanReverseCurrentUa =
    reverse.length > 0
      ? roundTo(
          reverse.reduce((acc, r) => acc + r.currentValue, 0) / reverse.length,
          2
        )
      : null;

  const unlocked =
    distinctForwardCount >= MIN_FORWARD_READINGS &&
    conductingForwardCount >= MIN_CONDUCTING_POINTS;

  if (!unlocked) {
    return {
      forwardCount: forward.length,
      distinctForwardCount,
      conductingForwardCount,
      reverseCount: reverse.length,
      distinctReverseCount,
      dynamicResistanceOhm: null,
      linearSlopeMaPerV: null,
      linearInterceptMa: null,
      kneeVoltageV: null,
      kneeErrorPercent: null,
      linearRSquared: null,
      staticResistanceAtMaxOhm: null,
      meanReverseCurrentUa,
      linearFitMinV: null,
      linearFitMaxV: null,
    };
  }

  // Ordinary Least Squares fit on conducting points: I (mA) = m * V (V) + c
  const n = conducting.length;
  const sumV = conducting.reduce((s, r) => s + r.voltageV, 0);
  const sumI = conducting.reduce((s, r) => s + r.currentValue, 0);
  const meanV = sumV / n;
  const meanI = sumI / n;

  let sVV = 0;
  let sVI = 0;
  let sII = 0;
  for (const r of conducting) {
    const dv = r.voltageV - meanV;
    const di = r.currentValue - meanI;
    sVV += dv * dv;
    sVI += dv * di;
    sII += di * di;
  }

  if (sVV < 1e-8 || sVI <= 0) {
    return {
      forwardCount: forward.length,
      distinctForwardCount,
      conductingForwardCount,
      reverseCount: reverse.length,
      distinctReverseCount,
      dynamicResistanceOhm: null,
      linearSlopeMaPerV: null,
      linearInterceptMa: null,
      kneeVoltageV: null,
      kneeErrorPercent: null,
      linearRSquared: null,
      staticResistanceAtMaxOhm: null,
      meanReverseCurrentUa,
      linearFitMinV: null,
      linearFitMaxV: null,
    };
  }

  const slopeMaPerV = sVI / sVV;
  const interceptMa = meanI - slopeMaPerV * meanV;
  const dynamicResistanceOhm = 1000 / slopeMaPerV; // (1 V / (m mA)) = 1000 / m Ω
  const kneeVoltageV = -interceptMa / slopeMaPerV;
  const kneeErrorPercent =
    (Math.abs(kneeVoltageV - STANDARD_SI_KNEE_V) / STANDARD_SI_KNEE_V) * 100;
  const rSquared = sII > 1e-8 ? clamp((sVI * sVI) / (sVV * sII), 0, 1) : 1;

  const highestForward = conducting[conducting.length - 1];
  const staticResistanceAtMaxOhm =
    highestForward && highestForward.currentValue > 0
      ? (highestForward.voltageV / highestForward.currentValue) * 1000
      : null;

  return {
    forwardCount: forward.length,
    distinctForwardCount,
    conductingForwardCount,
    reverseCount: reverse.length,
    distinctReverseCount,
    dynamicResistanceOhm: roundTo(dynamicResistanceOhm, 2),
    linearSlopeMaPerV: roundTo(slopeMaPerV, 2),
    linearInterceptMa: roundTo(interceptMa, 2),
    kneeVoltageV: roundTo(kneeVoltageV, 3),
    kneeErrorPercent: roundTo(kneeErrorPercent, 2),
    linearRSquared: roundTo(rSquared, 4),
    staticResistanceAtMaxOhm:
      staticResistanceAtMaxOhm !== null
        ? roundTo(staticResistanceAtMaxOhm, 2)
        : null,
    meanReverseCurrentUa,
    linearFitMinV: conducting[0].voltageV,
    linearFitMaxV: conducting[conducting.length - 1].voltageV,
  };
}

/**
 * Helper used across page, graph, and report to guarantee uniform unlock behavior:
 * Strictly locked until >= 5 distinct forward readings (including >= 2 conducting points).
 */
export function isDiodeResultUnlocked(summary: DiodeSummary): boolean {
  return (
    summary.distinctForwardCount >= MIN_FORWARD_READINGS &&
    summary.conductingForwardCount >= MIN_CONDUCTING_POINTS &&
    summary.kneeVoltageV !== null &&
    summary.dynamicResistanceOhm !== null
  );
}
