/**
 * Pure physics, nodal analysis, validation, and verification summary utilities
 * for Verification of Kirchhoff's Laws (KCL & KVL) in a two-loop, two-battery,
 * three-resistor DC circuit.
 *
 * Topology:
 *   - Left branch (Loop 1): Battery E1 (+ up) -> Ammeter A1 (I1 into Node B) -> Resistor R1 -> Node B
 *   - Center branch (Shared): Node B -> Ammeter A2 (I2 down to Node E) -> Resistor R2 -> Node E
 *   - Right branch (Loop 2): Node B -> Ammeter A3 (I3 right/down) -> Resistor R3 -> Battery E2 (+ up) -> Node E
 *
 * Nodal potential at Junction B (with Junction E = 0 V):
 *   V_B = (E1 / R1 + E2 / R3) / (1 / R1 + 1 / R2 + 1 / R3)
 *
 * Across all selectable E1, E2, R1, R2, R3 values, E1 > V_B > E2 > 0, so:
 *   I1 = (E1 - V_B) / R1 > 0
 *   I2 = V_B / R2 > 0
 *   I3 = (V_B - E2) / R3 > 0
 *   KCL at Junction B: I1 = I2 + I3
 *   KVL in Loop 1 (clockwise): +E1 - I1*R1 - I2*R2 = 0
 *   KVL in Loop 2 (clockwise): +I2*R2 - I3*R3 - E2 = 0
 */

export const BATTERY_E1_OPTIONS_V = [8.0, 10.0, 12.0] as const;
export const BATTERY_E2_OPTIONS_V = [1.5, 2.0, 3.0] as const;

export const RESISTOR_R1_OPTIONS_OHM = [10, 15, 20] as const;
export const RESISTOR_R2_OPTIONS_OHM = [20, 30, 40] as const;
export const RESISTOR_R3_OPTIONS_OHM = [15, 25, 35] as const;

export const DEFAULT_KIRCHHOFF_SETTINGS = {
  e1V: 10.0,
  e2V: 2.0,
  r1Ohm: 10,
  r2Ohm: 20,
  r3Ohm: 15,
  keyClosed: true,
} as const;

/** Minimum distinct circuit settings required to unlock final verification results. */
export const MIN_READINGS_FOR_KIRCHHOFF = 3;

/** Disclosed small analog meter scatter (±0.002 A ammeters, ±0.02 V voltmeter). */
export const KIRCHHOFF_AMMETER_NOISE_A = 0.002;
export const KIRCHHOFF_VOLTMETER_NOISE_V = 0.02;

export interface KirchhoffCircuitConfig {
  e1V: number;
  e2V: number;
  r1Ohm: number;
  r2Ohm: number;
  r3Ohm: number;
  keyClosed: boolean;
}

export interface KirchhoffCircuitState extends KirchhoffCircuitConfig {
  nodeBVoltageV: number;
  i1A: number;
  i2A: number;
  i3A: number;
  vR1V: number;
  vR2V: number;
  vR3V: number;
}

export interface KirchhoffReading {
  id: string;
  index: number;
  e1V: number;
  e2V: number;
  r1Ohm: number;
  r2Ohm: number;
  r3Ohm: number;
  i1A: number;
  i2A: number;
  i3A: number;
  i2PlusI3A: number;
  vR1V: number;
  vR2V: number;
  vR3V: number;
  /** Junction discrepancy |I1 - (I2 + I3)| in A */
  kclDiffA: number;
  /** Junction percentage difference |I1 - (I2 + I3)| / I1 * 100 (%) */
  kclPercentDiff: number;
  /** Loop 1 algebraic voltage sum E1 - V1 - V2 (V) */
  loop1SumV: number;
  /** Loop 1 percentage difference |E1 - V1 - V2| / E1 * 100 (%) */
  loop1PercentDiff: number;
  /** Loop 2 algebraic voltage sum V2 - V3 - E2 (V) */
  loop2SumV: number;
  /** Loop 2 percentage difference |V2 - V3 - E2| / V2 * 100 (%) */
  loop2PercentDiff: number;
}

export interface KirchhoffValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface KirchhoffSummary {
  count: number;
  distinctCount: number;
  meanKclPercentDiff: number | null;
  meanLoop1PercentDiff: number | null;
  meanLoop2PercentDiff: number | null;
  meanOverallKvlPercentDiff: number | null;
  maxKclDiffA: number | null;
  meanLoop1AbsResidualV: number | null;
  meanLoop2AbsResidualV: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function makeKirchhoffSettingKey(
  cfg: Pick<KirchhoffCircuitConfig, 'e1V' | 'e2V' | 'r1Ohm' | 'r2Ohm' | 'r3Ohm'>
): string {
  return `${cfg.e1V.toFixed(1)}|${cfg.e2V.toFixed(1)}|${Math.round(cfg.r1Ohm)}|${Math.round(cfg.r2Ohm)}|${Math.round(cfg.r3Ohm)}`;
}

/**
 * Solves exact branch currents (I1, I2, I3) and resistor voltage drops (V1, V2, V3)
 * for the two-loop, two-battery, three-resistor circuit.
 */
export function evaluateKirchhoffCircuit(
  config: KirchhoffCircuitConfig
): KirchhoffCircuitState {
  if (!config.keyClosed) {
    return {
      ...config,
      nodeBVoltageV: 0,
      i1A: 0,
      i2A: 0,
      i3A: 0,
      vR1V: 0,
      vR2V: 0,
      vR3V: 0,
    };
  }

  const g1 = 1 / config.r1Ohm;
  const g2 = 1 / config.r2Ohm;
  const g3 = 1 / config.r3Ohm;

  const nodeBVoltageV = (config.e1V * g1 + config.e2V * g3) / (g1 + g2 + g3);
  const i1A = (config.e1V - nodeBVoltageV) / config.r1Ohm;
  const i2A = nodeBVoltageV / config.r2Ohm;
  const i3A = (nodeBVoltageV - config.e2V) / config.r3Ohm;

  const vR1V = i1A * config.r1Ohm;
  const vR2V = i2A * config.r2Ohm;
  const vR3V = i3A * config.r3Ohm;

  return {
    ...config,
    nodeBVoltageV: roundTo(nodeBVoltageV, 3),
    i1A: roundTo(i1A, 3),
    i2A: roundTo(i2A, 3),
    i3A: roundTo(i3A, 3),
    vR1V: roundTo(vR1V, 2),
    vR2V: roundTo(vR2V, 2),
    vR3V: roundTo(vR3V, 2),
  };
}

/**
 * Validates whether the current circuit state can be recorded:
 * - Refuses when the circuit switch / plug key is OPEN (zero current).
 * - Refuses duplicate circuit settings (same E1, E2, R1, R2, R3 already recorded).
 */
export function validateKirchhoffReading(
  state: KirchhoffCircuitState,
  existingReadings: KirchhoffReading[]
): KirchhoffValidationResult {
  if (!state.keyClosed || state.i1A <= 0.001) {
    return {
      allowed: false,
      warning:
        'Circuit switch is open (I₁ = I₂ = I₃ = 0 A). Close the circuit switch first so currents flow through both loops before recording a reading.',
      isDuplicate: false,
    };
  }

  const key = makeKirchhoffSettingKey(state);
  const isDuplicate = existingReadings.some(
    (r) => makeKirchhoffSettingKey(r) === key
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A reading for E₁ = ${state.e1V.toFixed(1)} V, E₂ = ${state.e2V.toFixed(1)} V, R₁ = ${state.r1Ohm} Ω, R₂ = ${state.r2Ohm} Ω, R₃ = ${state.r3Ohm} Ω is already recorded. Change at least one battery voltage or resistor value before adding another reading.`,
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
 * Creates a recorded Kirchhoff reading with tiny disclosed independent ammeter
 * (±0.002 A) and voltmeter (±0.02 V) measurement scatter.
 */
export function createKirchhoffReading(
  id: string,
  index: number,
  config: Omit<KirchhoffCircuitConfig, 'keyClosed'>,
  rng: () => number = Math.random
): KirchhoffReading {
  const ideal = evaluateKirchhoffCircuit({ ...config, keyClosed: true });

  const jitterA = () => (rng() * 2 - 1) * KIRCHHOFF_AMMETER_NOISE_A;
  const jitterV = () => (rng() * 2 - 1) * KIRCHHOFF_VOLTMETER_NOISE_V;

  const i1A = roundTo(Math.max(0.01, ideal.i1A + jitterA()), 3);
  const i2A = roundTo(Math.max(0.005, ideal.i2A + jitterA()), 3);
  const i3A = roundTo(Math.max(0.005, ideal.i3A + jitterA()), 3);
  const i2PlusI3A = roundTo(i2A + i3A, 3);

  const vR1V = roundTo(Math.max(0.05, ideal.vR1V + jitterV()), 2);
  const vR2V = roundTo(Math.max(0.05, ideal.vR2V + jitterV()), 2);
  const vR3V = roundTo(Math.max(0.05, ideal.vR3V + jitterV()), 2);

  const kclDiffA = roundTo(Math.abs(i1A - i2PlusI3A), 4);
  const kclPercentDiff = roundTo((kclDiffA / Math.max(0.001, i1A)) * 100, 2);

  const loop1SumV = roundTo(config.e1V - vR1V - vR2V, 2);
  const loop1PercentDiff = roundTo(
    (Math.abs(loop1SumV) / Math.max(0.1, config.e1V)) * 100,
    2
  );

  const loop2SumV = roundTo(vR2V - vR3V - config.e2V, 2);
  const loop2PercentDiff = roundTo(
    (Math.abs(loop2SumV) / Math.max(0.1, vR2V)) * 100,
    2
  );

  return {
    id,
    index,
    e1V: config.e1V,
    e2V: config.e2V,
    r1Ohm: config.r1Ohm,
    r2Ohm: config.r2Ohm,
    r3Ohm: config.r3Ohm,
    i1A,
    i2A,
    i3A,
    i2PlusI3A,
    vR1V,
    vR2V,
    vR3V,
    kclDiffA,
    kclPercentDiff,
    loop1SumV,
    loop1PercentDiff,
    loop2SumV,
    loop2PercentDiff,
  };
}

/**
 * Counts distinct circuit configurations in the observation table.
 */
export function countDistinctKirchhoffSettings(
  readings: KirchhoffReading[]
): number {
  return new Set(readings.map((r) => makeKirchhoffSettingKey(r))).size;
}

/**
 * Aggregates KCL and KVL verification metrics across distinct circuit settings
 * so duplicate settings never double-count.
 */
export function computeKirchhoffSummary(
  readings: KirchhoffReading[]
): KirchhoffSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      distinctCount: 0,
      meanKclPercentDiff: null,
      meanLoop1PercentDiff: null,
      meanLoop2PercentDiff: null,
      meanOverallKvlPercentDiff: null,
      maxKclDiffA: null,
      meanLoop1AbsResidualV: null,
      meanLoop2AbsResidualV: null,
    };
  }

  // Group by distinct circuit setting so duplicates cannot bias averages
  const bySetting = new Map<string, KirchhoffReading[]>();
  for (const r of readings) {
    const key = makeKirchhoffSettingKey(r);
    const list = bySetting.get(key) ?? [];
    list.push(r);
    bySetting.set(key, list);
  }

  const distinctRows = Array.from(bySetting.values()).map((grp) => {
    const avg = (fn: (r: KirchhoffReading) => number) =>
      grp.reduce((a, r) => a + fn(r), 0) / grp.length;
    return {
      kclPercentDiff: avg((r) => r.kclPercentDiff),
      kclDiffA: avg((r) => r.kclDiffA),
      loop1PercentDiff: avg((r) => r.loop1PercentDiff),
      loop2PercentDiff: avg((r) => r.loop2PercentDiff),
      loop1AbsV: avg((r) => Math.abs(r.loop1SumV)),
      loop2AbsV: avg((r) => Math.abs(r.loop2SumV)),
    };
  });

  const n = distinctRows.length;
  const meanKclPercentDiff = roundTo(
    distinctRows.reduce((a, r) => a + r.kclPercentDiff, 0) / n,
    2
  );
  const meanLoop1PercentDiff = roundTo(
    distinctRows.reduce((a, r) => a + r.loop1PercentDiff, 0) / n,
    2
  );
  const meanLoop2PercentDiff = roundTo(
    distinctRows.reduce((a, r) => a + r.loop2PercentDiff, 0) / n,
    2
  );
  const meanOverallKvlPercentDiff = roundTo(
    (meanLoop1PercentDiff + meanLoop2PercentDiff) / 2,
    2
  );
  const maxKclDiffA = roundTo(
    Math.max(...distinctRows.map((r) => r.kclDiffA)),
    4
  );
  const meanLoop1AbsResidualV = roundTo(
    distinctRows.reduce((a, r) => a + r.loop1AbsV, 0) / n,
    3
  );
  const meanLoop2AbsResidualV = roundTo(
    distinctRows.reduce((a, r) => a + r.loop2AbsV, 0) / n,
    3
  );

  return {
    count: readings.length,
    distinctCount: n,
    meanKclPercentDiff,
    meanLoop1PercentDiff,
    meanLoop2PercentDiff,
    meanOverallKvlPercentDiff,
    maxKclDiffA,
    meanLoop1AbsResidualV,
    meanLoop2AbsResidualV,
  };
}

export function isKirchhoffResultUnlocked(summary: KirchhoffSummary): boolean {
  return (
    summary.distinctCount >= MIN_READINGS_FOR_KIRCHHOFF &&
    summary.meanKclPercentDiff !== null &&
    summary.meanOverallKvlPercentDiff !== null
  );
}
