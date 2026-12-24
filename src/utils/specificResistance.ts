/**
 * Pure physics, micrometer screw gauge diameter measurement, meter bridge
 * balance solver, validation, and R vs L slope resistivity calculation for
 * Specific Resistance of a Wire by Meter Bridge.
 *
 * Formulas:
 *   A = π · d² / 4
 *   R = S · ℓ / (100 − ℓ)
 *   R = (ρ / A) · L   ⇒   Slope m = ΔR / ΔL = ρ / A   ⇒   ρ = m · A
 */

export type WireMaterialId = 'copper' | 'constantan' | 'nichrome';

export interface WireMaterialSpec {
  id: WireMaterialId;
  label: string;
  shortLabel: string;
  /** Standard resistivity ρ₀ in Ω·m (NEVER display before 3 distinct readings unlock) */
  standardRhoOhmM: number;
  /** True wire diameter in mm (measured via micrometer screw gauge) */
  trueDiameterMm: number;
  /** Suggested starting resistance box setting S in Ω for mid-scale null point */
  defaultResistanceBoxOhm: number;
  /** Subtle metallic wire color for SVG apparatus */
  wireHex: string;
  /** Short physical description without leaking ρ₀ */
  gaugeNote: string;
}

export const WIRE_MATERIALS: Record<WireMaterialId, WireMaterialSpec> = {
  copper: {
    id: 'copper',
    label: 'Copper Wire',
    shortLabel: 'Copper',
    standardRhoOhmM: 1.68e-8,
    trueDiameterMm: 0.20,
    defaultResistanceBoxOhm: 0.5,
    wireHex: '#ea580c',
    gaugeNote: 'Fine bare copper strand (36 SWG)',
  },
  constantan: {
    id: 'constantan',
    label: 'Constantan Wire',
    shortLabel: 'Constantan',
    standardRhoOhmM: 4.90e-7,
    trueDiameterMm: 0.46,
    defaultResistanceBoxOhm: 2.0,
    wireHex: '#d97706',
    gaugeNote: 'Uniform Cu–Ni alloy wire (26 SWG)',
  },
  nichrome: {
    id: 'nichrome',
    label: 'Nichrome Wire',
    shortLabel: 'Nichrome',
    standardRhoOhmM: 1.10e-6,
    trueDiameterMm: 0.56,
    defaultResistanceBoxOhm: 5.0,
    wireHex: '#94a3b8',
    gaugeNote: 'Resistance alloy wire (24 SWG)',
  },
};

export const WIRE_MATERIAL_LIST: WireMaterialSpec[] = [
  WIRE_MATERIALS.copper,
  WIRE_MATERIALS.constantan,
  WIRE_MATERIALS.nichrome,
];

/** Selectable test wire lengths L in cm (0.40 m to 1.20 m) */
export const WIRE_LENGTH_OPTIONS_CM = [40, 60, 80, 100, 120] as const;

/** Selectable known resistance box values S in Ω */
export const RESISTANCE_BOX_OPTIONS_OHM = [0.2, 0.5, 1.0, 2.0, 5.0, 10.0] as const;

/** Screw gauge least count (pitch 0.5 mm / 50 divisions = 0.01 mm) */
export const SCREW_GAUGE_PITCH_MM = 0.5;
export const SCREW_GAUGE_DIVISIONS = 50;
export const SCREW_GAUGE_LC_MM = 0.01;

/** Minimum distinct wire length readings required to unlock slope & ρ result */
export const MIN_READINGS_FOR_SPECIFIC_RESISTANCE = 3;

/** Balance tolerance around exact null point (cm) */
export const BRIDGE_NULL_TOLERANCE_CM = 0.35;

/** Disclosed small measurement scatter */
export const BRIDGE_BALANCE_NOISE_CM = 0.15;
export const SCREW_GAUGE_NOISE_MM = 0.005;

export interface ScrewGaugeMeasurement {
  materialId: WireMaterialId;
  /** Three perpendicular micrometer diameter readings along the wire (mm) */
  readingsMm: [number, number, number];
  /** Mean pitch scale reading (mm) */
  psrMm: number;
  /** Mean circular scale divisions */
  csrDiv: number;
  /** Mean diameter d (mm) */
  meanDiameterMm: number;
  /** Cross-sectional area A = π d² / 4 (m²) */
  areaM2: number;
}

export interface SpecificResistanceBridgeState {
  materialId: WireMaterialId;
  lengthCm: number;
  lengthM: number;
  knownSOhm: number;
  jockeyCm: number;
  keyClosed: boolean;
  /** Exact physical wire resistance R_true = ρ₀ L / A_true (internal physics only) */
  trueResistanceOhm: number;
  /** Exact null balance length ℓ_null in cm (0–100) */
  trueBalanceCm: number;
  /** Signed galvanometer needle deflection (-30 to +30 divisions; 0 at null or open key) */
  galvanometerDiv: number;
  /** True when key is closed and jockey is within null tolerance */
  isBalanced: boolean;
  /** True when balance/jockey is outside the recommended 20–80 cm central bridge span */
  inEndErrorZone: boolean;
}

export interface SpecificResistanceReading {
  id: string;
  index: number;
  materialId: WireMaterialId;
  lengthCm: number;
  lengthM: number;
  diameterMm: number;
  areaM2: number;
  knownSOhm: number;
  balanceCm: number;
  complementaryCm: number;
  /** Measured wire resistance R = S · ℓ / (100 − ℓ) in Ω */
  resistanceOhm: number;
  /** Single-reading resistivity ρ_i = R · A / L in Ω·m */
  resistivityOhmM: number;
}

export interface SpecificResistanceValidation {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export interface SpecificResistanceSummary {
  count: number;
  distinctCount: number;
  materialId: WireMaterialId | null;
  meanDiameterMm: number | null;
  meanAreaM2: number | null;
  meanRhoOhmM: number | null;
  /** Zero-intercept least-squares slope of R (Ω) vs L (m): m = Σ(L·R)/Σ(L²) */
  slopeRPerM: number | null;
  /** Resistivity determined from graph slope: ρ = m · A (Ω·m) */
  rhoFromSlopeOhmM: number | null;
  /** Coefficient of determination R² of the zero-intercept line */
  rSquared: number | null;
  standardRhoOhmM: number | null;
  percentErrorSlope: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Computes circular wire cross-sectional area A = π d² / 4 in m² from diameter in mm. */
export function calculateCrossSectionAreaM2(diameterMm: number): number {
  const dMeters = diameterMm / 1000;
  return (Math.PI * dMeters * dMeters) / 4;
}

/**
 * Simulates measuring wire diameter at 3 perpendicular positions with a
 * 0.01 mm least-count micrometer screw gauge.
 */
export function measureWireDiameter(
  materialId: WireMaterialId,
  rng: () => number = Math.random
): ScrewGaugeMeasurement {
  const spec = WIRE_MATERIALS[materialId];
  const sample = () => {
    const jitter = (rng() * 2 - 1) * SCREW_GAUGE_NOISE_MM;
    // Quantize cleanly to 0.01 mm screw gauge least count
    return roundTo(Math.max(0.05, Math.round((spec.trueDiameterMm + jitter) * 100) / 100), 2);
  };
  const d1 = sample();
  const d2 = sample();
  const d3 = sample();
  const meanDiameterMm = roundTo((d1 + d2 + d3) / 3, 3);
  const psrMm = Math.floor(meanDiameterMm / SCREW_GAUGE_PITCH_MM) * SCREW_GAUGE_PITCH_MM;
  const csrDiv = roundTo((meanDiameterMm - psrMm) / SCREW_GAUGE_LC_MM, 1);
  const areaM2 = calculateCrossSectionAreaM2(meanDiameterMm);

  return {
    materialId,
    readingsMm: [d1, d2, d3],
    psrMm: roundTo(psrMm, 1),
    csrDiv,
    meanDiameterMm,
    areaM2,
  };
}

/**
 * Evaluates live Meter Bridge state for the chosen wire material, wire length,
 * known resistance box S, jockey position, and battery plug key.
 */
export function evaluateBridgeState(
  materialId: WireMaterialId,
  lengthCm: number,
  knownSOhm: number,
  jockeyCm: number,
  keyClosed: boolean
): SpecificResistanceBridgeState {
  const spec = WIRE_MATERIALS[materialId];
  const lengthM = lengthCm / 100;
  const trueAreaM2 = calculateCrossSectionAreaM2(spec.trueDiameterMm);
  const trueResistanceOhm = (spec.standardRhoOhmM * lengthM) / trueAreaM2;

  const trueBalanceCm = clamp(
    (100 * trueResistanceOhm) / (trueResistanceOhm + knownSOhm),
    2,
    98
  );

  let galvanometerDiv = 0;
  if (keyClosed) {
    const deltaCm = jockeyCm - trueBalanceCm;
    // Smooth sensitive center-zero galvanometer response (-30 to +30 div)
    galvanometerDiv = roundTo(clamp(deltaCm * 1.6, -30, 30), 1);
    if (Math.abs(deltaCm) <= 0.05) {
      galvanometerDiv = 0;
    }
  }

  const isBalanced =
    keyClosed && Math.abs(jockeyCm - trueBalanceCm) <= BRIDGE_NULL_TOLERANCE_CM;
  const inEndErrorZone = jockeyCm < 15 || jockeyCm > 85;

  return {
    materialId,
    lengthCm,
    lengthM,
    knownSOhm,
    jockeyCm: roundTo(jockeyCm, 1),
    keyClosed,
    trueResistanceOhm,
    trueBalanceCm: roundTo(trueBalanceCm, 2),
    galvanometerDiv,
    isBalanced,
    inEndErrorZone,
  };
}

export function makeSpecificResistanceSettingKey(
  materialId: WireMaterialId,
  lengthCm: number
): string {
  return `${materialId}|${Math.round(lengthCm)}`;
}

/**
 * Validates whether the current bridge reading can be recorded.
 * - Refuses open battery key.
 * - Refuses if wire diameter has not yet been measured with the screw gauge.
 * - Refuses if galvanometer is not at null balance.
 * - Refuses mixing different wire materials in the same observation table.
 * - Refuses duplicate readings at the same wire length L.
 */
export function validateSpecificResistanceReading(
  state: SpecificResistanceBridgeState,
  diameterMeasurement: ScrewGaugeMeasurement | null,
  existingReadings: SpecificResistanceReading[]
): SpecificResistanceValidation {
  if (!state.keyClosed) {
    return {
      allowed: false,
      warning:
        'Battery plug key is open (no bridge current). Close the plug key first, then slide the jockey to find the null point.',
      isDuplicate: false,
    };
  }

  if (!diameterMeasurement || diameterMeasurement.materialId !== state.materialId) {
    return {
      allowed: false,
      warning: `Wire diameter d has not been measured yet for ${WIRE_MATERIALS[state.materialId].label}. Use the Screw Gauge control above to measure d before recording a bridge reading.`,
      isDuplicate: false,
    };
  }

  if (!state.isBalanced) {
    const hint =
      state.jockeyCm < state.trueBalanceCm
        ? 'slide the jockey to the right (higher cm)'
        : 'slide the jockey to the left (lower cm)';
    return {
      allowed: false,
      warning: `Galvanometer is not at null (G = ${state.galvanometerDiv >= 0 ? '+' : ''}${state.galvanometerDiv.toFixed(1)} div). To reach zero deflection, ${hint} until G reads 0.0 div.`,
      isDuplicate: false,
    };
  }

  if (
    existingReadings.length > 0 &&
    existingReadings[0].materialId !== state.materialId
  ) {
    const activeName = WIRE_MATERIALS[existingReadings[0].materialId].label;
    return {
      allowed: false,
      warning: `Table already contains readings for ${activeName}. Clear the observation table first before recording readings for ${WIRE_MATERIALS[state.materialId].label}.`,
      isDuplicate: false,
    };
  }

  const key = makeSpecificResistanceSettingKey(state.materialId, state.lengthCm);
  const isDuplicate = existingReadings.some(
    (r) => makeSpecificResistanceSettingKey(r.materialId, r.lengthCm) === key
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: A reading for ${WIRE_MATERIALS[state.materialId].shortLabel} at L = ${state.lengthCm} cm is already recorded. Choose a different wire length L before adding another reading.`,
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
 * Creates a recorded reading with realistic ±0.15 cm balance-point scatter,
 * calculating R = S · ℓ / (100 − ℓ) and ρ = R · A / L.
 */
export function createSpecificResistanceReading(
  id: string,
  index: number,
  state: SpecificResistanceBridgeState,
  diameterMeasurement: ScrewGaugeMeasurement,
  rng: () => number = Math.random
): SpecificResistanceReading {
  const jitter = (rng() * 2 - 1) * BRIDGE_BALANCE_NOISE_CM;
  const balanceCm = roundTo(clamp(state.trueBalanceCm + jitter, 5, 95), 1);
  const complementaryCm = roundTo(100 - balanceCm, 1);
  const resistanceOhm = roundTo(
    (state.knownSOhm * balanceCm) / Math.max(0.1, complementaryCm),
    3
  );
  const resistivityOhmM =
    (resistanceOhm * diameterMeasurement.areaM2) / state.lengthM;

  return {
    id,
    index,
    materialId: state.materialId,
    lengthCm: state.lengthCm,
    lengthM: state.lengthM,
    diameterMm: diameterMeasurement.meanDiameterMm,
    areaM2: diameterMeasurement.areaM2,
    knownSOhm: state.knownSOhm,
    balanceCm,
    complementaryCm,
    resistanceOhm,
    resistivityOhmM,
  };
}

/**
 * Aggregates readings by distinct wire length L, fits the zero-intercept
 * straight line R = m · L through the origin (0, 0), and computes resistivity
 * ρ = m · A and percentage error against the standard value.
 */
export function computeSpecificResistanceSummary(
  readings: SpecificResistanceReading[]
): SpecificResistanceSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      distinctCount: 0,
      materialId: null,
      meanDiameterMm: null,
      meanAreaM2: null,
      meanRhoOhmM: null,
      slopeRPerM: null,
      rhoFromSlopeOhmM: null,
      rSquared: null,
      standardRhoOhmM: null,
      percentErrorSlope: null,
    };
  }

  const materialId = readings[0].materialId;
  const sameMaterial = readings.filter((r) => r.materialId === materialId);

  // Group by distinct length so duplicate lengths never double-count
  const byLength = new Map<string, SpecificResistanceReading[]>();
  for (const r of sameMaterial) {
    const key = makeSpecificResistanceSettingKey(r.materialId, r.lengthCm);
    const list = byLength.get(key) ?? [];
    list.push(r);
    byLength.set(key, list);
  }

  const distinctPoints = Array.from(byLength.values()).map((grp) => ({
    lengthM: grp[0].lengthM,
    resistanceOhm:
      grp.reduce((a, r) => a + r.resistanceOhm, 0) / grp.length,
    diameterMm: grp.reduce((a, r) => a + r.diameterMm, 0) / grp.length,
    areaM2: grp.reduce((a, r) => a + r.areaM2, 0) / grp.length,
    resistivityOhmM:
      grp.reduce((a, r) => a + r.resistivityOhmM, 0) / grp.length,
  }));

  const n = distinctPoints.length;
  const meanDiameterMm = roundTo(
    distinctPoints.reduce((a, p) => a + p.diameterMm, 0) / n,
    3
  );
  const meanAreaM2 =
    distinctPoints.reduce((a, p) => a + p.areaM2, 0) / n;
  const meanRhoOhmM =
    distinctPoints.reduce((a, p) => a + p.resistivityOhmM, 0) / n;

  // Zero-intercept least-squares slope of R vs L: m = Σ(L · R) / Σ(L²)
  const sumLR = distinctPoints.reduce(
    (a, p) => a + p.lengthM * p.resistanceOhm,
    0
  );
  const sumL2 = distinctPoints.reduce(
    (a, p) => a + p.lengthM * p.lengthM,
    0
  );
  const slopeRPerM = sumL2 > 0 ? roundTo(sumLR / sumL2, 4) : null;

  // R² goodness of fit around mean R
  let rSquared: number | null = null;
  if (slopeRPerM !== null && n >= 2) {
    const meanR =
      distinctPoints.reduce((a, p) => a + p.resistanceOhm, 0) / n;
    const ssTot = distinctPoints.reduce(
      (a, p) => a + (p.resistanceOhm - meanR) ** 2,
      0
    );
    const ssRes = distinctPoints.reduce(
      (a, p) => a + (p.resistanceOhm - slopeRPerM * p.lengthM) ** 2,
      0
    );
    rSquared = ssTot > 1e-12 ? roundTo(clamp(1 - ssRes / ssTot, 0, 1), 4) : 1;
  }

  const rhoFromSlopeOhmM =
    slopeRPerM !== null ? slopeRPerM * meanAreaM2 : null;
  const standardRhoOhmM = WIRE_MATERIALS[materialId].standardRhoOhmM;
  const percentErrorSlope =
    rhoFromSlopeOhmM !== null
      ? roundTo(
          (Math.abs(rhoFromSlopeOhmM - standardRhoOhmM) / standardRhoOhmM) * 100,
          2
        )
      : null;

  return {
    count: readings.length,
    distinctCount: n,
    materialId,
    meanDiameterMm,
    meanAreaM2,
    meanRhoOhmM,
    slopeRPerM,
    rhoFromSlopeOhmM,
    rSquared,
    standardRhoOhmM,
    percentErrorSlope,
  };
}

export function isSpecificResistanceUnlocked(
  summary: SpecificResistanceSummary
): boolean {
  return (
    summary.distinctCount >= MIN_READINGS_FOR_SPECIFIC_RESISTANCE &&
    summary.slopeRPerM !== null &&
    summary.rhoFromSlopeOhmM !== null
  );
}

/**
 * Formats a resistivity or tiny area value in clean scientific notation,
 * e.g. 1.68 × 10⁻⁸ Ω·m or 3.14 × 10⁻⁸ m².
 */
export function formatSci(value: number, unit: string, sigDigits = 2): string {
  if (!Number.isFinite(value) || value === 0) return `0 ${unit}`;
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const mantissa = value / Math.pow(10, exp);
  const superMap: Record<string, string> = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  };
  const expStr = String(exp)
    .split('')
    .map((ch) => superMap[ch] ?? ch)
    .join('');
  return `${mantissa.toFixed(sigDigits)} × 10${expStr} ${unit}`;
}
