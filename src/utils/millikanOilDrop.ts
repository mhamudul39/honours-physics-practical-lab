/**
 * Pure physics, Stokes' law radius solver, voltage-balance charge solver,
 * quantization step analysis, and validation for Millikan Oil Drop Experiment.
 *
 * Field OFF (terminal fall under gravity & air buoyancy):
 *   v_f = s / t_f
 *   r   = sqrt( 9 · η · v_f / [2 · (ρ_oil − ρ_air) · g] )
 *   m   = (4/3) · π · r³ · (ρ_oil − ρ_air)   [effective buoyancy-corrected mass]
 *
 * Field ON (stationary suspension at balancing voltage V):
 *   q · (V / d) = m · g   ⇒   q = m · g · d / V
 *
 * Charge Quantization:
 *   Charges occur as integer multiples q = n · e.
 *   Elementary charge e is obtained from the smallest quantization step Δq_min
 *   between distinct charge levels (standard e = 1.602 × 10⁻¹⁹ C).
 */

export type MillikanDropId =
  | 'drop-1'
  | 'drop-2'
  | 'drop-3'
  | 'drop-4'
  | 'drop-5'
  | 'drop-6';

/** Physical constants for standard room-temperature Millikan apparatus */
export const MILLIKAN_CONSTANTS = {
  /** Parallel plate separation d = 5.0 mm */
  plateSeparationM: 5.0e-3,
  plateSeparationMm: 5.0,
  /** Eyepiece reticule fall distance s = 0.50 mm */
  fallDistanceM: 0.5e-3,
  fallDistanceMm: 0.5,
  /** Density of Millikan mineral/clock oil (kg/m³) */
  oilDensityKgM3: 886.0,
  /** Density of dry air at 20 °C (kg/m³) */
  airDensityKgM3: 1.29,
  /** Coefficient of viscosity of dry air at 20 °C (Pa·s) */
  airViscosityPaS: 1.81e-5,
  /** Acceleration due to gravity (m/s²) */
  gravityMS2: 9.81,
  /** Standard elementary charge e (C) */
  standardElementaryChargeC: 1.602e-19,
} as const;

export const MILLIKAN_V_MIN = 0;
export const MILLIKAN_V_MAX = 650;
export const MILLIKAN_BALANCE_TOL_V = 1.0;

/** Minimum distinct oil drops required to unlock quantization step & elementary charge e */
export const MIN_DROPS_FOR_MILLIKAN = 5;

export interface MillikanDropSpec {
  id: MillikanDropId;
  label: string;
  shortLabel: string;
  /** True spherical radius in micrometers (internal physics only — NEVER leak before measurement) */
  trueRadiusUm: number;
  /** True integer number of elementary charges n (internal physics only — NEVER leak before unlock) */
  trueChargeN: number;
  /** Non-leaking visual observation note shown in selector */
  visualNote: string;
  /** Distinct highlight tint for microscope reticle dot */
  dotHex: string;
}

export const MILLIKAN_DROPS: Record<MillikanDropId, MillikanDropSpec> = {
  'drop-1': {
    id: 'drop-1',
    label: 'Drop 1',
    shortLabel: 'Drop 1',
    trueRadiusUm: 0.76,
    trueChargeN: 1,
    visualNote: 'Fine steady droplet in upper reticle zone',
    dotHex: '#fbbf24',
  },
  'drop-2': {
    id: 'drop-2',
    label: 'Drop 2',
    shortLabel: 'Drop 2',
    trueRadiusUm: 0.72,
    trueChargeN: 2,
    visualNote: 'Slow-drifting fine oil mist droplet',
    dotHex: '#38bdf8',
  },
  'drop-3': {
    id: 'drop-3',
    label: 'Drop 3',
    shortLabel: 'Drop 3',
    trueRadiusUm: 1.05,
    trueChargeN: 3,
    visualNote: 'Bright medium-large illuminated drop',
    dotHex: '#34d399',
  },
  'drop-4': {
    id: 'drop-4',
    label: 'Drop 4',
    shortLabel: 'Drop 4',
    trueRadiusUm: 0.88,
    trueChargeN: 2,
    visualNote: 'Moderate-speed crisp pinpoint droplet',
    dotHex: '#a78bfa',
  },
  'drop-5': {
    id: 'drop-5',
    label: 'Drop 5',
    shortLabel: 'Drop 5',
    trueRadiusUm: 0.98,
    trueChargeN: 4,
    visualNote: 'Clear medium droplet with strong field response',
    dotHex: '#fb7185',
  },
  'drop-6': {
    id: 'drop-6',
    label: 'Drop 6',
    shortLabel: 'Drop 6',
    trueRadiusUm: 1.15,
    trueChargeN: 5,
    visualNote: 'Large bright star-like oil droplet',
    dotHex: '#f97316',
  },
};

export const MILLIKAN_DROP_LIST: MillikanDropSpec[] = [
  MILLIKAN_DROPS['drop-1'],
  MILLIKAN_DROPS['drop-2'],
  MILLIKAN_DROPS['drop-3'],
  MILLIKAN_DROPS['drop-4'],
  MILLIKAN_DROPS['drop-5'],
  MILLIKAN_DROPS['drop-6'],
];

export interface MillikanFallMeasurement {
  dropId: MillikanDropId;
  /** Measured fall time t_f across s = 0.50 mm in seconds (0.01 s stopwatch resolution) */
  fallTimeS: number;
  /** Terminal fall velocity v_f = s / t_f in m/s */
  terminalVelocityMS: number;
  /** Computed droplet radius r from Stokes' law in meters */
  radiusM: number;
  /** Computed droplet radius r in micrometers */
  radiusUm: number;
  /** Effective buoyancy-corrected mass m = (4/3)πr³(ρ_oil − ρ_air) in kg */
  effectiveMassKg: number;
}

export interface MillikanChamberState {
  dropId: MillikanDropId;
  fieldOn: boolean;
  plateVoltageV: number;
  /** True terminal fall velocity v_f in m/s (downward positive) */
  trueFallVelocityMS: number;
  /** True fall time over 0.50 mm in seconds */
  trueFallTimeS: number;
  /** True balancing voltage V_bal in Volts (internal physics only — NEVER leak) */
  trueBalanceVoltageV: number;
  /** Current net vertical velocity in mm/s (+ downward falling, 0 suspended, - upward rising) */
  netVelocityMmS: number;
  /** True when electric field is ON and voltage balances drop within tolerance */
  isBalanced: boolean;
  /** Motion status string for live chamber indicator */
  motionState: 'falling' | 'rising' | 'balanced';
}

export interface MillikanReading {
  id: string;
  index: number;
  dropId: MillikanDropId;
  fallTimeS: number;
  terminalVelocityMmS: number;
  radiusUm: number;
  effectiveMassKg: number;
  balanceVoltageV: number;
  /** Measured droplet charge q = m g d / V in Coulombs */
  chargeC: number;
  /** Measured droplet charge expressed in units of 10⁻¹⁹ C */
  chargeE19: number;
}

export interface MillikanValidation {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface MillikanQuantizationLevel {
  levelIndex: number;
  meanChargeE19: number;
  dropIndices: number[];
}

export interface MillikanSummary {
  count: number;
  distinctCount: number;
  /** Clustered quantization levels sorted ascending (in 10⁻¹⁹ C) */
  levels: MillikanQuantizationLevel[];
  /** Consecutive positive steps Δq between adjacent quantization levels (in 10⁻¹⁹ C) */
  stepSizesE19: number[];
  /** Elementary charge e determined from the smallest quantization step (in Coulombs) */
  elementaryChargeFromStepC: number | null;
  /** Elementary charge e from smallest step in units of 10⁻¹⁹ C */
  elementaryChargeFromStepE19: number | null;
  /** Average elementary charge across all drops q_i / n_i (in 10⁻¹⁹ C) */
  meanElementaryChargeE19: number | null;
  /** Inferred integer charge multiples n_i for each reading (unlocked only) */
  inferredMultiples: Record<string, number>;
  /** Standard elementary charge 1.602e-19 C */
  standardEC: number;
  /** Percentage error of e (from smallest step) vs standard 1.602e-19 C */
  percentError: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function effectiveOilDensityKgM3(): number {
  return MILLIKAN_CONSTANTS.oilDensityKgM3 - MILLIKAN_CONSTANTS.airDensityKgM3;
}

/**
 * Stokes' law terminal fall velocity for a sphere of radius r (meters) in air.
 * v_f = 2 r² (ρ_oil − ρ_air) g / (9 η)
 */
export function computeStokesTerminalVelocityMS(radiusM: number): number {
  const deltaRho = effectiveOilDensityKgM3();
  return (
    (2 * radiusM * radiusM * deltaRho * MILLIKAN_CONSTANTS.gravityMS2) /
    (9 * MILLIKAN_CONSTANTS.airViscosityPaS)
  );
}

/**
 * Inverts Stokes' law to compute drop radius r (meters) from measured terminal velocity v_f (m/s).
 * r = sqrt( 9 η v_f / [2 (ρ_oil − ρ_air) g] )
 */
export function computeRadiusFromFallVelocityM(velocityMS: number): number {
  if (velocityMS <= 0) return 0;
  const deltaRho = effectiveOilDensityKgM3();
  return Math.sqrt(
    (9 * MILLIKAN_CONSTANTS.airViscosityPaS * velocityMS) /
      (2 * deltaRho * MILLIKAN_CONSTANTS.gravityMS2)
  );
}

/**
 * Buoyancy-corrected effective mass m = (4/3) π r³ (ρ_oil − ρ_air) in kg.
 */
export function computeEffectiveMassKg(radiusM: number): number {
  const deltaRho = effectiveOilDensityKgM3();
  return (4 / 3) * Math.PI * radiusM * radiusM * radiusM * deltaRho;
}

/**
 * Computes exact balancing voltage V_bal = m g d / q for a given drop specification.
 */
export function computeTrueBalanceVoltageV(spec: MillikanDropSpec): number {
  const rM = spec.trueRadiusUm * 1e-6;
  const mEff = computeEffectiveMassKg(rM);
  const qTrue = spec.trueChargeN * MILLIKAN_CONSTANTS.standardElementaryChargeC;
  return (
    (mEff * MILLIKAN_CONSTANTS.gravityMS2 * MILLIKAN_CONSTANTS.plateSeparationM) /
    qTrue
  );
}

/**
 * Simulates measuring the terminal fall time t_f (field OFF) across the 0.50 mm reticule
 * with 0.01 s digital stopwatch resolution.
 */
export function measureDropFallTime(
  dropId: MillikanDropId
): MillikanFallMeasurement {
  const spec = MILLIKAN_DROPS[dropId];
  const rTrueM = spec.trueRadiusUm * 1e-6;
  const vTrue = computeStokesTerminalVelocityMS(rTrueM);
  const tExact = MILLIKAN_CONSTANTS.fallDistanceM / vTrue;
  // Realistic 0.01 s stopwatch quantization
  const fallTimeS = roundTo(tExact, 2);
  const terminalVelocityMS = MILLIKAN_CONSTANTS.fallDistanceM / fallTimeS;
  const radiusM = computeRadiusFromFallVelocityM(terminalVelocityMS);
  const effectiveMassKg = computeEffectiveMassKg(radiusM);

  return {
    dropId,
    fallTimeS,
    terminalVelocityMS,
    radiusM,
    radiusUm: roundTo(radiusM * 1e6, 3),
    effectiveMassKg,
  };
}

/**
 * Evaluates live Millikan oil-drop chamber motion.
 * Field OFF: drop falls steadily at v_f.
 * Field ON: drop velocity v_net = v_f · (1 − V / V_bal) downward;
 *           stationary balance (v = 0) occurs within ±1.0 V of V_bal.
 */
export function evaluateMillikanChamberState(
  dropId: MillikanDropId,
  fieldOn: boolean,
  plateVoltageV: number
): MillikanChamberState {
  const spec = MILLIKAN_DROPS[dropId];
  const rTrueM = spec.trueRadiusUm * 1e-6;
  const vTrueMS = computeStokesTerminalVelocityMS(rTrueM);
  const tTrueS = MILLIKAN_CONSTANTS.fallDistanceM / vTrueMS;
  const vBal = computeTrueBalanceVoltageV(spec);
  const clampedV = roundTo(clamp(plateVoltageV, MILLIKAN_V_MIN, MILLIKAN_V_MAX), 1);

  if (!fieldOn) {
    return {
      dropId,
      fieldOn: false,
      plateVoltageV: clampedV,
      trueFallVelocityMS: vTrueMS,
      trueFallTimeS: roundTo(tTrueS, 2),
      trueBalanceVoltageV: roundTo(vBal, 1),
      netVelocityMmS: roundTo(vTrueMS * 1000, 3),
      isBalanced: false,
      motionState: 'falling',
    };
  }

  const isBalanced = Math.abs(clampedV - vBal) <= MILLIKAN_BALANCE_TOL_V;
  const netVelMS = isBalanced ? 0 : vTrueMS * (1 - clampedV / vBal);
  const netVelocityMmS = isBalanced ? 0 : roundTo(netVelMS * 1000, 3);
  const motionState = isBalanced
    ? 'balanced'
    : clampedV < vBal
    ? 'falling'
    : 'rising';

  return {
    dropId,
    fieldOn: true,
    plateVoltageV: clampedV,
    trueFallVelocityMS: vTrueMS,
    trueFallTimeS: roundTo(tTrueS, 2),
    trueBalanceVoltageV: roundTo(vBal, 1),
    netVelocityMmS,
    isBalanced,
    motionState,
  };
}

/**
 * Validates whether the current drop measurement can be added to the observation table.
 * - Requires fall time t_f measured first (Field OFF) for the active drop.
 * - Requires Electric Field ON and plate voltage V > 0.
 * - Requires stationary drop balance (v = 0) with clear increase/decrease V hint.
 * - Refuses duplicate readings for the exact same oil drop.
 */
export function validateMillikanReading(
  state: MillikanChamberState,
  fallMeasurement: MillikanFallMeasurement | null,
  existingReadings: MillikanReading[]
): MillikanValidation {
  const dropLabel = MILLIKAN_DROPS[state.dropId].label;

  if (!fallMeasurement || fallMeasurement.dropId !== state.dropId) {
    return {
      allowed: false,
      warning: `Fall time t_f has not been measured for ${dropLabel}. Switch Electric Field OFF and click "Measure Fall Time (t_f)" first to find radius r from Stokes' law.`,
      isDuplicate: false,
    };
  }

  if (!state.fieldOn) {
    return {
      allowed: false,
      warning: `Electric Field is OFF. Switch Electric Field ON and adjust plate voltage V until ${dropLabel} stops moving (v = 0).`,
      isDuplicate: false,
    };
  }

  if (state.plateVoltageV <= 0) {
    return {
      allowed: false,
      warning:
        'Plate voltage V is 0 V. Increase the DC voltage to apply an upward electric force and balance the oil drop.',
      isDuplicate: false,
    };
  }

  if (!state.isBalanced) {
    const hint =
      state.motionState === 'falling'
        ? 'increase plate voltage V to push the drop upward'
        : 'decrease plate voltage V so the drop stops rising';
    return {
      allowed: false,
      warning: `${dropLabel} is still ${state.motionState} (v = ${state.netVelocityMmS > 0 ? '+' : ''}${state.netVelocityMmS.toFixed(3)} mm/s). To hold it stationary, ${hint}.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some((r) => r.dropId === state.dropId);
  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate drop refused: ${dropLabel} is already recorded in your table. Select a different oil drop to measure at least ${MIN_DROPS_FOR_MILLIKAN} distinct drops.`,
      isDuplicate: true,
    };
  }

  return {
    allowed: true,
    warning: null,
    isDuplicate: false,
  };
}

/**
 * Computes droplet charge q = m g d / V from actual measured fall time t_f and balancing voltage V.
 */
export function createMillikanReading(
  id: string,
  index: number,
  state: MillikanChamberState,
  fallMeasurement: MillikanFallMeasurement
): MillikanReading {
  const chargeC =
    (fallMeasurement.effectiveMassKg *
      MILLIKAN_CONSTANTS.gravityMS2 *
      MILLIKAN_CONSTANTS.plateSeparationM) /
    state.plateVoltageV;
  const chargeE19 = roundTo(chargeC / 1e-19, 3);

  return {
    id,
    index,
    dropId: state.dropId,
    fallTimeS: fallMeasurement.fallTimeS,
    terminalVelocityMmS: roundTo(fallMeasurement.terminalVelocityMS * 1000, 3),
    radiusUm: fallMeasurement.radiusUm,
    effectiveMassKg: fallMeasurement.effectiveMassKg,
    balanceVoltageV: state.plateVoltageV,
    chargeC,
    chargeE19,
  };
}

/**
 * Analyzes distinct oil drops to detect charge quantization steps and determine
 * the elementary charge e from the smallest quantization step Δq_min.
 */
export function computeMillikanSummary(
  readings: MillikanReading[]
): MillikanSummary {
  const standardEC = MILLIKAN_CONSTANTS.standardElementaryChargeC;

  if (readings.length === 0) {
    return {
      count: 0,
      distinctCount: 0,
      levels: [],
      stepSizesE19: [],
      elementaryChargeFromStepC: null,
      elementaryChargeFromStepE19: null,
      meanElementaryChargeE19: null,
      inferredMultiples: {},
      standardEC,
      percentError: null,
    };
  }

  // Deduplicate by distinct dropId so duplicate entries never double-count
  const byDrop = new Map<MillikanDropId, MillikanReading>();
  for (const r of readings) {
    if (!byDrop.has(r.dropId)) {
      byDrop.set(r.dropId, r);
    }
  }
  const distinctReadings = Array.from(byDrop.values());
  const distinctCount = distinctReadings.length;

  // Sort ascending by measured charge (in 10⁻¹⁹ C) and cluster plateau groups (within 0.45 × 10⁻¹⁹ C)
  const sorted = [...distinctReadings].sort((a, b) => a.chargeE19 - b.chargeE19);
  const clusters: MillikanReading[][] = [];
  const PLATEAU_CLUSTER_TOL_E19 = 0.45;

  for (const item of sorted) {
    const lastCluster = clusters[clusters.length - 1];
    if (!lastCluster) {
      clusters.push([item]);
    } else {
      const clusterMean =
        lastCluster.reduce((acc, r) => acc + r.chargeE19, 0) / lastCluster.length;
      if (Math.abs(item.chargeE19 - clusterMean) <= PLATEAU_CLUSTER_TOL_E19) {
        lastCluster.push(item);
      } else {
        clusters.push([item]);
      }
    }
  }

  const levels: MillikanQuantizationLevel[] = clusters.map((grp, idx) => ({
    levelIndex: idx + 1,
    meanChargeE19: roundTo(
      grp.reduce((acc, r) => acc + r.chargeE19, 0) / grp.length,
      3
    ),
    dropIndices: grp.map((r) => r.index),
  }));

  const stepSizesE19: number[] = [];
  for (let i = 1; i < levels.length; i++) {
    const step = roundTo(levels[i].meanChargeE19 - levels[i - 1].meanChargeE19, 3);
    if (step > 0) {
      stepSizesE19.push(step);
    }
  }

  if (stepSizesE19.length === 0) {
    return {
      count: readings.length,
      distinctCount,
      levels,
      stepSizesE19: [],
      elementaryChargeFromStepC: null,
      elementaryChargeFromStepE19: null,
      meanElementaryChargeE19: null,
      inferredMultiples: {},
      standardEC,
      percentError: null,
    };
  }

  // Elementary charge e from the smallest quantization step between adjacent charge levels
  const smallestStepE19 = roundTo(Math.min(...stepSizesE19), 3);
  const elementaryChargeFromStepC = smallestStepE19 * 1e-19;

  // Infer integer charge multiple n_i = round(q_i / Δq_min) for each drop and compute primary e = mean(q_i / n_i)
  const inferredMultiples: Record<string, number> = {};
  let sumQOverN = 0;
  for (const r of distinctReadings) {
    const n = Math.max(1, Math.round(r.chargeE19 / smallestStepE19));
    inferredMultiples[r.id] = n;
    sumQOverN += r.chargeE19 / n;
  }
  const meanElementaryChargeE19 = roundTo(sumQOverN / distinctCount, 3);
  const meanElementaryChargeC = meanElementaryChargeE19 * 1e-19;

  // Percentage error computed from primary experimental value e = mean(q/n) against standard e₀
  const percentError = roundTo(
    (Math.abs(meanElementaryChargeC - standardEC) / standardEC) * 100,
    2
  );

  return {
    count: readings.length,
    distinctCount,
    levels,
    stepSizesE19,
    elementaryChargeFromStepC,
    elementaryChargeFromStepE19: smallestStepE19,
    meanElementaryChargeE19,
    inferredMultiples,
    standardEC,
    percentError,
  };
}

export function isMillikanResultUnlocked(summary: MillikanSummary): boolean {
  return (
    summary.distinctCount >= MIN_DROPS_FOR_MILLIKAN &&
    summary.meanElementaryChargeE19 !== null
  );
}
