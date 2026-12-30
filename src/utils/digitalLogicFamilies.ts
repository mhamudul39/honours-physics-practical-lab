export type LogicFamilyId = 'ttl' | 'cmos' | 'ecl';

export interface LogicFamilySetup {
  family: LogicFamilyId;
  supplyVoltage: number;
}

export interface LogicFamilySpec {
  id: LogicFamilyId;
  shortName: string;
  name: string;
  icNumber: string;
  supplyLabel: string;
  defaultSupply: number;
  supplyOptions: number[];
  vinMin: number;
  vinMax: number;
  vinStep: number;
  defaultVin: number;
  quickSweepVin: number[];
  architectureSummary: string;
}

export interface LogicFamilyThresholds {
  vOHmin: number; // Minimum guaranteed HIGH output voltage (V)
  vIHmin: number; // Minimum guaranteed HIGH input voltage (V)
  vILmax: number; // Maximum guaranteed LOW input voltage (V)
  vOLmax: number; // Maximum guaranteed LOW output voltage (V)
  nmH: number; // High-state noise margin: V_OH,min - V_IH,min (V)
  nmL: number; // Low-state noise margin: V_IL,max - V_OL,max (V)
  powerMw: number; // Static power dissipation per gate (mW)
  delayNs: number; // Typical propagation delay t_pd (ns)
  sppPj: number; // Speed-Power Product = P_D (mW) * t_pd (ns) [pJ]
}

export interface LogicFamilyMeasurement {
  family: LogicFamilyId;
  supplyVoltage: number;
  vin: number;
  voutMeasured: number;
  voutTheoretical: number;
  percentError: number;
  logicRegion: 'LOW Input (HIGH Out)' | 'Transition Region' | 'HIGH Input (LOW Out)';
  thresholds: LogicFamilyThresholds;
}

export interface LogicFamilyReading {
  id: string;
  family: LogicFamilyId;
  supplyVoltage: number;
  vin: number;
  voutMeasured: number;
  voutTheoretical: number;
  percentError: number;
  logicRegion: 'LOW Input (HIGH Out)' | 'Transition Region' | 'HIGH Input (LOW Out)';
  vILmax: number;
  vIHmin: number;
  vOLmax: number;
  vOHmin: number;
  nmH: number;
  nmL: number;
  powerMw: number;
  delayNs: number;
  sppPj: number;
}

export interface LogicFamilySummary {
  count: number;
  unlocked: boolean;
  recordedSetup: LogicFamilySetup;
  thresholds: LogicFamilyThresholds;
  observedVoutMax: number;
  observedVoutMin: number;
  meanPercentError: number;
  verdict: string;
}

export const LOGIC_FAMILIES_MIN_READINGS = 3;

export const LOGIC_FAMILY_SPECS: Record<LogicFamilyId, LogicFamilySpec> = {
  ttl: {
    id: 'ttl',
    shortName: 'TTL (74LS)',
    name: 'TTL — Low-Power Schottky (IC 74LS04)',
    icNumber: 'IC 74LS04 (Hex Inverter)',
    supplyLabel: 'V_CC',
    defaultSupply: 5.0,
    supplyOptions: [4.75, 5.0, 5.25],
    vinMin: 0.0,
    vinMax: 5.0,
    vinStep: 0.05,
    defaultVin: 0.2,
    quickSweepVin: [0.2, 0.8, 1.2, 1.4, 2.0, 3.0, 4.0],
    architectureSummary: 'Multi-emitter NPN input stage + Totem-pole BJT output',
  },
  cmos: {
    id: 'cmos',
    shortName: 'CMOS (74HC)',
    name: 'CMOS — High-Speed Silicon-Gate (IC 74HC04)',
    icNumber: 'IC 74HC04 (Hex Inverter)',
    supplyLabel: 'V_DD',
    defaultSupply: 5.0,
    supplyOptions: [3.3, 5.0, 9.0, 12.0],
    vinMin: 0.0,
    vinMax: 5.0,
    vinStep: 0.05,
    defaultVin: 0.2,
    quickSweepVin: [0.2, 1.0, 1.5, 2.5, 3.5, 4.2, 4.8],
    architectureSummary: 'Complementary PMOS pull-up + NMOS pull-down rail-to-rail stage',
  },
  ecl: {
    id: 'ecl',
    shortName: 'ECL (10K)',
    name: 'ECL — Emitter-Coupled Logic (MC10102)',
    icNumber: 'MC10102 (Quad 2-Input NOR)',
    supplyLabel: 'V_EE',
    defaultSupply: -5.2,
    supplyOptions: [-5.2, -4.5],
    vinMin: -2.0,
    vinMax: -0.4,
    vinStep: 0.02,
    defaultVin: -1.8,
    quickSweepVin: [-1.8, -1.6, -1.48, -1.29, -1.1, -0.96, -0.8],
    architectureSummary: 'Non-saturating differential NPN pair (V_BB = −1.29 V) + emitter follower',
  },
};

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

/**
 * Compute voltage bounds and sweep range for a given family & supply voltage.
 */
export function getSweepBounds(family: LogicFamilyId, supplyVoltage: number): {
  min: number;
  max: number;
  step: number;
  quickVin: number[];
} {
  if (family === 'cmos') {
    const vdd = supplyVoltage;
    return {
      min: 0,
      max: vdd,
      step: vdd > 6 ? 0.1 : 0.05,
      quickVin: [
        roundTo(0.04 * vdd, 2),
        roundTo(0.2 * vdd, 2),
        roundTo(0.3 * vdd, 2),
        roundTo(0.5 * vdd, 2),
        roundTo(0.7 * vdd, 2),
        roundTo(0.84 * vdd, 2),
        roundTo(0.96 * vdd, 2),
      ],
    };
  }
  if (family === 'ttl') {
    const vcc = supplyVoltage;
    return {
      min: 0,
      max: vcc,
      step: 0.05,
      quickVin: [0.2, 0.8, 1.2, 1.4, 2.0, 3.0, roundTo(vcc - 0.5, 2)],
    };
  }
  // ECL 10K series sweep window around V_BB = -1.29 V
  return {
    min: -2.0,
    max: -0.4,
    step: 0.02,
    quickVin: [-1.8, -1.65, -1.48, -1.29, -1.1, -0.96, -0.8],
  };
}

/**
 * Standard guaranteed worst-case voltage thresholds, exact noise margins, power, and delay.
 * Guarantees NM_H = V_OH,min - V_IH,min and NM_L = V_IL,max - V_OL,max to exact rounding.
 */
export function getFamilyThresholds(
  family: LogicFamilyId,
  supplyVoltage: number
): LogicFamilyThresholds {
  if (family === 'ttl') {
    // 74LS04 at V_CC = 5.0 V: V_OH,min = 2.70 V, V_IH,min = 2.00 V, V_IL,max = 0.80 V, V_OL,max = 0.40 V
    const vOHmin = roundTo(supplyVoltage - 2.3, 2);
    const vIHmin = 2.0;
    const vILmax = 0.8;
    const vOLmax = 0.4;
    const nmH = roundTo(vOHmin - vIHmin, 2);
    const nmL = roundTo(vILmax - vOLmax, 2);
    const powerMw = roundTo(2.0 * Math.pow(supplyVoltage / 5.0, 2), 2);
    const delayNs = roundTo(9.5 * (5.0 / supplyVoltage), 2);
    const sppPj = roundTo(powerMw * delayNs, 2);
    return { vOHmin, vIHmin, vILmax, vOLmax, nmH, nmL, powerMw, delayNs, sppPj };
  }

  if (family === 'cmos') {
    // 74HC04 ratiometric specs: V_OH,min = 0.90 V_DD, V_IH,min = 0.70 V_DD, V_IL,max = 0.30 V_DD, V_OL,max = 0.10 V_DD
    const vOHmin = roundTo(0.9 * supplyVoltage, 2);
    const vIHmin = roundTo(0.7 * supplyVoltage, 2);
    const vILmax = roundTo(0.3 * supplyVoltage, 2);
    const vOLmax = roundTo(0.1 * supplyVoltage, 2);
    const nmH = roundTo(vOHmin - vIHmin, 2);
    const nmL = roundTo(vILmax - vOLmax, 2);
    const powerMw = roundTo(0.01 * (supplyVoltage / 5.0), 3); // Quiescent static CMOS power (mW)
    // Delay decreases smoothly as V_DD increases (stronger MOSFET overdrive)
    const delayNs =
      supplyVoltage <= 3.5
        ? 18.0
        : supplyVoltage <= 5.5
        ? 12.0
        : supplyVoltage <= 9.5
        ? 8.0
        : 6.5;
    const sppPj = roundTo(powerMw * delayNs, 3);
    return { vOHmin, vIHmin, vILmax, vOLmax, nmH, nmL, powerMw, delayNs, sppPj };
  }

  // ECL 10K (MC10102) at V_EE = -5.2 V (or -4.5 V)
  const shift = supplyVoltage === -4.5 ? 0.04 : 0.0;
  const vOHmin = roundTo(-0.96 + shift, 2);
  const vIHmin = roundTo(-1.1 + shift, 2);
  const vILmax = roundTo(-1.48 + shift, 2);
  const vOLmax = roundTo(-1.65 + shift, 2);
  const nmH = roundTo(vOHmin - vIHmin, 2); // 0.14 V
  const nmL = roundTo(vILmax - vOLmax, 2); // 0.17 V
  const powerMw = supplyVoltage === -4.5 ? 21.5 : 25.0;
  const delayNs = supplyVoltage === -4.5 ? 2.2 : 2.0;
  const sppPj = roundTo(powerMw * delayNs, 2);
  return { vOHmin, vIHmin, vILmax, vOLmax, nmH, nmL, powerMw, delayNs, sppPj };
}

/**
 * Smooth, physically realistic Voltage Transfer Characteristic V_out(V_in) for each family.
 */
export function computeIdealVout(
  family: LogicFamilyId,
  supplyVoltage: number,
  vin: number
): number {
  if (family === 'ttl') {
    // 74LS04: V_OH,typ ≈ V_CC - 1.55 V (3.45 V at 5 V), V_OL,typ ≈ 0.22 V, knee at 1.38 V
    const vHigh = supplyVoltage - 1.55;
    const vLow = 0.22;
    const vMid = 1.38;
    const k = 5.2;
    return vLow + (vHigh - vLow) / (1 + Math.exp(k * (vin - vMid)));
  }

  if (family === 'cmos') {
    // 74HC04: rail-to-rail symmetric inverter centered at V_DD / 2
    const vHigh = supplyVoltage - 0.04;
    const vLow = 0.04;
    const vMid = supplyVoltage / 2;
    const k = 14.0 / supplyVoltage;
    return vLow + (vHigh - vLow) / (1 + Math.exp(k * (vin - vMid)));
  }

  // ECL MC10102: differential pair switches sharply around V_BB = -1.29 V between -0.88 V and -1.75 V
  const shift = supplyVoltage === -4.5 ? 0.04 : 0.0;
  const vHigh = -0.88 + shift;
  const vLow = -1.75 + shift;
  const vMid = -1.29 + shift;
  const k = 13.5;
  return vLow + (vHigh - vLow) / (1 + Math.exp(k * (vin - vMid)));
}

function deterministicBenchOffset(seed: number, span: number): number {
  const s = Math.sin(seed * 19.137 + 41.73) * 43758.5453;
  const frac = s - Math.floor(s);
  return (frac - 0.5) * 2 * span; // [-span, +span]
}

/**
 * Evaluate live bench voltmeter measurement for a logic family.
 * Returns null if Power is OFF to prevent answer leakage before energizing the circuit.
 */
export function evaluateLogicFamily(params: {
  powerOn: boolean;
  family: LogicFamilyId;
  supplyVoltage: number;
  vin: number;
}): LogicFamilyMeasurement | null {
  if (!params.powerOn) return null;
  const { family, supplyVoltage, vin } = params;
  const bounds = getSweepBounds(family, supplyVoltage);
  if (!Number.isFinite(vin) || vin < bounds.min - 0.001 || vin > bounds.max + 0.001) {
    return null;
  }

  const thresholds = getFamilyThresholds(family, supplyVoltage);
  const voutTheoretical = roundTo(computeIdealVout(family, supplyVoltage, vin), 3);

  // Small realistic DMM / transistor beta tolerance (±0.015 V for TTL/CMOS, ±0.008 V for ECL)
  const noiseSpan = family === 'ecl' ? 0.008 : 0.018;
  const offset = deterministicBenchOffset(vin * 11.3 + supplyVoltage * 3.7, noiseSpan);
  const rawMeas = voutTheoretical + offset;
  const voutMeasured =
    family === 'ecl'
      ? roundTo(Math.max(-2.0, Math.min(-0.4, rawMeas)), 3)
      : roundTo(Math.max(0.01, Math.min(supplyVoltage, rawMeas)), 3);

  // Percentage deviation relative to full output swing (or |voutTheoretical| guarded)
  const swing =
    family === 'ecl' ? 0.87 : Math.max(1.0, thresholds.vOHmin - thresholds.vOLmax);
  const percentError = roundTo((Math.abs(voutMeasured - voutTheoretical) / swing) * 100, 2);

  const logicRegion: LogicFamilyMeasurement['logicRegion'] =
    vin <= thresholds.vILmax
      ? 'LOW Input (HIGH Out)'
      : vin >= thresholds.vIHmin
      ? 'HIGH Input (LOW Out)'
      : 'Transition Region';

  return {
    family,
    supplyVoltage,
    vin: roundTo(vin, 2),
    voutMeasured,
    voutTheoretical,
    percentError,
    logicRegion,
    thresholds,
  };
}

export function isDuplicateLogicReading(
  readings: LogicFamilyReading[],
  candidate: { family: LogicFamilyId; supplyVoltage: number; vin: number }
): boolean {
  return readings.some(
    (r) =>
      r.family === candidate.family &&
      Math.abs(r.supplyVoltage - candidate.supplyVoltage) < 0.01 &&
      Math.abs(r.vin - candidate.vin) < 0.01
  );
}

export function summarizeLogicReadings(
  readings: LogicFamilyReading[],
  fallbackSetup: LogicFamilySetup
): LogicFamilySummary {
  const count = readings.length;
  const recordedSetup: LogicFamilySetup =
    count > 0
      ? { family: readings[0].family, supplyVoltage: readings[0].supplyVoltage }
      : fallbackSetup;
  const thresholds = getFamilyThresholds(recordedSetup.family, recordedSetup.supplyVoltage);
  const unlocked = count >= LOGIC_FAMILIES_MIN_READINGS;

  if (count === 0) {
    return {
      count: 0,
      unlocked: false,
      recordedSetup,
      thresholds,
      observedVoutMax: 0,
      observedVoutMin: 0,
      meanPercentError: 0,
      verdict: 'Record at least 3 distinct V_in sweep points to unlock logic-family analysis and comparison.',
    };
  }

  const vouts = readings.map((r) => r.voutMeasured);
  const observedVoutMax = roundTo(Math.max(...vouts), 3);
  const observedVoutMin = roundTo(Math.min(...vouts), 3);
  const meanPercentError = roundTo(
    readings.reduce((acc, r) => acc + r.percentError, 0) / count,
    2
  );
  const spec = LOGIC_FAMILY_SPECS[recordedSetup.family];

  const verdict = `Characterized ${spec.shortName} at ${spec.supplyLabel} = ${recordedSetup.supplyVoltage.toFixed(
    2
  )} V across ${count} VTC points: NM_H = ${thresholds.nmH.toFixed(
    2
  )} V, NM_L = ${thresholds.nmL.toFixed(2)} V, t_pd = ${thresholds.delayNs.toFixed(
    1
  )} ns, P_D = ${thresholds.powerMw} mW (mean VTC deviation ${meanPercentError.toFixed(2)}%).`;

  return {
    count,
    unlocked,
    recordedSetup,
    thresholds,
    observedVoutMax,
    observedVoutMin,
    meanPercentError,
    verdict,
  };
}

export interface FamilyComparisonRow {
  family: LogicFamilyId;
  label: string;
  ic: string;
  supply: string;
  vOHmin: string;
  vOLmax: string;
  vIHmin: string;
  vILmax: string;
  nmH: string;
  nmL: string;
  delayNs: string;
  powerMw: string;
  sppPj: string;
}

export function buildFamilyComparisonRows(
  recordedFamily: LogicFamilyId,
  recordedSupply: number
): FamilyComparisonRow[] {
  const families: LogicFamilyId[] = ['ttl', 'cmos', 'ecl'];
  return families.map((fam) => {
    const spec = LOGIC_FAMILY_SPECS[fam];
    const sup = fam === recordedFamily ? recordedSupply : spec.defaultSupply;
    const t = getFamilyThresholds(fam, sup);
    return {
      family: fam,
      label: spec.shortName,
      ic: spec.icNumber,
      supply: `${spec.supplyLabel} = ${sup >= 0 ? '+' : ''}${sup.toFixed(1)} V`,
      vOHmin: `${t.vOHmin.toFixed(2)} V`,
      vOLmax: `${t.vOLmax.toFixed(2)} V`,
      vIHmin: `${t.vIHmin.toFixed(2)} V`,
      vILmax: `${t.vILmax.toFixed(2)} V`,
      nmH: `${t.nmH.toFixed(2)} V`,
      nmL: `${t.nmL.toFixed(2)} V`,
      delayNs: `${t.delayNs.toFixed(1)} ns`,
      powerMw: `${t.powerMw} mW`,
      sppPj: `${t.sppPj} pJ`,
    };
  });
}
