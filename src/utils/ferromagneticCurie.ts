// Pure physics & transition analysis utilities for Ferromagnetic Curie Temperature
// using the mutual-inductance (primary/secondary transformer coil) method inside a furnace.

export type CurieMaterialId = 'nickel' | 'ferrite-mnzn' | 'monel-alloy';
export type CurieSweepPhase = 'heating' | 'cooling';

export const CURIE_MIN_READINGS = 8;
export const PRIMARY_CURRENT_MA = 100;
export const PRIMARY_FREQ_HZ = 1000;

export interface CurieMaterialSpec {
  id: CurieMaterialId;
  name: string;
  shortName: string;
  acceptedCurieC: number;
  trueCurieC: number;
  transitionWidthC: number;
  thermalLagC: number;
  minTempC: number;
  maxTempC: number;
  lowTempEmfMv: number;
  paramagneticBaseMv: number;
  quickStepsC: readonly number[];
  coolingStepsC: readonly number[];
}

export const CURIE_MATERIALS: Record<CurieMaterialId, CurieMaterialSpec> = {
  nickel: {
    id: 'nickel',
    name: 'Pure Nickel (Ni) Rod',
    shortName: 'Nickel (Ni)',
    acceptedCurieC: 358,
    trueCurieC: 359,
    transitionWidthC: 9.0,
    thermalLagC: 4.0,
    minTempC: 30,
    maxTempC: 460,
    lowTempEmfMv: 148,
    paramagneticBaseMv: 8.5,
    quickStepsC: [40, 120, 200, 280, 325, 348, 360, 372, 400, 440],
    coolingStepsC: [410, 368, 352, 320, 220],
  },
  'ferrite-mnzn': {
    id: 'ferrite-mnzn',
    name: 'Mn–Zn Soft Ferrite Core',
    shortName: 'Mn–Zn Ferrite',
    acceptedCurieC: 210,
    trueCurieC: 211,
    transitionWidthC: 7.5,
    thermalLagC: 3.5,
    minTempC: 30,
    maxTempC: 320,
    lowTempEmfMv: 192,
    paramagneticBaseMv: 7.5,
    quickStepsC: [40, 90, 140, 175, 195, 208, 218, 232, 265, 300],
    coolingStepsC: [275, 224, 206, 180, 120],
  },
  'monel-alloy': {
    id: 'monel-alloy',
    name: 'Cu–Ni Ferromagnetic Alloy (Monel)',
    shortName: 'Cu–Ni Alloy',
    acceptedCurieC: 115,
    trueCurieC: 115.5,
    transitionWidthC: 5.5,
    thermalLagC: 3.0,
    minTempC: 30,
    maxTempC: 200,
    lowTempEmfMv: 124,
    paramagneticBaseMv: 7.0,
    quickStepsC: [35, 55, 75, 95, 108, 116, 124, 140, 165, 190],
    coolingStepsC: [170, 126, 114, 96, 65],
  },
};

export const CURIE_MATERIAL_LIST: CurieMaterialSpec[] = [
  CURIE_MATERIALS.nickel,
  CURIE_MATERIALS['ferrite-mnzn'],
  CURIE_MATERIALS['monel-alloy'],
];

export interface CurieMeasurement {
  materialId: CurieMaterialId;
  sweepPhase: CurieSweepPhase;
  tempC: number;
  tempK: number;
  inducedEmfMv: number;
  relativePermeabilityProxy: number; // E / E_base
  magneticOrderFraction: number; // 0 (paramagnetic) .. 1 (ferromagnetic)
}

export interface CurieReading extends CurieMeasurement {
  id: string;
}

export interface CurieAnalysisSummary {
  count: number;
  heatingCount: number;
  coolingCount: number;
  ready: boolean;
  setupMismatch: boolean;
  recordedMaterialId: CurieMaterialId;
  measuredCurieC: number;
  measuredCurieK: number;
  acceptedCurieC: number;
  percentError: number;
  coolingCurieC: number | null;
  maxEmfMv: number;
  minEmfMv: number;
  emfDropRatio: number;
  maxSlopeMvPerC: number;
  steepestMidTempC: number;
  spansTransition: boolean;
}

/**
 * Simulates the secondary-coil induced AC RMS emf E (mV) for a ferromagnetic core
 * at furnace temperature tempC during either heating or cooling.
 * Below T_c: high ferromagnetic permeability produces large induced emf.
 * Across T_c: sharp drop to the small constant air-core/paramagnetic baseline.
 * Above T_c: tiny decaying Curie-Weiss paramagnetic tail.
 */
export function simulateCurieMeasurement(
  materialId: CurieMaterialId,
  tempC: number,
  sweepPhase: CurieSweepPhase
): CurieMeasurement {
  const spec = CURIE_MATERIALS[materialId];
  const clampedTemp = Math.max(spec.minTempC, Math.min(spec.maxTempC, tempC));
  // Mild realistic thermal lag on cooling (core cools slightly behind thermocouple)
  const effectiveTemp =
    sweepPhase === 'cooling' ? clampedTemp + spec.thermalLagC : clampedTemp;

  const deltaT = effectiveTemp - spec.trueCurieC;
  const w = spec.transitionWidthC;

  // Sharp logistic order-parameter drop centered symmetrically at trueCurieC
  const orderFraction = 1 / (1 + Math.exp(deltaT / w));

  // Gentle realistic low-temperature domain plateau with subtle pre-Curie Hopkinson shoulder
  const shoulder =
    0.94 +
    0.06 *
      Math.exp(-Math.pow((effectiveTemp - (spec.trueCurieC - 3.6 * w)) / (4.2 * w), 2));

  // Paramagnetic Curie-Weiss decaying contribution above T_c
  const paraTail = deltaT > 0 ? 3.2 / (1 + deltaT / (2.0 * w)) : 0;

  const idealEmf =
    spec.paramagneticBaseMv +
    (spec.lowTempEmfMv - spec.paramagneticBaseMv) * shoulder * orderFraction +
    paraTail * (1 - orderFraction);

  // Subtle deterministic measurement noise (±0.4%)
  const phaseOffset = sweepPhase === 'cooling' ? 1.7 : 0;
  const jitter = 1 + 0.004 * Math.sin(clampedTemp * 0.37 + phaseOffset);
  const inducedEmfMv = Number((idealEmf * jitter).toFixed(2));
  const relativePermeabilityProxy = Number(
    (inducedEmfMv / spec.paramagneticBaseMv).toFixed(2)
  );

  return {
    materialId,
    sweepPhase,
    tempC: Number(clampedTemp.toFixed(1)),
    tempK: Number((clampedTemp + 273.15).toFixed(2)),
    inducedEmfMv,
    relativePermeabilityProxy,
    magneticOrderFraction: Number(orderFraction.toFixed(3)),
  };
}

/**
 * Refuses duplicate readings in the SAME sweep phase (heating or cooling) within ±2 °C,
 * while permitting cooling measurements at temperatures already recorded during heating.
 */
export function isDuplicateCurieReading(
  readings: CurieReading[],
  sweepPhase: CurieSweepPhase,
  tempC: number
): boolean {
  return readings.some(
    (r) => r.sweepPhase === sweepPhase && Math.abs(r.tempC - tempC) < 2.0
  );
}

/**
 * Estimates inflection temperature T_c from a temperature-sorted list of readings
 * using cubic-weighted steepest negative slope centroid across falling segments.
 */
function estimateCurieFromSeries(series: CurieReading[]): {
  curieC: number;
  maxSlopeMvPerC: number;
  steepestMidTempC: number;
} | null {
  if (series.length < 3) return null;
  const sorted = [...series].sort((a, b) => a.tempC - b.tempC);

  let weightedTempSum = 0;
  let weightSum = 0;
  let maxNegSlope = 0;
  let steepestMidTempC = sorted[0].tempC;

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const dT = sorted[i + 1].tempC - sorted[i].tempC;
    if (dT < 1.0) continue;
    const dE = sorted[i + 1].inducedEmfMv - sorted[i].inducedEmfMv;
    const negSlope = -dE / dT;
    if (negSlope > 0) {
      const midT = (sorted[i].tempC + sorted[i + 1].tempC) / 2;
      const w = negSlope * negSlope * negSlope;
      weightedTempSum += midT * w;
      weightSum += w;
      if (negSlope > maxNegSlope) {
        maxNegSlope = negSlope;
        steepestMidTempC = midT;
      }
    }
  }

  if (weightSum <= 1e-9 || maxNegSlope < 0.5) return null;
  return {
    curieC: weightedTempSum / weightSum,
    maxSlopeMvPerC: maxNegSlope,
    steepestMidTempC,
  };
}

/**
 * Analyzes recorded heating and cooling points to extract the ferromagnetic Curie temperature T_c.
 */
export function analyzeCurieReadings(
  readings: CurieReading[],
  activeMaterialId: CurieMaterialId
): CurieAnalysisSummary {
  const recordedMaterialId =
    readings.length > 0 ? readings[0].materialId : activeMaterialId;
  const spec = CURIE_MATERIALS[recordedMaterialId];
  const setupMismatch =
    readings.length > 0 && recordedMaterialId !== activeMaterialId;

  const heating = readings.filter((r) => r.sweepPhase === 'heating');
  const cooling = readings.filter((r) => r.sweepPhase === 'cooling');

  if (readings.length === 0) {
    return {
      count: 0,
      heatingCount: 0,
      coolingCount: 0,
      ready: false,
      setupMismatch: false,
      recordedMaterialId: activeMaterialId,
      measuredCurieC: 0,
      measuredCurieK: 0,
      acceptedCurieC: spec.acceptedCurieC,
      percentError: 0,
      coolingCurieC: null,
      maxEmfMv: 0,
      minEmfMv: 0,
      emfDropRatio: 0,
      maxSlopeMvPerC: 0,
      steepestMidTempC: 0,
      spansTransition: false,
    };
  }

  const emfs = readings.map((r) => r.inducedEmfMv);
  const maxEmfMv = Math.max(...emfs);
  const minEmfMv = Math.min(...emfs);
  const emfDropRatio = minEmfMv > 0 ? maxEmfMv / minEmfMv : 0;

  // Prefer heating series for primary T_c when >= 4 heating points exist
  const primarySeries = heating.length >= 4 ? heating : readings;
  const primaryEst = estimateCurieFromSeries(primarySeries);
  const coolingEst = cooling.length >= 3 ? estimateCurieFromSeries(cooling) : null;

  const spansTransition =
    primaryEst !== null &&
    maxEmfMv - minEmfMv >= 35 &&
    minEmfMv <= spec.paramagneticBaseMv * 3.5;

  const measuredCurieC = primaryEst ? primaryEst.curieC : 0;
  const measuredCurieK = measuredCurieC > 0 ? measuredCurieC + 273.15 : 0;
  const percentError =
    measuredCurieC > 0
      ? (Math.abs(measuredCurieC - spec.acceptedCurieC) / spec.acceptedCurieC) * 100
      : 0;

  const ready = readings.length >= CURIE_MIN_READINGS && spansTransition;

  return {
    count: readings.length,
    heatingCount: heating.length,
    coolingCount: cooling.length,
    ready,
    setupMismatch,
    recordedMaterialId,
    measuredCurieC,
    measuredCurieK,
    acceptedCurieC: spec.acceptedCurieC,
    percentError,
    coolingCurieC: coolingEst ? coolingEst.curieC : null,
    maxEmfMv,
    minEmfMv,
    emfDropRatio,
    maxSlopeMvPerC: primaryEst ? primaryEst.maxSlopeMvPerC : 0,
    steepestMidTempC: primaryEst ? primaryEst.steepestMidTempC : 0,
    spansTransition,
  };
}
