/**
 * Pure physics and data-analysis engine for the
 * Dielectric Constant by Parallel-Plate Capacitor experiment.
 *
 * Physics:
 * - Parallel-plate capacitor with circular brass plates of diameter D (area A = pi * D^2 / 4)
 * - Plate separation d (mm) measured with a micrometer screw gauge (1.00 mm to 6.00 mm)
 * - Capacitance without dielectric (air gap, K_air ≈ 1.000): C_0 = epsilon_0 * A / d
 * - Capacitance with dielectric slab filling separation d:   C   = K * epsilon_0 * A / d = K * C_0
 * - Dielectric constant from matched geometry:               K   = C / C_0
 * - Graph of C vs 1/d gives two straight lines through origin with slopes m_0 = epsilon_0 * A and m = K * epsilon_0 * A,
 *   so slope ratio K_slope = m / m_0.
 */

export const EPSILON_0_F_PER_M = 8.854187817e-12;

export type DielectricMaterialId = 'bakelite' | 'acrylic' | 'glass' | 'teflon';

export interface DielectricMaterialSpec {
  id: DielectricMaterialId;
  name: string;
  shortLabel: string;
  /** Standard dielectric constant K (dimensionless) */
  kStandard: number;
  /** Literature reference range for comparison table */
  typicalRange: string;
  /** Slab accent fill color in apparatus SVG */
  slabColor: string;
  description: string;
}

export const DIELECTRIC_MATERIALS: Record<DielectricMaterialId, DielectricMaterialSpec> = {
  bakelite: {
    id: 'bakelite',
    name: 'Bakelite Sheet (Phenolic Resin)',
    shortLabel: 'Bakelite',
    kStandard: 4.8,
    typicalRange: '4.5 – 5.0',
    slabColor: '#b45309',
    description: 'Thermoset phenolic insulator widely used in undergraduate capacitor labs.',
  },
  acrylic: {
    id: 'acrylic',
    name: 'Acrylic / Perspex (PMMA) Slab',
    shortLabel: 'Acrylic',
    kStandard: 3.2,
    typicalRange: '3.0 – 3.5',
    slabColor: '#0284c7',
    description: 'Clear polymethyl methacrylate slab with uniform thickness and low dielectric loss.',
  },
  glass: {
    id: 'glass',
    name: 'Crown Glass Plate',
    shortLabel: 'Crown Glass',
    kStandard: 6.5,
    typicalRange: '6.0 – 7.0',
    slabColor: '#0d9488',
    description: 'High-permittivity soda-lime crown glass plate showing strong capacitance boost.',
  },
  teflon: {
    id: 'teflon',
    name: 'Teflon (PTFE) Sheet',
    shortLabel: 'Teflon (PTFE)',
    kStandard: 2.1,
    typicalRange: '2.0 – 2.2',
    slabColor: '#64748b',
    description: 'Non-polar fluoropolymer sheet with low dielectric constant and minimal loss.',
  },
};

export const DIELECTRIC_MATERIAL_LIST: DielectricMaterialSpec[] = [
  DIELECTRIC_MATERIALS.bakelite,
  DIELECTRIC_MATERIALS.acrylic,
  DIELECTRIC_MATERIALS.glass,
  DIELECTRIC_MATERIALS.teflon,
];

export interface ReferenceMaterialRow {
  material: string;
  kRange: string;
  kNominal: number;
}

export const STANDARD_DIELECTRIC_TABLE: ReferenceMaterialRow[] = [
  { material: 'Vacuum / Dry Air', kRange: '1.000 – 1.0006', kNominal: 1.0 },
  { material: 'Teflon (PTFE)', kRange: '2.0 – 2.2', kNominal: 2.1 },
  { material: 'Acrylic / Perspex (PMMA)', kRange: '3.0 – 3.5', kNominal: 3.2 },
  { material: 'Bakelite (Phenolic)', kRange: '4.5 – 5.0', kNominal: 4.8 },
  { material: 'Crown Glass', kRange: '6.0 – 7.0', kNominal: 6.5 },
];

export type PlatePresetId = 'd-12cm' | 'd-10cm' | 'd-15cm';

export interface PlatePresetSpec {
  id: PlatePresetId;
  label: string;
  diameterCm: number;
  /** Area A = pi * (D/2)^2 in m^2 */
  areaM2: number;
  /** Area in cm^2 for display */
  areaCm2: number;
}

function makePlateSpec(id: PlatePresetId, diameterCm: number): PlatePresetSpec {
  const rM = (diameterCm / 100) / 2;
  const areaM2 = Math.PI * rM * rM;
  return {
    id,
    label: `D = ${diameterCm.toFixed(1)} cm (A = ${(areaM2 * 1e4).toFixed(2)} cm²)`,
    diameterCm,
    areaM2,
    areaCm2: areaM2 * 1e4,
  };
}

export const PLATE_PRESETS: Record<PlatePresetId, PlatePresetSpec> = {
  'd-12cm': makePlateSpec('d-12cm', 12.0),
  'd-10cm': makePlateSpec('d-10cm', 10.0),
  'd-15cm': makePlateSpec('d-15cm', 15.0),
};

export const PLATE_PRESET_LIST: PlatePresetSpec[] = [
  PLATE_PRESETS['d-12cm'],
  PLATE_PRESETS['d-10cm'],
  PLATE_PRESETS['d-15cm'],
];

export const DC_SEPARATION_MIN_MM = 1.0;
export const DC_SEPARATION_MAX_MM = 6.0;
export const DC_SEPARATION_STEP_MM = 0.25;
export const DC_MIN_READINGS = 3;

export interface DielectricSetup {
  materialId: DielectricMaterialId;
  plateId: PlatePresetId;
}

export interface StagedMeasurement {
  dMm: number;
  setupSignature: string;
  capacitancePf: number;
}

export interface DielectricReading {
  id: string;
  materialId: DielectricMaterialId;
  plateId: PlatePresetId;
  setupSignature: string;
  /** Plate separation d in mm (also equals dielectric slab thickness when inserted) */
  dMm: number;
  /** Reciprocal separation 1/d in m^-1 (= 1000 / dMm), stored rounded to 1 decimal */
  invDPerM: number;
  /** Measured air-gap capacitance C_0 in pF (stored rounded to 2 decimals) */
  c0Pf: number;
  /** Measured dielectric-filled capacitance C in pF (stored rounded to 2 decimals) */
  cPf: number;
  /** Ratio K_i = C / C_0 computed directly from stored displayed C and C_0 */
  kRatio: number;
}

export interface DielectricLiveState {
  powerOn: boolean;
  materialId: DielectricMaterialId;
  plateId: PlatePresetId;
  slabInserted: boolean;
  dMm: number;
  invDPerM: number;
  /** Displayed LCR meter capacitance in pF, strictly null when power is OFF (zero leakage) */
  measuredCapacitancePf: number | null;
  modeLabel: 'Air Gap (C₀)' | 'Dielectric Inserted (C)';
  statusText: string;
}

export interface DielectricValidation {
  ok: boolean;
  reason: string | null;
}

export interface LinearFitResult {
  slopePfM: number;
  interceptPf: number;
  rSquared: number;
}

export interface DielectricSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: DielectricReading[];
  recordedSetup: DielectricSetup | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** Mean K = (1/N) sum(C_i / C_{0,i}) computed from displayed row values */
  meanK: number | null;
  /** OLS linear fit of C_0 (pF) vs 1/d (m^-1) */
  airFit: LinearFitResult | null;
  /** OLS linear fit of C (pF) vs 1/d (m^-1) */
  dielectricFit: LinearFitResult | null;
  /** Slope ratio K_slope = m_dielectric / m_air */
  slopeRatioK: number | null;
  /** Experimental permittivity epsilon_0 = m_air / A in 10^-12 F/m */
  expEpsilon0PfPerM: number | null;
  /** Reference standard K for recorded dielectric slab */
  referenceK: number | null;
  pctErrorMeanK: number | null;
  pctErrorSlopeK: number | null;
  closestReferenceMatch: ReferenceMaterialRow | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function makeDielectricSetupSignature(
  materialId: DielectricMaterialId,
  plateId: PlatePresetId
): string {
  return `${materialId}|${plateId}`;
}

/**
 * Exact theoretical parallel-plate capacitance in picofarads (pF):
 * C = K * epsilon_0 * A / d
 */
export function computeTheoreticalCapacitancePf(
  plateId: PlatePresetId,
  dMm: number,
  kEffective: number
): number {
  const plate = PLATE_PRESETS[plateId];
  const dMeters = Math.max(1e-4, dMm / 1000);
  const cFarads = (kEffective * EPSILON_0_F_PER_M * plate.areaM2) / dMeters;
  return cFarads * 1e12;
}

/**
 * Deterministic tiny instrument rounding jitter (< 0.25%) so repeated real-lab ratios
 * look authentic yet stay tightly reproducible for every (material, plate, d, mode).
 */
function deterministicMeterOffsetPct(
  dMm: number,
  slabInserted: boolean,
  materialId: DielectricMaterialId
): number {
  const seed =
    Math.round(dMm * 100) * 13 +
    (slabInserted ? 37 : 11) +
    materialId.charCodeAt(0) * 7;
  const wave = Math.sin(seed * 0.73);
  return wave * 0.0022; // ±0.22% meter tolerance
}

export function computeDielectricLiveState(params: {
  powerOn: boolean;
  materialId: DielectricMaterialId;
  plateId: PlatePresetId;
  slabInserted: boolean;
  dMm: number;
}): DielectricLiveState {
  const clampedD = roundTo(
    Math.min(DC_SEPARATION_MAX_MM, Math.max(DC_SEPARATION_MIN_MM, params.dMm)),
    2
  );
  const invDPerM = roundTo(1000 / clampedD, 1);
  const modeLabel: 'Air Gap (C₀)' | 'Dielectric Inserted (C)' = params.slabInserted
    ? 'Dielectric Inserted (C)'
    : 'Air Gap (C₀)';

  if (!params.powerOn) {
    return {
      powerOn: false,
      materialId: params.materialId,
      plateId: params.plateId,
      slabInserted: params.slabInserted,
      dMm: clampedD,
      invDPerM,
      measuredCapacitancePf: null,
      modeLabel,
      statusText:
        'LCR / Capacitance Meter is OFF. Switch Meter Power ON to measure air capacitance C₀ and dielectric capacitance C.',
    };
  }

  const mat = DIELECTRIC_MATERIALS[params.materialId];
  const kEff = params.slabInserted ? mat.kStandard : 1.0;
  const idealPf = computeTheoreticalCapacitancePf(params.plateId, clampedD, kEff);
  const offset = deterministicMeterOffsetPct(clampedD, params.slabInserted, params.materialId);
  const measuredPf = roundTo(idealPf * (1 + offset), 2);

  return {
    powerOn: true,
    materialId: params.materialId,
    plateId: params.plateId,
    slabInserted: params.slabInserted,
    dMm: clampedD,
    invDPerM,
    measuredCapacitancePf: measuredPf,
    modeLabel,
    statusText: params.slabInserted
      ? `Dielectric slab (${mat.shortLabel}) inserted at d = ${clampedD.toFixed(2)} mm → LCR reads C = ${measuredPf.toFixed(2)} pF.`
      : `Air gap (slab removed) at d = ${clampedD.toFixed(2)} mm → LCR reads C₀ = ${measuredPf.toFixed(2)} pF.`,
  };
}

export function validateCaptureStep(
  live: DielectricLiveState,
  targetMode: 'air' | 'dielectric',
  existing: DielectricReading[]
): DielectricValidation {
  if (!live.powerOn || live.measuredCapacitancePf === null) {
    return {
      ok: false,
      reason: 'Switch LCR Meter Power ON before capturing capacitance readings.',
    };
  }

  const sig = makeDielectricSetupSignature(live.materialId, live.plateId);
  if (existing.length > 0 && existing[0].setupSignature !== sig) {
    return {
      ok: false,
      reason:
        'Dielectric material or plate area changed after recording. Restore the recorded setup or clear readings to start a new series.',
    };
  }

  if (targetMode === 'air' && live.slabInserted) {
    return {
      ok: false,
      reason:
        'Remove the dielectric slab (select Air Gap) before capturing air capacitance C₀.',
    };
  }
  if (targetMode === 'dielectric' && !live.slabInserted) {
    return {
      ok: false,
      reason:
        'Insert the dielectric slab between the plates before capturing dielectric capacitance C.',
    };
  }

  return { ok: true, reason: null };
}

export function validatePairedRow(params: {
  live: DielectricLiveState;
  stagedAir: StagedMeasurement | null;
  stagedDielectric: StagedMeasurement | null;
  existing: DielectricReading[];
}): DielectricValidation {
  const { live, stagedAir, stagedDielectric, existing } = params;

  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch LCR Meter Power ON to capture and record paired (C₀, C) readings.',
    };
  }

  const sig = makeDielectricSetupSignature(live.materialId, live.plateId);
  if (existing.length > 0 && existing[0].setupSignature !== sig) {
    return {
      ok: false,
      reason:
        'Dielectric material or plate diameter changed after recording. Restore the recorded setup or clear readings first.',
    };
  }

  const duplicate = existing.some(
    (r) => r.setupSignature === sig && Math.abs(r.dMm - live.dMm) < 0.01
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate reading refused: plate separation d = ${live.dMm.toFixed(2)} mm is already recorded. Adjust the micrometer to a different separation d.`,
    };
  }

  const hasMatchingAir =
    stagedAir !== null &&
    stagedAir.setupSignature === sig &&
    Math.abs(stagedAir.dMm - live.dMm) < 0.01;
  const hasMatchingDielectric =
    stagedDielectric !== null &&
    stagedDielectric.setupSignature === sig &&
    Math.abs(stagedDielectric.dMm - live.dMm) < 0.01;

  if (!hasMatchingAir && !hasMatchingDielectric) {
    return {
      ok: false,
      reason: `Capture both Air capacitance C₀ (slab removed) and Dielectric capacitance C (slab inserted) at d = ${live.dMm.toFixed(2)} mm before adding a row.`,
    };
  }
  if (!hasMatchingAir) {
    return {
      ok: false,
      reason: `Air capacitance C₀ is still needed at d = ${live.dMm.toFixed(2)} mm. Remove the dielectric slab and click Capture Air C₀.`,
    };
  }
  if (!hasMatchingDielectric) {
    return {
      ok: false,
      reason: `Dielectric capacitance C is still needed at d = ${live.dMm.toFixed(2)} mm. Insert the dielectric slab and click Capture Dielectric C.`,
    };
  }

  return { ok: true, reason: null };
}

export function createDielectricReading(params: {
  materialId: DielectricMaterialId;
  plateId: PlatePresetId;
  dMm: number;
  c0Pf: number;
  cPf: number;
}): DielectricReading {
  const dRounded = roundTo(params.dMm, 2);
  const invDPerM = roundTo(1000 / dRounded, 1);
  const c0Rounded = roundTo(params.c0Pf, 2);
  const cRounded = roundTo(params.cPf, 2);
  const kRatio = c0Rounded > 0 ? cRounded / c0Rounded : 0;

  return {
    id: `dc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    materialId: params.materialId,
    plateId: params.plateId,
    setupSignature: makeDielectricSetupSignature(params.materialId, params.plateId),
    dMm: dRounded,
    invDPerM,
    c0Pf: c0Rounded,
    cPf: cRounded,
    kRatio,
  };
}

/**
 * Ordinary least-squares linear regression y = slope * x + intercept.
 */
export function fitLinearPoints(points: { x: number; y: number }[]): LinearFitResult | null {
  const n = points.length;
  if (n < 2) return null;

  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  if (sxx < 1e-12) return null;

  const slopePfM = sxy / sxx;
  const interceptPf = meanY - slopePfM * meanX;
  const rSquared = syy > 1e-12 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;

  return { slopePfM, interceptPf, rSquared };
}

export function findClosestReferenceMaterial(measuredK: number): ReferenceMaterialRow {
  let best = STANDARD_DIELECTRIC_TABLE[0];
  let bestDiff = Math.abs(measuredK - best.kNominal);
  for (const row of STANDARD_DIELECTRIC_TABLE) {
    const diff = Math.abs(measuredK - row.kNominal);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = row;
    }
  }
  return best;
}

export function computeDielectricSummary(
  readings: DielectricReading[],
  currentSetupSignature: string
): DielectricSummary {
  // Sort by ascending 1/d (descending d) so the C vs 1/d plot sweeps left-to-right cleanly
  const sortedReadings = [...readings].sort((a, b) => a.invDPerM - b.invDPerM);
  const totalReadings = sortedReadings.length;

  const distinctKeys = new Set(
    sortedReadings.map((r) => `${r.setupSignature}|d=${r.dMm.toFixed(2)}`)
  );
  const distinctReadingsCount = distinctKeys.size;

  const recordedSetup: DielectricSetup | null =
    sortedReadings.length > 0
      ? {
          materialId: sortedReadings[0].materialId,
          plateId: sortedReadings[0].plateId,
        }
      : null;

  const setupMismatch =
    sortedReadings.length > 0 && sortedReadings[0].setupSignature !== currentSetupSignature;

  const mismatchDetail =
    setupMismatch && recordedSetup
      ? `Recorded setup: ${DIELECTRIC_MATERIALS[recordedSetup.materialId].shortLabel}, ${PLATE_PRESETS[recordedSetup.plateId].label}.`
      : null;

  const isUnlocked = distinctReadingsCount >= DC_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${DC_MIN_READINGS} distinct plate separations d with matched (C₀, C) pairs (${distinctReadingsCount}/${DC_MIN_READINGS} recorded) to calculate dielectric constant K and C vs 1/d slopes.`;

  if (sortedReadings.length === 0 || !recordedSetup) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      sortedReadings: [],
      recordedSetup: null,
      setupMismatch: false,
      mismatchDetail: null,
      isUnlocked: false,
      unlockReason,
      meanK: null,
      airFit: null,
      dielectricFit: null,
      slopeRatioK: null,
      expEpsilon0PfPerM: null,
      referenceK: null,
      pctErrorMeanK: null,
      pctErrorSlopeK: null,
      closestReferenceMatch: null,
    };
  }

  const referenceK = DIELECTRIC_MATERIALS[recordedSetup.materialId].kStandard;
  const plateSpec = PLATE_PRESETS[recordedSetup.plateId];

  // Recompute row K_i strictly from stored displayed cPf / c0Pf
  const normalizedRows = sortedReadings.map((r) => ({
    ...r,
    kRatio: r.c0Pf > 0 ? r.cPf / r.c0Pf : 0,
  }));

  const airFit = fitLinearPoints(normalizedRows.map((r) => ({ x: r.invDPerM, y: r.c0Pf })));
  const dielectricFit = fitLinearPoints(normalizedRows.map((r) => ({ x: r.invDPerM, y: r.cPf })));

  if (!isUnlocked) {
    return {
      totalReadings,
      distinctReadingsCount,
      sortedReadings: normalizedRows,
      recordedSetup,
      setupMismatch,
      mismatchDetail,
      isUnlocked: false,
      unlockReason,
      meanK: null,
      airFit,
      dielectricFit,
      slopeRatioK: null,
      expEpsilon0PfPerM: null,
      referenceK,
      pctErrorMeanK: null,
      pctErrorSlopeK: null,
      closestReferenceMatch: null,
    };
  }

  const meanK =
    normalizedRows.reduce((acc, r) => acc + r.kRatio, 0) / normalizedRows.length;
  const slopeRatioK =
    airFit && dielectricFit && Math.abs(airFit.slopePfM) > 1e-9
      ? dielectricFit.slopePfM / airFit.slopePfM
      : null;
  const expEpsilon0PfPerM = airFit ? airFit.slopePfM / plateSpec.areaM2 : null;

  const pctErrorMeanK = (Math.abs(meanK - referenceK) / referenceK) * 100;
  const pctErrorSlopeK =
    slopeRatioK !== null ? (Math.abs(slopeRatioK - referenceK) / referenceK) * 100 : null;
  const closestReferenceMatch = findClosestReferenceMaterial(meanK);

  return {
    totalReadings,
    distinctReadingsCount,
    sortedReadings: normalizedRows,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    isUnlocked: true,
    unlockReason: null,
    meanK,
    airFit,
    dielectricFit,
    slopeRatioK,
    expEpsilon0PfPerM,
    referenceK,
    pctErrorMeanK,
    pctErrorSlopeK,
    closestReferenceMatch,
  };
}
