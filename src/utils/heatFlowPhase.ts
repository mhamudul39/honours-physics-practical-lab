export type BarPairId = 'cu-al' | 'al-cu';
export type PhaseSampleId = 'wax' | 'alloy';

export interface BarPairSpec {
  id: BarPairId;
  name: string;
  shortName: string;
  knownMetal: string;
  unknownMetal: string;
  knownK: number; // W/(m·K)
  acceptedUnknownK: number; // W/(m·K)
  rod1LengthCm: number;
  rod2LengthCm: number;
  diameterCm: number;
  thermocouplePositionsCm: readonly number[];
}

export interface PhaseSampleSpec {
  id: PhaseSampleId;
  name: string;
  shortName: string;
  acceptedTransitionTempC: number;
  initialTempC: number;
  plateauStartSec: number;
  plateauEndSec: number;
  solidRateCPer30s: number;
  liquidRateCPer30s: number;
  maxTimeSec: number;
}

export const HEAT_MIN_BAR_POINTS = 6; // 3 on rod 1 + 3 on rod 2
export const HEAT_MIN_CURVE_POINTS = 12; // every 30 s covering before, during, after transition
export const HEAT_TIME_STEP_SEC = 30;
export const HEAT_COLD_BATH_C = 22.0;

export const BAR_PAIRS: Record<BarPairId, BarPairSpec> = {
  'cu-al': {
    id: 'cu-al',
    name: 'Copper (Known) + Aluminium (Unknown)',
    shortName: 'Cu–Al',
    knownMetal: 'Copper (Cu)',
    unknownMetal: 'Aluminium (Al)',
    knownK: 401,
    acceptedUnknownK: 237,
    rod1LengthCm: 10,
    rod2LengthCm: 10,
    diameterCm: 2.5,
    thermocouplePositionsCm: [2, 5, 8, 12, 15, 18],
  },
  'al-cu': {
    id: 'al-cu',
    name: 'Aluminium (Known) + Copper (Unknown)',
    shortName: 'Al–Cu',
    knownMetal: 'Aluminium (Al)',
    unknownMetal: 'Copper (Cu)',
    knownK: 237,
    acceptedUnknownK: 401,
    rod1LengthCm: 10,
    rod2LengthCm: 10,
    diameterCm: 2.5,
    thermocouplePositionsCm: [2, 5, 8, 12, 15, 18],
  },
};

export const BAR_PAIR_LIST: readonly BarPairSpec[] = [BAR_PAIRS['cu-al'], BAR_PAIRS['al-cu']];

export const PHASE_SAMPLES: Record<PhaseSampleId, PhaseSampleSpec> = {
  wax: {
    id: 'wax',
    name: 'Paraffin Wax (Solid → Liquid)',
    shortName: 'Paraffin Wax',
    acceptedTransitionTempC: 58.0,
    initialTempC: 32.0,
    plateauStartSec: 150,
    plateauEndSec: 330,
    solidRateCPer30s: 5.2,
    liquidRateCPer30s: 4.5,
    maxTimeSec: 480,
  },
  alloy: {
    id: 'alloy',
    name: 'Low-Melting Eutectic Alloy (Wood Metal)',
    shortName: 'Eutectic Alloy',
    acceptedTransitionTempC: 70.0,
    initialTempC: 38.0,
    plateauStartSec: 180,
    plateauEndSec: 360,
    solidRateCPer30s: 5.33,
    liquidRateCPer30s: 4.8,
    maxTimeSec: 480,
  },
};

export const PHASE_SAMPLE_LIST: readonly PhaseSampleSpec[] = [
  PHASE_SAMPLES.wax,
  PHASE_SAMPLES.alloy,
];

export interface HeatFlowSetup {
  barPairId: BarPairId;
  heaterPowerW: number;
  phaseSampleId: PhaseSampleId;
}

export interface BarReading {
  kind: 'bar';
  id: string;
  barPairId: BarPairId;
  heaterPowerW: number;
  phaseSampleId: PhaseSampleId;
  positionCm: number;
  rodIndex: 1 | 2;
  temperatureC: number;
}

export interface CurveReading {
  kind: 'curve';
  id: string;
  barPairId: BarPairId;
  heaterPowerW: number;
  phaseSampleId: PhaseSampleId;
  timeSec: number;
  temperatureC: number;
}

export type HeatFlowReading = BarReading | CurveReading;

export interface LinearSlopeFit {
  slopeCPerCm: number; // negative for decreasing T with x
  interceptC: number;
  absGradCPerM: number; // |dT/dx| in K/m
}

export interface HeatFlowSummary {
  ready: boolean;
  setupMismatch: boolean;
  recordedSetup: HeatFlowSetup;
  barCount: number;
  rod1Count: number;
  rod2Count: number;
  curveCount: number;
  barReady: boolean;
  curveReady: boolean;
  rod1Fit: LinearSlopeFit | null;
  rod2Fit: LinearSlopeFit | null;
  areaM2: number;
  heatCurrentW: number;
  measuredUnknownK: number;
  acceptedUnknownK: number;
  kPercentError: number;
  measuredTransitionC: number;
  acceptedTransitionC: number;
  transitionPercentError: number;
  plateauStartSec: number;
  plateauEndSec: number;
  plateauPointIds: string[];
  lockReason: string | null;
}

export function barCrossSectionAreaM2(diameterCm: number): number {
  const rM = (diameterCm / 2) * 0.01;
  return Math.PI * rM * rM;
}

/** Deterministic steady-state temperature at position x (cm) along the 20 cm composite bar */
export function evaluateCompositeBarTemp(
  barPairId: BarPairId,
  heaterPowerW: number,
  positionCm: number,
  powerOn: boolean
): number {
  if (!powerOn) return HEAT_COLD_BATH_C;
  const spec = BAR_PAIRS[barPairId];
  const area = barCrossSectionAreaM2(spec.diameterCm);
  // Conduction heat current H (~94% of electrical power; 6% insulated guard loss)
  const heatCurrentW = heaterPowerW * 0.94;
  const grad1CPerCm = (heatCurrentW / (spec.knownK * area)) * 0.01; // °C/cm
  const grad2CPerCm = (heatCurrentW / (spec.acceptedUnknownK * area)) * 0.01; // °C/cm

  const interfaceX = spec.rod1LengthCm; // 10 cm
  const totalLen = spec.rod1LengthCm + spec.rod2LengthCm; // 20 cm
  const tInterface = HEAT_COLD_BATH_C + grad2CPerCm * spec.rod2LengthCm;

  const clampedX = Math.max(0, Math.min(totalLen, positionCm));
  const ripple = Math.sin(clampedX * 1.13 + heaterPowerW * 0.1) * 0.14;

  const rawT =
    clampedX <= interfaceX
      ? tInterface + grad1CPerCm * (interfaceX - clampedX)
      : HEAT_COLD_BATH_C + grad2CPerCm * (totalLen - clampedX);

  return Number((rawT + ripple).toFixed(2));
}

/** Deterministic heating curve temperature at time t (seconds) through the melting plateau */
export function evaluateHeatingCurveTemp(
  phaseSampleId: PhaseSampleId,
  timeSec: number,
  powerOn: boolean
): { temperatureC: number; phase: 'solid' | 'melting-plateau' | 'liquid' } {
  const spec = PHASE_SAMPLES[phaseSampleId];
  if (!powerOn) {
    return { temperatureC: spec.initialTempC, phase: 'solid' };
  }

  const clampedT = Math.max(0, Math.min(spec.maxTimeSec, timeSec));
  const ripple = Math.sin(clampedT * 0.09 + (phaseSampleId === 'wax' ? 0.4 : 1.7)) * 0.12;

  if (clampedT < spec.plateauStartSec) {
    const steps = clampedT / HEAT_TIME_STEP_SEC;
    const temp = spec.initialTempC + steps * spec.solidRateCPer30s;
    return {
      temperatureC: Number(Math.min(spec.acceptedTransitionTempC - 1.5, temp + ripple).toFixed(2)),
      phase: 'solid',
    };
  }

  if (clampedT <= spec.plateauEndSec) {
    return {
      temperatureC: Number((spec.acceptedTransitionTempC + ripple).toFixed(2)),
      phase: 'melting-plateau',
    };
  }

  const stepsAfter = (clampedT - spec.plateauEndSec) / HEAT_TIME_STEP_SEC;
  const temp = spec.acceptedTransitionTempC + stepsAfter * spec.liquidRateCPer30s;
  return {
    temperatureC: Number((temp + ripple).toFixed(2)),
    phase: 'liquid',
  };
}

function fitLineCPerCm(points: Array<{ x: number; y: number }>): LinearSlopeFit | null {
  if (points.length < 3) return null;
  const n = points.length;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (const p of points) {
    sx += p.x;
    sy += p.y;
    sxx += p.x * p.x;
    sxy += p.x * p.y;
  }
  const denom = n * sxx - sx * sx;
  if (Math.abs(denom) < 1e-12) return null;
  const slopeCPerCm = (n * sxy - sx * sy) / denom;
  const interceptC = (sy - slopeCPerCm * sx) / n;
  return {
    slopeCPerCm,
    interceptC,
    absGradCPerM: Math.abs(slopeCPerCm) * 100, // °C/cm -> K/m
  };
}

export function isDuplicateBarPosition(
  readings: readonly HeatFlowReading[],
  positionCm: number
): boolean {
  return readings.some(
    (r) => r.kind === 'bar' && Math.abs(r.positionCm - positionCm) < 0.5
  );
}

export function isDuplicateCurveTime(
  readings: readonly HeatFlowReading[],
  timeSec: number
): boolean {
  return readings.some(
    (r) => r.kind === 'curve' && Math.abs(r.timeSec - timeSec) < 5
  );
}

/** Detect the isothermal phase-transition plateau from consecutive low-slope heating curve points */
export function detectHeatingPlateau(curveReadings: readonly CurveReading[]): {
  ready: boolean;
  transitionTempC: number;
  startSec: number;
  endSec: number;
  plateauIds: string[];
  beforeCount: number;
  afterCount: number;
} {
  if (curveReadings.length < HEAT_MIN_CURVE_POINTS) {
    return {
      ready: false,
      transitionTempC: 0,
      startSec: 0,
      endSec: 0,
      plateauIds: [],
      beforeCount: 0,
      afterCount: 0,
    };
  }

  const sorted = [...curveReadings].sort((a, b) => a.timeSec - b.timeSec);
  // Find longest contiguous run where adjacent temperature change |ΔT| <= 1.2 °C
  let bestStart = -1;
  let bestEnd = -1;
  let curStart = 0;

  for (let i = 1; i < sorted.length; i++) {
    const dt = Math.abs(sorted[i].temperatureC - sorted[i - 1].temperatureC);
    if (dt > 1.2) {
      if (i - 1 - curStart > bestEnd - bestStart) {
        bestStart = curStart;
        bestEnd = i - 1;
      }
      curStart = i;
    }
  }
  if (sorted.length - 1 - curStart > bestEnd - bestStart) {
    bestStart = curStart;
    bestEnd = sorted.length - 1;
  }

  const plateauSlice = bestStart >= 0 && bestEnd >= bestStart ? sorted.slice(bestStart, bestEnd + 1) : [];
  const beforeCount = bestStart > 0 ? bestStart : 0;
  const afterCount = bestEnd >= 0 ? sorted.length - 1 - bestEnd : 0;

  if (plateauSlice.length < 4 || beforeCount < 2 || afterCount < 2) {
    return {
      ready: false,
      transitionTempC: 0,
      startSec: 0,
      endSec: 0,
      plateauIds: [],
      beforeCount,
      afterCount,
    };
  }

  const meanT =
    plateauSlice.reduce((acc, r) => acc + r.temperatureC, 0) / plateauSlice.length;

  return {
    ready: true,
    transitionTempC: meanT,
    startSec: plateauSlice[0].timeSec,
    endSec: plateauSlice[plateauSlice.length - 1].timeSec,
    plateauIds: plateauSlice.map((p) => p.id),
    beforeCount,
    afterCount,
  };
}

export function summarizeHeatFlowExperiment(
  readings: readonly HeatFlowReading[],
  currentSetup: HeatFlowSetup
): HeatFlowSummary {
  const recordedSetup: HeatFlowSetup =
    readings.length > 0
      ? {
          barPairId: readings[0].barPairId,
          heaterPowerW: readings[0].heaterPowerW,
          phaseSampleId: readings[0].phaseSampleId,
        }
      : currentSetup;

  const setupMismatch =
    readings.length > 0 &&
    (recordedSetup.barPairId !== currentSetup.barPairId ||
      recordedSetup.heaterPowerW !== currentSetup.heaterPowerW ||
      recordedSetup.phaseSampleId !== currentSetup.phaseSampleId);

  const barSpec = BAR_PAIRS[recordedSetup.barPairId];
  const phaseSpec = PHASE_SAMPLES[recordedSetup.phaseSampleId];

  const barReadings = readings.filter((r): r is BarReading => r.kind === 'bar');
  const curveReadings = readings.filter((r): r is CurveReading => r.kind === 'curve');

  const rod1 = barReadings.filter((r) => r.rodIndex === 1);
  const rod2 = barReadings.filter((r) => r.rodIndex === 2);

  const rod1Fit = fitLineCPerCm(rod1.map((r) => ({ x: r.positionCm, y: r.temperatureC })));
  const rod2Fit = fitLineCPerCm(rod2.map((r) => ({ x: r.positionCm, y: r.temperatureC })));

  const barReady =
    rod1.length >= 3 &&
    rod2.length >= 3 &&
    rod1Fit !== null &&
    rod2Fit !== null &&
    rod1Fit.absGradCPerM > 1 &&
    rod2Fit.absGradCPerM > 1;

  const plateau = detectHeatingPlateau(curveReadings);
  const curveReady = plateau.ready;
  const ready = barReady && curveReady;

  const areaM2 = barCrossSectionAreaM2(barSpec.diameterCm);
  const heatCurrentW = barReady && rod1Fit ? barSpec.knownK * areaM2 * rod1Fit.absGradCPerM : 0;
  const measuredUnknownK =
    barReady && rod1Fit && rod2Fit
      ? barSpec.knownK * (rod1Fit.absGradCPerM / rod2Fit.absGradCPerM)
      : 0;
  const kPercentError =
    barReady && barSpec.acceptedUnknownK > 0
      ? (Math.abs(measuredUnknownK - barSpec.acceptedUnknownK) / barSpec.acceptedUnknownK) * 100
      : 0;

  const measuredTransitionC = curveReady ? plateau.transitionTempC : 0;
  const transitionPercentError =
    curveReady && phaseSpec.acceptedTransitionTempC > 0
      ? (Math.abs(measuredTransitionC - phaseSpec.acceptedTransitionTempC) /
          phaseSpec.acceptedTransitionTempC) *
        100
      : 0;

  let lockReason: string | null = null;
  if (!barReady && !curveReady) {
    lockReason = `Complete both parts to unlock the Result: Part A needs all ${HEAT_MIN_BAR_POINTS} composite-bar thermocouples (3 on each rod; currently ${barReadings.length}/${HEAT_MIN_BAR_POINTS}) and Part B needs at least ${HEAT_MIN_CURVE_POINTS} heating-curve readings every 30 s covering before, during, and after the melting plateau (currently ${curveReadings.length}/${HEAT_MIN_CURVE_POINTS}).`;
  } else if (!barReady) {
    lockReason = `Part B heating curve is complete, but Part A still needs all ${HEAT_MIN_BAR_POINTS} thermocouple readings (3 on Rod 1 and 3 on Rod 2; currently ${rod1.length}/3 and ${rod2.length}/3).`;
  } else if (!curveReady) {
    lockReason = `Part A composite bar is complete, but Part B needs at least ${HEAT_MIN_CURVE_POINTS} heating-curve points (every 30 s) spanning solid heating, the flat melting plateau, and liquid heating (currently ${curveReadings.length}/${HEAT_MIN_CURVE_POINTS}).`;
  }

  return {
    ready,
    setupMismatch,
    recordedSetup,
    barCount: barReadings.length,
    rod1Count: rod1.length,
    rod2Count: rod2.length,
    curveCount: curveReadings.length,
    barReady,
    curveReady,
    rod1Fit,
    rod2Fit,
    areaM2,
    heatCurrentW,
    measuredUnknownK,
    acceptedUnknownK: barSpec.acceptedUnknownK,
    kPercentError,
    measuredTransitionC,
    acceptedTransitionC: phaseSpec.acceptedTransitionTempC,
    transitionPercentError,
    plateauStartSec: plateau.startSec,
    plateauEndSec: plateau.endSec,
    plateauPointIds: plateau.plateauIds,
    lockReason,
  };
}
