export const GRAVITY_MS2 = 9.81;

/** Contact angle θ for pure water in a clean glass capillary tube (near 0°). */
export const WATER_CONTACT_ANGLE_DEG = 0;

/** Fixed reference pointer tip reading touching the free water surface (cm). */
export const POINTER_REF_CM = 2.0;

/** Travelling microscope vertical vernier least count (0.001 cm = 0.01 mm). */
export const MICROSCOPE_LEAST_COUNT_CM = 0.001;

/** Disclosed realistic reading noise tolerance on travelling microscope height (±0.025 cm). */
export const MICROSCOPE_JITTER_CM = 0.025;

/** Maximum allowed misalignment between microscope crosshair and concave meniscus (cm). */
export const ALIGNMENT_TOLERANCE_CM = 0.15;

export const TEMPERATURE_LIMITS = {
  min: 10,
  max: 40,
  step: 1,
  default: 20,
} as const;

export const TEMPERATURE_PRESETS = [15, 20, 25, 30, 35, 40] as const;

export interface CapillaryTubePreset {
  id: string;
  label: string;
  radiusMm: number;
}

export const CAPILLARY_TUBE_PRESETS: readonly CapillaryTubePreset[] = [
  { id: 'tube-a', label: 'Tube A', radiusMm: 0.2 },
  { id: 'tube-b', label: 'Tube B', radiusMm: 0.25 },
  { id: 'tube-c', label: 'Tube C', radiusMm: 0.3 },
  { id: 'tube-d', label: 'Tube D', radiusMm: 0.35 },
  { id: 'tube-e', label: 'Tube E', radiusMm: 0.45 },
  { id: 'tube-f', label: 'Tube F', radiusMm: 0.6 },
] as const;

export const RADIUS_LIMITS_MM = {
  min: 0.2,
  max: 0.65,
  step: 0.05,
  default: 0.3,
} as const;

export const MICROSCOPE_HEIGHT_LIMITS_CM = {
  min: 0.5,
  max: 8.5,
  step: 0.05,
} as const;

/**
 * Standard IAPWS handbook reference points for pure water surface tension T (N/m)
 * and density ρ (kg/m³) between 10°C and 40°C.
 */
const WATER_PROPERTY_TABLE: ReadonlyArray<{
  tempC: number;
  surfaceTensionNm: number;
  densityKgM3: number;
}> = [
  { tempC: 10, surfaceTensionNm: 0.07423, densityKgM3: 999.7 },
  { tempC: 15, surfaceTensionNm: 0.07349, densityKgM3: 999.1 },
  { tempC: 20, surfaceTensionNm: 0.0728, densityKgM3: 998.2 },
  { tempC: 25, surfaceTensionNm: 0.07197, densityKgM3: 997.0 },
  { tempC: 30, surfaceTensionNm: 0.07118, densityKgM3: 995.7 },
  { tempC: 35, surfaceTensionNm: 0.07038, densityKgM3: 994.0 },
  { tempC: 40, surfaceTensionNm: 0.06956, densityKgM3: 992.2 },
];

export interface CapillaryReading {
  id: string;
  index: number;
  /** Inner bore radius of the capillary tube r in mm */
  radiusMm: number;
  /** Reciprocal radius 1/r in mm⁻¹ (x-axis of h vs 1/r graph) */
  invRadiusPerMm: number;
  /** Water temperature in °C when the reading was recorded */
  temperatureC: number;
  /** Density of water ρ at temperatureC in kg/m³ */
  densityKgM3: number;
  /** Contact angle θ in degrees (0° for clean water-glass) */
  contactAngleDeg: number;
  /** Reference pointer reading R₀ at water surface in cm */
  pointerReadingCm: number;
  /** Travelling microscope vertical reading R₁ at meniscus bottom in cm */
  meniscusReadingCm: number;
  /** Capillary rise height h = R₁ - R₀ in cm */
  heightCm: number;
  /** Surface tension T = (r · h · ρ · g) / (2 · cos θ) in N/m */
  calculatedTNm: number;
}

export interface CapillaryValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface CapillarySummary {
  /** Water temperature (°C) associated with the table readings */
  temperatureC: number;
  /** Water density ρ (kg/m³) at temperatureC */
  densityKgM3: number;
  /** Standard reference T₀ (N/m) at temperatureC (used only when resultUnlocked) */
  standardTNm: number;
  /** OLS slope of h (cm) vs 1/r (mm⁻¹), in units of cm·mm */
  slopeCmMm: number | null;
  /** OLS slope in SI units: dh / d(1/r) in m² (= slopeCmMm × 10⁻⁵) */
  slopeM2: number | null;
  /** OLS intercept in cm */
  interceptCm: number | null;
  /** Surface tension T derived from graph slope: T = (slopeM2 · ρ · g) / (2 · cos θ) in N/m */
  slopeTNm: number | null;
  /** Mean surface tension across individual table readings in N/m */
  averageTNm: number | null;
  /** Percentage error of slope-derived T (or mean T) against standard T₀ */
  percentError: number | null;
  /** Number of distinct capillary tube radii recorded */
  distinctRadiusCount: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function interpolateWaterTable(
  tempC: number,
  key: 'surfaceTensionNm' | 'densityKgM3'
): number {
  const clamped = clamp(tempC, TEMPERATURE_LIMITS.min, TEMPERATURE_LIMITS.max);
  for (let i = 0; i < WATER_PROPERTY_TABLE.length - 1; i++) {
    const a = WATER_PROPERTY_TABLE[i];
    const b = WATER_PROPERTY_TABLE[i + 1];
    if (clamped >= a.tempC && clamped <= b.tempC) {
      const t = (clamped - a.tempC) / (b.tempC - a.tempC);
      return a[key] + t * (b[key] - a[key]);
    }
  }
  return WATER_PROPERTY_TABLE[WATER_PROPERTY_TABLE.length - 1][key];
}

/**
 * Returns the standard surface tension T₀ (N/m) of pure water at temperature tempC (°C).
 * At 20°C this equals 0.0728 N/m (72.8 mN/m), decreasing smoothly as temperature rises.
 */
export function getWaterSurfaceTensionNm(tempC: number): number {
  return roundTo(interpolateWaterTable(tempC, 'surfaceTensionNm'), 5);
}

/**
 * Returns the density ρ (kg/m³) of pure water at temperature tempC (°C).
 * At 20°C this equals 998.2 kg/m³.
 */
export function getWaterDensityKgM3(tempC: number): number {
  return roundTo(interpolateWaterTable(tempC, 'densityKgM3'), 1);
}

/**
 * Exact capillary rise height h (cm) from Jurin's law:
 * h = (2 · T · cos θ) / (r · ρ · g)
 */
export function calculateCapillaryRiseCm(
  radiusMm: number,
  tempC: number,
  contactAngleDeg: number = WATER_CONTACT_ANGLE_DEG,
  overrideSurfaceTensionNm?: number
): number {
  if (radiusMm <= 0) return 0;
  const radiusM = radiusMm / 1000;
  const T = overrideSurfaceTensionNm ?? getWaterSurfaceTensionNm(tempC);
  const rho = getWaterDensityKgM3(tempC);
  const cosTheta = Math.cos((contactAngleDeg * Math.PI) / 180);
  if (rho <= 0 || cosTheta <= 0) return 0;
  const hMeters = (2 * T * cosTheta) / (radiusM * rho * GRAVITY_MS2);
  return hMeters * 100;
}

/**
 * Computes surface tension T (N/m) from a single (r, h) measurement:
 * T = (r · h · ρ · g) / (2 · cos θ)
 */
export function calculateSurfaceTensionNm(
  radiusMm: number,
  heightCm: number,
  tempC: number,
  contactAngleDeg: number = WATER_CONTACT_ANGLE_DEG
): number {
  if (radiusMm <= 0 || heightCm <= 0) return 0;
  const radiusM = radiusMm / 1000;
  const heightM = heightCm / 100;
  const rho = getWaterDensityKgM3(tempC);
  const cosTheta = Math.cos((contactAngleDeg * Math.PI) / 180);
  if (cosTheta <= 0) return 0;
  return (radiusM * heightM * rho * GRAVITY_MS2) / (2 * cosTheta);
}

/**
 * Computes surface tension T (N/m) from the graph slope m = dh / d(1/r) (in m²):
 * Since h = [2 T cos θ / (ρ g)] · (1/r), slope m = 2 T cos θ / (ρ g)
 * => T = (m · ρ · g) / (2 · cos θ)
 */
export function calculateSurfaceTensionFromSlope(
  slopeM2: number,
  tempC: number,
  contactAngleDeg: number = WATER_CONTACT_ANGLE_DEG
): number {
  if (slopeM2 <= 0) return 0;
  const rho = getWaterDensityKgM3(tempC);
  const cosTheta = Math.cos((contactAngleDeg * Math.PI) / 180);
  if (cosTheta <= 0) return 0;
  return (slopeM2 * rho * GRAVITY_MS2) / (2 * cosTheta);
}

/**
 * Checks whether the travelling microscope horizontal cross-wire is aligned
 * on the lower edge of the concave meniscus within ALIGNMENT_TOLERANCE_CM.
 */
export function isMicroscopeAligned(
  microscopeHeightCm: number,
  trueHeightCm: number
): boolean {
  return Math.abs(microscopeHeightCm - trueHeightCm) <= ALIGNMENT_TOLERANCE_CM;
}

export function validateCapillaryReading(
  radiusMm: number,
  tempC: number,
  microscopeHeightCm: number,
  existingReadings: CapillaryReading[]
): CapillaryValidationResult {
  if (!Number.isFinite(radiusMm) || radiusMm <= 0) {
    return {
      allowed: false,
      warning: 'Invalid capillary tube radius. Select a valid glass capillary tube first.',
      isDuplicate: false,
    };
  }

  const trueHeightCm = calculateCapillaryRiseCm(radiusMm, tempC);
  if (!isMicroscopeAligned(microscopeHeightCm, trueHeightCm)) {
    const direction =
      microscopeHeightCm < trueHeightCm ? 'raise' : 'lower';
    return {
      allowed: false,
      warning: `Invalid reading: travelling microscope cross-wire is not focused on the bottom of the concave meniscus. Please ${direction} the microscope vertical scale (or use Align to Meniscus) before recording.`,
      isDuplicate: false,
    };
  }

  if (
    existingReadings.length > 0 &&
    Math.abs(existingReadings[0].temperatureC - tempC) >= 0.5
  ) {
    const tableTemp = existingReadings[0].temperatureC;
    return {
      allowed: false,
      warning: `Water temperature changed (${tableTemp}°C in table vs ${tempC}°C now). Surface tension changes with temperature — restore ${tableTemp}°C or clear the table before recording at ${tempC}°C.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) => Math.abs(r.radiusMm - radiusMm) < 0.005
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: tube radius r = ${radiusMm.toFixed(2)} mm is already recorded in the table. Select a different capillary tube radius.`,
      isDuplicate: true,
    };
  }

  return {
    allowed: true,
    warning: null,
    isDuplicate: false,
  };
}

/**
 * Creates a simulated lab reading with small disclosed travelling microscope
 * measurement noise (±0.025 cm) around the true meniscus height.
 */
export function createCapillaryReading(
  id: string,
  index: number,
  radiusMm: number,
  tempC: number,
  rng: () => number = Math.random
): CapillaryReading {
  const exactHeightCm = calculateCapillaryRiseCm(radiusMm, tempC);
  const noiseCm = (rng() * 2 - 1) * MICROSCOPE_JITTER_CM;
  const recordedHeightCm = Math.max(0.1, roundTo(exactHeightCm + noiseCm, 3));
  const meniscusReadingCm = roundTo(POINTER_REF_CM + recordedHeightCm, 3);
  const densityKgM3 = getWaterDensityKgM3(tempC);
  const calculatedTNm = roundTo(
    calculateSurfaceTensionNm(radiusMm, recordedHeightCm, tempC),
    5
  );

  return {
    id,
    index,
    radiusMm: roundTo(radiusMm, 2),
    invRadiusPerMm: roundTo(1 / radiusMm, 3),
    temperatureC: roundTo(tempC, 1),
    densityKgM3,
    contactAngleDeg: WATER_CONTACT_ANGLE_DEG,
    pointerReadingCm: POINTER_REF_CM,
    meniscusReadingCm,
    heightCm: recordedHeightCm,
    calculatedTNm,
  };
}

/**
 * Summarizes recorded readings: computes OLS slope dh/d(1/r) from actual points,
 * derives surface tension T from slope, mean T across rows, and percentage error vs T₀(tempC).
 */
export function computeCapillarySummary(
  readings: CapillaryReading[],
  fallbackTempC: number
): CapillarySummary {
  const temperatureC =
    readings.length > 0 ? readings[0].temperatureC : fallbackTempC;
  const densityKgM3 = getWaterDensityKgM3(temperatureC);
  const standardTNm = getWaterSurfaceTensionNm(temperatureC);

  if (readings.length === 0) {
    return {
      temperatureC,
      densityKgM3,
      standardTNm,
      slopeCmMm: null,
      slopeM2: null,
      interceptCm: null,
      slopeTNm: null,
      averageTNm: null,
      percentError: null,
      distinctRadiusCount: 0,
    };
  }

  const uniqueRadii = new Set(readings.map((r) => roundTo(r.radiusMm, 2)));
  const distinctRadiusCount = uniqueRadii.size;

  let slopeCmMm: number | null = null;
  let slopeM2: number | null = null;
  let interceptCm: number | null = null;
  let slopeTNm: number | null = null;

  if (distinctRadiusCount >= 2 && readings.length >= 2) {
    const n = readings.length;
    const meanX = readings.reduce((s, r) => s + r.invRadiusPerMm, 0) / n;
    const meanY = readings.reduce((s, r) => s + r.heightCm, 0) / n;
    let num = 0;
    let den = 0;
    for (const r of readings) {
      const dx = r.invRadiusPerMm - meanX;
      num += dx * (r.heightCm - meanY);
      den += dx * dx;
    }
    if (den > 1e-9 && num > 0) {
      slopeCmMm = num / den;
      // Convert (cm) / (mm⁻¹) = cm·mm = 10⁻² m × 10⁻³ m = 10⁻⁵ m²
      slopeM2 = slopeCmMm * 1e-5;
      interceptCm = meanY - slopeCmMm * meanX;
      slopeTNm = calculateSurfaceTensionFromSlope(slopeM2, temperatureC);
    }
  }

  const averageTNm =
    readings.reduce((s, r) => s + r.calculatedTNm, 0) / readings.length;

  const refEstimate = slopeTNm ?? averageTNm;
  const percentError =
    refEstimate !== null && standardTNm > 0
      ? (Math.abs(refEstimate - standardTNm) / standardTNm) * 100
      : null;

  return {
    temperatureC,
    densityKgM3,
    standardTNm,
    slopeCmMm,
    slopeM2,
    interceptCm,
    slopeTNm,
    averageTNm,
    percentError,
    distinctRadiusCount,
  };
}

export function formatSurfaceTensionNm(valueNm: number): string {
  if (!Number.isFinite(valueNm) || valueNm <= 0) return '—';
  return `${valueNm.toFixed(4)} N/m`;
}

export function formatSurfaceTensionMNm(valueNm: number): string {
  if (!Number.isFinite(valueNm) || valueNm <= 0) return '—';
  return `${(valueNm * 1000).toFixed(1)} mN/m`;
}
