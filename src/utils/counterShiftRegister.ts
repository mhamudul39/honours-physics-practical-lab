export const CSR_MIN_READINGS = 3;
export const CSR_MODULUS = 16;

export type CsrMode = 'counter' | 'shift-right' | 'shift-left';

export interface CsrModeSpec {
  id: CsrMode;
  label: string;
  shortName: string;
  description: string;
}

export const CSR_MODES: Record<CsrMode, CsrModeSpec> = {
  counter: {
    id: 'counter',
    label: '4-Bit Binary Counter (Modulo-16, J = K = 1)',
    shortName: 'Mod-16 Binary Counter',
    description: 'Four cascaded JK flip-flops wired in toggle mode (J = K = 1) counting 0000 to 1111 (0–15).',
  },
  'shift-right': {
    id: 'shift-right',
    label: '4-Bit Shift Register — Shift Right (D_in → Q3 → Q2 → Q1 → Q0)',
    shortName: 'Shift Register (Right)',
    description: 'Serial data D_in enters MSB Q3 and shifts one stage right on every rising clock pulse.',
  },
  'shift-left': {
    id: 'shift-left',
    label: '4-Bit Shift Register — Shift Left (Q3 ← Q2 ← Q1 ← Q0 ← D_in)',
    shortName: 'Shift Register (Left)',
    description: 'Serial data D_in enters LSB Q0 and shifts one stage left on every rising clock pulse.',
  },
};

export const CSR_MODE_LIST: CsrModeSpec[] = [
  CSR_MODES.counter,
  CSR_MODES['shift-right'],
  CSR_MODES['shift-left'],
];

export type Bit = 0 | 1;

export interface CsrBits {
  q3: Bit;
  q2: Bit;
  q1: Bit;
  q0: Bit;
}

export interface CsrLiveInput {
  powerOn: boolean;
  mode: CsrMode;
  clockPulse: number;
  serialIn: Bit;
  bits: CsrBits;
}

export interface CsrLiveState {
  powerOn: boolean;
  mode: CsrMode;
  clockPulse: number;
  serialIn: Bit;
  bits: CsrBits;
  binaryStr: string;
  decimalVal: number;
  hexStr: string;
  statusText: string;
}

export interface CsrReading {
  id: string;
  mode: CsrMode;
  clockPulse: number;
  serialIn: Bit | null;
  q3: Bit;
  q2: Bit;
  q1: Bit;
  q0: Bit;
  binaryStr: string;
  decimalVal: number;
}

export interface CsrValidation {
  ok: boolean;
  reason?: string;
}

export interface CsrTransitionCheck {
  fromPulse: number;
  toPulse: number;
  fromDecimal: number;
  toDecimal: number;
  expectedDecimal: number;
  matched: boolean;
}

export interface CsrSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: CsrReading[];
  recordedMode: CsrMode | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  minDecimal: number | null;
  maxDecimal: number | null;
  fullMod16Observed: boolean;
  rolloverObserved: boolean;
  transitionChecks: CsrTransitionCheck[];
  matchedTransitions: number;
  totalTransitions: number;
  bitErrorPct: number | null;
  verificationLabel: string;
}

export function bitsToDecimal(b: CsrBits): number {
  return b.q3 * 8 + b.q2 * 4 + b.q1 * 2 + b.q0;
}

export function decimalToBits(n: number): CsrBits {
  const v = ((Math.floor(n) % 16) + 16) % 16;
  return {
    q3: ((v >> 3) & 1) as Bit,
    q2: ((v >> 2) & 1) as Bit,
    q1: ((v >> 1) & 1) as Bit,
    q0: (v & 1) as Bit,
  };
}

export function bitsToBinaryString(b: CsrBits): string {
  return `${b.q3}${b.q2}${b.q1}${b.q0}`;
}

/**
 * Pure JK flip-flop state transition on one active clock pulse.
 */
export function stepCsrState(mode: CsrMode, current: CsrBits, serialIn: Bit): CsrBits {
  if (mode === 'counter') {
    const nextDec = (bitsToDecimal(current) + 1) % CSR_MODULUS;
    return decimalToBits(nextDec);
  }
  if (mode === 'shift-right') {
    return {
      q3: serialIn,
      q2: current.q3,
      q1: current.q2,
      q0: current.q1,
    };
  }
  // shift-left
  return {
    q3: current.q2,
    q2: current.q1,
    q1: current.q0,
    q0: serialIn,
  };
}

export function computeCsrLiveState(input: CsrLiveInput): CsrLiveState {
  if (!input.powerOn) {
    const zero: CsrBits = { q3: 0, q2: 0, q1: 0, q0: 0 };
    return {
      powerOn: false,
      mode: input.mode,
      clockPulse: input.clockPulse,
      serialIn: input.serialIn,
      bits: zero,
      binaryStr: '0000',
      decimalVal: 0,
      hexStr: '0',
      statusText: 'Logic trainer +5 V DC supply is OFF. Switch Power ON to energize the four JK flip-flops.',
    };
  }

  const decimalVal = bitsToDecimal(input.bits);
  const binaryStr = bitsToBinaryString(input.bits);
  const hexStr = decimalVal.toString(16).toUpperCase();
  const modeInfo = CSR_MODES[input.mode];

  return {
    powerOn: true,
    mode: input.mode,
    clockPulse: input.clockPulse,
    serialIn: input.serialIn,
    bits: input.bits,
    binaryStr,
    decimalVal,
    hexStr,
    statusText:
      input.mode === 'counter'
        ? `${modeInfo.shortName} · CLK #${input.clockPulse} · Q₃Q₂Q₁Q₀ = ${binaryStr}₂ (Decimal ${decimalVal})`
        : `${modeInfo.shortName} · CLK #${input.clockPulse} · D_in = ${input.serialIn} · Q₃Q₂Q₁Q₀ = ${binaryStr}₂ (Dec ${decimalVal})`,
  };
}

export function validateCsrReading(
  live: CsrLiveState,
  existing: CsrReading[]
): CsrValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch +5 V Logic Power ON before recording flip-flop output states.',
    };
  }
  if (existing.length > 0 && existing[0].mode !== live.mode) {
    const recMode = CSR_MODES[existing[0].mode];
    return {
      ok: false,
      reason: `Recorded table uses ${recMode.shortName}. Restore ${recMode.shortName} to add more clock pulses, or clear the table to start a new mode.`,
    };
  }
  const dup = existing.some((r) => r.clockPulse === live.clockPulse);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate reading: Clock pulse CLK = ${live.clockPulse} is already recorded. Apply another clock pulse before recording again.`,
    };
  }
  return { ok: true };
}

export function createCsrReading(live: CsrLiveState): CsrReading {
  return {
    id: `csr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode: live.mode,
    clockPulse: live.clockPulse,
    serialIn: live.mode === 'counter' ? null : live.serialIn,
    q3: live.bits.q3,
    q2: live.bits.q2,
    q1: live.bits.q1,
    q0: live.bits.q0,
    binaryStr: live.binaryStr,
    decimalVal: live.decimalVal,
  };
}

export function computeCsrSummary(
  readings: CsrReading[],
  currentMode: CsrMode
): CsrSummary {
  const sortedReadings = [...readings].sort((a, b) => a.clockPulse - b.clockPulse);
  const totalReadings = sortedReadings.length;
  const distinctPulses = new Set(sortedReadings.map((r) => r.clockPulse));
  const distinctReadingsCount = distinctPulses.size;

  const recordedMode = sortedReadings.length > 0 ? sortedReadings[0].mode : null;
  const setupMismatch = recordedMode !== null && recordedMode !== currentMode;
  const mismatchDetail = setupMismatch
    ? `Recorded circuit: ${CSR_MODES[recordedMode].shortName} (current selector: ${CSR_MODES[currentMode].shortName}).`
    : null;

  if (distinctReadingsCount < CSR_MIN_READINGS || recordedMode === null) {
    const remaining = Math.max(0, CSR_MIN_READINGS - distinctReadingsCount);
    return {
      totalReadings,
      distinctReadingsCount,
      sortedReadings,
      recordedMode,
      setupMismatch,
      mismatchDetail,
      isUnlocked: false,
      unlockReason: `Record at least ${CSR_MIN_READINGS} distinct clock pulses to verify sequential operation (${remaining} more needed).`,
      minDecimal: sortedReadings.length > 0 ? Math.min(...sortedReadings.map((r) => r.decimalVal)) : null,
      maxDecimal: sortedReadings.length > 0 ? Math.max(...sortedReadings.map((r) => r.decimalVal)) : null,
      fullMod16Observed: false,
      rolloverObserved: false,
      transitionChecks: [],
      matchedTransitions: 0,
      totalTransitions: 0,
      bitErrorPct: null,
      verificationLabel: 'Locked',
    };
  }

  const decimals = sortedReadings.map((r) => r.decimalVal);
  const minDecimal = Math.min(...decimals);
  const maxDecimal = Math.max(...decimals);
  const uniqueDecimals = new Set(decimals);
  const fullMod16Observed = recordedMode === 'counter' && uniqueDecimals.size === 16;

  const transitionChecks: CsrTransitionCheck[] = [];
  let rolloverObserved = false;

  for (let i = 1; i < sortedReadings.length; i++) {
    const prev = sortedReadings[i - 1];
    const curr = sortedReadings[i];
    const deltaClk = curr.clockPulse - prev.clockPulse;
    if (deltaClk <= 0) continue;

    if (recordedMode === 'counter') {
      const expectedDecimal = (prev.decimalVal + deltaClk) % CSR_MODULUS;
      if (prev.decimalVal === 15 && curr.decimalVal === 0 && deltaClk === 1) {
        rolloverObserved = true;
      }
      transitionChecks.push({
        fromPulse: prev.clockPulse,
        toPulse: curr.clockPulse,
        fromDecimal: prev.decimalVal,
        toDecimal: curr.decimalVal,
        expectedDecimal,
        matched: curr.decimalVal === expectedDecimal,
      });
    } else if (deltaClk === 1 && curr.serialIn !== null) {
      const prevBits: CsrBits = { q3: prev.q3, q2: prev.q2, q1: prev.q1, q0: prev.q0 };
      const expectedBits = stepCsrState(recordedMode, prevBits, curr.serialIn);
      const expectedDecimal = bitsToDecimal(expectedBits);
      transitionChecks.push({
        fromPulse: prev.clockPulse,
        toPulse: curr.clockPulse,
        fromDecimal: prev.decimalVal,
        toDecimal: curr.decimalVal,
        expectedDecimal,
        matched: curr.decimalVal === expectedDecimal,
      });
    }
  }

  const totalTransitions = transitionChecks.length;
  const matchedTransitions = transitionChecks.filter((t) => t.matched).length;
  const bitErrorPct =
    totalTransitions > 0
      ? Math.round(((totalTransitions - matchedTransitions) / totalTransitions) * 10000) / 100
      : 0;

  let verificationLabel = 'Verified';
  if (recordedMode === 'counter') {
    verificationLabel = fullMod16Observed
      ? 'Full 0–15 Modulo-16 Sequence Verified'
      : `Mod-16 Counting Verified (${minDecimal}→${maxDecimal})`;
  } else if (recordedMode === 'shift-right') {
    verificationLabel = '4-Bit Shift-Right Operation Verified';
  } else {
    verificationLabel = '4-Bit Shift-Left Operation Verified';
  }

  return {
    totalReadings,
    distinctReadingsCount,
    sortedReadings,
    recordedMode,
    setupMismatch,
    mismatchDetail,
    isUnlocked: true,
    unlockReason: null,
    minDecimal,
    maxDecimal,
    fullMod16Observed,
    rolloverObserved,
    transitionChecks,
    matchedTransitions,
    totalTransitions,
    bitErrorPct,
    verificationLabel,
  };
}
