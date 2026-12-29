/**
 * Pure physics model & analysis engine for the Solar Cell Characteristics experiment.
 *
 * Ideal single-diode solar cell equation under constant irradiance E:
 *   I(V) = I_sc(E) - I_0 * (exp(V / (n * V_T)) - 1)
 *   V = I(V) * R_L   (load line intersection solved via bisection)
 *   P = V * I
 *   FF = P_max / (V_oc * I_sc)
 *   η  = P_max / P_in,  where P_in = E * A_cell
 */

export type SolarCellTypeId = 'mono-si' | 'poly-si';

export interface SolarCellSpec {
  id: SolarCellTypeId;
  name: string;
  shortLabel: string;
  /** Active illuminated cell area in cm^2 */
  areaCm2: number;
  /** Active illuminated cell area in m^2 */
  areaM2: number;
  /** Short-circuit current at 1000 W/m^2 (mA) */
  isc1000Ma: number;
  /** Open-circuit voltage at 1000 W/m^2 (V) */
  voc1000V: number;
  /** Diode ideality factor n */
  idealityFactor: number;
  /** Color theme accent */
  color: string;
}

export interface LampPreset {
  id: string;
  label: string;
  shortLabel: string;
  /** Lamp-to-cell distance in cm */
  distanceCm: number;
  /** Incident irradiance E in W/m^2 */
  irradianceWm2: number;
}

export const THERMAL_VOLTAGE_V = 0.02585; // kT/q at 300 K
export const SOLAR_MIN_READINGS = 3;
export const SOLAR_RL_MIN_OHM = 0;
export const SOLAR_RL_MAX_OHM = 100;

export const SOLAR_CELLS: Record<SolarCellTypeId, SolarCellSpec> = {
  'mono-si': {
    id: 'mono-si',
    name: 'Monocrystalline Silicon Cell (12.0 cm²)',
    shortLabel: 'Mono-Si',
    areaCm2: 12.0,
    areaM2: 0.0012,
    isc1000Ma: 420.0,
    voc1000V: 0.61,
    idealityFactor: 1.35,
    color: '#0284c7',
  },
  'poly-si': {
    id: 'poly-si',
    name: 'Polycrystalline Silicon Cell (12.0 cm²)',
    shortLabel: 'Poly-Si',
    areaCm2: 12.0,
    areaM2: 0.0012,
    isc1000Ma: 360.0,
    voc1000V: 0.585,
    idealityFactor: 1.5,
    color: '#6366f1',
  },
};

export const SOLAR_CELL_LIST: SolarCellSpec[] = [SOLAR_CELLS['mono-si'], SOLAR_CELLS['poly-si']];

export const LAMP_PRESETS: LampPreset[] = [
  {
    id: 'lamp-20cm',
    label: '20 cm · 1000 W/m² (1 Sun)',
    shortLabel: '1000 W/m²',
    distanceCm: 20,
    irradianceWm2: 1000,
  },
  {
    id: 'lamp-26cm',
    label: '26 cm · 600 W/m²',
    shortLabel: '600 W/m²',
    distanceCm: 26,
    irradianceWm2: 600,
  },
  {
    id: 'lamp-34cm',
    label: '34 cm · 350 W/m²',
    shortLabel: '350 W/m²',
    distanceCm: 34,
    irradianceWm2: 350,
  },
];

export const QUICK_LOAD_PRESETS: Array<{ label: string; rLoadOhm: number | null }> = [
  { label: '0 Ω (SC)', rLoadOhm: 0 },
  { label: '0.5 Ω', rLoadOhm: 0.5 },
  { label: '1.0 Ω', rLoadOhm: 1.0 },
  { label: '1.3 Ω', rLoadOhm: 1.3 },
  { label: '1.6 Ω', rLoadOhm: 1.6 },
  { label: '2.0 Ω', rLoadOhm: 2.0 },
  { label: '3.0 Ω', rLoadOhm: 3.0 },
  { label: '5.0 Ω', rLoadOhm: 5.0 },
  { label: '12 Ω', rLoadOhm: 12.0 },
  { label: '∞ (OC)', rLoadOhm: null },
];

export function getLampPreset(id: string): LampPreset {
  return LAMP_PRESETS.find((p) => p.id === id) ?? LAMP_PRESETS[0];
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function makeSolarSetupSignature(cellId: SolarCellTypeId, lampId: string): string {
  return `${cellId}|${lampId}`;
}

export function formatLoadOhm(rLoadOhm: number | null): string {
  if (rLoadOhm === null) return '∞ (Open)';
  if (rLoadOhm === 0) return '0.0 (Short)';
  return rLoadOhm < 10 ? rLoadOhm.toFixed(1) : rLoadOhm.toFixed(1);
}

export interface SolarReferenceMetrics {
  vocV: number;
  iscMa: number;
  vmpV: number;
  impMa: number;
  pMaxMw: number;
  incidentPowerMw: number;
  fillFactor: number;
  efficiencyPct: number;
}

/**
 * Computes reverse saturation current I0 (in mA) for a cell at 300 K.
 */
function getCellI0Ma(cell: SolarCellSpec): number {
  const nVt = cell.idealityFactor * THERMAL_VOLTAGE_V;
  return cell.isc1000Ma / (Math.exp(cell.voc1000V / nVt) - 1);
}

/**
 * Exact current I(V) in mA at given terminal voltage V (in V) under irradiance E.
 */
export function computeCellCurrentMa(
  cellId: SolarCellTypeId,
  irradianceWm2: number,
  voltageV: number
): number {
  const cell = SOLAR_CELLS[cellId];
  const nVt = cell.idealityFactor * THERMAL_VOLTAGE_V;
  const iscMa = cell.isc1000Ma * (irradianceWm2 / 1000);
  const i0Ma = getCellI0Ma(cell);
  const raw = iscMa - i0Ma * (Math.exp(voltageV / nVt) - 1);
  return Math.max(0, raw);
}

/**
 * Exact open-circuit voltage V_oc (in V) at irradiance E.
 */
export function computeCellVocV(cellId: SolarCellTypeId, irradianceWm2: number): number {
  const cell = SOLAR_CELLS[cellId];
  const nVt = cell.idealityFactor * THERMAL_VOLTAGE_V;
  const iscMa = cell.isc1000Ma * (irradianceWm2 / 1000);
  const i0Ma = getCellI0Ma(cell);
  return nVt * Math.log(iscMa / i0Ma + 1);
}

/**
 * Solves operating point (V, I, P) for a given load resistance R_L (null = open circuit).
 */
export function solveSolarOperatingPoint(
  cellId: SolarCellTypeId,
  irradianceWm2: number,
  rLoadOhm: number | null
): { voltageV: number; currentMa: number; powerMw: number } {
  const cell = SOLAR_CELLS[cellId];
  const iscMa = cell.isc1000Ma * (irradianceWm2 / 1000);
  const vocV = computeCellVocV(cellId, irradianceWm2);

  if (rLoadOhm === null) {
    return { voltageV: vocV, currentMa: 0, powerMw: 0 };
  }
  if (rLoadOhm <= 0) {
    return { voltageV: 0, currentMa: iscMa, powerMw: 0 };
  }

  // Solve (I(V) / 1000) * R_L - V = 0 on [0, vocV]
  let lo = 0;
  let hi = vocV;
  for (let iter = 0; iter < 60; iter++) {
    const mid = 0.5 * (lo + hi);
    const iA = computeCellCurrentMa(cellId, irradianceWm2, mid) / 1000;
    const f = iA * rLoadOhm - mid;
    if (f > 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const v = 0.5 * (lo + hi);
  const iMa = computeCellCurrentMa(cellId, irradianceWm2, v);
  return { voltageV: v, currentMa: iMa, powerMw: v * iMa };
}

/**
 * Computes theoretical reference solar cell metrics (V_oc, I_sc, P_max, FF, η).
 */
export function computeSolarReferenceMetrics(
  cellId: SolarCellTypeId,
  lampId: string
): SolarReferenceMetrics {
  const cell = SOLAR_CELLS[cellId];
  const lamp = getLampPreset(lampId);
  const iscMa = cell.isc1000Ma * (lamp.irradianceWm2 / 1000);
  const vocV = computeCellVocV(cellId, lamp.irradianceWm2);

  // Golden-section search on [0, vocV] for maximum power P(V) = V * I(V)
  const phi = (Math.sqrt(5) - 1) / 2;
  let a = 0;
  let b = vocV;
  let c = b - phi * (b - a);
  let d = a + phi * (b - a);
  for (let i = 0; i < 60; i++) {
    const pc = c * computeCellCurrentMa(cellId, lamp.irradianceWm2, c);
    const pd = d * computeCellCurrentMa(cellId, lamp.irradianceWm2, d);
    if (pc > pd) {
      b = d;
      d = c;
      c = b - phi * (b - a);
    } else {
      a = c;
      c = d;
      d = a + phi * (b - a);
    }
  }
  const vmpV = 0.5 * (a + b);
  const impMa = computeCellCurrentMa(cellId, lamp.irradianceWm2, vmpV);
  const pMaxMw = vmpV * impMa;
  const incidentPowerMw = lamp.irradianceWm2 * cell.areaM2 * 1000;
  const fillFactor = pMaxMw / (vocV * iscMa);
  const efficiencyPct = (pMaxMw / incidentPowerMw) * 100;

  return {
    vocV: roundTo(vocV, 3),
    iscMa: roundTo(iscMa, 1),
    vmpV: roundTo(vmpV, 3),
    impMa: roundTo(impMa, 1),
    pMaxMw: roundTo(pMaxMw, 2),
    incidentPowerMw: roundTo(incidentPowerMw, 1),
    fillFactor: roundTo(fillFactor, 4),
    efficiencyPct: roundTo(efficiencyPct, 2),
  };
}

export interface SolarLiveState {
  powerOn: boolean;
  cellId: SolarCellTypeId;
  lampId: string;
  irradianceWm2: number;
  distanceCm: number;
  areaCm2: number;
  incidentPowerMw: number;
  /** null means open-circuit (∞ Ω) */
  rLoadOhm: number | null;
  voltageV: number | null;
  currentMa: number | null;
  powerMw: number | null;
  setupSignature: string;
}

export function computeSolarLiveState(params: {
  powerOn: boolean;
  cellId: SolarCellTypeId;
  lampId: string;
  rLoadOhm: number | null;
}): SolarLiveState {
  const cell = SOLAR_CELLS[params.cellId];
  const lamp = getLampPreset(params.lampId);
  const rLoadOhm =
    params.rLoadOhm === null
      ? null
      : roundTo(Math.min(SOLAR_RL_MAX_OHM, Math.max(SOLAR_RL_MIN_OHM, params.rLoadOhm)), 2);
  const incidentPowerMw = roundTo(lamp.irradianceWm2 * cell.areaM2 * 1000, 1);
  const setupSignature = makeSolarSetupSignature(params.cellId, params.lampId);

  if (!params.powerOn) {
    return {
      powerOn: false,
      cellId: params.cellId,
      lampId: params.lampId,
      irradianceWm2: lamp.irradianceWm2,
      distanceCm: lamp.distanceCm,
      areaCm2: cell.areaCm2,
      incidentPowerMw,
      rLoadOhm,
      voltageV: null,
      currentMa: null,
      powerMw: null,
      setupSignature,
    };
  }

  const op = solveSolarOperatingPoint(params.cellId, lamp.irradianceWm2, rLoadOhm);
  const voltageV = roundTo(op.voltageV, 3);
  const currentMa = roundTo(op.currentMa, 1);
  const powerMw = roundTo(voltageV * currentMa, 2);

  return {
    powerOn: true,
    cellId: params.cellId,
    lampId: params.lampId,
    irradianceWm2: lamp.irradianceWm2,
    distanceCm: lamp.distanceCm,
    areaCm2: cell.areaCm2,
    incidentPowerMw,
    rLoadOhm,
    voltageV,
    currentMa,
    powerMw,
    setupSignature,
  };
}

export interface SolarReading {
  id: string;
  cellId: SolarCellTypeId;
  lampId: string;
  setupSignature: string;
  rLoadOhm: number | null;
  voltageV: number;
  currentMa: number;
  powerMw: number;
  createdAt: number;
}

export function makeSolarLoadKey(rLoadOhm: number | null): string {
  return rLoadOhm === null ? 'OC' : rLoadOhm.toFixed(2);
}

export interface SolarValidation {
  ok: boolean;
  reason?: string;
}

export function validateSolarReading(
  live: SolarLiveState,
  existing: SolarReading[]
): SolarValidation {
  if (!live.powerOn || live.voltageV === null || live.currentMa === null) {
    return {
      ok: false,
      reason: 'Switch ON the Illumination Lamp before recording voltmeter and ammeter readings.',
    };
  }
  if (existing.length > 0 && existing[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'Cell type or lamp irradiance changed after recording. Restore the recorded setup or clear the table first.',
    };
  }
  const key = makeSolarLoadKey(live.rLoadOhm);
  const dup = existing.some(
    (r) => r.setupSignature === live.setupSignature && makeSolarLoadKey(r.rLoadOhm) === key
  );
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate load resistance R_L = ${formatLoadOhm(live.rLoadOhm)} already recorded. Adjust the load rheostat to a new value.`,
    };
  }
  return { ok: true };
}

export function createSolarReading(live: SolarLiveState): SolarReading {
  const voltageV = roundTo(live.voltageV ?? 0, 3);
  const currentMa = roundTo(live.currentMa ?? 0, 1);
  const powerMw = roundTo(voltageV * currentMa, 2);
  return {
    id: `sc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    cellId: live.cellId,
    lampId: live.lampId,
    setupSignature: live.setupSignature,
    rLoadOhm: live.rLoadOhm,
    voltageV,
    currentMa,
    powerMw,
    createdAt: Date.now(),
  };
}

export interface SolarSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  isUnlocked: boolean;
  unlockReason?: string;
  setupMismatch: boolean;
  recordedSetup: { cellId: SolarCellTypeId; lampId: string } | null;
  sortedReadings: SolarReading[];
  vocV: number | null;
  iscMa: number | null;
  vmpV: number | null;
  impMa: number | null;
  pMaxMw: number | null;
  incidentPowerMw: number | null;
  fillFactor: number | null;
  efficiencyPct: number | null;
  reference: SolarReferenceMetrics | null;
  pctErrorFF: number | null;
  pctErrorEff: number | null;
}

export function computeSolarSummary(
  readings: SolarReading[],
  currentSetupSignature: string
): SolarSummary {
  const totalReadings = readings.length;
  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      isUnlocked: false,
      unlockReason: `Record at least ${SOLAR_MIN_READINGS} distinct load resistances R_L (including 0 Ω short-circuit, knee region, and ∞ open-circuit) to compute V_oc, I_sc, FF, and η.`,
      setupMismatch: false,
      recordedSetup: null,
      sortedReadings: [],
      vocV: null,
      iscMa: null,
      vmpV: null,
      impMa: null,
      pMaxMw: null,
      incidentPowerMw: null,
      fillFactor: null,
      efficiencyPct: null,
      reference: null,
      pctErrorFF: null,
      pctErrorEff: null,
    };
  }

  const first = readings[0];
  const setupMismatch = first.setupSignature !== currentSetupSignature;
  const recordedSetup = { cellId: first.cellId, lampId: first.lampId };

  // Sort strictly by ascending voltage V (then descending current I) for clean I-V and P-V curves
  const sortedReadings = [...readings].sort((a, b) =>
    a.voltageV !== b.voltageV ? a.voltageV - b.voltageV : b.currentMa - a.currentMa
  );

  const distinctKeys = new Set(sortedReadings.map((r) => makeSolarLoadKey(r.rLoadOhm)));
  const distinctReadingsCount = distinctKeys.size;

  if (distinctReadingsCount < SOLAR_MIN_READINGS) {
    return {
      totalReadings,
      distinctReadingsCount,
      isUnlocked: false,
      unlockReason: `Record ${SOLAR_MIN_READINGS - distinctReadingsCount} more distinct load setting${SOLAR_MIN_READINGS - distinctReadingsCount === 1 ? '' : 's'} (${distinctReadingsCount}/${SOLAR_MIN_READINGS}) to unlock solar cell metrics.`,
      setupMismatch,
      recordedSetup,
      sortedReadings,
      vocV: null,
      iscMa: null,
      vmpV: null,
      impMa: null,
      pMaxMw: null,
      incidentPowerMw: null,
      fillFactor: null,
      efficiencyPct: null,
      reference: null,
      pctErrorFF: null,
      pctErrorEff: null,
    };
  }

  const cell = SOLAR_CELLS[first.cellId];
  const lamp = getLampPreset(first.lampId);
  const incidentPowerMw = roundTo(lamp.irradianceWm2 * cell.areaM2 * 1000, 1);
  const reference = computeSolarReferenceMetrics(first.cellId, first.lampId);

  const vocV = Math.max(...sortedReadings.map((r) => r.voltageV));
  const iscMa = Math.max(...sortedReadings.map((r) => r.currentMa));

  let bestRow = sortedReadings[0];
  for (const r of sortedReadings) {
    if (r.powerMw > bestRow.powerMw) {
      bestRow = r;
    }
  }

  const pMaxMw = bestRow.powerMw;
  const vmpV = bestRow.voltageV;
  const impMa = bestRow.currentMa;
  const idealProductMw = vocV * iscMa;
  const fillFactor = idealProductMw > 0 ? roundTo(pMaxMw / idealProductMw, 4) : 0;
  const efficiencyPct = incidentPowerMw > 0 ? roundTo((pMaxMw / incidentPowerMw) * 100, 2) : 0;

  const pctErrorFF =
    reference.fillFactor > 0
      ? roundTo((Math.abs(fillFactor - reference.fillFactor) / reference.fillFactor) * 100, 2)
      : 0;
  const pctErrorEff =
    reference.efficiencyPct > 0
      ? roundTo(
          (Math.abs(efficiencyPct - reference.efficiencyPct) / reference.efficiencyPct) * 100,
          2
        )
      : 0;

  return {
    totalReadings,
    distinctReadingsCount,
    isUnlocked: true,
    setupMismatch,
    recordedSetup,
    sortedReadings,
    vocV,
    iscMa,
    vmpV,
    impMa,
    pMaxMw,
    incidentPowerMw,
    fillFactor,
    efficiencyPct,
    reference,
    pctErrorFF,
    pctErrorEff,
  };
}
