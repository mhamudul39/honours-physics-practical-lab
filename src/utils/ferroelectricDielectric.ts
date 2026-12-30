// Pure physics & Curie-Weiss regression utilities for
// Dielectric Constant of Ferroelectric Material (Barium Titanate, BaTiO3).

export type FerroSweepPhase = 'heating' | 'cooling';

export const EPSILON_0_F_PER_M = 8.8541878e-12;
export const FE_LCR_FREQ_HZ = 1000;
export const FE_ACCEPTED_CURIE_C = 120;
export const FE_TRUE_CURIE_HEAT_C = 121.0;
export const FE_TRUE_CURIE_COOL_C = 115.0;
export const FE_TRUE_T0_HEAT_C = 106.5;
export const FE_TRUE_T0_COOL_C = 101.5;
export const FE_TRUE_CW_CONST_K = 145000;

export const FE_MIN_TEMP_C = 25;
export const FE_MAX_TEMP_C = 200;
export const FE_MIN_READINGS = 8;

export const FE_THICKNESS_PRESETS_MM = [1.0, 1.5, 2.0] as const;
export const FE_DIAMETER_PRESETS_MM = [10.0, 12.0, 14.0] as const;

export const FE_HEATING_STEPS_C = [25, 60, 95, 110, 116, 121, 126, 135, 155, 180] as const;
export const FE_COOLING_STEPS_C = [165, 130, 120, 115, 105, 80] as const;

export interface FerroPelletSetup {
  /** Pellet thickness d in mm */
  thicknessMm: number;
  /** Silver electrode diameter D in mm */
  diameterMm: number;
}

export interface FerroMeasurement {
  sweepPhase: FerroSweepPhase;
  tempC: number;
  tempK: number;
  capacitancePf: number;
  capacitanceNf: number;
  areaMm2: number;
  epsilonR: number;
  invEpsilonR: number; // 1 / epsilon_r
  phaseLabel: 'Ferroelectric' | 'Paraelectric';
}

export interface FerroReading extends FerroMeasurement {
  id: string;
  setup: FerroPelletSetup;
}

export interface FerroAnalysisSummary {
  count: number;
  heatingCount: number;
  coolingCount: number;
  ready: boolean;
  setupMismatch: boolean;
  recordedSetup: FerroPelletSetup;
  electrodeAreaM2: number;
  measuredCurieC: number;
  measuredCurieK: number;
  acceptedCurieC: number;
  percentError: number;
  peakEpsilonR: number;
  coolingCurieC: number | null;
  thermalHysteresisC: number | null;
  cwPointCount: number;
  cwSlopePerK: number; // d(1/eps_r)/dT = 1/C_cw
  cwIntercept: number;
  curieWeissConstK: number; // C_cw in K
  weissTempT0C: number; // T_0 in °C
  cwRSquared: number;
  hasParaelectricTail: boolean;
}

export function computeElectrodeAreaM2(diameterMm: number): number {
  const radiusM = (diameterMm * 1e-3) / 2;
  return Math.PI * radiusM * radiusM;
}

/**
 * Simulates LCR bridge capacitance C (pF) at 1 kHz and derived dielectric constant
 * epsilon_r = C d / (epsilon_0 A) for a silver-electroded BaTiO3 pellet across 25..200 °C.
 * Heating peaks at ~121 °C; cooling exhibits ~6 °C first-order thermal hysteresis.
 */
export function simulateFerroelectric(
  tempC: number,
  sweepPhase: FerroSweepPhase,
  setup: FerroPelletSetup
): FerroMeasurement {
  const clampedTemp = Math.max(FE_MIN_TEMP_C, Math.min(FE_MAX_TEMP_C, tempC));
  const tempK = clampedTemp + 273.15;

  const tPeak =
    sweepPhase === 'heating' ? FE_TRUE_CURIE_HEAT_C : FE_TRUE_CURIE_COOL_C;
  const t0 = sweepPhase === 'heating' ? FE_TRUE_T0_HEAT_C : FE_TRUE_T0_COOL_C;
  const epsPeak = FE_TRUE_CW_CONST_K / (tPeak - t0);

  let idealEpsR: number;
  if (clampedTemp >= tPeak) {
    // Paraelectric Curie-Weiss region above T_c
    idealEpsR = FE_TRUE_CW_CONST_K / (clampedTemp - t0);
  } else {
    // Ferroelectric tetragonal phase below T_c rising sharply to peak
    const delta = tPeak - clampedTemp;
    idealEpsR = 1250 + (epsPeak - 1250) / (1 + Math.pow(delta / 14.5, 1.45));
  }

  // Subtle deterministic measurement noise (±0.35%)
  const phaseShift = sweepPhase === 'cooling' ? 1.4 : 0;
  const jitter =
    1 + 0.0035 * Math.sin(clampedTemp * 0.43 + setup.thicknessMm * 7 + phaseShift);
  const noisyEpsR = idealEpsR * jitter;

  const areaM2 = computeElectrodeAreaM2(setup.diameterMm);
  const thicknessM = setup.thicknessMm * 1e-3;
  const capacitanceF = (noisyEpsR * EPSILON_0_F_PER_M * areaM2) / thicknessM;
  const capacitancePf = Number((capacitanceF * 1e12).toFixed(1));
  const capacitanceNf = capacitancePf / 1000;

  // Recompute epsilon_r strictly from displayed/recorded capacitance C
  const epsilonR =
    ((capacitancePf * 1e-12) * thicknessM) / (EPSILON_0_F_PER_M * areaM2);
  const invEpsilonR = 1 / epsilonR;

  return {
    sweepPhase,
    tempC: Number(clampedTemp.toFixed(1)),
    tempK: Number(tempK.toFixed(2)),
    capacitancePf,
    capacitanceNf,
    areaMm2: Number((areaM2 * 1e6).toFixed(2)),
    epsilonR: Number(epsilonR.toFixed(1)),
    invEpsilonR,
    phaseLabel: clampedTemp <= tPeak ? 'Ferroelectric' : 'Paraelectric',
  };
}

export function isSameFerroSetup(a: FerroPelletSetup, b: FerroPelletSetup): boolean {
  return (
    Math.abs(a.thicknessMm - b.thicknessMm) < 1e-6 &&
    Math.abs(a.diameterMm - b.diameterMm) < 1e-6
  );
}

/**
 * Refuses duplicate temperature points in the SAME sweep phase within ±1.5 °C
 * while allowing cooling readings at temperatures visited during heating.
 */
export function isDuplicateFerroReading(
  readings: FerroReading[],
  sweepPhase: FerroSweepPhase,
  tempC: number
): boolean {
  return readings.some(
    (r) => r.sweepPhase === sweepPhase && Math.abs(r.tempC - tempC) < 1.5
  );
}

/**
 * Finds the peak dielectric temperature from a temperature-sorted sweep.
 */
function findPeakTemp(series: FerroReading[]): { tempC: number; peakEps: number } | null {
  if (series.length === 0) return null;
  const sorted = [...series].sort((a, b) => a.tempC - b.tempC);
  let bestIdx = 0;
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].epsilonR > sorted[bestIdx].epsilonR) {
      bestIdx = i;
    }
  }
  return {
    tempC: sorted[bestIdx].tempC,
    peakEps: sorted[bestIdx].epsilonR,
  };
}

/**
 * Analyzes recorded heating and cooling capacitance points to locate the ferroelectric
 * Curie temperature T_c, thermal hysteresis, and Curie-Weiss parameters (C_cw, T_0) above T_c.
 */
export function analyzeFerroelectricReadings(
  readings: FerroReading[],
  activeSetup: FerroPelletSetup
): FerroAnalysisSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !isSameFerroSetup(recordedSetup, activeSetup);
  const electrodeAreaM2 = computeElectrodeAreaM2(recordedSetup.diameterMm);

  const heating = readings.filter((r) => r.sweepPhase === 'heating');
  const cooling = readings.filter((r) => r.sweepPhase === 'cooling');

  if (readings.length === 0) {
    return {
      count: 0,
      heatingCount: 0,
      coolingCount: 0,
      ready: false,
      setupMismatch: false,
      recordedSetup: activeSetup,
      electrodeAreaM2: computeElectrodeAreaM2(activeSetup.diameterMm),
      measuredCurieC: 0,
      measuredCurieK: 0,
      acceptedCurieC: FE_ACCEPTED_CURIE_C,
      percentError: 0,
      peakEpsilonR: 0,
      coolingCurieC: null,
      thermalHysteresisC: null,
      cwPointCount: 0,
      cwSlopePerK: 0,
      cwIntercept: 0,
      curieWeissConstK: 0,
      weissTempT0C: 0,
      cwRSquared: 0,
      hasParaelectricTail: false,
    };
  }

  const primarySeries = heating.length >= 4 ? heating : readings;
  const primaryPeak = findPeakTemp(primarySeries);
  const measuredCurieC = primaryPeak ? primaryPeak.tempC : 0;
  const measuredCurieK = measuredCurieC > 0 ? measuredCurieC + 273.15 : 0;
  const peakEpsilonR = primaryPeak ? primaryPeak.peakEps : 0;

  const percentError =
    measuredCurieC > 0
      ? (Math.abs(measuredCurieC - FE_ACCEPTED_CURIE_C) / FE_ACCEPTED_CURIE_C) * 100
      : 0;

  const coolingPeak = cooling.length >= 3 ? findPeakTemp(cooling) : null;
  const coolingCurieC = coolingPeak ? coolingPeak.tempC : null;
  const thermalHysteresisC =
    coolingCurieC !== null ? measuredCurieC - coolingCurieC : null;

  // Curie-Weiss linear fit of y = 1/epsilon_r vs x = T (°C) strictly above T_c
  const cwCandidates = primarySeries
    .filter((r) => r.tempC >= measuredCurieC + 2.0)
    .sort((a, b) => a.tempC - b.tempC);

  let cwSlopePerK = 0;
  let cwIntercept = 0;
  let curieWeissConstK = 0;
  let weissTempT0C = 0;
  let cwRSquared = 0;

  if (cwCandidates.length >= 2) {
    const n = cwCandidates.length;
    const meanX = cwCandidates.reduce((acc, r) => acc + r.tempC, 0) / n;
    const meanY = cwCandidates.reduce((acc, r) => acc + r.invEpsilonR, 0) / n;

    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (const r of cwCandidates) {
      const dx = r.tempC - meanX;
      const dy = r.invEpsilonR - meanY;
      sxx += dx * dx;
      syy += dy * dy;
      sxy += dx * dy;
    }

    if (sxx > 1e-9 && sxy > 0) {
      cwSlopePerK = sxy / sxx;
      cwIntercept = meanY - cwSlopePerK * meanX;
      curieWeissConstK = 1 / cwSlopePerK;
      weissTempT0C = -cwIntercept / cwSlopePerK;
      cwRSquared = syy > 1e-16 ? (sxy * sxy) / (sxx * syy) : 0;
    }
  }

  // Ensure the student actually crossed the peak (points both below and above T_c)
  const hasBelowPeak = primarySeries.some((r) => r.tempC <= measuredCurieC - 5);
  const hasParaelectricTail = cwCandidates.length >= 2 && curieWeissConstK > 0;
  const ready =
    readings.length >= FE_MIN_READINGS &&
    hasBelowPeak &&
    hasParaelectricTail &&
    peakEpsilonR > 3500;

  return {
    count: readings.length,
    heatingCount: heating.length,
    coolingCount: cooling.length,
    ready,
    setupMismatch,
    recordedSetup,
    electrodeAreaM2,
    measuredCurieC,
    measuredCurieK,
    acceptedCurieC: FE_ACCEPTED_CURIE_C,
    percentError,
    peakEpsilonR,
    coolingCurieC,
    thermalHysteresisC,
    cwPointCount: cwCandidates.length,
    cwSlopePerK,
    cwIntercept,
    curieWeissConstK,
    weissTempT0C,
    cwRSquared,
    hasParaelectricTail,
  };
}
