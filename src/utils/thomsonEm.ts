export const THOMSON_MIN_READINGS = 3;

/** Accepted specific charge of the electron e/m (C/kg). */
export const THOMSON_ACCEPTED_EM = 1.7588e11;
/** Accepted e/m in units of 10^11 C/kg for clean display. */
export const THOMSON_ACCEPTED_EM_1E11 = 1.7588;

/** Helmholtz coil geometry (standard fine-beam Thomson apparatus). */
export const HELMHOLTZ_TURNS = 130;
export const HELMHOLTZ_RADIUS_M = 0.15;
const MU_0 = 4 * Math.PI * 1e-7;

/**
 * Axial magnetic field per ampere at the midpoint of a Helmholtz coil pair:
 * B / I = μ₀ (4/5)^(3/2) N / R  (converted to mT/A).
 */
export const HELMHOLTZ_K_MT_PER_A =
  MU_0 * Math.pow(4 / 5, 1.5) * (HELMHOLTZ_TURNS / HELMHOLTZ_RADIUS_M) * 1e3;

export const THOMSON_VOLTAGE_OPTIONS_V = [150, 200, 250, 300] as const;
export type ThomsonAnodeVoltageV = (typeof THOMSON_VOLTAGE_OPTIONS_V)[number];

export const THOMSON_CURRENT_MIN_A = 1.0;
export const THOMSON_CURRENT_MAX_A = 3.0;
export const THOMSON_CURRENT_STEP_A = 0.05;
export const THOMSON_CURRENT_PRESETS_A = [1.2, 1.5, 1.8, 2.1, 2.4, 2.7] as const;

export interface ThomsonLiveInput {
  powerOn: boolean;
  anodeVoltageV: ThomsonAnodeVoltageV;
  coilCurrentA: number;
}

export interface ThomsonLiveState {
  powerOn: boolean;
  anodeVoltageV: ThomsonAnodeVoltageV;
  coilCurrentA: number;
  magneticFieldMt: number;
  beamRadiusCm: number;
  beamDiameterCm: number;
  bSquaredMt2: number;
  invRSquaredM2: number;
  statusText: string;
}

export interface ThomsonReading {
  id: string;
  anodeVoltageV: ThomsonAnodeVoltageV;
  coilCurrentA: number;
  magneticFieldMt: number;
  beamRadiusCm: number;
  bSquaredMt2: number;
  invRSquaredM2: number;
  em1e11: number;
}

export interface ThomsonValidation {
  ok: boolean;
  reason?: string;
}

export interface ThomsonSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: ThomsonReading[];
  recordedVoltageV: ThomsonAnodeVoltageV | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  /** OLS slope of 1/r² (m⁻²) vs B² (mT²). */
  slopeM2PerMt2: number | null;
  interceptM2: number | null;
  rSquared: number | null;
  /** Specific charge e/m from graph slope in units of 10^11 C/kg. */
  emFromSlope1e11: number | null;
  /** Mean individual e/m in units of 10^11 C/kg. */
  emMean1e11: number | null;
  errorPct: number | null;
  meanErrorPct: number | null;
  xMinMt2: number | null;
  xMaxMt2: number | null;
}

function roundTo(n: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

/**
 * Deterministic tiny parallax/scale reading jitter (~±0.6% on radius)
 * so readings behave like a realistic fine-beam glass scale while remaining
 * reproducible across reloads and tests.
 */
function deterministicRadiusJitter(voltageV: number, currentA: number): number {
  const seed = Math.sin(voltageV * 0.173 + currentA * 11.41) * 43758.5453;
  const frac = seed - Math.floor(seed); // [0, 1)
  return 1 + (frac - 0.5) * 0.012; // ±0.6%
}

export function computeThomsonLiveState(input: ThomsonLiveInput): ThomsonLiveState {
  const currentA = roundTo(
    Math.max(THOMSON_CURRENT_MIN_A, Math.min(THOMSON_CURRENT_MAX_A, input.coilCurrentA)),
    2
  );
  const bMt = roundTo(HELMHOLTZ_K_MT_PER_A * currentA, 3);
  const bT = bMt * 1e-3;

  // Ideal circular electron beam radius r = (1 / B) * sqrt(2 V / (e/m))
  const idealRadiusM = Math.sqrt((2 * input.anodeVoltageV) / THOMSON_ACCEPTED_EM) / Math.max(bT, 1e-9);
  const measuredRadiusCm = roundTo(
    idealRadiusM * 100 * deterministicRadiusJitter(input.anodeVoltageV, currentA),
    2
  );
  const measuredDiameterCm = roundTo(measuredRadiusCm * 2, 2);
  const bSqMt2 = roundTo(bMt * bMt, 3);
  const rM = measuredRadiusCm / 100;
  const invRSqM2 = roundTo(1 / (rM * rM), 1);

  if (!input.powerOn) {
    return {
      powerOn: false,
      anodeVoltageV: input.anodeVoltageV,
      coilCurrentA: currentA,
      magneticFieldMt: 0,
      beamRadiusCm: 0,
      beamDiameterCm: 0,
      bSquaredMt2: 0,
      invRSquaredM2: 0,
      statusText: 'High-voltage anode and Helmholtz coil supplies are OFF. Switch Power ON to illuminate the circular electron beam.',
    };
  }

  return {
    powerOn: true,
    anodeVoltageV: input.anodeVoltageV,
    coilCurrentA: currentA,
    magneticFieldMt: bMt,
    beamRadiusCm: measuredRadiusCm,
    beamDiameterCm: measuredDiameterCm,
    bSquaredMt2: bSqMt2,
    invRSquaredM2: invRSqM2,
    statusText: `Circular electron beam steady at V = ${input.anodeVoltageV} V, I = ${currentA.toFixed(2)} A (B = ${bMt.toFixed(3)} mT) · Radius r = ${measuredRadiusCm.toFixed(2)} cm.`,
  };
}

export function validateThomsonReading(
  live: ThomsonLiveState,
  existing: ThomsonReading[]
): ThomsonValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch Power ON before recording a beam-radius reading.',
    };
  }
  if (existing.length > 0 && existing[0].anodeVoltageV !== live.anodeVoltageV) {
    return {
      ok: false,
      reason: `Recorded table uses V = ${existing[0].anodeVoltageV} V. Restore V = ${existing[0].anodeVoltageV} V to add more readings, or clear the table to start a new series.`,
    };
  }
  const dup = existing.some((r) => Math.abs(r.coilCurrentA - live.coilCurrentA) < 0.015);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading: I = ${live.coilCurrentA.toFixed(2)} A is already recorded. Adjust the Helmholtz coil current before recording again.`,
    };
  }
  return { ok: true };
}

export function createThomsonReading(live: ThomsonLiveState): ThomsonReading {
  const bMt = live.magneticFieldMt;
  const rCm = live.beamRadiusCm;
  const bSqMt2 = roundTo(bMt * bMt, 3);
  const rM = rCm / 100;
  const invRSqM2 = roundTo(1 / (rM * rM), 1);
  // e/m (in 10^11 C/kg) = (2 * V * 10^10 / (B_mT^2 * r_cm^2)) / 10^11 = 0.2 * V / (B_mT^2 * r_cm^2)
  const em1e11 = roundTo((0.2 * live.anodeVoltageV) / (bSqMt2 * rCm * rCm), 3);

  return {
    id: `em-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    anodeVoltageV: live.anodeVoltageV,
    coilCurrentA: live.coilCurrentA,
    magneticFieldMt: bMt,
    beamRadiusCm: rCm,
    bSquaredMt2: bSqMt2,
    invRSquaredM2: invRSqM2,
    em1e11,
  };
}

export function computeThomsonSummary(
  readings: ThomsonReading[],
  currentVoltageV: ThomsonAnodeVoltageV
): ThomsonSummary {
  const sortedReadings = [...readings].sort((a, b) => a.coilCurrentA - b.coilCurrentA);
  const totalReadings = sortedReadings.length;

  const distinctKeys = new Set(sortedReadings.map((r) => Math.round(r.coilCurrentA * 100)));
  const distinctReadingsCount = distinctKeys.size;

  const recordedVoltageV = sortedReadings.length > 0 ? sortedReadings[0].anodeVoltageV : null;
  const setupMismatch = recordedVoltageV !== null && recordedVoltageV !== currentVoltageV;
  const mismatchDetail = setupMismatch
    ? `Recorded series: V = ${recordedVoltageV} V (current selector: V = ${currentVoltageV} V).`
    : null;

  if (distinctReadingsCount < THOMSON_MIN_READINGS || recordedVoltageV === null) {
    const remaining = Math.max(0, THOMSON_MIN_READINGS - distinctReadingsCount);
    return {
      totalReadings,
      distinctReadingsCount,
      sortedReadings,
      recordedVoltageV,
      setupMismatch,
      mismatchDetail,
      isUnlocked: false,
      unlockReason: `Record at least ${THOMSON_MIN_READINGS} distinct coil current readings to unlock the e/m result (${remaining} more needed).`,
      slopeM2PerMt2: null,
      interceptM2: null,
      rSquared: null,
      emFromSlope1e11: null,
      emMean1e11: null,
      errorPct: null,
      meanErrorPct: null,
      xMinMt2: sortedReadings.length > 0 ? sortedReadings[0].bSquaredMt2 : null,
      xMaxMt2:
        sortedReadings.length > 0 ? sortedReadings[sortedReadings.length - 1].bSquaredMt2 : null,
    };
  }

  // Ordinary Least Squares fit of y = 1/r² (m⁻²) vs x = B² (mT²) using exact stored table values
  const n = sortedReadings.length;
  const sumX = sortedReadings.reduce((acc, r) => acc + r.bSquaredMt2, 0);
  const sumY = sortedReadings.reduce((acc, r) => acc + r.invRSquaredM2, 0);
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of sortedReadings) {
    const dx = r.bSquaredMt2 - meanX;
    const dy = r.invRSquaredM2 - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slope = sxx > 1e-12 ? sxy / sxx : 0;
  const intercept = meanY - slope * meanX;
  const rSquared = sxx > 1e-12 && syy > 1e-12 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;

  // e/m = 2 * V * slope * 10^6 C/kg -> in units of 10^11 C/kg = (2 * V * slope) / 1e5
  const emFromSlope1e11 = roundTo((2 * recordedVoltageV * slope) / 1e5, 3);
  const emMean1e11 = roundTo(
    sortedReadings.reduce((acc, r) => acc + r.em1e11, 0) / n,
    3
  );
  const errorPct = roundTo(
    (Math.abs(emFromSlope1e11 - THOMSON_ACCEPTED_EM_1E11) / THOMSON_ACCEPTED_EM_1E11) * 100,
    2
  );
  const meanErrorPct = roundTo(
    (Math.abs(emMean1e11 - THOMSON_ACCEPTED_EM_1E11) / THOMSON_ACCEPTED_EM_1E11) * 100,
    2
  );

  return {
    totalReadings,
    distinctReadingsCount,
    sortedReadings,
    recordedVoltageV,
    setupMismatch,
    mismatchDetail,
    isUnlocked: true,
    unlockReason: null,
    slopeM2PerMt2: roundTo(slope, 2),
    interceptM2: roundTo(intercept, 2),
    rSquared: roundTo(rSquared, 4),
    emFromSlope1e11,
    emMean1e11,
    errorPct,
    meanErrorPct,
    xMinMt2: sortedReadings[0].bSquaredMt2,
    xMaxMt2: sortedReadings[sortedReadings.length - 1].bSquaredMt2,
  };
}
