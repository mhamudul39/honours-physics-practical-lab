export type BeamMaterialId = 'steel' | 'brass' | 'wood';

export type MeasuringInstrumentType = 'microscope' | 'spherometer';

export type BendingLoadCycle = 'loading' | 'unloading';

export interface BeamMaterialSpec {
  id: BeamMaterialId;
  name: string;
  /** Standard Young's modulus Y₀ in Pascals (Pa) — hidden from student until result is unlocked */
  trueYPa: number;
  /** Safe lab elastic bending stress limit in Pa */
  safeStressPa: number;
  /** Recommended default beam thickness d in cm */
  defaultThicknessCm: number;
  /** Default load increment step in kg */
  loadStepKg: number;
  /** Maximum slider load in kg (allows intentionally testing elastic limit warning) */
  maxLoadKg: number;
  /** Beam fill gradient colors for the SVG illustration */
  colors: {
    top: string;
    mid: string;
    bottom: string;
    stroke: string;
  };
}

export const GRAVITY_MS2 = 9.81;

export const BEAM_MATERIALS: Record<BeamMaterialId, BeamMaterialSpec> = {
  steel: {
    id: 'steel',
    name: 'Steel',
    trueYPa: 2.0e11,
    safeStressPa: 7.5e7,
    defaultThicknessCm: 0.5,
    loadStepKg: 0.5,
    maxLoadKg: 5.0,
    colors: {
      top: '#94a3b8',
      mid: '#cbd5e1',
      bottom: '#475569',
      stroke: '#e2e8f0',
    },
  },
  brass: {
    id: 'brass',
    name: 'Brass',
    trueYPa: 1.0e11,
    safeStressPa: 5.0e7,
    defaultThicknessCm: 0.6,
    loadStepKg: 0.5,
    maxLoadKg: 4.5,
    colors: {
      top: '#f59e0b',
      mid: '#fcd34d',
      bottom: '#92400e',
      stroke: '#fde68a',
    },
  },
  wood: {
    id: 'wood',
    name: 'Wood (Seasoned Teak)',
    trueYPa: 1.0e10,
    safeStressPa: 1.2e7,
    defaultThicknessCm: 1.0,
    loadStepKg: 0.25,
    maxLoadKg: 3.5,
    colors: {
      top: '#b45309',
      mid: '#d97706',
      bottom: '#78350f',
      stroke: '#f59e0b',
    },
  },
};

export const BEAM_DIMENSION_LIMITS = {
  lengthCm: { min: 60, max: 90, step: 5, default: 80 },
  breadthCm: { min: 1.5, max: 4.0, step: 0.5, default: 2.5 },
  thicknessCm: { min: 0.3, max: 1.4, step: 0.05, default: 0.5 },
} as const;

export const INSTRUMENT_SPECS: Record<
  MeasuringInstrumentType,
  {
    id: MeasuringInstrumentType;
    label: string;
    leastCountMm: number;
    jitterMm: number;
    zeroRefMm: number;
    toleranceLabel: string;
  }
> = {
  microscope: {
    id: 'microscope',
    label: 'Travelling Microscope',
    leastCountMm: 0.01,
    jitterMm: 0.015,
    zeroRefMm: 20.0,
    toleranceLabel: '±0.015 mm',
  },
  spherometer: {
    id: 'spherometer',
    label: 'Spherometer',
    leastCountMm: 0.01,
    jitterMm: 0.02,
    zeroRefMm: 5.0,
    toleranceLabel: '±0.020 mm',
  },
};

export interface BeamConfig {
  material: BeamMaterialId;
  lengthCm: number;
  breadthCm: number;
  thicknessCm: number;
}

export interface BendingReading {
  id: string;
  index: number;
  material: BeamMaterialId;
  instrument: MeasuringInstrumentType;
  cycle: BendingLoadCycle;
  lengthCm: number;
  breadthCm: number;
  thicknessCm: number;
  loadKg: number;
  weightN: number;
  /** Depression δ in mm (difference from zero-load reference) */
  depressionMm: number;
  /** Raw scale reading (zeroRefMm - depressionMm or + depressionMm) */
  scaleReadingMm: number;
  /** Single-reading estimate Y = W L³ / (48 I δ) in Pa */
  calculatedYPa: number;
}

export interface PairedBendingRow {
  loadKg: number;
  weightN: number;
  loadingMm: number | null;
  unloadingMm: number | null;
  meanDepressionMm: number;
  calculatedYPa: number;
}

export interface ElasticLimitStatus {
  level: 'safe' | 'warning' | 'exceeded';
  stressPa: number;
  stressRatio: number;
  depressionMm: number;
  message: string | null;
}

export interface BendingSummary {
  /** Geometric moment of inertia I = b d³ / 12 in m⁴ */
  momentOfInertiaM4: number;
  /** OLS slope dδ/dW in mm/N */
  slopeMmPerN: number | null;
  /** OLS slope dδ/dW in m/N */
  slopeMPerN: number | null;
  /** OLS intercept in mm */
  interceptMm: number | null;
  /** Young's modulus derived from the δ vs W graph slope: Y = L³ / (48 I slope) */
  slopeYPa: number | null;
  /** Mean of individual (or paired) Y estimates in Pa */
  averageYPa: number | null;
  /** Percentage error of slope-derived Y against standard material Y₀ */
  percentError: number | null;
  /** Number of distinct loads W present in readings */
  distinctLoadCount: number;
  hasUnloadingReadings: boolean;
  pairedRows: PairedBendingRow[];
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Geometric moment of inertia (second moment of area) of a rectangular beam cross-section:
 * I = (b · d³) / 12  [m⁴]
 */
export function calculateMomentOfInertiaM4(
  breadthCm: number,
  thicknessCm: number
): number {
  const bM = breadthCm / 100;
  const dM = thicknessCm / 100;
  return (bM * Math.pow(dM, 3)) / 12;
}

/**
 * Central depression δ (in mm) of a simply supported rectangular beam loaded at the midpoint:
 * δ = W L³ / (48 Y I) = (M g L³) / (4 Y b d³)
 */
export function calculateDepressionMm(
  loadKg: number,
  lengthCm: number,
  breadthCm: number,
  thicknessCm: number,
  youngsModulusPa: number
): number {
  if (loadKg <= 0 || lengthCm <= 0 || breadthCm <= 0 || thicknessCm <= 0 || youngsModulusPa <= 0) {
    return 0;
  }
  const weightN = loadKg * GRAVITY_MS2;
  const lengthM = lengthCm / 100;
  const momentI = calculateMomentOfInertiaM4(breadthCm, thicknessCm);
  const deltaM = (weightN * Math.pow(lengthM, 3)) / (48 * youngsModulusPa * momentI);
  return deltaM * 1000;
}

/**
 * Maximum bending stress at the outer fibers at the midpoint of a simply supported beam:
 * σ_max = (M_bend · d/2) / I = 3 W L / (2 b d²)  [Pa]
 */
export function calculateMaxBendingStressPa(
  loadKg: number,
  lengthCm: number,
  breadthCm: number,
  thicknessCm: number
): number {
  if (loadKg <= 0 || lengthCm <= 0 || breadthCm <= 0 || thicknessCm <= 0) {
    return 0;
  }
  const weightN = loadKg * GRAVITY_MS2;
  const lengthM = lengthCm / 100;
  const bM = breadthCm / 100;
  const dM = thicknessCm / 100;
  return (3 * weightN * lengthM) / (2 * bM * dM * dM);
}

/**
 * Evaluates whether the current load is safely inside the elastic limit,
 * approaching it (>= 75% safe stress or δ > 12 mm), or exceeding it (> 100% safe stress or δ > 18 mm).
 */
export function evaluateElasticLimit(
  loadKg: number,
  config: BeamConfig
): ElasticLimitStatus {
  const spec = BEAM_MATERIALS[config.material];
  const stressPa = calculateMaxBendingStressPa(
    loadKg,
    config.lengthCm,
    config.breadthCm,
    config.thicknessCm
  );
  const depressionMm = calculateDepressionMm(
    loadKg,
    config.lengthCm,
    config.breadthCm,
    config.thicknessCm,
    spec.trueYPa
  );
  const stressRatio = spec.safeStressPa > 0 ? stressPa / spec.safeStressPa : 0;

  if (stressRatio > 1.0 || depressionMm > 18.0) {
    return {
      level: 'exceeded',
      stressPa,
      stressRatio,
      depressionMm,
      message: `Elastic Limit Exceeded: Load M = ${loadKg.toFixed(2)} kg (W = ${(loadKg * GRAVITY_MS2).toFixed(2)} N) exceeds the safe elastic limit for this ${spec.name.toLowerCase()} beam. Reduce the load to avoid permanent bending.`,
    };
  }

  if (stressRatio >= 0.75 || depressionMm > 12.0) {
    return {
      level: 'warning',
      stressPa,
      stressRatio,
      depressionMm,
      message: `Elastic Limit Warning: Load M = ${loadKg.toFixed(2)} kg is approaching the elastic limit of this ${spec.name.toLowerCase()} beam. Avoid adding much more weight.`,
    };
  }

  return {
    level: 'safe',
    stressPa,
    stressRatio,
    depressionMm,
    message: null,
  };
}

/**
 * Computes Young's modulus Y (in Pa) from a single (W, δ) observation:
 * Y = W L³ / (48 I δ)
 */
export function calculateSingleReadingYPa(
  loadKg: number,
  depressionMm: number,
  lengthCm: number,
  breadthCm: number,
  thicknessCm: number
): number {
  if (loadKg <= 0 || depressionMm <= 0 || lengthCm <= 0 || breadthCm <= 0 || thicknessCm <= 0) {
    return 0;
  }
  const weightN = loadKg * GRAVITY_MS2;
  const lengthM = lengthCm / 100;
  const deltaM = depressionMm / 1000;
  const momentI = calculateMomentOfInertiaM4(breadthCm, thicknessCm);
  return (weightN * Math.pow(lengthM, 3)) / (48 * momentI * deltaM);
}

/**
 * Computes Young's modulus Y (in Pa) from the slope m = dδ/dW (in m/N) of the δ vs W graph:
 * Y = L³ / (48 · I · m)
 */
export function calculateYFromSlope(
  slopeMPerN: number,
  lengthCm: number,
  breadthCm: number,
  thicknessCm: number
): number {
  if (slopeMPerN <= 0 || lengthCm <= 0 || breadthCm <= 0 || thicknessCm <= 0) {
    return 0;
  }
  const lengthM = lengthCm / 100;
  const momentI = calculateMomentOfInertiaM4(breadthCm, thicknessCm);
  return Math.pow(lengthM, 3) / (48 * momentI * slopeMPerN);
}

export function isSameBeamConfig(
  reading: Pick<BendingReading, 'material' | 'lengthCm' | 'breadthCm' | 'thicknessCm'>,
  config: BeamConfig
): boolean {
  return (
    reading.material === config.material &&
    Math.abs(reading.lengthCm - config.lengthCm) < 0.01 &&
    Math.abs(reading.breadthCm - config.breadthCm) < 0.01 &&
    Math.abs(reading.thicknessCm - config.thicknessCm) < 0.005
  );
}

export interface ReadingValidationResult {
  allowed: boolean;
  warning: string | null;
  isDuplicate: boolean;
}

export function validateBendingReading(
  loadKg: number,
  cycle: BendingLoadCycle,
  config: BeamConfig,
  existingReadings: BendingReading[]
): ReadingValidationResult {
  if (loadKg <= 0) {
    return {
      allowed: false,
      warning:
        'Cannot add reading at zero load (M = 0 kg). Place a hanging mass on the centre hanger first.',
      isDuplicate: false,
    };
  }

  const elastic = evaluateElasticLimit(loadKg, config);
  if (elastic.level === 'exceeded') {
    return {
      allowed: false,
      warning:
        'Cannot add reading: the load exceeds the elastic limit of the beam. Reduce the load so Hooke’s law holds.',
      isDuplicate: false,
    };
  }

  if (
    existingReadings.length > 0 &&
    !isSameBeamConfig(existingReadings[0], config)
  ) {
    const first = existingReadings[0];
    const matName = BEAM_MATERIALS[first.material].name;
    return {
      allowed: false,
      warning: `Beam dimensions or material changed (${matName}, L = ${first.lengthCm} cm, b = ${first.breadthCm.toFixed(1)} cm, d = ${first.thicknessCm.toFixed(2)} cm in table). Clear existing readings before testing a different beam setup.`,
      isDuplicate: false,
    };
  }

  const isDuplicate = existingReadings.some(
    (r) => Math.abs(r.loadKg - loadKg) < 0.01 && r.cycle === cycle
  );

  if (isDuplicate) {
    return {
      allowed: false,
      warning: `Duplicate reading refused: M = ${loadKg.toFixed(2)} kg (${cycle === 'loading' ? 'Loading' : 'Unloading'}) is already recorded. Choose a different load or cycle.`,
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
 * Records a simulated lab observation with small disclosed measurement noise
 * matching the chosen instrument (Travelling Microscope ±0.015 mm, Spherometer ±0.020 mm).
 */
export function createBendingReading(
  id: string,
  index: number,
  loadKg: number,
  config: BeamConfig,
  instrument: MeasuringInstrumentType,
  cycle: BendingLoadCycle = 'loading',
  rng: () => number = Math.random
): BendingReading {
  const spec = BEAM_MATERIALS[config.material];
  const inst = INSTRUMENT_SPECS[instrument];
  const exactDeltaMm = calculateDepressionMm(
    loadKg,
    config.lengthCm,
    config.breadthCm,
    config.thicknessCm,
    spec.trueYPa
  );

  // Small realistic instrument reading noise + tiny unloading hysteresis (+0.008 mm)
  const noiseMm = (rng() * 2 - 1) * inst.jitterMm;
  const hysteresisMm = cycle === 'unloading' ? 0.008 : 0;
  const recordedDeltaMm = Math.max(0.02, roundTo(exactDeltaMm + noiseMm + hysteresisMm, 3));
  const weightN = roundTo(loadKg * GRAVITY_MS2, 3);
  const scaleReadingMm = roundTo(inst.zeroRefMm + recordedDeltaMm, 3);
  const calculatedYPa = calculateSingleReadingYPa(
    loadKg,
    recordedDeltaMm,
    config.lengthCm,
    config.breadthCm,
    config.thicknessCm
  );

  return {
    id,
    index,
    material: config.material,
    instrument,
    cycle,
    lengthCm: config.lengthCm,
    breadthCm: config.breadthCm,
    thicknessCm: config.thicknessCm,
    loadKg: roundTo(loadKg, 2),
    weightN,
    depressionMm: recordedDeltaMm,
    scaleReadingMm,
    calculatedYPa,
  };
}

/**
 * Summarizes student observations: pairs loading/unloading rows, computes OLS slope dδ/dW
 * from actual recorded points, derives Y = L³ / (48 I slope), and computes percentage error.
 */
export function computeBendingSummary(
  readings: BendingReading[],
  config: BeamConfig
): BendingSummary {
  const activeConfig: BeamConfig =
    readings.length > 0
      ? {
          material: readings[0].material,
          lengthCm: readings[0].lengthCm,
          breadthCm: readings[0].breadthCm,
          thicknessCm: readings[0].thicknessCm,
        }
      : config;

  const momentOfInertiaM4 = calculateMomentOfInertiaM4(
    activeConfig.breadthCm,
    activeConfig.thicknessCm
  );

  if (readings.length === 0) {
    return {
      momentOfInertiaM4,
      slopeMmPerN: null,
      slopeMPerN: null,
      interceptMm: null,
      slopeYPa: null,
      averageYPa: null,
      percentError: null,
      distinctLoadCount: 0,
      hasUnloadingReadings: false,
      pairedRows: [],
    };
  }

  const hasUnloadingReadings = readings.some((r) => r.cycle === 'unloading');

  // Group by rounded loadKg for paired loading/unloading mean depression
  const byLoad = new Map<number, { loading: number[]; unloading: number[] }>();
  for (const r of readings) {
    const key = roundTo(r.loadKg, 2);
    const bucket = byLoad.get(key) ?? { loading: [], unloading: [] };
    if (r.cycle === 'unloading') {
      bucket.unloading.push(r.depressionMm);
    } else {
      bucket.loading.push(r.depressionMm);
    }
    byLoad.set(key, bucket);
  }

  const pairedRows: PairedBendingRow[] = Array.from(byLoad.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([loadKg, bucket]) => {
      const loadMean =
        bucket.loading.length > 0
          ? bucket.loading.reduce((s, v) => s + v, 0) / bucket.loading.length
          : null;
      const unloadMean =
        bucket.unloading.length > 0
          ? bucket.unloading.reduce((s, v) => s + v, 0) / bucket.unloading.length
          : null;
      const meanDepressionMm =
        loadMean !== null && unloadMean !== null
          ? (loadMean + unloadMean) / 2
          : (loadMean ?? unloadMean ?? 0);
      const weightN = roundTo(loadKg * GRAVITY_MS2, 3);
      return {
        loadKg,
        weightN,
        loadingMm: loadMean !== null ? roundTo(loadMean, 3) : null,
        unloadingMm: unloadMean !== null ? roundTo(unloadMean, 3) : null,
        meanDepressionMm: roundTo(meanDepressionMm, 3),
        calculatedYPa: calculateSingleReadingYPa(
          loadKg,
          meanDepressionMm,
          activeConfig.lengthCm,
          activeConfig.breadthCm,
          activeConfig.thicknessCm
        ),
      };
    });

  const distinctLoadCount = pairedRows.length;

  // Use paired mean points when unloading readings exist, otherwise raw readings
  const fitPoints = hasUnloadingReadings
    ? pairedRows.map((p) => ({ w: p.weightN, d: p.meanDepressionMm }))
    : readings.map((r) => ({ w: r.weightN, d: r.depressionMm }));

  let slopeMmPerN: number | null = null;
  let slopeMPerN: number | null = null;
  let interceptMm: number | null = null;
  let slopeYPa: number | null = null;

  if (distinctLoadCount >= 2 && fitPoints.length >= 2) {
    const n = fitPoints.length;
    const meanW = fitPoints.reduce((s, p) => s + p.w, 0) / n;
    const meanD = fitPoints.reduce((s, p) => s + p.d, 0) / n;
    let num = 0;
    let den = 0;
    for (const p of fitPoints) {
      const dw = p.w - meanW;
      num += dw * (p.d - meanD);
      den += dw * dw;
    }
    if (den > 1e-9 && num > 0) {
      slopeMmPerN = num / den;
      slopeMPerN = slopeMmPerN / 1000;
      interceptMm = meanD - slopeMmPerN * meanW;
      slopeYPa = calculateYFromSlope(
        slopeMPerN,
        activeConfig.lengthCm,
        activeConfig.breadthCm,
        activeConfig.thicknessCm
      );
    }
  }

  const yValues = hasUnloadingReadings
    ? pairedRows.map((p) => p.calculatedYPa)
    : readings.map((r) => r.calculatedYPa);
  const averageYPa =
    yValues.length > 0
      ? yValues.reduce((s, v) => s + v, 0) / yValues.length
      : null;

  const trueYPa = BEAM_MATERIALS[activeConfig.material].trueYPa;
  const referenceEstimate = slopeYPa ?? averageYPa;
  const percentError =
    referenceEstimate !== null && trueYPa > 0
      ? (Math.abs(referenceEstimate - trueYPa) / trueYPa) * 100
      : null;

  return {
    momentOfInertiaM4,
    slopeMmPerN,
    slopeMPerN,
    interceptMm,
    slopeYPa,
    averageYPa,
    percentError,
    distinctLoadCount,
    hasUnloadingReadings,
    pairedRows,
  };
}

/**
 * Generates exact Euler-Bernoulli deflected centerline points (0 <= u <= 1) for SVG drawing:
 * y(u) = maxPx * (3u - 4u³) for u <= 0.5, symmetric about u = 0.5.
 */
export function sampleEulerBernoulliCurve(
  xLeft: number,
  xRight: number,
  yRest: number,
  maxDeflectionPx: number,
  segments = 32
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  const span = xRight - xLeft;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const s = u <= 0.5 ? u : 1 - u;
    const factor = 3 * s - 4 * Math.pow(s, 3); // 0 at supports, 1.0 at midpoint u=0.5
    pts.push({
      x: roundTo(xLeft + u * span, 2),
      y: roundTo(yRest + maxDeflectionPx * factor, 2),
    });
  }
  return pts;
}

export function formatSciPa(valuePa: number): string {
  if (!Number.isFinite(valuePa) || valuePa <= 0) return '—';
  const exp = Math.floor(Math.log10(valuePa));
  const mantissa = valuePa / Math.pow(10, exp);
  const supMap: Record<string, string> = {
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
    '-': '⁻',
  };
  const expStr = String(exp)
    .split('')
    .map((ch) => supMap[ch] ?? ch)
    .join('');
  return `${mantissa.toFixed(2)} × 10${expStr} Pa`;
}

export function formatInertiaM4(valueM4: number): string {
  if (!Number.isFinite(valueM4) || valueM4 <= 0) return '—';
  const exp = Math.floor(Math.log10(valueM4));
  const mantissa = valueM4 / Math.pow(10, exp);
  const supMap: Record<string, string> = {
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
    '-': '⁻',
  };
  const expStr = String(exp)
    .split('')
    .map((ch) => supMap[ch] ?? ch)
    .join('');
  return `${mantissa.toFixed(3)} × 10${expStr} m⁴`;
}
