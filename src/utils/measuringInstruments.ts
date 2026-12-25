export type InstrumentTabId =
  | 'slide-calipers'
  | 'screw-gauge'
  | 'spherometer'
  | 'avo-meter';

export type ZeroErrorMode = 'none' | 'positive' | 'negative';

export interface MeasuringPracticeReading {
  id: string;
  index: number;
  instrumentTab: InstrumentTabId;
  instrumentLabel: string;
  objectLabel: string;
  readingText: string;
  trueValueText: string;
  readingValue: number;
  trueValue: number;
  unit: string;
  absError: number;
  pctError: number;
  isCorrect: boolean;
}

export interface MeasuringSummary {
  count: number;
  correctCount: number;
  averageAbsError: number | null;
  averagePctError: number | null;
  accuracyPct: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// ============================================================================
// 1. SLIDE CALIPERS (Vernier Calipers) — VC = 0.01 cm (0.1 mm)
// ============================================================================

export const VERNIER_MSD_CM = 0.1;
export const VERNIER_DIVISIONS = 10;
export const VERNIER_CONSTANT_CM = VERNIER_MSD_CM / VERNIER_DIVISIONS; // 0.01 cm

export type CalipersObjectId = 'coin' | 'ball' | 'cylinder' | 'block';

export interface CalipersObjectSpec {
  id: CalipersObjectId;
  englishName: string;
  banglaName: string;
  trueSizeCm: number;
}

export const CALIPERS_OBJECTS: CalipersObjectSpec[] = [
  { id: 'coin', englishName: 'Coin', banglaName: 'Coin', trueSizeCm: 2.46 },
  { id: 'ball', englishName: 'Steel Ball', banglaName: 'Steel Ball', trueSizeCm: 1.64 },
  { id: 'cylinder', englishName: 'Cylinder', banglaName: 'Cylinder', trueSizeCm: 3.28 },
  { id: 'block', englishName: 'Rectangular Block', banglaName: 'Rectangular Block', trueSizeCm: 4.73 },
];

export const CALIPERS_ZERO_ERROR_CM: Record<ZeroErrorMode, number> = {
  none: 0,
  positive: 0.03,
  negative: -0.02,
};

export interface CalipersReadingBreakdown {
  /** Exact jaw position shown on the scale (cm) */
  observedCm: number;
  /** Main scale reading just left of vernier zero (cm) */
  msrCm: number;
  /** Coinciding vernier division (0–9) */
  vsrDiv: number;
  /** Uncorrected total reading MSR + VC × VSR (cm) */
  totalReadingCm: number;
  /** Zero error applied (cm) */
  zeroErrorCm: number;
  /** Corrected reading = total − zeroError (cm) */
  correctedCm: number;
  /** Vernier zero-error division count (with sign) */
  zeroErrorDiv: number;
}

/**
 * Computes exact Vernier reading breakdown using integer hundredths of cm
 * so displayed scale ticks and calculated numbers always agree identically.
 */
export function computeCalipersReading(
  jawCm: number,
  zeroErrorMode: ZeroErrorMode
): CalipersReadingBreakdown {
  const zeroErrorCm = CALIPERS_ZERO_ERROR_CM[zeroErrorMode];
  const zeroErrorDiv = Math.round(zeroErrorCm / VERNIER_CONSTANT_CM);
  const clampedHundredths = clamp(Math.round(jawCm * 100), 0, 600);
  const msrTenths = Math.floor(clampedHundredths / 10);
  const vsrDiv = clampedHundredths % 10;
  const msrCm = roundTo(msrTenths / 10, 2);
  const totalReadingCm = roundTo(clampedHundredths / 100, 2);
  const correctedCm = roundTo(totalReadingCm - zeroErrorCm, 2);

  return {
    observedCm: totalReadingCm,
    msrCm,
    vsrDiv,
    totalReadingCm,
    zeroErrorCm,
    correctedCm,
    zeroErrorDiv,
  };
}

/** Computes the observed jaw position that corresponds to a true object size under zero error. */
export function calipersObservedForObject(
  trueSizeCm: number,
  zeroErrorMode: ZeroErrorMode
): number {
  return roundTo(clamp(trueSizeCm + CALIPERS_ZERO_ERROR_CM[zeroErrorMode], 0, 6.0), 2);
}

export function generateCalipersPractice(rng: () => number = Math.random): {
  trueSizeCm: number;
  objectLabel: string;
} {
  const pick = CALIPERS_OBJECTS[Math.floor(rng() * CALIPERS_OBJECTS.length)];
  const offsetHundredths = Math.floor(rng() * 140) - 40; // -0.40 .. +0.99 cm variation
  const trueSizeCm = roundTo(clamp(pick.trueSizeCm + offsetHundredths / 100, 0.85, 5.45), 2);
  return {
    trueSizeCm,
    objectLabel: pick.englishName,
  };
}

// ============================================================================
// 2. SCREW GAUGE (Micrometer) — Pitch = 0.5 mm, 50 div => LC = 0.01 mm
// ============================================================================

export const SCREW_PITCH_MM = 0.5;
export const SCREW_THIMBLE_DIVS = 50;
export const SCREW_LC_MM = SCREW_PITCH_MM / SCREW_THIMBLE_DIVS; // 0.01 mm

export type ScrewObjectId = 'thin-wire' | 'copper-wire' | 'glass-slide' | 'metal-sheet';

export interface ScrewObjectSpec {
  id: ScrewObjectId;
  englishName: string;
  banglaName: string;
  trueThicknessMm: number;
}

export const SCREW_OBJECTS: ScrewObjectSpec[] = [
  { id: 'thin-wire', englishName: 'Thin Wire', banglaName: 'Thin Wire', trueThicknessMm: 0.64 },
  { id: 'copper-wire', englishName: 'Copper Wire', banglaName: 'Copper Wire', trueThicknessMm: 1.28 },
  { id: 'glass-slide', englishName: 'Glass Slide', banglaName: 'Glass Slide', trueThicknessMm: 1.15 },
  { id: 'metal-sheet', englishName: 'Metal Sheet', banglaName: 'Metal Sheet', trueThicknessMm: 2.37 },
];

export const SCREW_ZERO_ERROR_MM: Record<ZeroErrorMode, number> = {
  none: 0,
  positive: 0.04,
  negative: -0.03,
};

export interface ScrewGaugeBreakdown {
  observedMm: number;
  sleeveReadingMm: number;
  thimbleDiv: number;
  totalReadingMm: number;
  zeroErrorMm: number;
  zeroErrorDiv: number;
  correctedMm: number;
}

export function computeScrewGaugeReading(
  positionMm: number,
  zeroErrorMode: ZeroErrorMode
): ScrewGaugeBreakdown {
  const zeroErrorMm = SCREW_ZERO_ERROR_MM[zeroErrorMode];
  const zeroErrorDiv = Math.round(zeroErrorMm / SCREW_LC_MM);
  const clampedHundredths = clamp(Math.round(positionMm * 100), 0, 500);
  const halfMmSteps = Math.floor(clampedHundredths / 50);
  const thimbleDiv = clampedHundredths % 50;
  const sleeveReadingMm = roundTo(halfMmSteps * 0.5, 2);
  const totalReadingMm = roundTo(clampedHundredths / 100, 2);
  const correctedMm = roundTo(totalReadingMm - zeroErrorMm, 2);

  return {
    observedMm: totalReadingMm,
    sleeveReadingMm,
    thimbleDiv,
    totalReadingMm,
    zeroErrorMm,
    zeroErrorDiv,
    correctedMm,
  };
}

export function screwObservedForObject(
  trueThicknessMm: number,
  zeroErrorMode: ZeroErrorMode
): number {
  return roundTo(clamp(trueThicknessMm + SCREW_ZERO_ERROR_MM[zeroErrorMode], 0, 5.0), 2);
}

export function generateScrewPractice(rng: () => number = Math.random): {
  trueThicknessMm: number;
  objectLabel: string;
} {
  const pick = SCREW_OBJECTS[Math.floor(rng() * SCREW_OBJECTS.length)];
  const delta = Math.floor(rng() * 140) - 35;
  const trueThicknessMm = roundTo(clamp(pick.trueThicknessMm + delta / 100, 0.32, 4.45), 2);
  return {
    trueThicknessMm,
    objectLabel: pick.englishName,
  };
}

// ============================================================================
// 3. SPHEROMETER — Pitch = 1.0 mm, 100 div => LC = 0.01 mm
// Formula: R = d²/(6h) + h/2   (with d, h, R all in cm)
// ============================================================================

export const SPHEROMETER_PITCH_MM = 1.0;
export const SPHEROMETER_CIRCULAR_DIVS = 100;
export const SPHEROMETER_LC_MM = SPHEROMETER_PITCH_MM / SPHEROMETER_CIRCULAR_DIVS; // 0.01 mm

export type SpherometerSurfaceId = 'flat' | 'convex-lens' | 'watch-glass' | 'concave-mirror';

export interface SpherometerSurfaceSpec {
  id: SpherometerSurfaceId;
  englishName: string;
  banglaName: string;
  /** True radius of curvature in cm; Infinity for flat glass plate */
  radiusCm: number | null;
}

export const SPHEROMETER_SURFACES: SpherometerSurfaceSpec[] = [
  { id: 'flat', englishName: 'Flat Glass Plate', banglaName: 'Flat Glass Plate', radiusCm: null },
  { id: 'convex-lens', englishName: 'Convex Lens', banglaName: 'Convex Lens', radiusCm: 20.0 },
  { id: 'watch-glass', englishName: 'Watch Glass', banglaName: 'Watch Glass', radiusCm: 12.5 },
  { id: 'concave-mirror', englishName: 'Concave Mirror', banglaName: 'Concave Mirror', radiusCm: 30.0 },
];

/** Calculates exact sagitta height h (in cm) for a spherical surface of radius R and leg side d (cm). */
export function calculateSagittaCm(radiusCm: number, legSideDCm: number): number {
  const inside = radiusCm * radiusCm - (legSideDCm * legSideDCm) / 3;
  if (inside <= 0) return 0;
  return radiusCm - Math.sqrt(inside);
}

/** Exact spherometer formula: R = d² / (6h) + h / 2  (d, h in cm -> R in cm). */
export function calculateRadiusOfCurvatureCm(legSideDCm: number, sagittaHCm: number): number | null {
  if (sagittaHCm <= 0.0001 || legSideDCm <= 0) return null;
  return (legSideDCm * legSideDCm) / (6 * sagittaHCm) + sagittaHCm / 2;
}

export interface SpherometerBreakdown {
  legSideDCm: number;
  hMm: number;
  hCm: number;
  mainScaleMm: number;
  circularDiv: number;
  radiusCm: number | null;
}

export function computeSpherometerReading(
  legSideDCm: number,
  hMm: number
): SpherometerBreakdown {
  const safeD = clamp(legSideDCm, 3.0, 6.0);
  const clampedHundredthsMm = clamp(Math.round(hMm * 100), 0, 500); // 0.00 to 5.00 mm
  const mainScaleMm = Math.floor(clampedHundredthsMm / 100);
  const circularDiv = clampedHundredthsMm % 100;
  const exactHMm = clampedHundredthsMm / 100;
  const hCm = exactHMm / 10;
  const radiusCm = calculateRadiusOfCurvatureCm(safeD, hCm);

  return {
    legSideDCm: roundTo(safeD, 1),
    hMm: roundTo(exactHMm, 2),
    hCm: roundTo(hCm, 4),
    mainScaleMm,
    circularDiv,
    radiusCm: radiusCm !== null ? roundTo(radiusCm, 2) : null,
  };
}

export function generateSpherometerPractice(rng: () => number = Math.random): {
  legSideDCm: number;
  hMm: number;
  trueRadiusCm: number;
  objectLabel: string;
} {
  const dOptions = [3.5, 4.0, 4.5, 5.0];
  const d = dOptions[Math.floor(rng() * dOptions.length)];
  const rOptions = [10.0, 12.5, 15.0, 18.0, 20.0, 25.0, 30.0];
  const rTarget = rOptions[Math.floor(rng() * rOptions.length)];
  const hMm = roundTo(calculateSagittaCm(rTarget, d) * 10, 2);
  const exactR = calculateRadiusOfCurvatureCm(d, hMm / 10) ?? rTarget;
  return {
    legSideDCm: d,
    hMm,
    trueRadiusCm: roundTo(exactR, 2),
    objectLabel: `Curved Surface (d=${d.toFixed(1)} cm, h=${hMm.toFixed(2)} mm)`,
  };
}

// ============================================================================
// 4. AVO METER (Analog Multimeter)
// ============================================================================

export type AvoMode = 'DCV' | 'ACV' | 'DCA' | 'OHM';

export const AVO_LINEAR_SCALE_DIVISIONS = 50;

export interface AvoRangeOption {
  id: string;
  label: string;
  maxValue: number; // full-scale value for V/A; multiplier for OHM
  unit: string;
  /** Least count per small dial division (linear 50-div arc for V/A; multiplier note for non-linear Ω arc) */
  leastCountLabel: string;
}

export const AVO_RANGES: Record<AvoMode, AvoRangeOption[]> = {
  DCV: [
    { id: '2.5V', label: '2.5 V', maxValue: 2.5, unit: 'V', leastCountLabel: '0.05 V/div' },
    { id: '10V', label: '10 V', maxValue: 10, unit: 'V', leastCountLabel: '0.2 V/div' },
    { id: '50V', label: '50 V', maxValue: 50, unit: 'V', leastCountLabel: '1 V/div' },
  ],
  ACV: [
    { id: '10V', label: '10 V', maxValue: 10, unit: 'V', leastCountLabel: '0.2 V/div' },
    { id: '50V', label: '50 V', maxValue: 50, unit: 'V', leastCountLabel: '1 V/div' },
    { id: '250V', label: '250 V', maxValue: 250, unit: 'V', leastCountLabel: '5 V/div' },
  ],
  DCA: [
    { id: '50mA', label: '50 mA', maxValue: 50, unit: 'mA', leastCountLabel: '1 mA/div' },
    { id: '250mA', label: '250 mA', maxValue: 250, unit: 'mA', leastCountLabel: '5 mA/div' },
    { id: '1A', label: '1 A', maxValue: 1000, unit: 'mA', leastCountLabel: '20 mA/div' },
  ],
  OHM: [
    { id: 'x1', label: '×1 Ω', maxValue: 1, unit: 'Ω', leastCountLabel: 'Non-linear (1 Ω/div mid)' },
    { id: 'x10', label: '×10 Ω', maxValue: 10, unit: 'Ω', leastCountLabel: 'Non-linear (10 Ω/div mid)' },
    { id: 'x100', label: '×100 Ω', maxValue: 100, unit: 'Ω', leastCountLabel: 'Non-linear (100 Ω/div mid)' },
  ],
};

/** Returns the matching selector mode and optimal starting range for a given AVO test circuit. */
export function getDefaultAvoSettingForCircuit(circuitId: AvoCircuitId): {
  mode: AvoMode;
  rangeId: string;
} {
  const circuit = AVO_CIRCUITS.find((c) => c.id === circuitId) ?? AVO_CIRCUITS[0];
  const mode = circuit.expectedMode;
  const ranges = AVO_RANGES[mode];
  if (mode === 'OHM') {
    const best =
      ranges.find((r) => {
        const scaled = circuit.trueValue / r.maxValue;
        return scaled >= 2 && scaled <= 100;
      }) ?? ranges[0];
    return { mode, rangeId: best.id };
  }
  const best =
    ranges.find((r) => circuit.trueValue <= r.maxValue && circuit.trueValue / r.maxValue >= 0.16) ??
    ranges[ranges.length - 1];
  return { mode, rangeId: best.id };
}

export type AvoCircuitId = 'battery-dc' | 'transformer-ac' | 'lamp-current' | 'resistor-47' | 'resistor-470';

export interface AvoCircuitSpec {
  id: AvoCircuitId;
  englishName: string;
  banglaName: string;
  expectedMode: AvoMode;
  trueValue: number; // V, V, mA, Ω, Ω
  unit: string;
  connectionType: 'parallel' | 'series' | 'isolated';
}

export const AVO_CIRCUITS: AvoCircuitSpec[] = [
  {
    id: 'battery-dc',
    englishName: 'DC Battery (6.0 V)',
    banglaName: 'DC Battery (6.0 V)',
    expectedMode: 'DCV',
    trueValue: 6.0,
    unit: 'V',
    connectionType: 'parallel',
  },
  {
    id: 'transformer-ac',
    englishName: 'AC Supply (12.0 V)',
    banglaName: 'AC Supply (12.0 V)',
    expectedMode: 'ACV',
    trueValue: 12.0,
    unit: 'V',
    connectionType: 'parallel',
  },
  {
    id: 'lamp-current',
    englishName: 'Lamp Circuit Current (180 mA)',
    banglaName: 'Lamp Circuit Current (180 mA)',
    expectedMode: 'DCA',
    trueValue: 180,
    unit: 'mA',
    connectionType: 'series',
  },
  {
    id: 'resistor-47',
    englishName: 'Resistor (47 Ω)',
    banglaName: 'Resistor (47 Ω)',
    expectedMode: 'OHM',
    trueValue: 47,
    unit: 'Ω',
    connectionType: 'isolated',
  },
  {
    id: 'resistor-470',
    englishName: 'Resistor (470 Ω)',
    banglaName: 'Resistor (470 Ω)',
    expectedMode: 'OHM',
    trueValue: 470,
    unit: 'Ω',
    connectionType: 'isolated',
  },
];

export type AvoWarningType =
  | 'none'
  | 'wrong-mode'
  | 'live-ohm-danger'
  | 'overload'
  | 'too-small';

export interface AvoMeterReading {
  needleFraction: number; // 0 = far left, 1 = far right
  warning: AvoWarningType;
  warningBangla: string | null;
  hasZeroError: boolean;
  zeroErrorNoticeBangla: string | null;
  displayedText: string;
  isOptimalRange: boolean;
  /** Pointer scale value before multiplier (useful for Ω readings) */
  scaleReading: number;
}

export interface AvoPracticeTarget {
  circuit: AvoCircuitSpec;
  promptHintBangla: string;
  toleranceAbs: number;
}

export function generateAvoPractice(rng: () => number = Math.random): AvoPracticeTarget {
  const pool: Array<{
    expectedMode: AvoMode;
    englishName: string;
    banglaName: string;
    unit: string;
    connectionType: 'parallel' | 'series' | 'isolated';
    values: number[];
    toleranceAbs: number;
    promptHintBangla: string;
  }> = [
    {
      expectedMode: 'DCV',
      englishName: 'Unknown DC Source',
      banglaName: 'Unknown DC Source',
      unit: 'V',
      connectionType: 'parallel',
      values: [3.5, 4.8, 6.4, 7.5, 8.2],
      toleranceAbs: 0.35,
      promptHintBangla: 'Select a suitable DCV range and read the voltage (V) from the pointer position.',
    },
    {
      expectedMode: 'ACV',
      englishName: 'Unknown AC Supply',
      banglaName: 'Unknown AC Supply',
      unit: 'V',
      connectionType: 'parallel',
      values: [8.0, 14.0, 22.0, 32.0, 40.0],
      toleranceAbs: 1.5,
      promptHintBangla: 'Select a suitable ACV range and read the voltage (V) from the pointer position.',
    },
    {
      expectedMode: 'DCA',
      englishName: 'Unknown DC Current',
      banglaName: 'Unknown DC Current',
      unit: 'mA',
      connectionType: 'series',
      values: [35, 90, 140, 175, 210],
      toleranceAbs: 10,
      promptHintBangla: 'Select a suitable DCA range and read the current (mA) from the pointer position.',
    },
    {
      expectedMode: 'OHM',
      englishName: 'Unknown Resistor',
      banglaName: 'Unknown Resistor',
      unit: 'Ω',
      connectionType: 'isolated',
      values: [15, 25, 47, 120, 220, 330, 470, 680],
      toleranceAbs: 15,
      promptHintBangla: 'Select a suitable Ω multiplier (x1, x10, x100), read the top Ω scale, and multiply.',
    },
  ];
  const pick = pool[Math.floor(rng() * pool.length)];
  const val = pick.values[Math.floor(rng() * pick.values.length)];
  const toleranceAbs =
    pick.expectedMode === 'OHM' ? Math.max(2, roundTo(val * 0.08, 1)) : pick.toleranceAbs;

  return {
    circuit: {
      id: 'battery-dc',
      englishName: `${pick.englishName} (?)`,
      banglaName: `${pick.englishName} (?)`,
      expectedMode: pick.expectedMode,
      trueValue: val,
      unit: pick.unit,
      connectionType: pick.connectionType,
    },
    promptHintBangla: pick.promptHintBangla,
    toleranceAbs,
  };
}

/**
 * Maps a positive resistance reading onto a realistic analog ohmmeter scale:
 *   ∞ on far left (0.0), center = 20 on base ×1 scale (0.5), 0 Ω on far right (1.0).
 */
export const OHM_HALF_SCALE = 20;

export function resistanceToOhmFraction(resistanceOhm: number, multiplier: number): number {
  const scaled = resistanceOhm / Math.max(1, multiplier);
  if (!Number.isFinite(scaled)) return 0;
  if (scaled <= 0) return 1;
  return clamp(OHM_HALF_SCALE / (OHM_HALF_SCALE + scaled), 0.005, 1.0);
}

/** Inverse of resistanceToOhmFraction: converts dial fraction back to scaled ohm reading. */
export function ohmFractionToScaledResistance(fraction: number): number {
  const f = clamp(fraction, 0.005, 0.999);
  return OHM_HALF_SCALE * ((1 - f) / f);
}

export function computeAvoReading(
  mode: AvoMode,
  rangeId: string,
  circuitId: AvoCircuitId,
  circuitLiveForOhm: boolean = false,
  zeroAdjusted: boolean = true,
  overrideCircuit?: AvoCircuitSpec
): AvoMeterReading {
  const circuit =
    overrideCircuit ?? AVO_CIRCUITS.find((c) => c.id === circuitId) ?? AVO_CIRCUITS[0];
  const ranges = AVO_RANGES[mode];
  const range = ranges.find((r) => r.id === rangeId) ?? ranges[0];
  const hasZeroError = !zeroAdjusted;
  const zeroDrift = zeroAdjusted ? 0 : 0.02; // Small realistic 2% full-scale zero offset
  const zeroErrorNoticeBangla = hasZeroError
    ? 'Zero Error is active (~2% scale offset). Turn Zero Adjust ON for an accurate reading.'
    : null;

  if (mode === 'OHM' && circuitLiveForOhm) {
    return {
      needleFraction: 1,
      warning: 'live-ohm-danger',
      warningBangla: 'Danger! Never measure Resistance (Ω) on a live powered circuit. This can permanently damage the AVO meter.',
      hasZeroError,
      zeroErrorNoticeBangla,
      displayedText: 'DANGER',
      isOptimalRange: false,
      scaleReading: 0,
    };
  }

  if (mode !== circuit.expectedMode) {
    return {
      needleFraction: mode === 'OHM' ? 0.01 : 0.02,
      warning: 'wrong-mode',
      warningBangla: `Wrong mode selected. Switch the meter to ${circuit.expectedMode} mode for this circuit.`,
      hasZeroError,
      zeroErrorNoticeBangla,
      displayedText: '—',
      isOptimalRange: false,
      scaleReading: 0,
    };
  }

  if (mode === 'OHM') {
    const mult = range.maxValue;
    const baseScale = circuit.trueValue / mult;
    const exactFrac = resistanceToOhmFraction(circuit.trueValue, mult);
    const frac = clamp(exactFrac - zeroDrift, 0.005, 1.0);
    const apparentScaled = zeroAdjusted
      ? baseScale
      : ohmFractionToScaledResistance(frac);
    const apparentOhm = roundTo(apparentScaled * mult, mult >= 10 ? 0 : 1);

    if (baseScale > 200) {
      return {
        needleFraction: frac,
        warning: 'too-small',
        warningBangla: 'Multiplier is too small (pointer crowded near infinity). Select a higher multiplier such as x10 or x100.',
        hasZeroError,
        zeroErrorNoticeBangla,
        displayedText: `${apparentOhm} Ω`,
        isOptimalRange: false,
        scaleReading: roundTo(apparentScaled, 1),
      };
    }
    if (baseScale < 2) {
      return {
        needleFraction: frac,
        warning: 'too-small',
        warningBangla: 'Multiplier is too high (pointer crowded near 0). Choose a lower multiplier so the pointer stays near the middle.',
        hasZeroError,
        zeroErrorNoticeBangla,
        displayedText: `${apparentOhm} Ω`,
        isOptimalRange: false,
        scaleReading: roundTo(apparentScaled, 2),
      };
    }
    return {
      needleFraction: frac,
      warning: 'none',
      warningBangla: null,
      hasZeroError,
      zeroErrorNoticeBangla,
      displayedText: `${apparentOhm} Ω`,
      isOptimalRange: !hasZeroError,
      scaleReading: roundTo(apparentScaled, 1),
    };
  }

  // Linear V or mA scales
  const ratio = circuit.trueValue / range.maxValue;
  const displayedVal = roundTo(circuit.trueValue + (zeroAdjusted ? 0 : range.maxValue * zeroDrift), 2);
  if (ratio > 1) {
    return {
      needleFraction: 1,
      warning: 'overload',
      warningBangla: `Overload! The value (${overrideCircuit ? 'source value' : `${circuit.trueValue} ${circuit.unit}`}) exceeds the ${range.label} range. Choose a higher range.`,
      hasZeroError,
      zeroErrorNoticeBangla,
      displayedText: 'OVERLOAD',
      isOptimalRange: false,
      scaleReading: range.maxValue,
    };
  }
  if (ratio < 0.16) {
    return {
      needleFraction: clamp(ratio + zeroDrift, 0.01, 1),
      warning: 'too-small',
      warningBangla: 'Range is too large and deflection is very small. Choose a lower range for a more accurate reading.',
      hasZeroError,
      zeroErrorNoticeBangla,
      displayedText: `${displayedVal} ${circuit.unit}`,
      isOptimalRange: false,
      scaleReading: displayedVal,
    };
  }

  return {
    needleFraction: clamp(ratio + zeroDrift, 0.01, 1),
    warning: 'none',
    warningBangla: null,
    hasZeroError,
    zeroErrorNoticeBangla,
    displayedText: `${displayedVal} ${circuit.unit}`,
    isOptimalRange: !hasZeroError,
    scaleReading: displayedVal,
  };
}

// ============================================================================
// PRACTICE CHECK & SUMMARY HELPERS
// ============================================================================

export interface PracticeCheckResult {
  isCorrect: boolean;
  enteredValue: number;
  absError: number;
  pctError: number;
  explanationBangla: string;
}

export function checkPracticeAnswer(
  rawInput: string,
  trueValue: number,
  toleranceAbs: number,
  unit: string,
  formulaHintBangla: string
): PracticeCheckResult | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  const entered = Number(trimmed);
  if (!Number.isFinite(entered)) return null;

  const absError = roundTo(Math.abs(entered - trueValue), 3);
  const pctError = trueValue > 0 ? roundTo((absError / trueValue) * 100, 2) : 0;
  const isCorrect = absError <= toleranceAbs + 1e-9;

  const explanationBangla = isCorrect
    ? `Correct! Your value is ${entered} ${unit} (true value ${trueValue.toFixed(2)} ${unit}, error ${absError.toFixed(2)} ${unit}).`
    : `Not quite right — your value is ${entered} ${unit}, while the true value is ${trueValue.toFixed(2)} ${unit} (difference ${absError.toFixed(2)} ${unit}). ${formulaHintBangla}`;

  return {
    isCorrect,
    enteredValue: entered,
    absError,
    pctError,
    explanationBangla,
  };
}

export function computeMeasuringSummary(
  readings: MeasuringPracticeReading[]
): MeasuringSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      correctCount: 0,
      averageAbsError: null,
      averagePctError: null,
      accuracyPct: null,
    };
  }
  const correctCount = readings.filter((r) => r.isCorrect).length;
  const sumAbs = readings.reduce((acc, r) => acc + r.absError, 0);
  const sumPct = readings.reduce((acc, r) => acc + r.pctError, 0);
  return {
    count: readings.length,
    correctCount,
    averageAbsError: roundTo(sumAbs / readings.length, 3),
    averagePctError: roundTo(sumPct / readings.length, 2),
    accuracyPct: roundTo((correctCount / readings.length) * 100, 1),
  };
}
