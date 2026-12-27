export type HybridTransistorId = 'bc547b' | '2n2222a';
export type HybridCurveMode = 'output' | 'input';

export interface HybridTransistorSpec {
  id: HybridTransistorId;
  /** Safe pre-measurement label (never leaks h-parameters) */
  label: string;
  /** Revealed only after result unlock */
  revealedName: string;
  /** True small-signal forward current gain h_fe at Q-point (V_CE = 6 V, I_B = 40 uA) */
  hfeStd: number;
  /** True small-signal input resistance h_ie (ohm) at Q-point */
  hieStdOhm: number;
  /** True small-signal output conductance h_oe (microsiemens) at Q-point */
  hoeStdMicroS: number;
  /** True small-signal reverse voltage ratio h_re (dimensionless) */
  hreStd: number;
}

export const HYBRID_TRANSISTORS: Record<HybridTransistorId, HybridTransistorSpec> = {
  bc547b: {
    id: 'bc547b',
    label: 'NPN Specimen A (BC547B Silicon)',
    revealedName: 'BC547B Silicon NPN',
    hfeStd: 120,
    hieStdOhm: 1200,
    hoeStdMicroS: 40,
    hreStd: 2.0e-4,
  },
  '2n2222a': {
    id: '2n2222a',
    label: 'NPN Specimen B (2N2222A Silicon)',
    revealedName: '2N2222A Silicon NPN',
    hfeStd: 100,
    hieStdOhm: 1050,
    hoeStdMicroS: 50,
    hreStd: 2.5e-4,
  },
};

export const HYBRID_TRANSISTOR_LIST: HybridTransistorSpec[] = [
  HYBRID_TRANSISTORS.bc547b,
  HYBRID_TRANSISTORS['2n2222a'],
];

export const HYBRID_Q_VCE_V = 6.0;
export const HYBRID_Q_IB_UA = 40.0;
export const HYBRID_IB_PRESETS_UA = [20, 40, 60] as const;
export const HYBRID_VCE_PRESETS_V = [0.2, 0.5, 2.0, 6.0, 10.0] as const;
export const HYBRID_INPUT_VCE_PRESETS_V = [2.0, 6.0] as const;
export const HYBRID_VBE_PRESETS_V = [0.55, 0.656, 0.68, 0.704, 0.728] as const;
export const HYBRID_MIN_READINGS = 5;

export interface HybridReading {
  id: string;
  transistorId: HybridTransistorId;
  mode: HybridCurveMode;
  /** Base current I_B in μA (1 dp) */
  ibUa: number;
  /** Collector-emitter voltage V_CE in V (1 dp) */
  vceV: number;
  /** Collector current I_C in mA (2 dp) */
  icMa: number;
  /** Base-emitter voltage V_BE in V (3 dp) */
  vbeV: number;
}

export interface HybridLiveState {
  powerOn: boolean;
  transistorId: HybridTransistorId;
  mode: HybridCurveMode;
  ibUa: number;
  vceV: number;
  icMa: number;
  vbeV: number;
  region: 'OFF' | 'CUTOFF' | 'SATURATION' | 'ACTIVE';
}

export interface HybridHParamSummary {
  totalReadings: number;
  outputReadingsCount: number;
  inputReadingsCount: number;
  minReadingsRequired: number;
  isUnlocked: boolean;
  hasSetupMismatch: boolean;
  recordedTransistorId: HybridTransistorId | null;
  unlockReason: string | null;
  /** Extracted forward current gain h_fe = dI_C / dI_B at constant active V_CE */
  hfe: number | null;
  hfeDetail: string | null;
  /** Extracted input impedance h_ie = dV_BE / dI_B (ohm) at constant V_CE */
  hieOhm: number | null;
  hieDetail: string | null;
  /** Extracted output admittance h_oe = dI_C / dV_CE (siemens) at constant I_B */
  hoeSiemens: number | null;
  hoeMicroS: number | null;
  hoeDetail: string | null;
  /** Optional reverse voltage ratio h_re = dV_BE / dV_CE if >=2 input V_CE values recorded */
  hre: number | null;
  /** Reference standard values (exposed ONLY when unlocked) */
  hfeStd: number | null;
  hieStdOhm: number | null;
  hoeStdMicroS: number | null;
  errorHfePct: number | null;
  errorHiePct: number | null;
  errorHoePct: number | null;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Computes base-emitter voltage V_BE (V) for a given base current I_B (μA) and V_CE (V)
 * so that in the active conduction region (I_B >= 10 μA), dV_BE / dI_B = h_ie exactly
 * and dV_BE / dV_CE = h_re.
 */
export function computeVbeForIb(
  ibUa: number,
  vceV: number,
  transistorId: HybridTransistorId
): number {
  const spec = HYBRID_TRANSISTORS[transistorId];
  if (ibUa <= 0.05) return 0;
  const vbeQ = 0.68 + spec.hreStd * (vceV - HYBRID_Q_VCE_V);
  if (ibUa >= 10) {
    // Exact linear dynamic resistance h_ie around Q-point (I_B = 40 uA)
    const vbe = vbeQ + (ibUa - HYBRID_Q_IB_UA) * 1e-6 * spec.hieStdOhm;
    return roundTo(Math.max(0.5, Math.min(0.85, vbe)), 3);
  }
  // Smooth sub-threshold silicon B-E knee below 10 uA
  const vAt10 = vbeQ + (10 - HYBRID_Q_IB_UA) * 1e-6 * spec.hieStdOhm;
  const frac = Math.log(1 + ibUa) / Math.log(11);
  return roundTo(0.42 + frac * (vAt10 - 0.42), 3);
}

/**
 * Computes base current I_B (μA) for a given V_BE (V) and fixed V_CE (V) (Input mode).
 */
export function computeIbForVbe(
  vbeV: number,
  vceV: number,
  transistorId: HybridTransistorId
): number {
  const spec = HYBRID_TRANSISTORS[transistorId];
  const vbeQ = 0.68 + spec.hreStd * (vceV - HYBRID_Q_VCE_V);
  const vAt10 = vbeQ + (10 - HYBRID_Q_IB_UA) * 1e-6 * spec.hieStdOhm;
  if (vbeV <= 0.42) return 0;
  if (vbeV < vAt10) {
    const frac = (vbeV - 0.42) / Math.max(0.01, vAt10 - 0.42);
    return roundTo(Math.max(0, Math.pow(11, frac) - 1), 1);
  }
  const ib = HYBRID_Q_IB_UA + ((vbeV - vbeQ) / spec.hieStdOhm) * 1e6;
  return roundTo(Math.max(0, Math.min(100, ib)), 1);
}

/**
 * Computes collector current I_C (mA) for given I_B (μA) and V_CE (V).
 * Active region (V_CE >= 1.5 V): exact slope dI_C/dI_B = h_fe at V_CE = 6 V,
 * and exact Early slope dI_C/dV_CE = h_oe at I_B = 40 μA.
 */
export function computeCollectorCurrentMa(
  ibUa: number,
  vceV: number,
  transistorId: HybridTransistorId
): number {
  const spec = HYBRID_TRANSISTORS[transistorId];
  if (vceV <= 0.001) return 0;
  const sat = 1 - Math.exp(-vceV / 0.14);
  if (ibUa <= 0.05) {
    // Tiny collector leakage current I_CEO
    return roundTo(sat * 0.02, 2);
  }
  const ibMa = ibUa / 1000;
  const earlyMa = (spec.hoeStdMicroS * 1e-3) * (ibUa / HYBRID_Q_IB_UA) * (vceV - HYBRID_Q_VCE_V);
  const ic = sat * Math.max(0, spec.hfeStd * ibMa + earlyMa + 0.02);
  return roundTo(ic, 2);
}

export function computeHybridLiveState(
  powerOn: boolean,
  transistorId: HybridTransistorId,
  mode: HybridCurveMode,
  selectedIbUa: number,
  selectedVceV: number,
  selectedVbeV: number
): HybridLiveState {
  if (!powerOn) {
    return {
      powerOn: false,
      transistorId,
      mode,
      ibUa: 0,
      vceV: 0,
      icMa: 0,
      vbeV: 0,
      region: 'OFF',
    };
  }

  const vceV = roundTo(Math.max(0, Math.min(10, selectedVceV)), 1);
  let ibUa: number;
  let vbeV: number;

  if (mode === 'output') {
    ibUa = roundTo(Math.max(0, Math.min(80, selectedIbUa)), 1);
    vbeV = computeVbeForIb(ibUa, vceV, transistorId);
  } else {
    vbeV = roundTo(Math.max(0, Math.min(0.8, selectedVbeV)), 3);
    ibUa = computeIbForVbe(vbeV, vceV, transistorId);
  }

  const icMa = computeCollectorCurrentMa(ibUa, vceV, transistorId);
  const region: HybridLiveState['region'] =
    ibUa < 1 ? 'CUTOFF' : vceV < 1.0 ? 'SATURATION' : 'ACTIVE';

  return {
    powerOn: true,
    transistorId,
    mode,
    ibUa,
    vceV,
    icMa,
    vbeV,
    region,
  };
}

export interface HybridValidationResult {
  ok: boolean;
  reason?: string;
}

export function validateHybridReading(
  live: HybridLiveState,
  existing: HybridReading[]
): HybridValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ON the DC bias power supplies (V_BB & V_CC) first to bias the NPN transistor.',
    };
  }
  if (existing.length > 0 && existing[0].transistorId !== live.transistorId) {
    return {
      ok: false,
      reason:
        'Transistor specimen changed from recorded readings. Restore the recorded specimen or clear readings first.',
    };
  }
  const duplicate = existing.some((r) => {
    if (r.mode !== live.mode) return false;
    if (live.mode === 'output') {
      return Math.abs(r.ibUa - live.ibUa) < 0.5 && Math.abs(r.vceV - live.vceV) < 0.08;
    }
    return Math.abs(r.vceV - live.vceV) < 0.08 && Math.abs(r.vbeV - live.vbeV) < 0.002;
  });
  if (duplicate) {
    return {
      ok: false,
      reason:
        live.mode === 'output'
          ? `Duplicate output point refused (I_B = ${live.ibUa.toFixed(1)} μA, V_CE = ${live.vceV.toFixed(1)} V already recorded).`
          : `Duplicate input point refused (V_CE = ${live.vceV.toFixed(1)} V, V_BE = ${live.vbeV.toFixed(3)} V already recorded).`,
    };
  }
  return { ok: true };
}

export function buildHybridReading(live: HybridLiveState): HybridReading | null {
  if (!live.powerOn) return null;
  return {
    id: `hp-${live.mode}-${Date.now()}-${Math.round(Math.random() * 1e4)}`,
    transistorId: live.transistorId,
    mode: live.mode,
    ibUa: roundTo(live.ibUa, 1),
    vceV: roundTo(live.vceV, 1),
    icMa: roundTo(live.icMa, 2),
    vbeV: roundTo(live.vbeV, 3),
  };
}

/**
 * Extracts h_fe, h_ie, h_oe (and optional h_re) strictly from displayed recorded readings.
 */
export function computeHybridSummary(
  readings: HybridReading[],
  currentTransistorId: HybridTransistorId
): HybridHParamSummary {
  const totalReadings = readings.length;
  const outputRows = readings.filter((r) => r.mode === 'output');
  const inputRows = readings.filter((r) => r.mode === 'input');

  const base = readings[0] ?? null;
  const recordedTransistorId = base ? base.transistorId : null;
  const hasSetupMismatch = base !== null && base.transistorId !== currentTransistorId;

  // 1. Extract h_fe = ΔI_C / ΔI_B at constant active V_CE (preferring V_CE closest to 6.0 V)
  const activeOutput = outputRows.filter((r) => r.vceV >= 1.5 && r.ibUa >= 5);
  let hfe: number | null = null;
  let hfeDetail: string | null = null;

  const byVce = new Map<number, HybridReading[]>();
  for (const r of activeOutput) {
    const key = roundTo(r.vceV, 1);
    const list = byVce.get(key) ?? [];
    list.push(r);
    byVce.set(key, list);
  }
  const vceCandidates = Array.from(byVce.entries())
    .filter(([, rows]) => new Set(rows.map((x) => x.ibUa)).size >= 2)
    .sort((a, b) => Math.abs(a[0] - HYBRID_Q_VCE_V) - Math.abs(b[0] - HYBRID_Q_VCE_V));

  if (vceCandidates.length > 0) {
    const [vceVal, rows] = vceCandidates[0];
    const sorted = [...rows].sort((a, b) => a.ibUa - b.ibUa);
    const p1 = sorted[0];
    const p2 = sorted[sorted.length - 1];
    const dIcMa = p2.icMa - p1.icMa;
    const dIbMa = (p2.ibUa - p1.ibUa) / 1000;
    if (dIbMa > 1e-6) {
      hfe = dIcMa / dIbMa;
      hfeDetail = `At V_CE = ${vceVal.toFixed(1)} V: ΔI_C / ΔI_B = (${p2.icMa.toFixed(2)} − ${p1.icMa.toFixed(2)}) mA / ((${p2.ibUa.toFixed(1)} − ${p1.ibUa.toFixed(1)}) × 10⁻³ mA)`;
    }
  }

  // 2. Extract h_oe = ΔI_C / ΔV_CE at constant I_B in active region (preferring I_B closest to 40 uA)
  let hoeSiemens: number | null = null;
  let hoeMicroS: number | null = null;
  let hoeDetail: string | null = null;

  const byIb = new Map<number, HybridReading[]>();
  for (const r of activeOutput) {
    const key = roundTo(r.ibUa, 1);
    const list = byIb.get(key) ?? [];
    list.push(r);
    byIb.set(key, list);
  }
  const ibCandidates = Array.from(byIb.entries())
    .filter(([, rows]) => new Set(rows.map((x) => x.vceV)).size >= 2)
    .sort((a, b) => Math.abs(a[0] - HYBRID_Q_IB_UA) - Math.abs(b[0] - HYBRID_Q_IB_UA));

  if (ibCandidates.length > 0) {
    const [ibVal, rows] = ibCandidates[0];
    const sorted = [...rows].sort((a, b) => a.vceV - b.vceV);
    const p1 = sorted[0];
    const p2 = sorted[sorted.length - 1];
    const dIcA = (p2.icMa - p1.icMa) * 1e-3;
    const dVce = p2.vceV - p1.vceV;
    if (dVce > 0.2) {
      hoeSiemens = dIcA / dVce;
      hoeMicroS = hoeSiemens * 1e6;
      hoeDetail = `At I_B = ${ibVal.toFixed(1)} μA: ΔI_C / ΔV_CE = (${p2.icMa.toFixed(2)} − ${p1.icMa.toFixed(2)}) mA / (${p2.vceV.toFixed(1)} − ${p1.vceV.toFixed(1)}) V`;
    }
  }

  // 3. Extract h_ie = ΔV_BE / ΔI_B at constant V_CE in active input region (I_B >= 10 uA)
  const activeInput = inputRows.filter((r) => r.ibUa >= 10);
  let hieOhm: number | null = null;
  let hieDetail: string | null = null;

  const inByVce = new Map<number, HybridReading[]>();
  for (const r of activeInput) {
    const key = roundTo(r.vceV, 1);
    const list = inByVce.get(key) ?? [];
    list.push(r);
    inByVce.set(key, list);
  }
  const inCandidates = Array.from(inByVce.entries())
    .filter(([, rows]) => new Set(rows.map((x) => x.ibUa)).size >= 2)
    .sort((a, b) => Math.abs(a[0] - HYBRID_Q_VCE_V) - Math.abs(b[0] - HYBRID_Q_VCE_V));

  if (inCandidates.length > 0) {
    const [vceVal, rows] = inCandidates[0];
    const sorted = [...rows].sort((a, b) => a.ibUa - b.ibUa);
    const p1 = sorted[0];
    const p2 = sorted[sorted.length - 1];
    const dVbe = p2.vbeV - p1.vbeV;
    const dIbA = (p2.ibUa - p1.ibUa) * 1e-6;
    if (dIbA > 1e-9) {
      hieOhm = dVbe / dIbA;
      hieDetail = `At V_CE = ${vceVal.toFixed(1)} V: ΔV_BE / ΔI_B = (${p2.vbeV.toFixed(3)} − ${p1.vbeV.toFixed(3)}) V / ((${p2.ibUa.toFixed(1)} − ${p1.ibUa.toFixed(1)}) × 10⁻⁶ A)`;
    }
  }

  // Optional h_re if input points recorded at >=2 V_CE with matching I_B
  let hre: number | null = null;
  if (inByVce.size >= 2) {
    const vces = Array.from(inByVce.keys()).sort((a, b) => a - b);
    const lowRows = inByVce.get(vces[0])!;
    const highRows = inByVce.get(vces[vces.length - 1])!;
    for (const lr of lowRows) {
      const match = highRows.find((hr) => Math.abs(hr.ibUa - lr.ibUa) < 1.5);
      if (match && vces[vces.length - 1] - vces[0] >= 1) {
        hre = Math.abs((match.vbeV - lr.vbeV) / (match.vceV - lr.vceV));
        break;
      }
    }
  }

  const missingParts: string[] = [];
  if (hfe === null) missingParts.push('≥2 distinct I_B output readings at one active V_CE (for h_fe)');
  if (hoeSiemens === null) missingParts.push('≥2 active V_CE output readings at one fixed I_B (for h_oe)');
  if (hieOhm === null) missingParts.push('≥2 active input readings at one fixed V_CE (for h_ie)');

  const isUnlocked =
    !hasSetupMismatch &&
    totalReadings >= HYBRID_MIN_READINGS &&
    hfe !== null &&
    hieOhm !== null &&
    hoeSiemens !== null;

  let unlockReason: string | null = null;
  if (hasSetupMismatch) {
    unlockReason =
      'Transistor specimen changed from recorded setup. Restore the recorded specimen or clear readings to unlock h-parameters.';
  } else if (!isUnlocked) {
    unlockReason =
      missingParts.length > 0
        ? `To extract all h-parameters, record: ${missingParts.join('; ')}.`
        : `Record at least ${HYBRID_MIN_READINGS} total characteristic points (${HYBRID_MIN_READINGS - totalReadings} more needed).`;
  }

  if (!isUnlocked || !base || hfe === null || hieOhm === null || hoeMicroS === null) {
    return {
      totalReadings,
      outputReadingsCount: outputRows.length,
      inputReadingsCount: inputRows.length,
      minReadingsRequired: HYBRID_MIN_READINGS,
      isUnlocked: false,
      hasSetupMismatch,
      recordedTransistorId,
      unlockReason,
      hfe: null,
      hfeDetail: null,
      hieOhm: null,
      hieDetail: null,
      hoeSiemens: null,
      hoeMicroS: null,
      hoeDetail: null,
      hre: null,
      hfeStd: null,
      hieStdOhm: null,
      hoeStdMicroS: null,
      errorHfePct: null,
      errorHiePct: null,
      errorHoePct: null,
    };
  }

  const spec = HYBRID_TRANSISTORS[base.transistorId];
  return {
    totalReadings,
    outputReadingsCount: outputRows.length,
    inputReadingsCount: inputRows.length,
    minReadingsRequired: HYBRID_MIN_READINGS,
    isUnlocked: true,
    hasSetupMismatch: false,
    recordedTransistorId,
    unlockReason: null,
    hfe,
    hfeDetail,
    hieOhm,
    hieDetail,
    hoeSiemens,
    hoeMicroS,
    hoeDetail,
    hre,
    hfeStd: spec.hfeStd,
    hieStdOhm: spec.hieStdOhm,
    hoeStdMicroS: spec.hoeStdMicroS,
    errorHfePct: (Math.abs(hfe - spec.hfeStd) / spec.hfeStd) * 100,
    errorHiePct: (Math.abs(hieOhm - spec.hieStdOhm) / spec.hieStdOhm) * 100,
    errorHoePct: (Math.abs(hoeMicroS - spec.hoeStdMicroS) / spec.hoeStdMicroS) * 100,
  };
}
