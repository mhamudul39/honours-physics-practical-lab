/**
 * Pure physics helpers for the Sonometer experiment.
 * Fundamental frequency: n = (1 / 2l) * sqrt(T / mu), where T = M * g and mu = (pi * d^2 / 4) * rho.
 */

export const SONO_G = 9.81; // m/s^2
export const FORK_FREQUENCIES = [256, 320, 384, 512] as const;
export const MIN_MASS_KG = 1;
export const MAX_MASS_KG = 5;
export const MIN_LENGTH_CM = 15;
export const MAX_LENGTH_CM = 90;

/** Tight resonance tolerance: within ±1.5% of tuning fork frequency (amplitude >= 0.90) */
export const RESONANCE_TOLERANCE_PCT = 1.5;
export const RESONANCE_MIN_AMPLITUDE = 0.9;
export const RESONANCE_TOLERANCE_HZ = 3.8; // legacy reference at 256 Hz (~1.5%)

export type SonometerMaterialId = 'steel' | 'brass' | 'copper' | 'aluminum';

export interface SonometerMaterial {
  id: SonometerMaterialId;
  nameEn: string;
  nameBn: string;
  densityKgM3: number;
  wireColor: string;
}

export const SONOMETER_MATERIALS: readonly SonometerMaterial[] = [
  {
    id: 'steel',
    nameEn: 'Steel',
    nameBn: 'ইস্পাত (Steel)',
    densityKgM3: 7850,
    wireColor: '#cbd5e1',
  },
  {
    id: 'brass',
    nameEn: 'Brass',
    nameBn: 'পিতল (Brass)',
    densityKgM3: 8500,
    wireColor: '#facc15',
  },
  {
    id: 'copper',
    nameEn: 'Copper',
    nameBn: 'তামা (Copper)',
    densityKgM3: 8960,
    wireColor: '#fb923c',
  },
  {
    id: 'aluminum',
    nameEn: 'Aluminium',
    nameBn: 'অ্যালুমিনিয়াম (Al)',
    densityKgM3: 2700,
    wireColor: '#e2e8f0',
  },
] as const;

export const WIRE_DIAMETER_OPTIONS_MM = [0.18, 0.22, 0.26, 0.32] as const;
export const DEFAULT_WIRE_DIAMETER_MM = 0.22;
export const DEFAULT_WIRE_MATERIAL_ID: SonometerMaterialId = 'steel';

export function getSonometerMaterial(id: SonometerMaterialId = DEFAULT_WIRE_MATERIAL_ID): SonometerMaterial {
  return SONOMETER_MATERIALS.find((m) => m.id === id) ?? SONOMETER_MATERIALS[0];
}

/**
 * Linear mass density mu = (pi * d^2 / 4) * rho in kg/m.
 */
export function calculateLinearMassDensityKgPerM(
  diameterMm: number = DEFAULT_WIRE_DIAMETER_MM,
  densityKgM3: number = SONOMETER_MATERIALS[0].densityKgM3
): number {
  const dM = Math.max(0.05, diameterMm) / 1000;
  return (Math.PI * dM * dM * Math.max(100, densityKgM3)) / 4;
}

export const WIRE_MU_KG_PER_M = calculateLinearMassDensityKgPerM(
  DEFAULT_WIRE_DIAMETER_MM,
  SONOMETER_MATERIALS[0].densityKgM3
);

export interface SonometerReading {
  id: string;
  index: number;
  massKg: number;
  tensionN: number;
  lengthCm: number;
  invLengthM: number; // 1 / l in m^-1
  frequencyHz: number;
  forkHz: number;
  errorCm: number;
  diameterMm?: number;
  materialId?: SonometerMaterialId;
  densityKgM3?: number;
  muKgPerM?: number;
}

export interface SonometerConditionGroup {
  key: string;
  forkHz: number;
  massKg: number;
  tensionN: number;
  diameterMm: number;
  materialId: SonometerMaterialId;
  materialName: string;
  densityKgM3: number;
  muKgPerM: number;
  count: number;
  averageLengthCm: number;
  averageN: number;
  averageFreqErrorPct: number;
}

export interface SonometerSummary {
  count: number;
  hasMixedConditions: boolean;
  groups: SonometerConditionGroup[];
  averageFreqErrorPct: number | null;
  /** Only populated when all readings share the exact same condition (never averaged across different forks/tensions/wires). */
  averageN: number | null;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

export function calculateTensionN(massKg: number): number {
  return massKg * SONO_G;
}

export function calculateWireFrequencyHz(
  lengthCm: number,
  massKg: number,
  mu: number = WIRE_MU_KG_PER_M
): number {
  const lM = Math.max(0.05, lengthCm / 100);
  const t = calculateTensionN(Math.max(0.1, massKg));
  return (1 / (2 * lM)) * Math.sqrt(t / mu);
}

export function calculateResonanceLengthCm(
  forkHz: number,
  massKg: number,
  mu: number = WIRE_MU_KG_PER_M
): number {
  const t = calculateTensionN(Math.max(0.1, massKg));
  const lM = (1 / (2 * forkHz)) * Math.sqrt(t / mu);
  return clamp(lM * 100, MIN_LENGTH_CM, MAX_LENGTH_CM);
}

/**
 * Returns normalized standing-wave amplitude [0.06, 1.0] peaking sharply at resonance.
 * Calibrated so amplitude >= 0.90 corresponds strictly to |wireHz - forkHz| / forkHz <= 1.5%.
 */
export function calculateResonanceAmplitude(
  wireHz: number,
  forkHz: number
): number {
  const delta = wireHz - forkHz;
  const gamma = Math.max(8, forkHz * 0.0435);
  const response = (gamma * gamma) / (delta * delta + gamma * gamma);
  return roundTo(0.06 + 0.94 * response, 3);
}

export function isAtResonance(wireHz: number, forkHz: number): boolean {
  if (forkHz <= 0) return false;
  const pctDiff = (Math.abs(wireHz - forkHz) / forkHz) * 100;
  return pctDiff <= RESONANCE_TOLERANCE_PCT;
}

export function sampleLengthErrorCm(rng: () => number = Math.random): number {
  const sign = rng() < 0.5 ? -1 : 1;
  return sign * roundTo(0.1 + rng() * 0.1, 2);
}

export function createSonometerReading(
  id: string,
  index: number,
  massKg: number,
  lengthCm: number,
  forkHz: number,
  rng: () => number = Math.random,
  wireOpts?: {
    diameterMm?: number;
    materialId?: SonometerMaterialId;
  }
): SonometerReading {
  const diameterMm = wireOpts?.diameterMm ?? DEFAULT_WIRE_DIAMETER_MM;
  const material = getSonometerMaterial(wireOpts?.materialId ?? DEFAULT_WIRE_MATERIAL_ID);
  const muKgPerM = calculateLinearMassDensityKgPerM(diameterMm, material.densityKgM3);

  const errCm = sampleLengthErrorCm(rng);
  const recLengthCm = clamp(roundTo(lengthCm + errCm, 1), MIN_LENGTH_CM, MAX_LENGTH_CM);
  const tensionN = roundTo(calculateTensionN(massKg), 2);
  const frequencyHz = roundTo(calculateWireFrequencyHz(recLengthCm, massKg, muKgPerM), 1);
  const invLengthM = roundTo(1 / (recLengthCm / 100), 3);

  return {
    id,
    index,
    massKg: roundTo(massKg, 1),
    tensionN,
    lengthCm: recLengthCm,
    invLengthM,
    frequencyHz,
    forkHz,
    errorCm: errCm,
    diameterMm: roundTo(diameterMm, 2),
    materialId: material.id,
    densityKgM3: material.densityKgM3,
    muKgPerM,
  };
}

/**
 * Groups readings by experimental condition (fork, tension/mass, wire diameter, wire material).
 * Never averages frequencies across differing conditions!
 */
export function computeSonometerSummary(
  readings: SonometerReading[]
): SonometerSummary {
  if (readings.length === 0) {
    return {
      count: 0,
      hasMixedConditions: false,
      groups: [],
      averageFreqErrorPct: null,
      averageN: null,
    };
  }

  const groupMap = new Map<
    string,
    {
      forkHz: number;
      massKg: number;
      tensionN: number;
      diameterMm: number;
      materialId: SonometerMaterialId;
      materialName: string;
      densityKgM3: number;
      muKgPerM: number;
      items: SonometerReading[];
    }
  >();

  let totalErrPct = 0;

  for (const r of readings) {
    const diameterMm = r.diameterMm ?? DEFAULT_WIRE_DIAMETER_MM;
    const material = getSonometerMaterial(r.materialId ?? DEFAULT_WIRE_MATERIAL_ID);
    const densityKgM3 = r.densityKgM3 ?? material.densityKgM3;
    const muKgPerM = r.muKgPerM ?? calculateLinearMassDensityKgPerM(diameterMm, densityKgM3);
    const key = `${r.forkHz}|${r.massKg.toFixed(1)}|${diameterMm.toFixed(2)}|${material.id}`;

    const existing = groupMap.get(key);
    if (existing) {
      existing.items.push(r);
    } else {
      groupMap.set(key, {
        forkHz: r.forkHz,
        massKg: r.massKg,
        tensionN: r.tensionN,
        diameterMm,
        materialId: material.id,
        materialName: material.nameEn,
        densityKgM3,
        muKgPerM,
        items: [r],
      });
    }

    totalErrPct += (Math.abs(r.frequencyHz - r.forkHz) / r.forkHz) * 100;
  }

  const groups: SonometerConditionGroup[] = Array.from(groupMap.entries()).map(([key, g]) => {
    const count = g.items.length;
    const avgL = g.items.reduce((s, x) => s + x.lengthCm, 0) / count;
    const avgN = g.items.reduce((s, x) => s + x.frequencyHz, 0) / count;
    const avgErr =
      g.items.reduce((s, x) => s + (Math.abs(x.frequencyHz - x.forkHz) / x.forkHz) * 100, 0) /
      count;
    return {
      key,
      forkHz: g.forkHz,
      massKg: g.massKg,
      tensionN: g.tensionN,
      diameterMm: g.diameterMm,
      materialId: g.materialId,
      materialName: g.materialName,
      densityKgM3: g.densityKgM3,
      muKgPerM: g.muKgPerM,
      count,
      averageLengthCm: roundTo(avgL, 1),
      averageN: roundTo(avgN, 1),
      averageFreqErrorPct: roundTo(avgErr, 2),
    };
  });

  const hasMixedConditions = groups.length > 1;
  return {
    count: readings.length,
    hasMixedConditions,
    groups,
    averageN: hasMixedConditions ? null : groups[0].averageN,
    averageFreqErrorPct: roundTo(totalErrPct / readings.length, 2),
  };
}
