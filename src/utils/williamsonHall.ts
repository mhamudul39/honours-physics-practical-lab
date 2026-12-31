export type WhSampleId = 'zno' | 'tio2';

export interface WhPeakDef {
  id: string;
  hkl: string;
  twoThetaDeg: number;
  relIntensity: number;
}

export interface WhSampleSpec {
  id: WhSampleId;
  name: string;
  shortName: string;
  crystalStructure: string;
  acceptedSizeNm: number;
  /** Dimensionless lattice microstrain ε */
  acceptedStrain: number;
  instrumentalFwhmDeg: number;
  scanMinDeg: number;
  scanMaxDeg: number;
  peaks: readonly WhPeakDef[];
}

export const WH_LAMBDA_NM = 0.15406; // Cu Kα wavelength in nm
export const WH_K_FACTOR = 0.9; // Scherrer shape constant
export const WH_MIN_PEAKS = 5;
export const WH_DUPLICATE_TOLERANCE_DEG = 1.0;
export const WH_MIN_2THETA_SPAN_DEG = 18.0;

export const WH_SAMPLES: Record<WhSampleId, WhSampleSpec> = {
  zno: {
    id: 'zno',
    name: 'ZnO Nanopowder (Ball-Milled Wurtzite)',
    shortName: 'ZnO',
    crystalStructure: 'Hexagonal Wurtzite ZnO',
    acceptedSizeNm: 24.0,
    acceptedStrain: 0.0028, // 0.280%
    instrumentalFwhmDeg: 0.10,
    scanMinDeg: 25,
    scanMaxDeg: 75,
    peaks: [
      { id: 'zno-100', hkl: '(100)', twoThetaDeg: 31.77, relIntensity: 62 },
      { id: 'zno-002', hkl: '(002)', twoThetaDeg: 34.42, relIntensity: 48 },
      { id: 'zno-101', hkl: '(101)', twoThetaDeg: 36.25, relIntensity: 100 },
      { id: 'zno-102', hkl: '(102)', twoThetaDeg: 47.54, relIntensity: 28 },
      { id: 'zno-110', hkl: '(110)', twoThetaDeg: 56.60, relIntensity: 38 },
      { id: 'zno-103', hkl: '(103)', twoThetaDeg: 62.86, relIntensity: 34 },
      { id: 'zno-112', hkl: '(112)', twoThetaDeg: 67.96, relIntensity: 26 },
    ],
  },
  tio2: {
    id: 'tio2',
    name: 'TiO₂ Nanopowder (Anatase)',
    shortName: 'TiO₂',
    crystalStructure: 'Tetragonal Anatase TiO₂',
    acceptedSizeNm: 18.0,
    acceptedStrain: 0.0035, // 0.350%
    instrumentalFwhmDeg: 0.10,
    scanMinDeg: 20,
    scanMaxDeg: 80,
    peaks: [
      { id: 'tio2-101', hkl: '(101)', twoThetaDeg: 25.28, relIntensity: 100 },
      { id: 'tio2-004', hkl: '(004)', twoThetaDeg: 37.80, relIntensity: 26 },
      { id: 'tio2-200', hkl: '(200)', twoThetaDeg: 48.05, relIntensity: 38 },
      { id: 'tio2-105', hkl: '(105)', twoThetaDeg: 53.89, relIntensity: 24 },
      { id: 'tio2-211', hkl: '(211)', twoThetaDeg: 55.06, relIntensity: 25 },
      { id: 'tio2-204', hkl: '(204)', twoThetaDeg: 62.69, relIntensity: 19 },
      { id: 'tio2-215', hkl: '(215)', twoThetaDeg: 75.03, relIntensity: 16 },
    ],
  },
};

export const WH_SAMPLE_LIST: readonly WhSampleSpec[] = [WH_SAMPLES.zno, WH_SAMPLES.tio2];

export interface WhLiveMeasurement {
  twoThetaDeg: number;
  intensityCps: number;
  matchedPeak: WhPeakDef | null;
  observedFwhmDeg: number;
  correctedFwhmDeg: number;
  correctedFwhmRad: number;
  xFourSinTheta: number;
  yBetaCosThetaRad: number;
  isOnPeak: boolean;
}

export interface WhRecordedReading {
  id: string;
  sampleId: WhSampleId;
  hkl: string;
  twoThetaDeg: number;
  thetaDeg: number;
  observedFwhmDeg: number;
  instrumentalFwhmDeg: number;
  correctedFwhmDeg: number;
  correctedFwhmRad: number;
  xFourSinTheta: number; // 4 sin θ
  yBetaCosThetaRad: number; // β cos θ (rad)
  intensityCps: number;
}

export interface WhLinearFit {
  slopeStrain: number; // ε (dimensionless)
  interceptRad: number; // K λ / D (rad)
  crystalliteSizeNm: number; // D = K λ / intercept
  rSquared: number;
  minX: number;
  maxX: number;
}

export interface WhExperimentSummary {
  ready: boolean;
  setupMismatch: boolean;
  recordedSampleId: WhSampleId;
  peakCount: number;
  twoThetaSpanDeg: number;
  fit: WhLinearFit | null;
  measuredSizeNm: number;
  acceptedSizeNm: number;
  sizePercentError: number;
  measuredStrain: number;
  acceptedStrain: number;
  strainPercentError: number;
  /** Scherrer-only apparent size from lowest-angle peak for pedagogical comparison */
  scherrerOnlySizeNm: number;
  lockReason: string | null;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** True physical corrected FWHM (in degrees) from Williamson-Hall: β = Kλ/(D cos θ) + 4 ε tan θ */
export function computeTrueFwhmDeg(
  twoThetaDeg: number,
  sizeNm: number,
  strain: number
): number {
  const thetaRad = degToRad(twoThetaDeg / 2);
  const betaSizeRad = (WH_K_FACTOR * WH_LAMBDA_NM) / (sizeNm * Math.cos(thetaRad));
  const betaStrainRad = 4 * strain * Math.tan(thetaRad);
  const totalRad = betaSizeRad + betaStrainRad;
  return radToDeg(totalRad);
}

/** Deterministic small laboratory ripple (< 1.2%) for realistic scatter */
function peakRipple(twoThetaDeg: number, sampleId: WhSampleId): number {
  const seed = sampleId === 'zno' ? 0.81 : 1.94;
  return 1 + Math.sin(twoThetaDeg * 0.77 + seed) * 0.008;
}

export function evaluateWhDiffractometer(
  sampleId: WhSampleId,
  twoThetaDeg: number,
  powerOn: boolean
): WhLiveMeasurement {
  const spec = WH_SAMPLES[sampleId];
  const clamped = Math.max(spec.scanMinDeg, Math.min(spec.scanMaxDeg, twoThetaDeg));

  if (!powerOn) {
    return {
      twoThetaDeg: clamped,
      intensityCps: 0,
      matchedPeak: null,
      observedFwhmDeg: 0,
      correctedFwhmDeg: 0,
      correctedFwhmRad: 0,
      xFourSinTheta: 0,
      yBetaCosThetaRad: 0,
      isOnPeak: false,
    };
  }

  let intensity = 85; // baseline background cps
  let matchedPeak: WhPeakDef | null = null;
  let bestDist = Infinity;

  for (const p of spec.peaks) {
    const trueFwhm = computeTrueFwhmDeg(p.twoThetaDeg, spec.acceptedSizeNm, spec.acceptedStrain);
    const obsFwhm = trueFwhm * peakRipple(p.twoThetaDeg, sampleId) + spec.instrumentalFwhmDeg;
    const hwhm = obsFwhm / 2;
    const dist = Math.abs(clamped - p.twoThetaDeg);
    const lorentz = 1 / (1 + (dist / hwhm) ** 2);
    intensity += p.relIntensity * 42 * lorentz;
    if (dist < bestDist) {
      bestDist = dist;
      if (dist <= 0.35) matchedPeak = p;
    }
  }

  if (!matchedPeak) {
    const thetaRad = degToRad(clamped / 2);
    return {
      twoThetaDeg: clamped,
      intensityCps: Math.round(intensity),
      matchedPeak: null,
      observedFwhmDeg: 0,
      correctedFwhmDeg: 0,
      correctedFwhmRad: 0,
      xFourSinTheta: 4 * Math.sin(thetaRad),
      yBetaCosThetaRad: 0,
      isOnPeak: false,
    };
  }

  const trueFwhm = computeTrueFwhmDeg(
    matchedPeak.twoThetaDeg,
    spec.acceptedSizeNm,
    spec.acceptedStrain
  );
  const correctedFwhmDeg = Number(
    (trueFwhm * peakRipple(matchedPeak.twoThetaDeg, sampleId)).toFixed(4)
  );
  const observedFwhmDeg = Number((correctedFwhmDeg + spec.instrumentalFwhmDeg).toFixed(4));
  const correctedFwhmRad = degToRad(correctedFwhmDeg);
  const thetaRad = degToRad(matchedPeak.twoThetaDeg / 2);

  return {
    twoThetaDeg: matchedPeak.twoThetaDeg,
    intensityCps: Math.round(intensity),
    matchedPeak,
    observedFwhmDeg,
    correctedFwhmDeg,
    correctedFwhmRad,
    xFourSinTheta: 4 * Math.sin(thetaRad),
    yBetaCosThetaRad: correctedFwhmRad * Math.cos(thetaRad),
    isOnPeak: true,
  };
}

export function generateWhPatternCurve(
  sampleId: WhSampleId
): Array<{ twoThetaDeg: number; intensityCps: number }> {
  const spec = WH_SAMPLES[sampleId];
  const pts: Array<{ twoThetaDeg: number; intensityCps: number }> = [];
  for (let deg = spec.scanMinDeg; deg <= spec.scanMaxDeg; deg += 0.25) {
    const m = evaluateWhDiffractometer(sampleId, deg, true);
    pts.push({ twoThetaDeg: Number(deg.toFixed(2)), intensityCps: m.intensityCps });
  }
  return pts;
}

export function isDuplicateWhPeak(
  readings: readonly WhRecordedReading[],
  twoThetaDeg: number
): boolean {
  return readings.some((r) => Math.abs(r.twoThetaDeg - twoThetaDeg) < WH_DUPLICATE_TOLERANCE_DEG);
}

export function createWhReading(
  sampleId: WhSampleId,
  m: WhLiveMeasurement,
  id: string
): WhRecordedReading | null {
  if (!m.isOnPeak || !m.matchedPeak) return null;
  const spec = WH_SAMPLES[sampleId];
  return {
    id,
    sampleId,
    hkl: m.matchedPeak.hkl,
    twoThetaDeg: m.matchedPeak.twoThetaDeg,
    thetaDeg: m.matchedPeak.twoThetaDeg / 2,
    observedFwhmDeg: m.observedFwhmDeg,
    instrumentalFwhmDeg: spec.instrumentalFwhmDeg,
    correctedFwhmDeg: m.correctedFwhmDeg,
    correctedFwhmRad: m.correctedFwhmRad,
    xFourSinTheta: m.xFourSinTheta,
    yBetaCosThetaRad: m.yBetaCosThetaRad,
    intensityCps: m.intensityCps,
  };
}

export function fitWilliamsonHall(readings: readonly WhRecordedReading[]): WhLinearFit | null {
  if (readings.length < WH_MIN_PEAKS) return null;
  const sorted = [...readings].sort((a, b) => a.xFourSinTheta - b.xFourSinTheta);
  const n = sorted.length;

  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;

  for (const r of sorted) {
    sumX += r.xFourSinTheta;
    sumY += r.yBetaCosThetaRad;
    sumXX += r.xFourSinTheta * r.xFourSinTheta;
    sumXY += r.xFourSinTheta * r.yBetaCosThetaRad;
  }

  const denom = n * sumXX - sumX * sumX;
  if (denom <= 1e-12) return null;

  const slopeStrain = (n * sumXY - sumX * sumY) / denom;
  const interceptRad = (sumY - slopeStrain * sumX) / n;
  if (interceptRad <= 1e-6 || slopeStrain <= 0) return null;

  const crystalliteSizeNm = (WH_K_FACTOR * WH_LAMBDA_NM) / interceptRad;

  const meanY = sumY / n;
  let ssRes = 0;
  let ssTot = 0;
  for (const r of sorted) {
    const pred = slopeStrain * r.xFourSinTheta + interceptRad;
    ssRes += (r.yBetaCosThetaRad - pred) ** 2;
    ssTot += (r.yBetaCosThetaRad - meanY) ** 2;
  }
  const rSquared = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    slopeStrain,
    interceptRad,
    crystalliteSizeNm,
    rSquared,
    minX: sorted[0].xFourSinTheta,
    maxX: sorted[n - 1].xFourSinTheta,
  };
}

export function summarizeWhExperiment(
  readings: readonly WhRecordedReading[],
  currentSampleId: WhSampleId
): WhExperimentSummary {
  const recordedSampleId: WhSampleId =
    readings.length > 0 ? readings[0].sampleId : currentSampleId;
  const setupMismatch = readings.length > 0 && recordedSampleId !== currentSampleId;
  const spec = WH_SAMPLES[recordedSampleId];

  const sortedByAngle = [...readings].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg);
  const twoThetaSpanDeg =
    sortedByAngle.length >= 2
      ? sortedByAngle[sortedByAngle.length - 1].twoThetaDeg - sortedByAngle[0].twoThetaDeg
      : 0;

  const fit =
    readings.length >= WH_MIN_PEAKS && twoThetaSpanDeg >= WH_MIN_2THETA_SPAN_DEG
      ? fitWilliamsonHall(readings)
      : null;

  const ready = fit !== null;
  let lockReason: string | null = null;
  if (readings.length < WH_MIN_PEAKS) {
    lockReason = `Record at least ${WH_MIN_PEAKS} distinct diffraction peaks spanning at least ${WH_MIN_2THETA_SPAN_DEG}° in 2θ to unlock the Williamson-Hall fit and Result. Currently recorded: ${readings.length}/${WH_MIN_PEAKS}.`;
  } else if (twoThetaSpanDeg < WH_MIN_2THETA_SPAN_DEG) {
    lockReason = `Your ${readings.length} peaks span only ${twoThetaSpanDeg.toFixed(1)}° in 2θ. Include peaks across at least ${WH_MIN_2THETA_SPAN_DEG}° in 2θ so the Williamson-Hall slope (strain ε) is well determined.`;
  } else if (!fit) {
    lockReason = `Unable to obtain a positive Williamson-Hall linear fit from the recorded peaks.`;
  }

  const measuredSizeNm = fit ? fit.crystalliteSizeNm : 0;
  const measuredStrain = fit ? fit.slopeStrain : 0;
  const sizePercentError =
    ready && spec.acceptedSizeNm > 0
      ? (Math.abs(measuredSizeNm - spec.acceptedSizeNm) / spec.acceptedSizeNm) * 100
      : 0;
  const strainPercentError =
    ready && spec.acceptedStrain > 0
      ? (Math.abs(measuredStrain - spec.acceptedStrain) / spec.acceptedStrain) * 100
      : 0;

  // Scherrer-only apparent size from strongest/lowest-angle peak (ignoring strain)
  const firstPeak = sortedByAngle[0];
  const scherrerOnlySizeNm =
    firstPeak && firstPeak.yBetaCosThetaRad > 0
      ? (WH_K_FACTOR * WH_LAMBDA_NM) / firstPeak.yBetaCosThetaRad
      : 0;

  return {
    ready,
    setupMismatch,
    recordedSampleId,
    peakCount: readings.length,
    twoThetaSpanDeg,
    fit,
    measuredSizeNm,
    acceptedSizeNm: spec.acceptedSizeNm,
    sizePercentError,
    measuredStrain,
    acceptedStrain: spec.acceptedStrain,
    strainPercentError,
    scherrerOnlySizeNm,
    lockReason,
  };
}
