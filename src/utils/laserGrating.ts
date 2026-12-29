/**
 * Pure physics engine for Laser Wavelength by Diffraction Grating.
 *
 * Governing equations:
 *   Grating spacing:  d = 1 / N   (in nm: d_nm = 10^6 / N_lines_per_mm)
 *   Screen geometry:  tan(θ) = y / L   =>   θ = atan(y / L)
 *   Grating equation: d · sin(θ) = m · λ   =>   sin(θ) = (λ / d) · m
 *
 * All calculations and linear fits (sin θ vs m) use the exact displayed
 * rounded values so students can reproduce every result by hand.
 */

export type LaserSourceId = 'source-a' | 'source-b' | 'source-c';

export interface LaserSourceSpec {
  id: LaserSourceId;
  /** Non-leaking selector label shown before measurement */
  selectorLabel: string;
  /** Nominal colour band (never leaks exact nm before measurement) */
  beamHueLabel: string;
  /** Visual beam colour for SVG rendering */
  beamHex: string;
  /** True emission wavelength in nm (used only for simulation & post-result comparison) */
  trueWavelengthNm: number;
  /** Reference colour description revealed ONLY after result unlocks */
  referenceName: string;
}

export const LASER_SOURCES: Record<LaserSourceId, LaserSourceSpec> = {
  'source-a': {
    id: 'source-a',
    selectorLabel: 'Laser Source A',
    beamHueLabel: 'Red Beam',
    beamHex: '#ef4444',
    trueWavelengthNm: 632.8,
    referenceName: 'Red He-Ne Laser (632.8 nm)',
  },
  'source-b': {
    id: 'source-b',
    selectorLabel: 'Laser Source B',
    beamHueLabel: 'Green Beam',
    beamHex: '#22c55e',
    trueWavelengthNm: 532.0,
    referenceName: 'Green DPSS Laser (532.0 nm)',
  },
  'source-c': {
    id: 'source-c',
    selectorLabel: 'Laser Source C',
    beamHueLabel: 'Violet Beam',
    beamHex: '#a855f7',
    trueWavelengthNm: 405.0,
    referenceName: 'Violet Diode Laser (405.0 nm)',
  },
};

export const LASER_SOURCE_LIST: LaserSourceSpec[] = [
  LASER_SOURCES['source-a'],
  LASER_SOURCES['source-b'],
  LASER_SOURCES['source-c'],
];

export const GRATING_PRESETS_LPMM = [300, 400, 500, 600] as const;

export const LASER_MIN_READINGS = 3;
export const LASER_MIN_LPMM = 100;
export const LASER_MAX_LPMM = 1200;
export const LASER_MIN_SCREEN_CM = 40;
export const LASER_MAX_SCREEN_CM = 150;

export interface LaserGratingSetup {
  laserId: LaserSourceId;
  linesPerMm: number;
  screenDistanceCm: number;
}

export interface DiffractionSpot {
  order: number;
  sinTheta: number;
  thetaDeg: number;
  yCm: number;
  intensity: number;
}

export interface LaserLiveState {
  powerOn: boolean;
  setup: LaserGratingSetup;
  gratingSpacingNm: number;
  gratingSpacingUm: number;
  /** Visible positive orders m = 1..maxOrder */
  spots: DiffractionSpot[];
  maxVisibleOrder: number;
  /** Current selected/cursor screen position y (cm) from central spot */
  cursorYCm: number;
  /** Matched diffraction order if cursor aligns with a bright spot (or null) */
  alignedOrder: number | null;
  /** Measured angle theta (deg) at cursorYCm (null when power OFF) */
  angleDeg: number | null;
  /** tan(theta) = y / L (null when power OFF) */
  tanTheta: number | null;
  /** sin(theta) at cursorYCm (null when power OFF) */
  sinTheta: number | null;
}

export interface LaserGratingReading {
  id: string;
  order: number;
  yCm: number;
  screenDistanceCm: number;
  tanTheta: number;
  thetaDeg: number;
  sinTheta: number;
  wavelengthNm: number;
  setup: LaserGratingSetup;
}

export interface LinearFitResult {
  slope: number;
  intercept: number;
  rSquared: number;
  n: number;
}

export interface LaserGratingSummary {
  sortedReadings: LaserGratingReading[];
  totalReadings: number;
  distinctOrders: number;
  recordedSetup: LaserGratingSetup | null;
  setupMismatch: boolean;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** OLS fit of sin(theta) vs order m -> slope = lambda / d */
  fit: LinearFitResult | null;
  /** Wavelength from slope: lambda = slope * d_nm */
  wavelengthSlopeNm: number | null;
  /** Mean individual wavelength from recorded rows */
  wavelengthMeanNm: number | null;
  /** Reference laser wavelength (only populated when unlocked) */
  referenceWavelengthNm: number | null;
  referenceName: string | null;
  pctError: number | null;
  identifiedColour: string | null;
}

export interface RecordValidation {
  ok: boolean;
  reason?: string;
}

export function roundTo(value: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(value * f) / f;
}

export function clampLinesPerMm(val: number): number {
  if (!Number.isFinite(val)) return 300;
  return Math.round(Math.min(LASER_MAX_LPMM, Math.max(LASER_MIN_LPMM, val)));
}

export function clampScreenDistanceCm(val: number): number {
  if (!Number.isFinite(val)) return 100;
  return roundTo(Math.min(LASER_MAX_SCREEN_CM, Math.max(LASER_MIN_SCREEN_CM, val)), 1);
}

/** Grating spacing d in nanometres from lines per mm: d = 10^6 / N. */
export function computeGratingSpacingNm(linesPerMm: number): number {
  const n = clampLinesPerMm(linesPerMm);
  return 1e6 / n;
}

export function setupsEqual(a: LaserGratingSetup, b: LaserGratingSetup): boolean {
  return (
    a.laserId === b.laserId &&
    Math.round(a.linesPerMm) === Math.round(b.linesPerMm) &&
    Math.abs(a.screenDistanceCm - b.screenDistanceCm) < 0.05
  );
}

/**
 * Deterministic tiny measurement realism jitter (±0.08 cm scale) keyed by setup + order
 * so readings feel authentic while remaining 100% reproducible.
 */
function deterministicSpotOffsetCm(setup: LaserGratingSetup, order: number): number {
  const seed =
    setup.laserId.charCodeAt(setup.laserId.length - 1) * 31 +
    Math.round(setup.linesPerMm) * 7 +
    Math.round(setup.screenDistanceCm * 10) * 13 +
    order * 19;
  const frac = Math.sin(seed * 12.9898) * 43758.5453;
  const unit = frac - Math.floor(frac); // [0, 1)
  return (unit - 0.5) * 0.08; // ±0.04 cm (~0.4 mm ruler reading uncertainty)
}

/** Computes all physically observable diffraction spots m = 1, 2, ... on screen. */
export function computeDiffractionSpots(setup: LaserGratingSetup): DiffractionSpot[] {
  const spec = LASER_SOURCES[setup.laserId];
  const dNm = computeGratingSpacingNm(setup.linesPerMm);
  const L = clampScreenDistanceCm(setup.screenDistanceCm);
  const spots: DiffractionSpot[] = [];

  for (let m = 1; m <= 6; m++) {
    const exactSin = (m * spec.trueWavelengthNm) / dNm;
    if (exactSin >= 0.94) break;
    const exactThetaRad = Math.asin(exactSin);
    const exactY = L * Math.tan(exactThetaRad);
    // Keep screen readable up to 160 cm half-width
    if (exactY > 180) break;
    const measuredY = roundTo(Math.max(0.5, exactY + deterministicSpotOffsetCm(setup, m)), 2);
    const thetaRad = Math.atan(measuredY / L);
    spots.push({
      order: m,
      yCm: measuredY,
      thetaDeg: roundTo((thetaRad * 180) / Math.PI, 2),
      sinTheta: roundTo(Math.sin(thetaRad), 5),
      intensity: Math.max(0.25, 1 - m * 0.14),
    });
  }
  return spots;
}

export function classifyLaserColour(wavelengthNm: number): string {
  if (wavelengthNm >= 620 && wavelengthNm <= 750) return 'Red (620–750 nm)';
  if (wavelengthNm >= 590 && wavelengthNm < 620) return 'Orange (590–620 nm)';
  if (wavelengthNm >= 570 && wavelengthNm < 590) return 'Yellow (570–590 nm)';
  if (wavelengthNm >= 495 && wavelengthNm < 570) return 'Green (495–570 nm)';
  if (wavelengthNm >= 450 && wavelengthNm < 495) return 'Blue (450–495 nm)';
  if (wavelengthNm >= 380 && wavelengthNm < 450) return 'Violet (380–450 nm)';
  return 'Outside Visible Band';
}

export function computeLaserLiveState(
  powerOn: boolean,
  setup: LaserGratingSetup,
  cursorYCm: number
): LaserLiveState {
  const cleanSetup: LaserGratingSetup = {
    laserId: setup.laserId,
    linesPerMm: clampLinesPerMm(setup.linesPerMm),
    screenDistanceCm: clampScreenDistanceCm(setup.screenDistanceCm),
  };
  const dNm = computeGratingSpacingNm(cleanSetup.linesPerMm);
  const spots = computeDiffractionSpots(cleanSetup);
  const maxVisibleOrder = spots.length > 0 ? spots[spots.length - 1].order : 0;
  const clampedY = roundTo(Math.max(0, Math.min(180, cursorYCm)), 2);

  if (!powerOn) {
    return {
      powerOn: false,
      setup: cleanSetup,
      gratingSpacingNm: dNm,
      gratingSpacingUm: dNm / 1000,
      spots,
      maxVisibleOrder,
      cursorYCm: clampedY,
      alignedOrder: null,
      angleDeg: null,
      tanTheta: null,
      sinTheta: null,
    };
  }

  // Find if cursor aligns within ±0.35 cm of a diffraction maximum
  let alignedOrder: number | null = null;
  let bestDist = Infinity;
  for (const spot of spots) {
    const dist = Math.abs(spot.yCm - clampedY);
    if (dist <= 0.35 && dist < bestDist) {
      bestDist = dist;
      alignedOrder = spot.order;
    }
  }

  const tanTheta = roundTo(clampedY / cleanSetup.screenDistanceCm, 5);
  const thetaRad = Math.atan(clampedY / cleanSetup.screenDistanceCm);
  const angleDeg = roundTo((thetaRad * 180) / Math.PI, 2);
  const sinTheta = roundTo(Math.sin(thetaRad), 5);

  return {
    powerOn: true,
    setup: cleanSetup,
    gratingSpacingNm: dNm,
    gratingSpacingUm: dNm / 1000,
    spots,
    maxVisibleOrder,
    cursorYCm: clampedY,
    alignedOrder,
    angleDeg,
    tanTheta,
    sinTheta,
  };
}

export function validateLaserRecord(
  live: LaserLiveState,
  readings: LaserGratingReading[]
): RecordValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch Laser Power ON before measuring diffraction spot positions.',
    };
  }
  if (readings.length > 0 && !setupsEqual(readings[0].setup, live.setup)) {
    return {
      ok: false,
      reason:
        'Setup changed after recording. Restore the recorded setup or clear the table to start a new series.',
    };
  }
  if (live.alignedOrder === null) {
    return {
      ok: false,
      reason:
        'Cursor is not aligned with a bright diffraction spot. Move the screen cursor onto a spot (m = 1, 2, 3...) or click Next Spot.',
    };
  }
  if (readings.some((r) => r.order === live.alignedOrder)) {
    return {
      ok: false,
      reason: `Order m = ${live.alignedOrder} is already recorded. Move cursor to a different diffraction order.`,
    };
  }
  return { ok: true };
}

export function createLaserReading(live: LaserLiveState): LaserGratingReading {
  if (live.alignedOrder === null) {
    throw new Error('Cannot create reading without an aligned diffraction order.');
  }
  const L = live.setup.screenDistanceCm;
  const y = roundTo(live.cursorYCm, 2);
  const tanTheta = roundTo(y / L, 5);
  const thetaRad = Math.atan(y / L);
  const thetaDeg = roundTo((thetaRad * 180) / Math.PI, 2);
  const sinTheta = roundTo(Math.sin(thetaRad), 5);
  const dNm = computeGratingSpacingNm(live.setup.linesPerMm);
  // Exact reproducibility from displayed sinTheta, dNm, and order m
  const wavelengthNm = roundTo((dNm * sinTheta) / live.alignedOrder, 2);

  return {
    id: `lg-${live.alignedOrder}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    order: live.alignedOrder,
    yCm: y,
    screenDistanceCm: L,
    tanTheta,
    thetaDeg,
    sinTheta,
    wavelengthNm,
    setup: { ...live.setup },
  };
}

export function fitLinearOLS(points: Array<{ x: number; y: number }>): LinearFitResult | null {
  const n = points.length;
  if (n < 2) return null;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumXX += p.x * p.x;
  }
  const denom = n * sumXX - sumX * sumX;
  if (Math.abs(denom) < 1e-12) return null;
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  const meanY = sumY / n;
  let ssTot = 0;
  let ssRes = 0;
  for (const p of points) {
    const pred = slope * p.x + intercept;
    ssTot += (p.y - meanY) * (p.y - meanY);
    ssRes += (p.y - pred) * (p.y - pred);
  }
  const rSquared = ssTot < 1e-12 ? 1 : Math.max(0, 1 - ssRes / ssTot);
  return { slope, intercept, rSquared, n };
}

export function summarizeLaserGrating(
  readings: LaserGratingReading[],
  currentSetup: LaserGratingSetup
): LaserGratingSummary {
  const sorted = [...readings].sort((a, b) => a.order - b.order);
  const recordedSetup = sorted.length > 0 ? sorted[0].setup : null;
  const setupMismatch = recordedSetup !== null && !setupsEqual(recordedSetup, currentSetup);
  const distinctOrders = new Set(sorted.map((r) => r.order)).size;
  const isUnlocked = distinctOrders >= LASER_MIN_READINGS;

  const fit =
    sorted.length >= 2
      ? fitLinearOLS(sorted.map((r) => ({ x: r.order, y: r.sinTheta })))
      : null;

  if (!isUnlocked || !recordedSetup || !fit) {
    return {
      sortedReadings: sorted,
      totalReadings: sorted.length,
      distinctOrders,
      recordedSetup,
      setupMismatch,
      isUnlocked: false,
      unlockReason: `Record at least ${LASER_MIN_READINGS} distinct diffraction orders (m = 1, 2, 3...) to unlock wavelength λ (current: ${distinctOrders}/${LASER_MIN_READINGS}).`,
      fit,
      wavelengthSlopeNm: null,
      wavelengthMeanNm: null,
      referenceWavelengthNm: null,
      referenceName: null,
      pctError: null,
      identifiedColour: null,
    };
  }

  const dNm = computeGratingSpacingNm(recordedSetup.linesPerMm);
  const wavelengthSlopeNm = roundTo(fit.slope * dNm, 2);
  const wavelengthMeanNm = roundTo(
    sorted.reduce((acc, r) => acc + r.wavelengthNm, 0) / sorted.length,
    2
  );
  const refSpec = LASER_SOURCES[recordedSetup.laserId];
  const pctError = roundTo(
    (Math.abs(wavelengthSlopeNm - refSpec.trueWavelengthNm) / refSpec.trueWavelengthNm) * 100,
    2
  );

  return {
    sortedReadings: sorted,
    totalReadings: sorted.length,
    distinctOrders,
    recordedSetup,
    setupMismatch,
    isUnlocked: true,
    unlockReason: null,
    fit,
    wavelengthSlopeNm,
    wavelengthMeanNm,
    referenceWavelengthNm: refSpec.trueWavelengthNm,
    referenceName: refSpec.referenceName,
    pctError,
    identifiedColour: classifyLaserColour(wavelengthSlopeNm),
  };
}
