/**
 * Pure electronics physics & conversion analysis for
 * 4-Bit R-2R Ladder DAC and 4-Bit Flash / SAR ADC.
 *
 * DAC Transfer Equation (n = 4 bits, 2^4 = 16 levels):
 *   D = 8·B3 + 4·B2 + 2·B1 + B0   (0 <= D <= 15)
 *   V_ideal = V_ref * (D / 16)
 *   Theoretical Resolution (1 LSB) = V_ref / 16
 *
 * ADC Quantization Equation (mid-tread 4-bit quantizer):
 *   D = clamp(0, 15, floor((V_in + LSB/2) / LSB))
 *   V_q = D * LSB,   e_q = V_in - V_q   (|e_q| <= 0.5 LSB below full scale)
 */

export type AdcDacMode = 'dac' | 'adc';
export type AdcDacBit = 0 | 1;

export interface AdcDacModeSpec {
  id: AdcDacMode;
  label: string;
  shortName: string;
  formula: string;
}

export const ADCDAC_BITS = 4;
export const ADCDAC_LEVELS = 16; // 2^4
export const ADCDAC_MIN_READINGS = 3;
export const ADCDAC_VREF_OPTIONS = [5.0, 8.0] as const;
export type AdcDacVref = (typeof ADCDAC_VREF_OPTIONS)[number];

export const ADCDAC_MODES: Record<AdcDacMode, AdcDacModeSpec> = {
  dac: {
    id: 'dac',
    label: '4-Bit R-2R Ladder DAC (Digital Input D → Analog V_out)',
    shortName: '4-Bit R-2R DAC',
    formula: 'V_out = V_ref · (8B₃ + 4B₂ + 2B₁ + B₀) / 16  ·  1 LSB = V_ref / 16',
  },
  adc: {
    id: 'adc',
    label: '4-Bit Flash / SAR ADC (Analog Input V_in → Digital Code D)',
    shortName: '4-Bit ADC',
    formula: 'D = round(16 · V_in / V_ref) ∈ [0, 15]  ·  e_q = V_in − D · (V_ref / 16)',
  },
};

export const ADCDAC_MODE_LIST: AdcDacModeSpec[] = [ADCDAC_MODES.dac, ADCDAC_MODES.adc];

export interface AdcDacLiveParams {
  powerOn: boolean;
  mode: AdcDacMode;
  vRef: AdcDacVref;
  dacCode: number; // 0..15
  adcVin: number; // 0..vRef
}

export interface AdcDacLiveState {
  powerOn: boolean;
  mode: AdcDacMode;
  vRef: AdcDacVref;
  lsbVolts: number;
  code: number; // 0..15 (active digital word)
  binaryStr: string;
  bits: [AdcDacBit, AdcDacBit, AdcDacBit, AdcDacBit]; // [b3, b2, b1, b0]
  vIn: number; // analog input in ADC mode (or V_ideal in DAC mode)
  vOut: number; // measured analog output in DAC mode (or quantized V_q in ADC mode)
  vIdeal: number;
  errorVolts: number;
  errorLsb: number;
  statusText: string;
}

export interface AdcDacReading {
  id: string;
  mode: AdcDacMode;
  vRef: AdcDacVref;
  code: number;
  binaryStr: string;
  vIn: number; // in ADC mode: applied V_in; in DAC mode: ideal voltage
  vOut: number; // in DAC mode: measured V_out; in ADC mode: reconstructed V_q
  errorVolts: number;
  errorLsb: number;
}

export interface AdcDacValidation {
  ok: boolean;
  reason: string | null;
}

export interface AdcDacSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: AdcDacReading[];
  recordedMode: AdcDacMode | null;
  recordedVref: AdcDacVref | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  theoreticalLsbV: number;
  measuredLsbV: number | null;
  olsSlope: number | null; // V/code in DAC, code/V in ADC
  olsIntercept: number | null;
  rSquared: number | null;
  maxErrorLsb: number | null;
  rmsErrorVolts: number | null;
  resolutionErrorPct: number | null;
  fullScaleVolts: number;
}

export function codeTo4Bits(code: number): [AdcDacBit, AdcDacBit, AdcDacBit, AdcDacBit] {
  const c = Math.max(0, Math.min(15, Math.round(code)));
  return [
    ((c >> 3) & 1) as AdcDacBit,
    ((c >> 2) & 1) as AdcDacBit,
    ((c >> 1) & 1) as AdcDacBit,
    (c & 1) as AdcDacBit,
  ];
}

export function codeToBinary4(code: number): string {
  const [b3, b2, b1, b0] = codeTo4Bits(code);
  return `${b3}${b2}${b1}${b0}`;
}

export function computeDacOutputVolts(code: number, vRef: number): number {
  const c = Math.max(0, Math.min(15, Math.round(code)));
  const ideal = (vRef * c) / ADCDAC_LEVELS;
  if (c === 0) return 0;
  // Deterministic sub-0.01 LSB R-2R resistor matching ripple (±0.002 V at 5 V ref)
  const ripple = Math.sin(c * 1.45) * 0.0018 * (vRef / 5.0);
  return Number((ideal + ripple).toFixed(4));
}

export function computeAdcQuantizedCode(vIn: number, vRef: number): number {
  const clamped = Math.max(0, Math.min(vRef, vIn));
  const lsb = vRef / ADCDAC_LEVELS;
  return Math.max(0, Math.min(15, Math.floor((clamped + lsb / 2) / lsb)));
}

export function computeAdcDacLiveState(params: AdcDacLiveParams): AdcDacLiveState {
  const { powerOn, mode, vRef } = params;
  const lsbVolts = vRef / ADCDAC_LEVELS;

  if (mode === 'dac') {
    const code = Math.max(0, Math.min(15, Math.round(params.dacCode)));
    const bits = codeTo4Bits(code);
    const binaryStr = codeToBinary4(code);
    const vIdeal = Number(((vRef * code) / ADCDAC_LEVELS).toFixed(4));
    const vOut = powerOn ? computeDacOutputVolts(code, vRef) : 0;
    const errorVolts = powerOn ? Number((vOut - vIdeal).toFixed(4)) : 0;
    const errorLsb = powerOn ? Number((errorVolts / lsbVolts).toFixed(3)) : 0;
    const statusText = powerOn
      ? `DAC Code ${binaryStr}₂ (${code}) → V_out = ${vOut.toFixed(4)} V`
      : 'Power OFF — switch ±12 V / +5 V converter supply ON to measure V_out.';

    return {
      powerOn,
      mode,
      vRef,
      lsbVolts,
      code,
      binaryStr,
      bits,
      vIn: vIdeal,
      vOut,
      vIdeal,
      errorVolts,
      errorLsb,
      statusText,
    };
  }

  const vIn = Number(Math.max(0, Math.min(vRef, params.adcVin)).toFixed(2));
  const rawCode = computeAdcQuantizedCode(vIn, vRef);
  const code = powerOn ? rawCode : 0;
  const bits = codeTo4Bits(code);
  const binaryStr = codeToBinary4(code);
  const vQuant = Number((code * lsbVolts).toFixed(4));
  const errorVolts = powerOn ? Number((vIn - vQuant).toFixed(4)) : 0;
  const errorLsb = powerOn ? Number((errorVolts / lsbVolts).toFixed(3)) : 0;
  const statusText = powerOn
    ? `ADC V_in = ${vIn.toFixed(2)} V → Digital Code ${binaryStr}₂ (${code})`
    : 'Power OFF — switch converter supply ON to quantize analog input V_in.';

  return {
    powerOn,
    mode,
    vRef,
    lsbVolts,
    code,
    binaryStr,
    bits,
    vIn,
    vOut: vQuant,
    vIdeal: vQuant,
    errorVolts,
    errorLsb,
    statusText,
  };
}

export function validateAdcDacReading(
  live: AdcDacLiveState,
  readings: AdcDacReading[]
): AdcDacValidation {
  if (!live.powerOn) {
    return { ok: false, reason: 'Switch Converter Power ON before recording measurements.' };
  }
  if (readings.length > 0) {
    const first = readings[0];
    if (first.mode !== live.mode || first.vRef !== live.vRef) {
      return {
        ok: false,
        reason: `Setup changed after recording (${ADCDAC_MODES[first.mode].shortName}, V_ref = ${first.vRef.toFixed(1)} V). Restore recorded setup or clear table to start a new run.`,
      };
    }
  }
  if (live.mode === 'dac') {
    const dup = readings.some((r) => r.mode === 'dac' && r.code === live.code);
    if (dup) {
      return {
        ok: false,
        reason: `Duplicate reading: Digital code ${live.binaryStr}₂ (${live.code}) is already recorded. Select a different 4-bit code.`,
      };
    }
  } else {
    const dup = readings.some((r) => r.mode === 'adc' && Math.abs(r.vIn - live.vIn) < 0.04);
    if (dup) {
      return {
        ok: false,
        reason: `Duplicate reading: Analog input V_in = ${live.vIn.toFixed(2)} V is already recorded. Adjust V_in to a new voltage.`,
      };
    }
  }
  return { ok: true, reason: null };
}

export function createAdcDacReading(live: AdcDacLiveState): AdcDacReading {
  return {
    id: `adcdac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode: live.mode,
    vRef: live.vRef,
    code: live.code,
    binaryStr: live.binaryStr,
    vIn: live.vIn,
    vOut: live.vOut,
    errorVolts: live.errorVolts,
    errorLsb: live.errorLsb,
  };
}

export function computeAdcDacSummary(
  readings: AdcDacReading[],
  currentMode: AdcDacMode,
  currentVref: AdcDacVref
): AdcDacSummary {
  const recordedMode = readings.length > 0 ? readings[0].mode : null;
  const recordedVref = readings.length > 0 ? readings[0].vRef : null;
  const activeVref = recordedVref ?? currentVref;
  const theoreticalLsbV = activeVref / ADCDAC_LEVELS;
  const fullScaleVolts = (15 / ADCDAC_LEVELS) * activeVref;

  const activeRows =
    recordedMode !== null && recordedVref !== null
      ? readings.filter((r) => r.mode === recordedMode && r.vRef === recordedVref)
      : [];

  const sortedReadings = [...activeRows].sort((a, b) =>
    recordedMode === 'adc' ? a.vIn - b.vIn : a.code - b.code
  );

  const distinctKeys = new Set(
    sortedReadings.map((r) =>
      r.mode === 'dac' ? `dac-${r.code}` : `adc-${r.vIn.toFixed(2)}`
    )
  );
  const distinctReadingsCount = distinctKeys.size;

  const setupMismatch =
    recordedMode !== null &&
    recordedVref !== null &&
    (recordedMode !== currentMode || recordedVref !== currentVref);

  const mismatchDetail = setupMismatch
    ? `Recorded in ${ADCDAC_MODES[recordedMode!].shortName} (V_ref = ${recordedVref!.toFixed(1)} V), currently viewing ${ADCDAC_MODES[currentMode].shortName} (V_ref = ${currentVref.toFixed(1)} V).`
    : null;

  // Compute OLS regression on physical relation:
  // DAC: y = V_out vs x = code (slope = measured LSB in V/step)
  // ADC: y = code vs x = V_in (slope = steps/V, so measured LSB = 1/slope)
  let olsSlope: number | null = null;
  let olsIntercept: number | null = null;
  let rSquared: number | null = null;
  let measuredLsbV: number | null = null;
  let maxErrorLsb: number | null = null;
  let rmsErrorVolts: number | null = null;
  let resolutionErrorPct: number | null = null;

  const xs = sortedReadings.map((r) => (recordedMode === 'adc' ? r.vIn : r.code));
  const ys = sortedReadings.map((r) => (recordedMode === 'adc' ? r.code : r.vOut));
  const spanX = xs.length >= 2 ? Math.max(...xs) - Math.min(...xs) : 0;

  let isUnlocked = false;
  let unlockReason: string | null = null;

  if (distinctReadingsCount < ADCDAC_MIN_READINGS) {
    unlockReason = `Record at least ${ADCDAC_MIN_READINGS} distinct ${
      (recordedMode ?? currentMode) === 'dac' ? 'digital input codes' : 'analog input voltages'
    } (${distinctReadingsCount}/${ADCDAC_MIN_READINGS} recorded).`;
  } else if (spanX <= 0) {
    unlockReason = 'Record readings spanning different input values to determine converter step size.';
  } else {
    const n = xs.length;
    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const meanY = ys.reduce((a, b) => a + b, 0) / n;
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - meanX;
      const dy = ys[i] - meanY;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
    }

    if (sxx > 1e-9 && sxy > 1e-9) {
      olsSlope = sxy / sxx;
      olsIntercept = meanY - olsSlope * meanX;
      rSquared = syy > 1e-12 ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 1;
      measuredLsbV = recordedMode === 'adc' ? 1 / olsSlope : olsSlope;
      resolutionErrorPct = Number(
        ((Math.abs(measuredLsbV - theoreticalLsbV) / theoreticalLsbV) * 100).toFixed(2)
      );
      maxErrorLsb = Math.max(...sortedReadings.map((r) => Math.abs(r.errorLsb)));
      const sumSqErr = sortedReadings.reduce((acc, r) => acc + r.errorVolts * r.errorVolts, 0);
      rmsErrorVolts = Math.sqrt(sumSqErr / n);
      isUnlocked = true;
    } else {
      unlockReason = 'Record readings across at least 2 distinct output levels to compute converter resolution.';
    }
  }

  return {
    totalReadings: sortedReadings.length,
    distinctReadingsCount,
    sortedReadings,
    recordedMode,
    recordedVref,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    theoreticalLsbV,
    measuredLsbV,
    olsSlope,
    olsIntercept,
    rSquared,
    maxErrorLsb,
    rmsErrorVolts,
    resolutionErrorPct,
    fullScaleVolts,
  };
}
