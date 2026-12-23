export const GRAVITY_MS2 = 9.81;

/** Density of pure liquid mercury at 20°C (kg/m³). */
export const MERCURY_DENSITY_KG_M3 = 13595;

/** Standard surface tension T₀ of pure mercury at 20°C (N/m) — never shown until result unlocks. */
export const MERCURY_STANDARD_T_NM = 0.465;

/** Angle of contact θ between pure mercury and clean glass (degrees). */
export const MERCURY_CONTACT_ANGLE_DEG = 140;

/** Fixed reference reading R₀ on the travelling microscope focused on the clean glass plate (mm). */
export const GLASS_PLATE_REF_MM = 10.0;

/** Travelling microscope vertical vernier least count (0.01 mm). */
export const MICROSCOPE_LEAST_COUNT_MM = 0.01;

/** Disclosed realistic reading noise tolerance on travelling microscope height (±0.020 mm). */
export const MICROSCOPE_JITTER_MM = 0.02;

/** Maximum allowed misalignment between microscope crosshair and flat drop top (mm). */
export const ALIGNMENT_TOLERANCE_MM = 0.12;

/** Minimum mercury drop diameter (cm) required for a flat-topped Quincke sessile drop. */
export const MIN_FLAT_DROP_DIAMETER_CM = 1.5;

export const DROP_DIAMETER_LIMITS_CM = {
  min: 0.8,
  max: 6.0,
  step: 0.1,
  default: 3.5,
} as const;

export const MICROSCOPE_HEIGHT_LIMITS_MM = {
  min: 1.0,
  max: 5.0,
  step: 0.02,
} as const;

export interface DropSizePreset {
  id: string;
  label: string;
  diameterCm: number;
  note: string;
}

export const DROP_SIZE_PRESETS: readonly DropSizePreset[] = [
  { id: 'drop-10', label: 'Small', diameterCm: 1.0, note: 'Curved top' },
  { id: 'drop-20', label: 'Drop A', diameterCm: 2.0, note: 'Flat top' },
  { id: 'drop-25', label: 'Drop B', diameterCm: 2.5, note: 'Flat top' },
  { id: 'drop-35', label: 'Drop C', diameterCm: 3.5, note: 'Flat top' },
  { id: 'drop-45', label: 'Drop D', diameterCm: 4.5, note: 'Flat top' },
  { id: 'drop-60', label: 'Drop E', diameterCm: 6.0, note: 'Wide flat' },
] as const;

export interface QuinckeReading {
  id: string;
  index: number;
  /** Diameter of the sessile mercury drop D in cm */
  diameterCm: number;
  /** Contact angle θ in degrees (140° for clean mercury on glass) */
  contactAngleDeg: number;
  /** Travelling microscope reading R₀ focused on the glass plate surface (mm) */
  plateReadingMm: number;
  /** Travelling microscope reading R₁ focused on the flat top of the mercury drop (mm) */
  topReadingMm: number;
  /** Measured height of the mercury drop h = R₁ − R₀ (mm) */
  heightMm: number;
  /** Squared height h² (mm²) for plotting h² vs drop size */
  heightSqMm2: number;
  /** Surface tension T = (ρ · g · h²) / [2 · (1 − cos θ)] = (ρ · g · h²) / [4 · sin²(θ/2)] in N/m */
  calculatedTNm: number;
}

export interface QuinckeValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface QuinckeSummary {
  /** Mean measured height h across recorded readings (mm) */
  meanHeightMm: number | null;
  /** Mean h² across recorded readings (mm²) */
  meanHeightSqMm2: number | null;
  /** Surface tension T computed from mean h² using exact Quincke formula (N/m) */
  meanTNm: number | null;
  /** Uncorrected approximation T_approx = ρ g h² / 4 (shown only in comparison/discussion) */
  approxTNm: number | null;
  /** Percentage error of meanTNm against standard mercury T₀ = 0.465 N/m */
  percentError: number | null;
  /** Number of distinct drop diameters recorded */
  distinctDiameterCount: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Exact Quincke angular denominator factor:
 * 2 · (1 − cos θ) = 4 · sin²(θ / 2)
 * For θ = 180°, this equals 4.0000 (simplified T = ρ g h² / 4).
 * For θ = 140°, sin²(70°) ≈ 0.88302, so 4 · sin²(70°) ≈ 3.53209.
 */
export function getQuinckeAngleFactor(
  contactAngleDeg: number = MERCURY_CONTACT_ANGLE_DEG
): number {
  const rad = (contactAngleDeg * Math.PI) / 180;
  return 2 * (1 - Math.cos(rad));
}

/**
 * Infinite-width flat mercury drop asymptotic height h∞ (mm) from exact Quincke equation:
 * h∞ = √[ 2 · T · (1 − cos θ) / (ρ · g) ] = √[ 4 · T · sin²(θ/2) / (ρ · g) ]
 * For T = 0.465 N/m, ρ = 13595 kg/m³, θ = 140°: h∞ ≈ 3.5093 mm (h∞² ≈ 12.315 mm²).
 */
export function calculateAsymptoticHeightMm(
  surfaceTensionNm: number = MERCURY_STANDARD_T_NM,
  contactAngleDeg: number = MERCURY_CONTACT_ANGLE_DEG
): number {
  const angleFactor = getQuinckeAngleFactor(contactAngleDeg);
  if (surfaceTensionNm <= 0 || angleFactor <= 0) return 0;
  const hMeters = Math.sqrt(
    (angleFactor * surfaceTensionNm) / (MERCURY_DENSITY_KG_M3 * GRAVITY_MS2)
  );
  return hMeters * 1000;
}

/**
 * Sessile mercury drop height h (mm) as a function of drop diameter D (cm).
 * Small drops have curved tops and smaller height; as D increases past 1.5–2.0 cm,
 * the top flattens and h smoothly saturates to the Quincke plateau height h∞.
 */
export function calculateDropHeightMm(
  diameterCm: number,
  surfaceTensionNm: number = MERCURY_STANDARD_T_NM,
  contactAngleDeg: number = MERCURY_CONTACT_ANGLE_DEG
): number {
  if (diameterCm <= 0) return 0;
  const hInfMm = calculateAsymptoticHeightMm(surfaceTensionNm, contactAngleDeg);
  const radiusMm = (diameterCm * 10) / 2;
  // Smooth sessile saturation curve approaching h∞ cleanly for large flat drops (D >= 2 cm)
  const saturationFactor = Math.sqrt(1 - 1 / (1 + Math.pow(radiusMm / 2.2, 2.8)));
  return hInfMm * saturationFactor;
}

/**
 * Computes surface tension T (N/m) from measured height h (mm) using the exact
 * Quincke formula with contact angle correction:
 * T = (ρ · g · h²) / [2 · (1 − cos θ)] = (ρ · g · h²) / [4 · sin²(θ / 2)]
 */
export function calculateQuinckeSurfaceTensionNm(
  heightMm: number,
  contactAngleDeg: number = MERCURY_CONTACT_ANGLE_DEG
): number {
  if (heightMm <= 0) return 0;
  const hMeters = heightMm / 1000;
  const angleFactor = getQuinckeAngleFactor(contactAngleDeg);
  if (angleFactor <= 0) return 0;
  return (MERCURY_DENSITY_KG_M3 * GRAVITY_MS2 * hMeters * hMeters) / angleFactor;
}

/**
 * Computes the simplified large-angle approximation T ≈ ρ g h² / 4 (for comparison only).
 */
export function calculateApproxSurfaceTensionNm(heightMm: number): number {
  if (heightMm <= 0) return 0;
  const hMeters = heightMm / 1000;
  return (MERCURY_DENSITY_KG_M3 * GRAVITY_MS2 * hMeters * hMeters) / 4;
}

export function isDropLargeEnough(diameterCm: number): boolean {
  return diameterCm >= MIN_FLAT_DROP_DIAMETER_CM - 1e-6;
}

export function isMicroscopeAligned(
  microscopeHeightMm: number,
  trueHeightMm: number
): boolean {
  return Math.abs(microscopeHeightMm - trueHeightMm) <= ALIGNMENT_TOLERANCE_MM;
}

export function validateQuinckeReading(
  diameterCm: number,
  microscopeHeightMm: number,
  existingReadings: QuinckeReading[]
): QuinckeValidationResult {
  if (!Number.isFinite(diameterCm) || diameterCm <= 0) {
    return {
      allowed: false,
      warning: 'Invalid mercury drop size. Select a valid drop diameter first.',
      isDuplicate: false,
    };
  }

  if (!isDropLargeEnough(diameterCm)) {
    return {
      allowed: false,
      warning: `Invalid reading: mercury drop diameter D = ${diameterCm.toFixed(1)} cm is too small to form a flat top. Select a large flat-topped drop (D ≥ ${MIN_FLAT_DROP_DIAMETER_CM.toFixed(1)} cm) so Quincke’s formula holds.`,
      isDuplicate: false,
    };
  }

  const trueHeightMm = calculateDropHeightMm(diameterCm);
  if (!isMicroscopeAligned(microscopeHeightMm, trueHeightMm)) {
    const direction = microscopeHeightMm < trueHeightMm ? 'raise' : 'lower';
    return {
      allowed: false,
      warning: `Invalid reading: travelling microscope cross-wire is not focused on the flat top of the mercury drop. Please ${direction} the microscope vertical scale (or click Align Cross-wire to Drop Top) first.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) => Math.abs(r.diameterCm - diameterCm) < 0.05
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: drop diameter D = ${diameterCm.toFixed(1)} cm is already recorded in the table. Select a different large drop diameter.`,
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
 * Records a simulated travelling microscope observation with small disclosed
 * measurement noise (±0.020 mm) around the true sessile drop height.
 */
export function createQuinckeReading(
  id: string,
  index: number,
  diameterCm: number,
  rng: () => number = Math.random
): QuinckeReading {
  const exactHeightMm = calculateDropHeightMm(diameterCm);
  const rawNoiseMm = (rng() * 2 - 1) * MICROSCOPE_JITTER_MM;
  const boundedHeightMm = clamp(
    roundTo(exactHeightMm + rawNoiseMm, 3),
    roundTo(exactHeightMm - MICROSCOPE_JITTER_MM, 3),
    roundTo(exactHeightMm + MICROSCOPE_JITTER_MM, 3)
  );
  const recordedHeightMm = Math.max(0.5, boundedHeightMm);
  const topReadingMm = roundTo(GLASS_PLATE_REF_MM + recordedHeightMm, 3);
  const heightSqMm2 = roundTo(recordedHeightMm * recordedHeightMm, 3);
  const calculatedTNm = roundTo(
    calculateQuinckeSurfaceTensionNm(recordedHeightMm, MERCURY_CONTACT_ANGLE_DEG),
    4
  );

  return {
    id,
    index,
    diameterCm: roundTo(diameterCm, 1),
    contactAngleDeg: MERCURY_CONTACT_ANGLE_DEG,
    plateReadingMm: GLASS_PLATE_REF_MM,
    topReadingMm,
    heightMm: recordedHeightMm,
    heightSqMm2,
    calculatedTNm,
  };
}

/**
 * Summarizes recorded Quincke mercury drop readings:
 * computes mean h, mean h², exact angle-corrected T = (ρ g mean(h²)) / [4 sin²(θ/2)],
 * simplified comparison T_approx = ρ g mean(h²) / 4, and percentage error vs T₀ = 0.465 N/m.
 */
export function computeQuinckeSummary(
  readings: QuinckeReading[]
): QuinckeSummary {
  if (readings.length === 0) {
    return {
      meanHeightMm: null,
      meanHeightSqMm2: null,
      meanTNm: null,
      approxTNm: null,
      percentError: null,
      distinctDiameterCount: 0,
    };
  }

  const uniqueDiameters = new Set(readings.map((r) => roundTo(r.diameterCm, 1)));
  const distinctDiameterCount = uniqueDiameters.size;

  const meanHeightMm =
    readings.reduce((s, r) => s + r.heightMm, 0) / readings.length;
  const meanHeightSqMm2 =
    readings.reduce((s, r) => s + r.heightSqMm2, 0) / readings.length;

  const meanHeightSqM2 = meanHeightSqMm2 * 1e-6;
  const angleFactor = getQuinckeAngleFactor(MERCURY_CONTACT_ANGLE_DEG);
  const meanTNm =
    (MERCURY_DENSITY_KG_M3 * GRAVITY_MS2 * meanHeightSqM2) / angleFactor;
  const approxTNm =
    (MERCURY_DENSITY_KG_M3 * GRAVITY_MS2 * meanHeightSqM2) / 4;

  const percentError =
    (Math.abs(meanTNm - MERCURY_STANDARD_T_NM) / MERCURY_STANDARD_T_NM) * 100;

  return {
    meanHeightMm,
    meanHeightSqMm2,
    meanTNm,
    approxTNm,
    percentError,
    distinctDiameterCount,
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
