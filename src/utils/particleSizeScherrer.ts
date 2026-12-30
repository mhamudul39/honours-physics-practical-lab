export const SCHERRER_K = 0.9;
export const SCHERRER_LAMBDA_NM = 0.15406; // Cu Kα = 1.5406 Å = 0.15406 nm
export const SCHERRER_LAMBDA_ANGSTROM = 1.5406;
export const SCHERRER_MIN_SAMPLE_PEAKS = 4;
export const SCHERRER_DUPLICATE_TOL_DEG = 1.2;
export const INSTRUMENTAL_STANDARD_FWHM_DEG = 0.12;
export const INSTRUMENTAL_STANDARD_TWO_THETA_DEG = 28.44; // Si (1 1 1)

export type ScherrerSampleId = 'zno' | 'tio2';
export type ScherrerMode = 'standard' | 'sample';

export interface ScherrerPeakSpec {
  hklLabel: string; // e.g. "(1 0 1)"
  twoThetaDeg: number;
  relativeIntensity: number;
  /** Deterministic fractional crystallite-size anisotropy factor around 1.0 */
  sizeFactor: number;
}

export interface ScherrerSampleSpec {
  id: ScherrerSampleId;
  name: string;
  shortName: string;
  formula: string;
  crystalStructure: string;
  statedSizeNm: number;
  scanMinDeg: number;
  scanMaxDeg: number;
  peaks: ScherrerPeakSpec[];
}

export interface ScherrerSetup {
  sampleId: ScherrerSampleId;
}

export interface ScherrerReading {
  id: string;
  kind: ScherrerMode;
  setup: ScherrerSetup;
  hklLabel: string;
  twoThetaDeg: number;
  thetaDeg: number;
  relativeIntensity: number;
  fwhmMeasuredDeg: number;
}

export interface ScherrerPeakCalc {
  reading: ScherrerReading;
  betaInstDeg: number;
  betaCorrectedDeg: number;
  betaCorrectedRad: number;
  cosTheta: number;
  crystalliteSizeNm: number;
}

export interface ScherrerSummary {
  ready: boolean;
  setupMismatch: boolean;
  recordedSetup: ScherrerSetup;
  hasInstrumentalReading: boolean;
  instrumentalFwhmDeg: number | null;
  samplePeakCount: number;
  peakCalcs: ScherrerPeakCalc[];
  meanSizeNm: number;
  stdDevNm: number;
  statedSizeNm: number;
  percentError: number;
}

export const SCHERRER_SAMPLES: Record<ScherrerSampleId, ScherrerSampleSpec> = {
  zno: {
    id: 'zno',
    name: 'Zinc Oxide Nanopowder (ZnO)',
    shortName: 'ZnO Nanopowder',
    formula: 'ZnO',
    crystalStructure: 'Hexagonal Wurtzite',
    statedSizeNm: 24.0,
    scanMinDeg: 20,
    scanMaxDeg: 70,
    peaks: [
      { hklLabel: '(1 0 0)', twoThetaDeg: 31.77, relativeIntensity: 57, sizeFactor: 1.015 },
      { hklLabel: '(0 0 2)', twoThetaDeg: 34.42, relativeIntensity: 44, sizeFactor: 0.985 },
      { hklLabel: '(1 0 1)', twoThetaDeg: 36.25, relativeIntensity: 100, sizeFactor: 1.008 },
      { hklLabel: '(1 0 2)', twoThetaDeg: 47.54, relativeIntensity: 23, sizeFactor: 0.992 },
      { hklLabel: '(1 1 0)', twoThetaDeg: 56.60, relativeIntensity: 32, sizeFactor: 1.022 },
      { hklLabel: '(1 0 3)', twoThetaDeg: 62.86, relativeIntensity: 29, sizeFactor: 0.978 },
    ],
  },
  tio2: {
    id: 'tio2',
    name: 'Titanium Dioxide Nanopowder (TiO₂)',
    shortName: 'TiO₂ Anatase',
    formula: 'TiO₂',
    crystalStructure: 'Tetragonal Anatase',
    statedSizeNm: 16.5,
    scanMinDeg: 20,
    scanMaxDeg: 70,
    peaks: [
      { hklLabel: '(1 0 1)', twoThetaDeg: 25.28, relativeIntensity: 100, sizeFactor: 0.99 },
      { hklLabel: '(0 0 4)', twoThetaDeg: 37.80, relativeIntensity: 22, sizeFactor: 1.02 },
      { hklLabel: '(2 0 0)', twoThetaDeg: 48.05, relativeIntensity: 35, sizeFactor: 1.005 },
      { hklLabel: '(1 0 5)', twoThetaDeg: 53.89, relativeIntensity: 21, sizeFactor: 0.982 },
      { hklLabel: '(2 1 1)', twoThetaDeg: 55.06, relativeIntensity: 20, sizeFactor: 1.012 },
      { hklLabel: '(2 0 4)', twoThetaDeg: 62.69, relativeIntensity: 15, sizeFactor: 0.995 },
    ],
  },
};

export const SCHERRER_SAMPLE_LIST: ScherrerSampleSpec[] = [
  SCHERRER_SAMPLES.zno,
  SCHERRER_SAMPLES.tio2,
];

/**
 * Computes true physical sample broadening β_sample (deg) from crystallite size D (nm)
 * and combines it in quadrature with instrumental broadening β_i = 0.120°:
 *   β_m = √(β_sample² + β_i²).
 */
export function computeSimulatedFwhmDeg(
  twoThetaDeg: number,
  effectiveSizeNm: number,
  betaInstDeg: number = INSTRUMENTAL_STANDARD_FWHM_DEG
): number {
  const thetaRad = ((twoThetaDeg / 2) * Math.PI) / 180;
  const betaSampleRad = (SCHERRER_K * SCHERRER_LAMBDA_NM) / (effectiveSizeNm * Math.cos(thetaRad));
  const betaSampleDeg = (betaSampleRad * 180) / Math.PI;
  const betaMeasuredDeg = Math.sqrt(betaSampleDeg ** 2 + betaInstDeg ** 2);
  return Number(betaMeasuredDeg.toFixed(3));
}

export function simulateScherrerIntensity(
  twoThetaDeg: number,
  mode: ScherrerMode,
  sampleId: ScherrerSampleId
): number {
  const bg = 2.4;
  let signal = bg;

  if (mode === 'standard') {
    const dx = twoThetaDeg - INSTRUMENTAL_STANDARD_TWO_THETA_DEG;
    const hw = INSTRUMENTAL_STANDARD_FWHM_DEG / 2;
    const profile = Math.exp(-Math.LN2 * (dx / hw) ** 2);
    signal += (100 - bg) * profile;
    return Math.min(100, Math.max(0, Number(signal.toFixed(1))));
  }

  const spec = SCHERRER_SAMPLES[sampleId];
  for (const peak of spec.peaks) {
    const fwhm = computeSimulatedFwhmDeg(peak.twoThetaDeg, spec.statedSizeNm * peak.sizeFactor);
    const dx = twoThetaDeg - peak.twoThetaDeg;
    const hw = fwhm / 2;
    const gauss = Math.exp(-Math.LN2 * (dx / hw) ** 2);
    signal += (peak.relativeIntensity - bg) * gauss;
  }

  return Math.min(100, Math.max(0, Number(signal.toFixed(1))));
}

export function measureScherrerAtAngle(
  twoThetaDeg: number,
  mode: ScherrerMode,
  setup: ScherrerSetup
): {
  twoThetaDeg: number;
  thetaDeg: number;
  relativeIntensity: number;
  fwhmMeasuredDeg: number | null;
  hklLabel: string;
  isOnPeak: boolean;
} {
  const clamped = Number(twoThetaDeg.toFixed(2));
  const thetaDeg = clamped / 2;
  const relativeIntensity = simulateScherrerIntensity(clamped, mode, setup.sampleId);

  if (mode === 'standard') {
    const nearStd = Math.abs(clamped - INSTRUMENTAL_STANDARD_TWO_THETA_DEG) <= 0.25;
    return {
      twoThetaDeg: clamped,
      thetaDeg,
      relativeIntensity,
      fwhmMeasuredDeg: nearStd ? INSTRUMENTAL_STANDARD_FWHM_DEG : null,
      hklLabel: nearStd ? '(1 1 1) Si Std' : '—',
      isOnPeak: nearStd && relativeIntensity >= 12,
    };
  }

  const spec = SCHERRER_SAMPLES[setup.sampleId];
  const matchedPeak = spec.peaks.find((pk) => Math.abs(clamped - pk.twoThetaDeg) <= 0.35);
  if (!matchedPeak || relativeIntensity < 10) {
    return {
      twoThetaDeg: clamped,
      thetaDeg,
      relativeIntensity,
      fwhmMeasuredDeg: null,
      hklLabel: '—',
      isOnPeak: false,
    };
  }

  const fwhmMeasuredDeg = computeSimulatedFwhmDeg(
    matchedPeak.twoThetaDeg,
    spec.statedSizeNm * matchedPeak.sizeFactor
  );
  return {
    twoThetaDeg: clamped,
    thetaDeg,
    relativeIntensity,
    fwhmMeasuredDeg,
    hklLabel: matchedPeak.hklLabel,
    isOnPeak: true,
  };
}

export function isDuplicateScherrerReading(
  readings: ScherrerReading[],
  kind: ScherrerMode,
  twoThetaDeg: number
): boolean {
  if (kind === 'standard') {
    return readings.some((r) => r.kind === 'standard');
  }
  return readings.some(
    (r) =>
      r.kind === 'sample' &&
      Math.abs(r.twoThetaDeg - twoThetaDeg) < SCHERRER_DUPLICATE_TOL_DEG
  );
}

export function analyzeScherrerReadings(
  readings: ScherrerReading[],
  activeSetup: ScherrerSetup
): ScherrerSummary {
  const standardReading = readings.find((r) => r.kind === 'standard') ?? null;
  const sampleReadings = readings
    .filter((r) => r.kind === 'sample')
    .sort((a, b) => a.twoThetaDeg - b.twoThetaDeg);

  const recordedSetup =
    sampleReadings.length > 0 ? sampleReadings[0].setup : activeSetup;
  const setupMismatch =
    sampleReadings.length > 0 && recordedSetup.sampleId !== activeSetup.sampleId;
  const recordedSpec = SCHERRER_SAMPLES[recordedSetup.sampleId];

  const hasInstrumentalReading = standardReading !== null;
  const instrumentalFwhmDeg = standardReading ? standardReading.fwhmMeasuredDeg : null;
  const ready =
    hasInstrumentalReading &&
    instrumentalFwhmDeg !== null &&
    sampleReadings.length >= SCHERRER_MIN_SAMPLE_PEAKS;

  if (!ready || instrumentalFwhmDeg === null) {
    return {
      ready: false,
      setupMismatch,
      recordedSetup,
      hasInstrumentalReading,
      instrumentalFwhmDeg,
      samplePeakCount: sampleReadings.length,
      peakCalcs: [],
      meanSizeNm: 0,
      stdDevNm: 0,
      statedSizeNm: recordedSpec.statedSizeNm,
      percentError: 0,
    };
  }

  const peakCalcs: ScherrerPeakCalc[] = sampleReadings.map((r) => {
    const diffSq = Math.max(1e-8, r.fwhmMeasuredDeg ** 2 - instrumentalFwhmDeg ** 2);
    const betaCorrectedDeg = Math.sqrt(diffSq);
    const betaCorrectedRad = (betaCorrectedDeg * Math.PI) / 180;
    const thetaRad = (r.thetaDeg * Math.PI) / 180;
    const cosTheta = Math.cos(thetaRad);
    const crystalliteSizeNm =
      (SCHERRER_K * SCHERRER_LAMBDA_NM) / (betaCorrectedRad * cosTheta);

    return {
      reading: r,
      betaInstDeg: instrumentalFwhmDeg,
      betaCorrectedDeg,
      betaCorrectedRad,
      cosTheta,
      crystalliteSizeNm,
    };
  });

  const meanSizeNm =
    peakCalcs.reduce((acc, item) => acc + item.crystalliteSizeNm, 0) /
    peakCalcs.length;

  const variance =
    peakCalcs.reduce((acc, item) => acc + (item.crystalliteSizeNm - meanSizeNm) ** 2, 0) /
    peakCalcs.length;
  const stdDevNm = Math.sqrt(variance);

  const percentError =
    (Math.abs(meanSizeNm - recordedSpec.statedSizeNm) / recordedSpec.statedSizeNm) *
    100;

  return {
    ready: true,
    setupMismatch,
    recordedSetup,
    hasInstrumentalReading,
    instrumentalFwhmDeg,
    samplePeakCount: sampleReadings.length,
    peakCalcs,
    meanSizeNm,
    stdDevNm,
    statedSizeNm: recordedSpec.statedSizeNm,
    percentError,
  };
}
