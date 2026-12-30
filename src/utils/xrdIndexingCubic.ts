export const CU_K_ALPHA_ANGSTROM = 1.5406;
export const XRD_IDX_MIN_PEAKS = 5;
export const XRD_IDX_DUPLICATE_TOL_DEG = 1.5;

export type CubicLatticeType = 'SC' | 'BCC' | 'FCC';
export type XrdCubicSampleId = 'al-fcc' | 'fe-bcc' | 'po-sc';

export interface ExpectedPeak {
  h: number;
  k: number;
  l: number;
  nSum: number; // h² + k² + l²
  hklLabel: string; // e.g. "(1 1 1)"
  trueTwoThetaDeg: number;
  measuredTwoThetaDeg: number;
  relativeIntensity: number; // 0-100
  fwhmDeg: number;
}

export interface XrdCubicSampleSpec {
  id: XrdCubicSampleId;
  name: string;
  shortName: string;
  chemicalFormula: string;
  latticeType: CubicLatticeType;
  latticeFullName: string;
  acceptedAAngstrom: number;
  scanMinDeg: number;
  scanMaxDeg: number;
  peaks: ExpectedPeak[];
}

export interface XrdCubicSetup {
  sampleId: XrdCubicSampleId;
}

export interface XrdCubicReading {
  id: string;
  setup: XrdCubicSetup;
  twoThetaDeg: number;
  thetaDeg: number;
  sinTheta: number;
  sin2Theta: number;
  dSpacingAngstrom: number;
  relativeIntensity: number;
}

export interface IndexedPeakRow {
  reading: XrdCubicReading;
  ratioToFirst: number;
  nSum: number;
  hklLabel: string;
  latticeParamAngstrom: number;
}

export interface XrdCubicSummary {
  ready: boolean;
  setupMismatch: boolean;
  recordedSetup: XrdCubicSetup;
  peakCount: number;
  identifiedLattice: CubicLatticeType | null;
  identifiedLatticeName: string;
  selectionRuleNote: string;
  indexedRows: IndexedPeakRow[];
  meanAAngstrom: number;
  slopeAAngstrom: number;
  slopeValue: number;
  rSquared: number;
  acceptedAAngstrom: number;
  percentError: number;
}

const HKL_BY_N: Record<number, { h: number; k: number; l: number; label: string }> = {
  1: { h: 1, k: 0, l: 0, label: '(1 0 0)' },
  2: { h: 1, k: 1, l: 0, label: '(1 1 0)' },
  3: { h: 1, k: 1, l: 1, label: '(1 1 1)' },
  4: { h: 2, k: 0, l: 0, label: '(2 0 0)' },
  5: { h: 2, k: 1, l: 0, label: '(2 1 0)' },
  6: { h: 2, k: 1, l: 1, label: '(2 1 1)' },
  8: { h: 2, k: 2, l: 0, label: '(2 2 0)' },
  9: { h: 3, k: 0, l: 0, label: '(3 0 0)' },
  10: { h: 3, k: 1, l: 0, label: '(3 1 0)' },
  11: { h: 3, k: 1, l: 1, label: '(3 1 1)' },
  12: { h: 2, k: 2, l: 2, label: '(2 2 2)' },
  13: { h: 3, k: 2, l: 0, label: '(3 2 0)' },
  14: { h: 3, k: 2, l: 1, label: '(3 2 1)' },
  16: { h: 4, k: 0, l: 0, label: '(4 0 0)' },
  19: { h: 3, k: 3, l: 1, label: '(3 3 1)' },
  20: { h: 4, k: 2, l: 0, label: '(4 2 0)' },
};

const ALLOWED_N: Record<CubicLatticeType, number[]> = {
  SC: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16],
  BCC: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
  FCC: [3, 4, 8, 11, 12, 16, 19, 20],
};

function computeBraggTwoTheta(aAngstrom: number, nSum: number): number {
  const sinTheta = (CU_K_ALPHA_ANGSTROM * Math.sqrt(nSum)) / (2 * aAngstrom);
  const clamped = Math.min(0.9999, Math.max(0, sinTheta));
  return (2 * Math.asin(clamped) * 180) / Math.PI;
}

function makePeaks(
  aAngstrom: number,
  defs: Array<{ nSum: number; intensity: number; offsetDeg: number; fwhmDeg?: number }>
): ExpectedPeak[] {
  return defs.map((def) => {
    const info = HKL_BY_N[def.nSum];
    const trueTwoThetaDeg = computeBraggTwoTheta(aAngstrom, def.nSum);
    return {
      h: info.h,
      k: info.k,
      l: info.l,
      nSum: def.nSum,
      hklLabel: info.label,
      trueTwoThetaDeg,
      measuredTwoThetaDeg: Number((trueTwoThetaDeg + def.offsetDeg).toFixed(2)),
      relativeIntensity: def.intensity,
      fwhmDeg: def.fwhmDeg ?? 0.42,
    };
  });
}

export const XRD_CUBIC_SAMPLES: Record<XrdCubicSampleId, XrdCubicSampleSpec> = {
  'al-fcc': {
    id: 'al-fcc',
    name: 'Aluminium Powder (Al)',
    shortName: 'Aluminium (Al)',
    chemicalFormula: 'Al',
    latticeType: 'FCC',
    latticeFullName: 'Face-Centered Cubic (FCC)',
    acceptedAAngstrom: 4.049,
    scanMinDeg: 20,
    scanMaxDeg: 90,
    peaks: makePeaks(4.049, [
      { nSum: 3, intensity: 100, offsetDeg: 0.03 },
      { nSum: 4, intensity: 47, offsetDeg: -0.02 },
      { nSum: 8, intensity: 22, offsetDeg: 0.04 },
      { nSum: 11, intensity: 24, offsetDeg: -0.03 },
      { nSum: 12, intensity: 11, offsetDeg: 0.05 },
    ]),
  },
  'fe-bcc': {
    id: 'fe-bcc',
    name: 'Alpha-Iron Powder (α-Fe)',
    shortName: 'Iron (α-Fe)',
    chemicalFormula: 'α-Fe',
    latticeType: 'BCC',
    latticeFullName: 'Body-Centered Cubic (BCC)',
    acceptedAAngstrom: 2.866,
    scanMinDeg: 20,
    scanMaxDeg: 120,
    peaks: makePeaks(2.866, [
      { nSum: 2, intensity: 100, offsetDeg: 0.02 },
      { nSum: 4, intensity: 21, offsetDeg: -0.03 },
      { nSum: 6, intensity: 30, offsetDeg: 0.04 },
      { nSum: 8, intensity: 12, offsetDeg: -0.02 },
      { nSum: 10, intensity: 15, offsetDeg: 0.05 },
    ]),
  },
  'po-sc': {
    id: 'po-sc',
    name: 'Simple Cubic Powder (α-Po Reference)',
    shortName: 'Simple Cubic (α-Po)',
    chemicalFormula: 'α-Po',
    latticeType: 'SC',
    latticeFullName: 'Simple Cubic (SC)',
    acceptedAAngstrom: 3.359,
    scanMinDeg: 20,
    scanMaxDeg: 90,
    peaks: makePeaks(3.359, [
      { nSum: 1, intensity: 100, offsetDeg: -0.02 },
      { nSum: 2, intensity: 68, offsetDeg: 0.03 },
      { nSum: 3, intensity: 42, offsetDeg: -0.03 },
      { nSum: 4, intensity: 31, offsetDeg: 0.02 },
      { nSum: 5, intensity: 36, offsetDeg: 0.04 },
      { nSum: 6, intensity: 22, offsetDeg: -0.02 },
      { nSum: 8, intensity: 19, offsetDeg: 0.03 },
    ]),
  },
};

export const XRD_CUBIC_SAMPLE_LIST: XrdCubicSampleSpec[] = [
  XRD_CUBIC_SAMPLES['al-fcc'],
  XRD_CUBIC_SAMPLES['fe-bcc'],
  XRD_CUBIC_SAMPLES['po-sc'],
];

/**
 * Evaluates simulated diffractometer intensity (0-100%) at angle 2θ using a
 * realistic Pseudo-Voigt peak profile above a gentle low-angle background.
 */
export function simulateXrdPatternIntensity(
  twoThetaDeg: number,
  sampleId: XrdCubicSampleId
): number {
  const spec = XRD_CUBIC_SAMPLES[sampleId];
  const bg = 2.2 + 1.2 * Math.exp(-(twoThetaDeg - 20) / 30);
  let signal = bg;

  for (const peak of spec.peaks) {
    const dx = twoThetaDeg - peak.measuredTwoThetaDeg;
    const halfW = peak.fwhmDeg * 0.55;
    const gauss = Math.exp(-Math.LN2 * (dx / halfW) ** 2);
    const lorentz = 1 / (1 + (dx / halfW) ** 2);
    const profile = 0.65 * gauss + 0.35 * lorentz;
    signal += (peak.relativeIntensity - bg) * profile;
  }

  return Math.min(100, Math.max(0, Number(signal.toFixed(1))));
}

export function buildPatternCurve(
  sampleId: XrdCubicSampleId,
  stepDeg = 0.25
): Array<{ twoThetaDeg: number; intensity: number }> {
  const spec = XRD_CUBIC_SAMPLES[sampleId];
  const pts: Array<{ twoThetaDeg: number; intensity: number }> = [];
  for (let angle = spec.scanMinDeg; angle <= spec.scanMaxDeg + 1e-6; angle += stepDeg) {
    pts.push({
      twoThetaDeg: Number(angle.toFixed(2)),
      intensity: simulateXrdPatternIntensity(angle, sampleId),
    });
  }
  // Ensure exact peak maxima are sampled so plotted peaks reach full height
  for (const peak of spec.peaks) {
    pts.push({
      twoThetaDeg: peak.measuredTwoThetaDeg,
      intensity: simulateXrdPatternIntensity(peak.measuredTwoThetaDeg, sampleId),
    });
  }
  pts.sort((a, b) => a.twoThetaDeg - b.twoThetaDeg);
  return pts;
}

export function measureAtTwoTheta(
  twoThetaDeg: number,
  setup: XrdCubicSetup
): {
  twoThetaDeg: number;
  thetaDeg: number;
  sinTheta: number;
  sin2Theta: number;
  dSpacingAngstrom: number;
  relativeIntensity: number;
  isOnPeak: boolean;
} {
  const clamped = Number(twoThetaDeg.toFixed(2));
  const thetaDeg = clamped / 2;
  const thetaRad = (thetaDeg * Math.PI) / 180;
  const sinTheta = Math.sin(thetaRad);
  const sin2Theta = sinTheta * sinTheta;
  const dSpacingAngstrom = CU_K_ALPHA_ANGSTROM / (2 * sinTheta);
  const relativeIntensity = simulateXrdPatternIntensity(clamped, setup.sampleId);
  return {
    twoThetaDeg: clamped,
    thetaDeg,
    sinTheta,
    sin2Theta,
    dSpacingAngstrom,
    relativeIntensity,
    isOnPeak: relativeIntensity >= 8,
  };
}

export function isDuplicateXrdPeak(
  readings: XrdCubicReading[],
  twoThetaDeg: number
): boolean {
  return readings.some(
    (r) => Math.abs(r.twoThetaDeg - twoThetaDeg) < XRD_IDX_DUPLICATE_TOL_DEG
  );
}

interface HypothesisFit {
  lattice: CubicLatticeType;
  matchedN: number[];
  rmsResidual: number;
  maxResidual: number;
  skippedCount: number;
}

function fitLatticeHypothesis(
  sortedReadings: XrdCubicReading[],
  lattice: CubicLatticeType
): HypothesisFit {
  const allowed = ALLOWED_N[lattice];
  const s0 = sortedReadings[0].sin2Theta;
  // Anchor the lowest-angle observed peak to the fundamental reflection of each Bravais lattice
  // (N = 1 for SC, N = 2 for BCC, N = 3 for FCC) so higher-multiplicity subsets never misclassify.
  const firstN = allowed[0];
  const matchedN: number[] = [];
  const residuals: number[] = [];

  for (const r of sortedReadings) {
    const estN = (r.sin2Theta / s0) * firstN;
    let nearest = allowed[0];
    let minDiff = Math.abs(estN - nearest);
    for (const cand of allowed) {
      const diff = Math.abs(estN - cand);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = cand;
      }
    }
    if (matchedN.length > 0 && nearest <= matchedN[matchedN.length - 1]) {
      return {
        lattice,
        matchedN: [],
        rmsResidual: Infinity,
        maxResidual: Infinity,
        skippedCount: 99,
      };
    }
    matchedN.push(nearest);
    residuals.push(Math.abs(estN - nearest) / nearest);
  }

  const rms = Math.sqrt(
    residuals.reduce((acc, v) => acc + v * v, 0) / residuals.length
  );
  const maxRes = Math.max(...residuals);

  // Count how many allowed reflections between matchedN[0] and matchedN[last] were skipped
  const lastN = matchedN[matchedN.length - 1];
  const expectedBetween = allowed.filter((n) => n >= firstN && n <= lastN);
  const skippedCount = Math.max(0, expectedBetween.length - matchedN.length);

  return {
    lattice,
    matchedN,
    rmsResidual: rms,
    maxResidual: maxRes,
    skippedCount,
  };
}

function latticeMeta(lattice: CubicLatticeType): { name: string; rule: string } {
  switch (lattice) {
    case 'FCC':
      return {
        name: 'Face-Centered Cubic (FCC)',
        rule: 'Allowed reflections have h, k, l all odd or all even (h² + k² + l² = 3, 4, 8, 11, 12, ...).',
      };
    case 'BCC':
      return {
        name: 'Body-Centered Cubic (BCC)',
        rule: 'Allowed reflections satisfy h + k + l = even (h² + k² + l² = 2, 4, 6, 8, 10, ...).',
      };
    case 'SC':
      return {
        name: 'Simple Cubic (SC)',
        rule: 'All integer (h k l) reflections are allowed (h² + k² + l² = 1, 2, 3, 4, 5, 6, ...).',
      };
  }
}

export function analyzeXrdCubicReadings(
  readings: XrdCubicReading[],
  activeSetup: XrdCubicSetup
): XrdCubicSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch =
    readings.length > 0 && recordedSetup.sampleId !== activeSetup.sampleId;
  const recordedSpec = XRD_CUBIC_SAMPLES[recordedSetup.sampleId];

  if (readings.length < XRD_IDX_MIN_PEAKS) {
    return {
      ready: false,
      setupMismatch,
      recordedSetup,
      peakCount: readings.length,
      identifiedLattice: null,
      identifiedLatticeName: '—',
      selectionRuleNote: '',
      indexedRows: [],
      meanAAngstrom: 0,
      slopeAAngstrom: 0,
      slopeValue: 0,
      rSquared: 0,
      acceptedAAngstrom: recordedSpec.acceptedAAngstrom,
      percentError: 0,
    };
  }

  const sorted = [...readings].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg);
  const fccFit = fitLatticeHypothesis(sorted, 'FCC');
  const bccFit = fitLatticeHypothesis(sorted, 'BCC');
  const scFit = fitLatticeHypothesis(sorted, 'SC');

  // Choose the cubic Bravais lattice with best fit & fewest skipped allowed reflections.
  // FCC (N=3,4,8,11,12) is tested first; between BCC (2,4,6,8,10,12,14) and SC (1,2,3,4,5,6,8),
  // the forbidden N=7 gap in SC causes BCC to skip N=14 (higher skippedCount) while SC skips 0.
  const FIT_THRESHOLD = 0.035;
  const fccOk = fccFit.maxResidual < FIT_THRESHOLD && fccFit.rmsResidual < 0.025;
  const bccOk = bccFit.maxResidual < FIT_THRESHOLD && bccFit.rmsResidual < 0.025;
  const scOk = scFit.maxResidual < FIT_THRESHOLD && scFit.rmsResidual < 0.025;

  let chosen: HypothesisFit;
  if (fccOk) {
    chosen = fccFit;
  } else if (scOk && (!bccOk || scFit.skippedCount < bccFit.skippedCount)) {
    chosen = scFit;
  } else if (bccOk) {
    chosen = bccFit;
  } else {
    chosen = [fccFit, bccFit, scFit].sort((a, b) => a.rmsResidual - b.rmsResidual)[0];
  }

  const s0 = sorted[0].sin2Theta;
  const indexedRows: IndexedPeakRow[] = sorted.map((reading, i) => {
    const nSum = chosen.matchedN[i] ?? 1;
    const hkl = HKL_BY_N[nSum]?.label ?? `(N=${nSum})`;
    const latticeParamAngstrom = reading.dSpacingAngstrom * Math.sqrt(nSum);
    return {
      reading,
      ratioToFirst: reading.sin2Theta / s0,
      nSum,
      hklLabel: hkl,
      latticeParamAngstrom,
    };
  });

  const meanAAngstrom =
    indexedRows.reduce((acc, row) => acc + row.latticeParamAngstrom, 0) /
    indexedRows.length;

  // Through-origin linear regression: sin²θ = m · (h² + k² + l²), where m = λ² / (4 a²)
  let sumXY = 0;
  let sumXX = 0;
  const meanY =
    indexedRows.reduce((acc, row) => acc + row.reading.sin2Theta, 0) /
    indexedRows.length;

  for (const row of indexedRows) {
    sumXY += row.nSum * row.reading.sin2Theta;
    sumXX += row.nSum * row.nSum;
  }
  const slopeValue = sumXX > 0 ? sumXY / sumXX : 0;
  const slopeAAngstrom =
    slopeValue > 0 ? CU_K_ALPHA_ANGSTROM / (2 * Math.sqrt(slopeValue)) : meanAAngstrom;

  let ssTot = 0;
  let ssRes = 0;
  for (const row of indexedRows) {
    const yPred = slopeValue * row.nSum;
    ssTot += (row.reading.sin2Theta - meanY) ** 2;
    ssRes += (row.reading.sin2Theta - yPred) ** 2;
  }
  const rSquared = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 1;

  const percentError =
    (Math.abs(meanAAngstrom - recordedSpec.acceptedAAngstrom) /
      recordedSpec.acceptedAAngstrom) *
    100;

  const meta = latticeMeta(chosen.lattice);

  return {
    ready: true,
    setupMismatch,
    recordedSetup,
    peakCount: readings.length,
    identifiedLattice: chosen.lattice,
    identifiedLatticeName: meta.name,
    selectionRuleNote: meta.rule,
    indexedRows,
    meanAAngstrom,
    slopeAAngstrom,
    slopeValue,
    rSquared,
    acceptedAAngstrom: recordedSpec.acceptedAAngstrom,
    percentError,
  };
}
