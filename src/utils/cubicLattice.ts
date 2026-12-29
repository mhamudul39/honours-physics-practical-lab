/**
 * Pure physics model & analysis engine for the Crystal Structure and Cubic Lattice experiment.
 *
 * Hard-sphere cubic crystal relations:
 *   SC  (Z = 1): a = 2r,         APF = π / 6       ≈ 0.5236 (52.36%)
 *   BCC (Z = 2): a = 4r / √3,    APF = √3·π / 8    ≈ 0.6802 (68.02%)
 *   FCC (Z = 4): a = 4r / √2,    APF = √2·π / 6    ≈ 0.7405 (74.05%)
 *
 * Theoretical Density:
 *   ρ = (Z · M) / (N_A · a³)
 *   With a in nm (1 Å = 0.1 nm, 1 nm³ = 10^-21 cm³):
 *   ρ (g/cm³) = [ (Z · M) / 602.214076 ] · (1 / a³_nm³)
 */

export const AVOGADRO_NA = 6.02214076e23; // mol^-1
export const NA_NM3_FACTOR = 602.214076; // N_A * 10^-21 cm^3/nm^3
export const CUBIC_MIN_READINGS = 3;
export const CUBIC_R_MIN_A = 1.0;
export const CUBIC_R_MAX_A = 2.2;

export type CubicStructureId = 'SC' | 'BCC' | 'FCC';

export interface CubicStructureSpec {
  id: CubicStructureId;
  name: string;
  shortLabel: string;
  atomsPerCellZ: number;
  coordinationNumber: number;
  edgeFormulaText: string;
  theoreticalApf: number;
  color: string;
}

export interface CrystalElementPreset {
  id: string;
  symbol: string;
  name: string;
  structureId: CubicStructureId;
  /** Atomic radius in Angstrom */
  refRadiusA: number;
  /** Molar mass in g/mol */
  molarMassGmol: number;
  /** Handbook density in g/cm^3 */
  handbookDensityGcm3: number;
}

export const CUBIC_STRUCTURES: Record<CubicStructureId, CubicStructureSpec> = {
  SC: {
    id: 'SC',
    name: 'Simple Cubic (SC)',
    shortLabel: 'SC (Z=1)',
    atomsPerCellZ: 1,
    coordinationNumber: 6,
    edgeFormulaText: 'a = 2r',
    theoreticalApf: Math.PI / 6,
    color: '#f59e0b',
  },
  BCC: {
    id: 'BCC',
    name: 'Body-Centered Cubic (BCC)',
    shortLabel: 'BCC (Z=2)',
    atomsPerCellZ: 2,
    coordinationNumber: 8,
    edgeFormulaText: 'a = 4r / √3',
    theoreticalApf: (Math.sqrt(3) * Math.PI) / 8,
    color: '#0ea5e9',
  },
  FCC: {
    id: 'FCC',
    name: 'Face-Centered Cubic (FCC)',
    shortLabel: 'FCC (Z=4)',
    atomsPerCellZ: 4,
    coordinationNumber: 12,
    edgeFormulaText: 'a = 4r / √2',
    theoreticalApf: (Math.sqrt(2) * Math.PI) / 6,
    color: '#10b981',
  },
};

export const CUBIC_STRUCTURE_LIST: CubicStructureSpec[] = [
  CUBIC_STRUCTURES.SC,
  CUBIC_STRUCTURES.BCC,
  CUBIC_STRUCTURES.FCC,
];

export const CRYSTAL_PRESETS: CrystalElementPreset[] = [
  {
    id: 'cu-fcc',
    symbol: 'Cu',
    name: 'Copper (FCC)',
    structureId: 'FCC',
    refRadiusA: 1.278,
    molarMassGmol: 63.546,
    handbookDensityGcm3: 8.96,
  },
  {
    id: 'al-fcc',
    symbol: 'Al',
    name: 'Aluminium (FCC)',
    structureId: 'FCC',
    refRadiusA: 1.432,
    molarMassGmol: 26.982,
    handbookDensityGcm3: 2.7,
  },
  {
    id: 'fe-bcc',
    symbol: 'Fe',
    name: 'α-Iron (BCC)',
    structureId: 'BCC',
    refRadiusA: 1.241,
    molarMassGmol: 55.845,
    handbookDensityGcm3: 7.87,
  },
  {
    id: 'w-bcc',
    symbol: 'W',
    name: 'Tungsten (BCC)',
    structureId: 'BCC',
    refRadiusA: 1.371,
    molarMassGmol: 183.84,
    handbookDensityGcm3: 19.25,
  },
  {
    id: 'po-sc',
    symbol: 'Po',
    name: 'α-Polonium (SC)',
    structureId: 'SC',
    refRadiusA: 1.68,
    molarMassGmol: 209.0,
    handbookDensityGcm3: 9.14,
  },
];

export function getCrystalPreset(id: string): CrystalElementPreset {
  return CRYSTAL_PRESETS.find((p) => p.id === id) ?? CRYSTAL_PRESETS[0];
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function makeCubicSetupSignature(
  structureId: CubicStructureId,
  molarMassGmol: number
): string {
  return `cubic|${structureId}|M=${molarMassGmol.toFixed(3)}`;
}

/**
 * Computes cubic lattice parameter a (in Angstrom) from atomic radius r (in Angstrom).
 */
export function computeLatticeParameterA(structureId: CubicStructureId, radiusA: number): number {
  if (structureId === 'SC') return 2 * radiusA;
  if (structureId === 'BCC') return (4 * radiusA) / Math.sqrt(3);
  return (4 * radiusA) / Math.sqrt(2);
}

/**
 * Computes theoretical crystal density ρ (g/cm^3), volume a^3 (Å^3 and nm^3), and APF.
 */
export function computeCubicMetrics(
  structureId: CubicStructureId,
  radiusA: number,
  molarMassGmol: number
): {
  aAngstrom: number;
  volumeA3: number;
  volumeNm3: number;
  invVolumePerNm3: number;
  densityGcm3: number;
  apf: number;
} {
  const spec = CUBIC_STRUCTURES[structureId];
  const aAngstrom = computeLatticeParameterA(structureId, radiusA);
  const volumeA3 = aAngstrom * aAngstrom * aAngstrom;
  const volumeNm3 = volumeA3 * 1e-3;
  const invVolumePerNm3 = 1 / volumeNm3;
  const densityGcm3 = ((spec.atomsPerCellZ * molarMassGmol) / NA_NM3_FACTOR) * invVolumePerNm3;
  const sphereVolA3 = (4 / 3) * Math.PI * radiusA * radiusA * radiusA;
  const apf = (spec.atomsPerCellZ * sphereVolA3) / volumeA3;

  return {
    aAngstrom,
    volumeA3,
    volumeNm3,
    invVolumePerNm3,
    densityGcm3,
    apf,
  };
}

export interface CubicLiveState {
  powerOn: boolean;
  structureId: CubicStructureId;
  presetId: string;
  molarMassGmol: number;
  radiusA: number;
  atomsPerCellZ: number;
  aAngstrom: number | null;
  volumeA3: number | null;
  invVolumePerNm3: number | null;
  densityGcm3: number | null;
  apf: number | null;
  setupSignature: string;
}

export function computeCubicLiveState(params: {
  powerOn: boolean;
  structureId: CubicStructureId;
  presetId: string;
  molarMassGmol: number;
  radiusA: number;
}): CubicLiveState {
  const spec = CUBIC_STRUCTURES[params.structureId];
  const radiusA = roundTo(
    Math.min(CUBIC_R_MAX_A, Math.max(CUBIC_R_MIN_A, params.radiusA)),
    3
  );
  const molarMassGmol = roundTo(Math.max(1, params.molarMassGmol), 3);
  const setupSignature = makeCubicSetupSignature(params.structureId, molarMassGmol);

  if (!params.powerOn) {
    return {
      powerOn: false,
      structureId: params.structureId,
      presetId: params.presetId,
      molarMassGmol,
      radiusA,
      atomsPerCellZ: spec.atomsPerCellZ,
      aAngstrom: null,
      volumeA3: null,
      invVolumePerNm3: null,
      densityGcm3: null,
      apf: null,
      setupSignature,
    };
  }

  const m = computeCubicMetrics(params.structureId, radiusA, molarMassGmol);
  const aAngstrom = roundTo(m.aAngstrom, 4);
  const volumeA3 = roundTo(aAngstrom * aAngstrom * aAngstrom, 3);
  const invVolumePerNm3 = roundTo(1000 / volumeA3, 4);
  const densityGcm3 = roundTo(
    ((spec.atomsPerCellZ * molarMassGmol) / NA_NM3_FACTOR) * invVolumePerNm3,
    3
  );
  const apf = roundTo(m.apf, 4);

  return {
    powerOn: true,
    structureId: params.structureId,
    presetId: params.presetId,
    molarMassGmol,
    radiusA,
    atomsPerCellZ: spec.atomsPerCellZ,
    aAngstrom,
    volumeA3,
    invVolumePerNm3,
    densityGcm3,
    apf,
    setupSignature,
  };
}

export interface CubicReading {
  id: string;
  structureId: CubicStructureId;
  presetId: string;
  molarMassGmol: number;
  setupSignature: string;
  atomsPerCellZ: number;
  radiusA: number;
  aAngstrom: number;
  volumeA3: number;
  invVolumePerNm3: number;
  densityGcm3: number;
  apf: number;
  createdAt: number;
}

export interface CubicValidation {
  ok: boolean;
  reason?: string;
}

export function validateCubicReading(
  live: CubicLiveState,
  existing: CubicReading[]
): CubicValidation {
  if (!live.powerOn || live.aAngstrom === null || live.densityGcm3 === null) {
    return {
      ok: false,
      reason: 'Switch ON the Crystal Lattice Analyzer before recording unit-cell parameters and density.',
    };
  }
  if (existing.length > 0 && existing[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'Crystal structure or molar mass M changed after recording. Restore the recorded setup or clear the table first.',
    };
  }
  const dup = existing.some(
    (r) =>
      r.setupSignature === live.setupSignature && Math.abs(r.radiusA - live.radiusA) < 0.0005
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate atomic radius r = ${live.radiusA.toFixed(3)} Å already recorded. Select a different atomic radius.`,
    };
  }
  return { ok: true };
}

export function createCubicReading(live: CubicLiveState): CubicReading {
  const aAngstrom = roundTo(live.aAngstrom ?? 1, 4);
  const volumeA3 = roundTo(aAngstrom * aAngstrom * aAngstrom, 3);
  const invVolumePerNm3 = roundTo(1000 / volumeA3, 4);
  const densityGcm3 = roundTo(
    ((live.atomsPerCellZ * live.molarMassGmol) / NA_NM3_FACTOR) * invVolumePerNm3,
    3
  );
  const apf = roundTo(
    (live.atomsPerCellZ * (4 / 3) * Math.PI * Math.pow(live.radiusA, 3)) / volumeA3,
    4
  );

  return {
    id: `cl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    structureId: live.structureId,
    presetId: live.presetId,
    molarMassGmol: live.molarMassGmol,
    setupSignature: live.setupSignature,
    atomsPerCellZ: live.atomsPerCellZ,
    radiusA: live.radiusA,
    aAngstrom,
    volumeA3,
    invVolumePerNm3,
    densityGcm3,
    apf,
    createdAt: Date.now(),
  };
}

export interface CubicLinearFit {
  /** Slope of ρ (g/cm^3) vs 1/a^3 (nm^-3) -> theoretical Z*M / 602.214 */
  slopeGnm3PerCm3: number;
  interceptGcm3: number;
  rSquared: number;
}

export interface CubicSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  isUnlocked: boolean;
  unlockReason?: string;
  setupMismatch: boolean;
  recordedSetup: {
    structureId: CubicStructureId;
    presetId: string;
    molarMassGmol: number;
  } | null;
  sortedReadings: CubicReading[];
  fit: CubicLinearFit | null;
  /** Effective Z recovered from graph slope: Z_exp = slope * 602.214 / M */
  recoveredZ: number | null;
  meanApf: number | null;
  theoreticalApf: number | null;
  /** Lattice parameter a and density at the recorded preset's reference radius (or mean row) */
  refRadiusRow: CubicReading | null;
  handbookDensityGcm3: number | null;
  theoreticalSlope: number | null;
  pctErrorSlope: number | null;
}

export function computeCubicSummary(
  readings: CubicReading[],
  currentSetupSignature: string
): CubicSummary {
  const totalReadings = readings.length;
  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      isUnlocked: false,
      unlockReason: `Record at least ${CUBIC_MIN_READINGS} distinct atomic radii r to plot ρ vs 1/a³ and verify Z, lattice parameter a, and APF.`,
      setupMismatch: false,
      recordedSetup: null,
      sortedReadings: [],
      fit: null,
      recoveredZ: null,
      meanApf: null,
      theoreticalApf: null,
      refRadiusRow: null,
      handbookDensityGcm3: null,
      theoreticalSlope: null,
      pctErrorSlope: null,
    };
  }

  const first = readings[0];
  const setupMismatch = first.setupSignature !== currentSetupSignature;
  const recordedSetup = {
    structureId: first.structureId,
    presetId: first.presetId,
    molarMassGmol: first.molarMassGmol,
  };
  const sortedReadings = [...readings].sort((a, b) => a.invVolumePerNm3 - b.invVolumePerNm3);
  const distinctCount = new Set(sortedReadings.map((r) => r.radiusA.toFixed(3))).size;

  if (distinctCount < CUBIC_MIN_READINGS) {
    return {
      totalReadings,
      distinctReadingsCount: distinctCount,
      isUnlocked: false,
      unlockReason: `Record ${CUBIC_MIN_READINGS - distinctCount} more distinct atomic radi${CUBIC_MIN_READINGS - distinctCount === 1 ? 'us' : 'i'} (${distinctCount}/${CUBIC_MIN_READINGS}) to unlock crystallographic results.`,
      setupMismatch,
      recordedSetup,
      sortedReadings,
      fit: null,
      recoveredZ: null,
      meanApf: null,
      theoreticalApf: null,
      refRadiusRow: null,
      handbookDensityGcm3: null,
      theoreticalSlope: null,
      pctErrorSlope: null,
    };
  }

  const n = sortedReadings.length;
  const meanX = sortedReadings.reduce((acc, r) => acc + r.invVolumePerNm3, 0) / n;
  const meanY = sortedReadings.reduce((acc, r) => acc + r.densityGcm3, 0) / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of sortedReadings) {
    const dx = r.invVolumePerNm3 - meanX;
    const dy = r.densityGcm3 - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slopeGnm3PerCm3 = sxx > 0 ? sxy / sxx : 0;
  const interceptGcm3 = meanY - slopeGnm3PerCm3 * meanX;
  const rSquared = sxx > 0 && syy > 0 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;

  const spec = CUBIC_STRUCTURES[first.structureId];
  const preset = getCrystalPreset(first.presetId);
  const theoreticalSlope = roundTo(
    (spec.atomsPerCellZ * first.molarMassGmol) / NA_NM3_FACTOR,
    5
  );
  const recoveredZ = roundTo((slopeGnm3PerCm3 * NA_NM3_FACTOR) / first.molarMassGmol, 3);
  const meanApf = roundTo(
    sortedReadings.reduce((acc, r) => acc + r.apf, 0) / n,
    4
  );
  const pctErrorSlope =
    theoreticalSlope > 0
      ? roundTo((Math.abs(slopeGnm3PerCm3 - theoreticalSlope) / theoreticalSlope) * 100, 2)
      : 0;

  // Find row closest to preset reference radius
  let refRadiusRow = sortedReadings[0];
  let bestDist = Infinity;
  for (const r of sortedReadings) {
    const d = Math.abs(r.radiusA - preset.refRadiusA);
    if (d < bestDist) {
      bestDist = d;
      refRadiusRow = r;
    }
  }

  return {
    totalReadings,
    distinctReadingsCount: distinctCount,
    isUnlocked: true,
    setupMismatch,
    recordedSetup,
    sortedReadings,
    fit: {
      slopeGnm3PerCm3: roundTo(slopeGnm3PerCm3, 5),
      interceptGcm3: roundTo(interceptGcm3, 4),
      rSquared: roundTo(rSquared, 6),
    },
    recoveredZ,
    meanApf,
    theoreticalApf: roundTo(spec.theoreticalApf, 4),
    refRadiusRow,
    handbookDensityGcm3:
      preset.structureId === first.structureId &&
      Math.abs(preset.molarMassGmol - first.molarMassGmol) < 0.01
        ? preset.handbookDensityGcm3
        : null,
    theoreticalSlope,
    pctErrorSlope,
  };
}
