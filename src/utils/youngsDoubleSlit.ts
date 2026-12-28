/**
 * Pure physics, validation, OLS slope fitting, and summary calculations
 * for Young's Double Slit Interference Experiment (λ = β · d / D).
 */

export type YoungsLightSourceId = 'sodium' | 'helium-neon' | 'mercury-green';

export interface YoungsLightSourceSpec {
  id: YoungsLightSourceId;
  /** Public label shown before measurement — never leaks wavelength in nm */
  label: string;
  shortLabel: string;
  /** Standard reference label revealed ONLY in Result & Calculation after unlock */
  referenceLabel: string;
  /** True monochromatic wavelength in nm (never displayed before unlock) */
  trueWavelengthNm: number;
  /** Visual rendering color for the lamp and bright interference bands */
  colorHex: string;
  glowHex: string;
}

export const YOUNGS_LIGHT_SOURCES: Record<YoungsLightSourceId, YoungsLightSourceSpec> = {
  sodium: {
    id: 'sodium',
    label: 'Sodium Vapour Lamp (Yellow)',
    shortLabel: 'Sodium (Yellow)',
    referenceLabel: 'Sodium D-line standard',
    trueWavelengthNm: 589.3,
    colorHex: '#facc15',
    glowHex: '#eab308',
  },
  'helium-neon': {
    id: 'helium-neon',
    label: 'He–Ne Gas Laser (Red)',
    shortLabel: 'He–Ne (Red)',
    referenceLabel: 'He–Ne red line standard',
    trueWavelengthNm: 632.8,
    colorHex: '#f87171',
    glowHex: '#ef4444',
  },
  'mercury-green': {
    id: 'mercury-green',
    label: 'Mercury Lamp (Green Filter)',
    shortLabel: 'Mercury (Green)',
    referenceLabel: 'Mercury green line standard',
    trueWavelengthNm: 546.1,
    colorHex: '#4ade80',
    glowHex: '#22c55e',
  },
};

export const YOUNGS_DEFAULT_SOURCE: YoungsLightSourceId = 'sodium';
/** Default double-slit separation d in mm */
export const YOUNGS_DEFAULT_D_SLIT_MM = 0.5;
export const YOUNGS_MIN_D_SLIT_MM = 0.2;
export const YOUNGS_MAX_D_SLIT_MM = 1.5;

/** Default slit-to-eyepiece distance D in cm */
export const YOUNGS_DEFAULT_SCREEN_DIST_CM = 100.0;
export const YOUNGS_MIN_SCREEN_DIST_CM = 60.0;
export const YOUNGS_MAX_SCREEN_DIST_CM = 150.0;

/** Micrometer eyepiece zero position (central bright fringe n = 0) in mm */
export const YOUNGS_CENTRAL_ZERO_MM = 15.0;
export const YOUNGS_MICROMETER_MIN_MM = 5.0;
export const YOUNGS_MICROMETER_MAX_MM = 25.0;
/** Travelling microscope micrometer least count = 0.01 mm */
export const YOUNGS_MICROMETER_LC_MM = 0.01;

/** Tolerance fraction of fringe width β for aligning cross-wire onto a bright maximum */
export const YOUNGS_PEAK_TOLERANCE_FRAC = 0.14;
export const YOUNGS_MIN_READINGS = 3;

export interface YoungsReading {
  id: string;
  sourceId: YoungsLightSourceId;
  /** Student-entered double-slit separation d in mm at time of recording */
  slitSepMm: number;
  /** Slit-to-eyepiece distance D in cm at time of recording */
  screenDistCm: number;
  /** Integer bright fringe order n (..., -2, -1, 0, +1, +2, ...) */
  fringeOrder: number;
  /** Micrometer eyepiece cross-wire reading x_n in mm (0.01 mm resolution) */
  positionMm: number;
}

export interface YoungsEvaluatedReading extends YoungsReading {
  seq: number;
  /** Shift from central maximum (x_n - x_0) if n = 0 or mean intercept */
  spacingFromPrevMm: number | null;
}

export interface YoungsLiveState {
  powerOn: boolean;
  sourceId: YoungsLightSourceId;
  slitSepMm: number;
  screenDistCm: number;
  micrometerMm: number;
  /** True physical fringe width β = λ D / d in mm (internal only; never shown before unlock) */
  trueBetaMm: number;
  /** Fractional fringe order (x - x0) / β */
  fractionalOrder: number;
  /** Nearest integer bright fringe order n */
  nearestOrder: number;
  /** Relative optical intensity [0..1] at cross-wire position */
  intensityAtCrosswire: number;
  /** True when power is ON and cross-wire is centered on a bright fringe maximum */
  isCenteredOnBrightFringe: boolean;
  /** Displacement from nearest bright fringe center in mm */
  offsetFromPeakMm: number;
}

export interface YoungsValidationResult {
  ok: boolean;
  reason?: string;
}

export interface YoungsSlopeFit {
  /** Slope β = dx / dn in mm per fringe */
  slopeBetaMm: number;
  /** Intercept x_0 (central bright fringe position) in mm */
  interceptMm: number;
  /** Coefficient of determination R² */
  rSquared: number;
  /** Number of points used in OLS fit */
  pointCount: number;
}

export interface YoungsSummary {
  totalReadings: number;
  distinctOrders: number;
  minReadingsRequired: number;
  isUnlocked: boolean;
  unlockReason: string | null;
  evaluatedReadings: YoungsEvaluatedReading[];
  /** True if current setup (d, D, or lamp source) differs from any recorded reading */
  hasSetupMismatch: boolean;
  mismatchDetails: string[];
  /** Dominant setup used by the recorded dataset (first reading's setup) */
  datasetSourceId: YoungsLightSourceId | null;
  datasetSlitSepMm: number | null;
  datasetScreenDistCm: number | null;
  /** OLS linear fit of x_n (mm) vs n (available once >= 2 distinct orders exist) */
  slopeFit: YoungsSlopeFit | null;
  /** Mean consecutive fringe spacing Δx / Δn across sorted readings (mm) */
  meanStepBetaMm: number | null;
  /** Final wavelength λ = β · d / D in nm (computed from OLS slope β) */
  wavelengthNm: number | null;
  /** Percentage error vs selected source standard wavelength (unlocked only) */
  percentError: number | null;
  /** Standard reference wavelength in nm for the dataset's source */
  referenceWavelengthNm: number | null;
  referenceLabel: string | null;
}

export function roundToMicrometer(mm: number): number {
  return Math.round(mm / YOUNGS_MICROMETER_LC_MM) * YOUNGS_MICROMETER_LC_MM;
}

/**
 * Physical fringe width β = λ · D / d (in mm), where:
 *   λ is in nm (1 nm = 1e-6 mm),
 *   D is in cm (1 cm = 10 mm),
 *   d is in mm.
 */
export function computeTrueFringeWidthMm(
  sourceId: YoungsLightSourceId,
  slitSepMm: number,
  screenDistCm: number
): number {
  const safeD = Math.max(YOUNGS_MIN_D_SLIT_MM, Math.min(YOUNGS_MAX_D_SLIT_MM, slitSepMm));
  const safeDist = Math.max(
    YOUNGS_MIN_SCREEN_DIST_CM,
    Math.min(YOUNGS_MAX_SCREEN_DIST_CM, screenDistCm)
  );
  const lambdaMm = YOUNGS_LIGHT_SOURCES[sourceId].trueWavelengthNm * 1e-6;
  const distMm = safeDist * 10;
  return (lambdaMm * distMm) / safeD;
}

/**
 * Computes the optical interference + subtle single-slit diffraction envelope intensity [0..1]
 * at a given micrometer position x (mm).
 */
export function computeInterferenceIntensity(
  micrometerMm: number,
  trueBetaMm: number
): number {
  if (trueBetaMm <= 0) return 0;
  const dx = micrometerMm - YOUNGS_CENTRAL_ZERO_MM;
  const phase = (Math.PI * dx) / trueBetaMm;
  const cosTerm = Math.cos(phase);
  const interference = cosTerm * cosTerm;

  // Subtle single-slit diffraction envelope (slit width a ≈ d / 6 so central diffraction
  // maximum comfortably spans ~±6 bright fringes, just like a standard lab double-slit slide)
  const envArg = (Math.PI * dx) / (6.5 * trueBetaMm);
  const sinc = Math.abs(envArg) < 1e-6 ? 1 : Math.sin(envArg) / envArg;
  const envelope = Math.max(0.28, sinc * sinc);
  return Math.max(0, Math.min(1, interference * envelope));
}

/**
 * Returns the exact micrometer position (rounded to 0.01 mm least count) of bright fringe order n.
 */
export function getBrightFringePositionMm(
  fringeOrder: number,
  trueBetaMm: number
): number {
  const raw = YOUNGS_CENTRAL_ZERO_MM + fringeOrder * trueBetaMm;
  return roundToMicrometer(
    Math.max(YOUNGS_MICROMETER_MIN_MM, Math.min(YOUNGS_MICROMETER_MAX_MM, raw))
  );
}

/**
 * Evaluates the live optical bench and travelling microscope eyepiece state.
 */
export function evaluateYoungsLiveState(params: {
  powerOn: boolean;
  sourceId: YoungsLightSourceId;
  slitSepMm: number;
  screenDistCm: number;
  micrometerMm: number;
}): YoungsLiveState {
  const { powerOn, sourceId, slitSepMm, screenDistCm, micrometerMm } = params;
  const trueBetaMm = computeTrueFringeWidthMm(sourceId, slitSepMm, screenDistCm);
  const dx = micrometerMm - YOUNGS_CENTRAL_ZERO_MM;
  const fractionalOrder = dx / trueBetaMm;
  const nearestOrder = Math.round(fractionalOrder);
  const exactPeakMm = YOUNGS_CENTRAL_ZERO_MM + nearestOrder * trueBetaMm;
  const offsetFromPeakMm = micrometerMm - exactPeakMm;
  const intensityAtCrosswire = powerOn
    ? computeInterferenceIntensity(micrometerMm, trueBetaMm)
    : 0;
  const isCenteredOnBrightFringe =
    powerOn && Math.abs(fractionalOrder - nearestOrder) <= YOUNGS_PEAK_TOLERANCE_FRAC;

  return {
    powerOn,
    sourceId,
    slitSepMm,
    screenDistCm,
    micrometerMm: roundToMicrometer(micrometerMm),
    trueBetaMm,
    fractionalOrder,
    nearestOrder,
    intensityAtCrosswire,
    isCenteredOnBrightFringe,
    offsetFromPeakMm,
  };
}

/**
 * Validates whether the current eyepiece alignment can be recorded as a valid bright-fringe reading.
 */
export function validateYoungsReading(
  live: YoungsLiveState,
  existingReadings: YoungsReading[]
): YoungsValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the monochromatic light source first to illuminate the double slit.',
    };
  }
  if (
    !Number.isFinite(live.slitSepMm) ||
    live.slitSepMm < YOUNGS_MIN_D_SLIT_MM ||
    live.slitSepMm > YOUNGS_MAX_D_SLIT_MM
  ) {
    return {
      ok: false,
      reason: `Enter a valid slit separation d between ${YOUNGS_MIN_D_SLIT_MM.toFixed(2)} mm and ${YOUNGS_MAX_D_SLIT_MM.toFixed(2)} mm.`,
    };
  }
  if (
    !Number.isFinite(live.screenDistCm) ||
    live.screenDistCm < YOUNGS_MIN_SCREEN_DIST_CM ||
    live.screenDistCm > YOUNGS_MAX_SCREEN_DIST_CM
  ) {
    return {
      ok: false,
      reason: `Set slit-to-eyepiece distance D between ${YOUNGS_MIN_SCREEN_DIST_CM.toFixed(0)} cm and ${YOUNGS_MAX_SCREEN_DIST_CM.toFixed(0)} cm.`,
    };
  }
  if (!live.isCenteredOnBrightFringe) {
    return {
      ok: false,
      reason:
        'Cross-wire is off a bright fringe maximum. Turn the micrometer screw until the vertical cross-wire aligns with the center of a bright band.',
    };
  }

  const orderLabel = live.nearestOrder > 0 ? `+${live.nearestOrder}` : `${live.nearestOrder}`;
  const isDuplicate = existingReadings.some(
    (r) =>
      r.fringeOrder === live.nearestOrder &&
      r.sourceId === live.sourceId &&
      Math.abs(r.slitSepMm - live.slitSepMm) < 0.001 &&
      Math.abs(r.screenDistCm - live.screenDistCm) < 0.1
  );
  if (isDuplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: bright fringe order n = ${orderLabel} is already recorded for this setup. Move the cross-wire to another bright fringe.`,
    };
  }

  return { ok: true };
}

/**
 * Computes Ordinary Least Squares straight-line fit x_n = x_0 + β · n.
 */
export function fitFringePositionVsOrder(
  readings: YoungsReading[]
): YoungsSlopeFit | null {
  if (readings.length < 2) return null;
  const n = readings.length;
  const meanOrder = readings.reduce((s, r) => s + r.fringeOrder, 0) / n;
  const meanPos = readings.reduce((s, r) => s + r.positionMm, 0) / n;

  let sxx = 0;
  let sxy = 0;
  for (const r of readings) {
    const dn = r.fringeOrder - meanOrder;
    const dx = r.positionMm - meanPos;
    sxx += dn * dn;
    sxy += dn * dx;
  }
  if (sxx <= 1e-12) return null;

  const slopeBetaMm = sxy / sxx;
  if (slopeBetaMm <= 0) return null;
  const interceptMm = meanPos - slopeBetaMm * meanOrder;

  let ssTot = 0;
  let ssRes = 0;
  for (const r of readings) {
    const pred = interceptMm + slopeBetaMm * r.fringeOrder;
    ssTot += (r.positionMm - meanPos) ** 2;
    ssRes += (r.positionMm - pred) ** 2;
  }
  const rSquared = ssTot > 1e-12 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 1;

  return {
    slopeBetaMm,
    interceptMm,
    rSquared,
    pointCount: n,
  };
}

/**
 * Computes λ = β · d / D in nanometers from β (mm), d (mm), and D (cm).
 */
export function calculateWavelengthNm(
  betaMm: number,
  slitSepMm: number,
  screenDistCm: number
): number {
  const distMm = screenDistCm * 10;
  if (distMm <= 0) return 0;
  const lambdaMm = (betaMm * slitSepMm) / distMm;
  return lambdaMm * 1e6;
}

/**
 * Computes the complete observation summary, OLS slope, wavelength λ, percentage error,
 * and setup-mismatch warnings WITHOUT ever hiding previously recorded readings.
 */
export function computeYoungsSummary(
  readings: YoungsReading[],
  currentSetup: {
    sourceId: YoungsLightSourceId;
    slitSepMm: number;
    screenDistCm: number;
  }
): YoungsSummary {
  const totalReadings = readings.length;
  const sorted = [...readings].sort((a, b) => a.fringeOrder - b.fringeOrder);

  const stepBetas: number[] = [];
  const evaluatedReadings: YoungsEvaluatedReading[] = readings.map((r, idx) => {
    let spacingFromPrevMm: number | null = null;
    if (idx > 0) {
      const prev = readings[idx - 1];
      const dn = r.fringeOrder - prev.fringeOrder;
      if (dn !== 0) {
        spacingFromPrevMm = (r.positionMm - prev.positionMm) / dn;
      }
    }
    return {
      ...r,
      seq: idx + 1,
      spacingFromPrevMm,
    };
  });

  for (let i = 1; i < sorted.length; i++) {
    const dn = sorted[i].fringeOrder - sorted[i - 1].fringeOrder;
    if (dn > 0) {
      stepBetas.push((sorted[i].positionMm - sorted[i - 1].positionMm) / dn);
    }
  }

  const distinctOrders = new Set(readings.map((r) => r.fringeOrder)).size;

  // Detect setup constant mismatch without hiding any readings
  const mismatchDetails: string[] = [];
  if (readings.length > 0) {
    const hasDifferentD = readings.some(
      (r) => Math.abs(r.slitSepMm - currentSetup.slitSepMm) >= 0.005
    );
    const hasDifferentDist = readings.some(
      (r) => Math.abs(r.screenDistCm - currentSetup.screenDistCm) >= 0.2
    );
    const hasDifferentSource = readings.some((r) => r.sourceId !== currentSetup.sourceId);

    if (hasDifferentD) {
      mismatchDetails.push(
        `slit separation d (current ${currentSetup.slitSepMm.toFixed(2)} mm vs recorded)`
      );
    }
    if (hasDifferentDist) {
      mismatchDetails.push(
        `screen distance D (current ${currentSetup.screenDistCm.toFixed(1)} cm vs recorded)`
      );
    }
    if (hasDifferentSource) {
      mismatchDetails.push(
        `light source (current ${YOUNGS_LIGHT_SOURCES[currentSetup.sourceId].shortLabel} vs recorded)`
      );
    }
  }
  const hasSetupMismatch = mismatchDetails.length > 0;

  const first = readings[0] ?? null;
  const datasetSourceId = first ? first.sourceId : null;
  const datasetSlitSepMm = first ? first.slitSepMm : null;
  const datasetScreenDistCm = first ? first.screenDistCm : null;

  const slopeFit = fitFringePositionVsOrder(readings);
  const meanStepBetaMm =
    stepBetas.length > 0
      ? stepBetas.reduce((s, v) => s + v, 0) / stepBetas.length
      : null;

  const isUnlocked = totalReadings >= YOUNGS_MIN_READINGS && distinctOrders >= YOUNGS_MIN_READINGS && slopeFit !== null;

  let unlockReason: string | null = null;
  if (!isUnlocked) {
    unlockReason = `Record at least ${YOUNGS_MIN_READINGS} distinct bright fringe orders to unlock the slope fit and wavelength result (current: ${distinctOrders}/${YOUNGS_MIN_READINGS}).`;
  }

  // Freeze wavelength calculation on the recorded dataset d & D (never recompute with modified live controls)
  const effectiveD = datasetSlitSepMm ?? currentSetup.slitSepMm;
  const effectiveDist = datasetScreenDistCm ?? currentSetup.screenDistCm;
  const wavelengthNm =
    isUnlocked && slopeFit
      ? calculateWavelengthNm(slopeFit.slopeBetaMm, effectiveD, effectiveDist)
      : null;

  const refSpec = datasetSourceId ? YOUNGS_LIGHT_SOURCES[datasetSourceId] : null;
  const referenceWavelengthNm = refSpec ? refSpec.trueWavelengthNm : null;
  const referenceLabel = refSpec ? refSpec.referenceLabel : null;

  const percentError =
    isUnlocked && wavelengthNm !== null && referenceWavelengthNm !== null
      ? (Math.abs(wavelengthNm - referenceWavelengthNm) / referenceWavelengthNm) * 100
      : null;

  return {
    totalReadings,
    distinctOrders,
    minReadingsRequired: YOUNGS_MIN_READINGS,
    isUnlocked,
    unlockReason,
    evaluatedReadings,
    hasSetupMismatch,
    mismatchDetails,
    datasetSourceId,
    datasetSlitSepMm,
    datasetScreenDistCm,
    slopeFit,
    meanStepBetaMm,
    wavelengthNm,
    percentError,
    referenceWavelengthNm,
    referenceLabel,
  };
}
