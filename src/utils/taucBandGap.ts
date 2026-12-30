export type TaucMaterialId = 'zno' | 'tio2';

export interface TaucMaterialSpec {
  id: TaucMaterialId;
  name: string;
  shortName: string;
  formulaDisplay: string;
  structureNote: string;
  transitionType: string;
  acceptedBandGapEv: number;
  defaultThicknessNm: number;
  thicknessOptionsNm: readonly number[];
  /** Tauc proportionality constant A in (α hν)² = A (hν − Eg), units: cm⁻² eV */
  taucConstant: number;
  /** Urbach tail characteristic energy Eu (eV) controlling sub-bandgap tail decay */
  urbachEnergyEv: number;
  /** Residual sub-gap absorption coefficient scale at Eg (cm⁻¹) */
  edgeAlphaCm1: number;
  /** Transparent-region baseline absorbance due to slight film scattering */
  transparentAbsorbance: number;
  /** Suggested wavelengths across 300–800 nm with denser spacing near the absorption edge */
  suggestedWavelengthsNm: readonly number[];
}

export const TAUC_LAMBDA_MIN_NM = 300;
export const TAUC_LAMBDA_MAX_NM = 800;
export const TAUC_HC_EV_NM = 1240; // E (eV) = 1240 / λ (nm)
export const TAUC_LN10 = 2.303; // α = 2.303 × A / t
export const TAUC_MIN_READINGS = 10;
export const TAUC_MIN_LINEAR_POINTS = 4;
export const TAUC_DUPLICATE_TOLERANCE_NM = 3;
export const TAUC_SCALE_DIVISOR = 1e10; // Display (α hν)² in ×10¹⁰ cm⁻² eV²

export const TAUC_MATERIALS: Record<TaucMaterialId, TaucMaterialSpec> = {
  zno: {
    id: 'zno',
    name: 'Zinc Oxide (ZnO) Thin Film',
    shortName: 'ZnO',
    formulaDisplay: 'ZnO',
    structureNote: 'Wurtzite thin film on soda-lime glass substrate',
    transitionType: 'Direct allowed (n = 1/2, exponent 2)',
    acceptedBandGapEv: 3.30,
    defaultThicknessNm: 400,
    thicknessOptionsNm: [250, 400, 550],
    taucConstant: 1.65e11,
    urbachEnergyEv: 0.048,
    edgeAlphaCm1: 6200,
    transparentAbsorbance: 0.018,
    suggestedWavelengthsNm: [750, 650, 550, 450, 410, 390, 380, 370, 360, 350, 340, 330, 320, 310],
  },
  tio2: {
    id: 'tio2',
    name: 'Titanium Dioxide (TiO₂ Anatase) Thin Film',
    shortName: 'TiO₂',
    formulaDisplay: 'TiO₂',
    structureNote: 'Anatase nanocrystalline thin film on glass substrate',
    transitionType: 'Direct allowed optical edge (exponent 2)',
    acceptedBandGapEv: 3.20,
    defaultThicknessNm: 350,
    thicknessOptionsNm: [250, 350, 500],
    taucConstant: 1.45e11,
    urbachEnergyEv: 0.052,
    edgeAlphaCm1: 5800,
    transparentAbsorbance: 0.022,
    suggestedWavelengthsNm: [750, 650, 550, 460, 420, 400, 390, 380, 370, 360, 350, 340, 330, 320],
  },
};

export const TAUC_MATERIAL_LIST: readonly TaucMaterialSpec[] = [
  TAUC_MATERIALS.zno,
  TAUC_MATERIALS.tio2,
];

export interface TaucSetup {
  materialId: TaucMaterialId;
  thicknessNm: number;
}

export interface TaucLiveReading {
  wavelengthNm: number;
  photonEnergyEv: number;
  /** Raw film + glass absorbance before blank subtraction */
  rawAbsorbance: number;
  /** Blank glass substrate absorbance at this wavelength */
  blankAbsorbance: number;
  /** Baseline-corrected thin-film absorbance */
  correctedAbsorbance: number;
  /** Optical transmittance T = 10^(-A) in percent */
  transmittancePercent: number;
  /** Absorption coefficient α = 2.303 A / t (cm⁻¹) */
  alphaCm1: number;
  /** Tauc ordinate (α hν)² (cm⁻² eV²) */
  taucY: number;
  /** Region classification along the absorption spectrum */
  region: 'transparent' | 'urbach-tail' | 'linear-edge';
}

export interface TaucRecordedReading {
  id: string;
  materialId: TaucMaterialId;
  thicknessNm: number;
  wavelengthNm: number;
  photonEnergyEv: number;
  absorbance: number;
  alphaCm1: number;
  taucY: number;
}

export interface TaucLinearFit {
  slope: number; // cm⁻² eV
  intercept: number; // cm⁻² eV²
  bandGapEv: number; // -intercept / slope
  rSquared: number;
  minFitEnergyEv: number;
  maxFitEnergyEv: number;
  linearPointIds: string[];
}

export interface TaucExperimentSummary {
  ready: boolean;
  setupMismatch: boolean;
  recordedSetup: TaucSetup;
  readingCount: number;
  linearPointCount: number;
  tailPointCount: number;
  fit: TaucLinearFit | null;
  measuredBandGapEv: number;
  acceptedBandGapEv: number;
  percentError: number;
  lockReason: string | null;
}

/** Photon energy E = h c / λ = 1240 / λ (nm) in eV */
export function wavelengthToEnergyEv(wavelengthNm: number): number {
  if (wavelengthNm <= 0) return 0;
  return TAUC_HC_EV_NM / wavelengthNm;
}

/** Convert film thickness from nm to cm (1 nm = 10⁻⁷ cm) */
export function thicknessNmToCm(thicknessNm: number): number {
  return thicknessNm * 1e-7;
}

/** Compute absorption coefficient α = 2.303 × A / t (in cm⁻¹) */
export function computeAbsorptionCoeff(absorbance: number, thicknessNm: number): number {
  const tCm = thicknessNmToCm(thicknessNm);
  if (tCm <= 0) return 0;
  return (TAUC_LN10 * Math.max(0, absorbance)) / tCm;
}

/** Compute direct-allowed Tauc ordinate (α hν)² in cm⁻² eV² */
export function computeTaucOrdinate(alphaCm1: number, photonEnergyEv: number): number {
  const prod = alphaCm1 * photonEnergyEv;
  return prod * prod;
}

/** Blank soda-lime glass absorbance curve (small UV rise below 340 nm, flat ~0.04 in visible) */
export function computeBlankGlassAbsorbance(wavelengthNm: number): number {
  const uvRise = 0.08 * Math.exp(-(wavelengthNm - 300) / 24);
  return Number((0.038 + uvRise).toFixed(4));
}

/** Deterministic tiny laboratory measurement ripple (≤ 0.6%) so plots stay realistic yet repeatable */
function deterministicNoise(wavelengthNm: number, materialId: TaucMaterialId): number {
  const seed = materialId === 'zno' ? 1.37 : 2.91;
  return Math.sin(wavelengthNm * 0.43 + seed) * 0.004;
}

/**
 * Evaluate the UV-Vis spectrophotometer response at a given wavelength.
 * Above Eg + 0.07 eV the thin film follows the direct-allowed Tauc law (α hν)² = A (hν − Eg)
 * cleanly, while below Eg it transitions smoothly into an exponential Urbach tail and
 * transparent baseline.
 */
export function evaluateUvVisMeasurement(
  materialId: TaucMaterialId,
  thicknessNm: number,
  wavelengthNm: number,
  powerOn: boolean,
  baselineZeroed: boolean
): TaucLiveReading {
  const clampedNm = Math.max(TAUC_LAMBDA_MIN_NM, Math.min(TAUC_LAMBDA_MAX_NM, wavelengthNm));
  const photonEnergyEv = wavelengthToEnergyEv(clampedNm);

  if (!powerOn) {
    return {
      wavelengthNm: clampedNm,
      photonEnergyEv,
      rawAbsorbance: 0,
      blankAbsorbance: 0,
      correctedAbsorbance: 0,
      transmittancePercent: 0,
      alphaCm1: 0,
      taucY: 0,
      region: 'transparent',
    };
  }

  const spec = TAUC_MATERIALS[materialId];
  const tCm = thicknessNmToCm(thicknessNm);
  const blankAbsorbance = computeBlankGlassAbsorbance(clampedNm);
  const deltaE = photonEnergyEv - spec.acceptedBandGapEv;

  // Smooth transition between Urbach tail (below/near Eg) and direct-allowed Tauc law (above Eg)
  let alphaCm1: number;
  const blendWidth = 0.045;
  if (deltaE > blendWidth) {
    // Pure direct-allowed Tauc linear region: (α hν)² = A (hν − Eg)
    const taucAlpha = Math.sqrt(spec.taucConstant * deltaE) / photonEnergyEv;
    const residualTail =
      spec.edgeAlphaCm1 * Math.exp(-((deltaE - blendWidth) / 0.05)) * 0.06;
    alphaCm1 = taucAlpha + residualTail;
  } else {
    // Smooth Urbach tail bridging up to the Tauc onset at Eg + blendWidth
    const onsetAlpha =
      Math.sqrt(spec.taucConstant * blendWidth) / (spec.acceptedBandGapEv + blendWidth);
    const tailFactor = Math.exp((deltaE - blendWidth) / spec.urbachEnergyEv);
    const baseAlpha = (TAUC_LN10 * spec.transparentAbsorbance) / tCm;
    alphaCm1 = baseAlpha + onsetAlpha * tailFactor;
  }

  const ripple = deterministicNoise(clampedNm, materialId);
  const filmAbsorbance = Math.max(
    0.005,
    Math.min(2.6, (alphaCm1 * tCm) / TAUC_LN10 + ripple)
  );
  const rawAbsorbance = Number((filmAbsorbance + blankAbsorbance).toFixed(3));
  const correctedAbsorbance = Number(filmAbsorbance.toFixed(3));

  const reportedAbsorbance = baselineZeroed ? correctedAbsorbance : rawAbsorbance;
  const reportedAlpha = computeAbsorptionCoeff(reportedAbsorbance, thicknessNm);
  const taucY = computeTaucOrdinate(reportedAlpha, photonEnergyEv);
  const transmittancePercent = Math.max(
    0.1,
    Math.min(100, Math.pow(10, -reportedAbsorbance) * 100)
  );

  let region: TaucLiveReading['region'] = 'transparent';
  if (deltaE >= 0.07) {
    region = 'linear-edge';
  } else if (deltaE >= -0.35) {
    region = 'urbach-tail';
  }

  return {
    wavelengthNm: clampedNm,
    photonEnergyEv,
    rawAbsorbance,
    blankAbsorbance,
    correctedAbsorbance,
    transmittancePercent,
    alphaCm1: reportedAlpha,
    taucY,
    region,
  };
}

/** Generate a smooth theoretical absorbance curve (for visual guide when spectrum is measured) */
export function generateAbsorbanceCurve(
  materialId: TaucMaterialId,
  thicknessNm: number
): Array<{ wavelengthNm: number; absorbance: number; photonEnergyEv: number; taucY: number }> {
  const pts: Array<{
    wavelengthNm: number;
    absorbance: number;
    photonEnergyEv: number;
    taucY: number;
  }> = [];
  for (let nm = TAUC_LAMBDA_MIN_NM; nm <= TAUC_LAMBDA_MAX_NM; nm += 4) {
    const m = evaluateUvVisMeasurement(materialId, thicknessNm, nm, true, true);
    pts.push({
      wavelengthNm: nm,
      absorbance: m.correctedAbsorbance,
      photonEnergyEv: m.photonEnergyEv,
      taucY: m.taucY,
    });
  }
  return pts;
}

export function isDuplicateWavelength(
  readings: readonly TaucRecordedReading[],
  wavelengthNm: number
): boolean {
  return readings.some(
    (r) => Math.abs(r.wavelengthNm - wavelengthNm) < TAUC_DUPLICATE_TOLERANCE_NM
  );
}

export function createTaucReading(
  setup: TaucSetup,
  measurement: TaucLiveReading,
  id: string
): TaucRecordedReading {
  return {
    id,
    materialId: setup.materialId,
    thicknessNm: setup.thicknessNm,
    wavelengthNm: Number(measurement.wavelengthNm.toFixed(1)),
    photonEnergyEv: Number(measurement.photonEnergyEv.toFixed(4)),
    absorbance: measurement.correctedAbsorbance,
    alphaCm1: measurement.alphaCm1,
    taucY: measurement.taucY,
  };
}

/** Ordinary least-squares fit y = m x + b on the upper linear region of the Tauc plot */
export function fitTaucLinearRegion(
  readings: readonly TaucRecordedReading[]
): { fit: TaucLinearFit | null; linearPoints: TaucRecordedReading[]; tailPoints: TaucRecordedReading[] } {
  if (readings.length === 0) {
    return { fit: null, linearPoints: [], tailPoints: [] };
  }

  const maxY = Math.max(...readings.map((r) => r.taucY));
  // Exclude the transparent floor and curved Urbach tail: fit only the linear rise above 18% of peak (α hν)²
  const yThreshold = Math.max(maxY * 0.18, 0.8e10);

  const linearPoints = readings
    .filter((r) => r.taucY >= yThreshold)
    .sort((a, b) => a.photonEnergyEv - b.photonEnergyEv);
  const linearIds = new Set(linearPoints.map((p) => p.id));
  const tailPoints = readings.filter((r) => !linearIds.has(r.id));

  if (linearPoints.length < TAUC_MIN_LINEAR_POINTS) {
    return { fit: null, linearPoints, tailPoints };
  }

  const minE = linearPoints[0].photonEnergyEv;
  const maxE = linearPoints[linearPoints.length - 1].photonEnergyEv;
  if (maxE - minE < 0.18) {
    return { fit: null, linearPoints, tailPoints };
  }

  const n = linearPoints.length;
  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;

  for (const p of linearPoints) {
    sumX += p.photonEnergyEv;
    sumY += p.taucY;
    sumXX += p.photonEnergyEv * p.photonEnergyEv;
    sumXY += p.photonEnergyEv * p.taucY;
  }

  const denom = n * sumXX - sumX * sumX;
  if (denom <= 1e-12) {
    return { fit: null, linearPoints, tailPoints };
  }

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  if (slope <= 0) {
    return { fit: null, linearPoints, tailPoints };
  }

  const bandGapEv = -intercept / slope;
  const meanY = sumY / n;
  let ssTot = 0;
  let ssRes = 0;
  for (const p of linearPoints) {
    const pred = slope * p.photonEnergyEv + intercept;
    ssRes += (p.taucY - pred) ** 2;
    ssTot += (p.taucY - meanY) ** 2;
  }
  const rSquared = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  if (bandGapEv <= 1.0 || bandGapEv >= 5.0 || rSquared < 0.90) {
    return { fit: null, linearPoints, tailPoints };
  }

  return {
    fit: {
      slope,
      intercept,
      bandGapEv,
      rSquared,
      minFitEnergyEv: minE,
      maxFitEnergyEv: maxE,
      linearPointIds: linearPoints.map((p) => p.id),
    },
    linearPoints,
    tailPoints,
  };
}

export function summarizeTaucExperiment(
  readings: readonly TaucRecordedReading[],
  currentSetup: TaucSetup
): TaucExperimentSummary {
  const recordedSetup: TaucSetup =
    readings.length > 0
      ? {
          materialId: readings[0].materialId,
          thicknessNm: readings[0].thicknessNm,
        }
      : currentSetup;

  const setupMismatch =
    readings.length > 0 &&
    (recordedSetup.materialId !== currentSetup.materialId ||
      recordedSetup.thicknessNm !== currentSetup.thicknessNm);

  const spec = TAUC_MATERIALS[recordedSetup.materialId];
  const { fit, linearPoints, tailPoints } = fitTaucLinearRegion(readings);

  const hasEnoughTotal = readings.length >= TAUC_MIN_READINGS;
  const hasTailCoverage = tailPoints.length >= 2;
  const hasValidLinearFit = fit !== null;
  const ready = hasEnoughTotal && hasTailCoverage && hasValidLinearFit;

  let lockReason: string | null = null;
  if (!hasEnoughTotal) {
    lockReason = `Record absorbance at least at ${TAUC_MIN_READINGS} distinct wavelengths across 300–800 nm (with closer spacing across the absorption edge) to unlock the Tauc fit and Result. Currently recorded: ${readings.length}/${TAUC_MIN_READINGS}.`;
  } else if (!hasValidLinearFit) {
    lockReason = `Record at least ${TAUC_MIN_LINEAR_POINTS} closely spaced wavelengths in the strong-absorption UV region above the edge (310–370 nm) so the linear Tauc region can be fitted reliably.`;
  } else if (!hasTailCoverage) {
    lockReason = `Include at least 2 wavelengths in the transparent / absorption-tail region (420–750 nm) to map the full absorption edge before unlocking the Result.`;
  }

  const measuredBandGapEv = fit ? fit.bandGapEv : 0;
  const acceptedBandGapEv = spec.acceptedBandGapEv;
  const percentError =
    ready && acceptedBandGapEv > 0
      ? (Math.abs(measuredBandGapEv - acceptedBandGapEv) / acceptedBandGapEv) * 100
      : 0;

  return {
    ready,
    setupMismatch,
    recordedSetup,
    readingCount: readings.length,
    linearPointCount: linearPoints.length,
    tailPointCount: tailPoints.length,
    fit,
    measuredBandGapEv,
    acceptedBandGapEv,
    percentError,
    lockReason,
  };
}
