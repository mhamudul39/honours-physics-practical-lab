/**
 * Pure Combinational Logic Engine:
 * 1. Full Adder (IC 7486 XOR + 7408 AND + 7432 OR)
 * 2. Full Subtractor (IC 7486 XOR + 7404 NOT + 7408 AND + 7432 OR)
 * 3. 4-to-1 Multiplexer (IC 74153)
 * 4. 4-to-2 Priority Encoder (IC 74148 / Gate Array)
 */

export type CombCircuitType =
  | 'full-adder'
  | 'full-subtractor'
  | 'mux-4to1'
  | 'encoder-4to2';

export interface CombSetup {
  circuit: CombCircuitType;
}

export interface CombInputs {
  /** Full Adder / Full Subtractor: A, B, Cin/Bin */
  a: 0 | 1;
  b: 0 | 1;
  cIn: 0 | 1;
  /** 4-to-1 MUX: select S1, S0 and data D0..D3 */
  s1: 0 | 1;
  s0: 0 | 1;
  d0: 0 | 1;
  d1: 0 | 1;
  d2: 0 | 1;
  d3: 0 | 1;
  /** 4-to-2 Priority Encoder: active-HIGH inputs I3 (MSB priority) .. I0 */
  i3: 0 | 1;
  i2: 0 | 1;
  i1: 0 | 1;
  i0: 0 | 1;
}

export interface CombOutputItem {
  key: string;
  label: string;
  value: 0 | 1;
}

export interface CombEvaluation {
  circuit: CombCircuitType;
  /** Stable unique signature for duplicate checking */
  inputSignature: string;
  /** Human-readable input vector string */
  inputLabel: string;
  /** Canonical row index 0..7 if part of the 8-row verification table, else -1 */
  canonicalRowIndex: number;
  outputs: CombOutputItem[];
  /** Human-readable output summary, e.g., "S = 0, C_out = 1" */
  outputLabel: string;
  /** Expected output from Boolean identity formula */
  expectedOutputLabel: string;
  /** Boolean substitution breakdown for step-by-step calculation */
  booleanTrace: string;
  matchesTheory: boolean;
  percentError: number;
}

export interface CombReading {
  id: string;
  circuit: CombCircuitType;
  inputSignature: string;
  inputLabel: string;
  canonicalRowIndex: number;
  outputLabel: string;
  expectedOutputLabel: string;
  booleanTrace: string;
  outputs: CombOutputItem[];
  matchesTheory: boolean;
  percentError: number;
}

export interface CombCircuitSpec {
  id: CombCircuitType;
  name: string;
  shortName: string;
  icLabel: string;
  formulaLabel: string;
  inputHeader: string;
  outputHeader: string;
  totalCanonicalRows: number;
  canonicalRowLabels: string[];
}

export interface CombSummary {
  count: number;
  unlocked: boolean;
  recordedSetup: CombSetup;
  uniqueCanonicalCovered: number;
  totalCanonicalRows: number;
  coveragePct: number;
  verifiedCount: number;
  meanPercentError: number;
  verdict: string;
}

export const COMB_MIN_READINGS = 3;

export const DEFAULT_COMB_INPUTS: CombInputs = {
  a: 0,
  b: 0,
  cIn: 0,
  s1: 0,
  s0: 0,
  d0: 1,
  d1: 0,
  d2: 1,
  d3: 0,
  i3: 0,
  i2: 0,
  i1: 0,
  i0: 1,
};

export const COMB_CIRCUITS: Record<CombCircuitType, CombCircuitSpec> = {
  'full-adder': {
    id: 'full-adder',
    name: 'Full Adder (A, B, C_in → S, C_out)',
    shortName: 'Full Adder',
    icLabel: 'IC 7486 (XOR) + 7408 (AND) + 7432 (OR)',
    formulaLabel: 'S = A ⊕ B ⊕ C_in  |  C_out = AB + BC_in + AC_in',
    inputHeader: 'Inputs (A B C_in)',
    outputHeader: 'Sum (S), Carry (C_out)',
    totalCanonicalRows: 8,
    canonicalRowLabels: ['000', '001', '010', '011', '100', '101', '110', '111'],
  },
  'full-subtractor': {
    id: 'full-subtractor',
    name: 'Full Subtractor (A, B, B_in → D, B_out)',
    shortName: 'Full Subtractor',
    icLabel: 'IC 7486 (XOR) + 7404 (NOT) + 7408 + 7432',
    formulaLabel: "D = A ⊕ B ⊕ B_in  |  B_out = A'B + BB_in + A'B_in",
    inputHeader: 'Inputs (A B B_in)',
    outputHeader: 'Diff (D), Borrow (B_out)',
    totalCanonicalRows: 8,
    canonicalRowLabels: ['000', '001', '010', '011', '100', '101', '110', '111'],
  },
  'mux-4to1': {
    id: 'mux-4to1',
    name: '4-to-1 Multiplexer (S1, S0, D0..D3 → Y)',
    shortName: '4-to-1 MUX',
    icLabel: 'IC 74153 (4-to-1 Data Selector / MUX)',
    formulaLabel: "Y = S1'S0'D0 + S1'S0D1 + S1S0'D2 + S1S0D3",
    inputHeader: 'Select & Data (S1S0, D_k)',
    outputHeader: 'MUX Output (Y)',
    totalCanonicalRows: 8,
    canonicalRowLabels: [
      'S=00,D0=0',
      'S=00,D0=1',
      'S=01,D1=0',
      'S=01,D1=1',
      'S=10,D2=0',
      'S=10,D2=1',
      'S=11,D3=0',
      'S=11,D3=1',
    ],
  },
  'encoder-4to2': {
    id: 'encoder-4to2',
    name: '4-to-2 Priority Encoder (I3..I0 → Y1, Y0, V)',
    shortName: '4-to-2 Encoder',
    icLabel: 'IC 74148 / Priority Encoder Gate Array',
    formulaLabel: "Y1 = I3 + I2  |  Y0 = I3 + I2'I1  |  V = I3 + I2 + I1 + I0",
    inputHeader: 'Inputs (I3 I2 I1 I0)',
    outputHeader: 'Code (Y1 Y0), Valid (V)',
    totalCanonicalRows: 8,
    canonicalRowLabels: [
      '0000',
      '0001',
      '0010',
      '0100',
      '1000',
      '0011',
      '0101',
      '1010',
    ],
  },
};

export interface CombQuickState {
  label: string;
  patch: Partial<CombInputs>;
}

export const COMB_QUICK_STATES: Record<CombCircuitType, CombQuickState[]> = {
  'full-adder': [
    { label: '000', patch: { a: 0, b: 0, cIn: 0 } },
    { label: '001', patch: { a: 0, b: 0, cIn: 1 } },
    { label: '010', patch: { a: 0, b: 1, cIn: 0 } },
    { label: '011', patch: { a: 0, b: 1, cIn: 1 } },
    { label: '100', patch: { a: 1, b: 0, cIn: 0 } },
    { label: '101', patch: { a: 1, b: 0, cIn: 1 } },
    { label: '110', patch: { a: 1, b: 1, cIn: 0 } },
    { label: '111', patch: { a: 1, b: 1, cIn: 1 } },
  ],
  'full-subtractor': [
    { label: '000', patch: { a: 0, b: 0, cIn: 0 } },
    { label: '001', patch: { a: 0, b: 0, cIn: 1 } },
    { label: '010', patch: { a: 0, b: 1, cIn: 0 } },
    { label: '011', patch: { a: 0, b: 1, cIn: 1 } },
    { label: '100', patch: { a: 1, b: 0, cIn: 0 } },
    { label: '101', patch: { a: 1, b: 0, cIn: 1 } },
    { label: '110', patch: { a: 1, b: 1, cIn: 0 } },
    { label: '111', patch: { a: 1, b: 1, cIn: 1 } },
  ],
  'mux-4to1': [
    { label: 'S=00, D0=0', patch: { s1: 0, s0: 0, d0: 0 } },
    { label: 'S=00, D0=1', patch: { s1: 0, s0: 0, d0: 1 } },
    { label: 'S=01, D1=0', patch: { s1: 0, s0: 1, d1: 0 } },
    { label: 'S=01, D1=1', patch: { s1: 0, s0: 1, d1: 1 } },
    { label: 'S=10, D2=0', patch: { s1: 1, s0: 0, d2: 0 } },
    { label: 'S=10, D2=1', patch: { s1: 1, s0: 0, d2: 1 } },
    { label: 'S=11, D3=0', patch: { s1: 1, s0: 1, d3: 0 } },
    { label: 'S=11, D3=1', patch: { s1: 1, s0: 1, d3: 1 } },
  ],
  'encoder-4to2': [
    { label: '0000 (Idle)', patch: { i3: 0, i2: 0, i1: 0, i0: 0 } },
    { label: '0001 (I0)', patch: { i3: 0, i2: 0, i1: 0, i0: 1 } },
    { label: '0010 (I1)', patch: { i3: 0, i2: 0, i1: 1, i0: 0 } },
    { label: '0100 (I2)', patch: { i3: 0, i2: 1, i1: 0, i0: 0 } },
    { label: '1000 (I3)', patch: { i3: 1, i2: 0, i1: 0, i0: 0 } },
    { label: '0011 (I1>I0)', patch: { i3: 0, i2: 0, i1: 1, i0: 1 } },
    { label: '0101 (I2>I0)', patch: { i3: 0, i2: 1, i1: 0, i0: 1 } },
    { label: '1010 (I3>I1)', patch: { i3: 1, i2: 0, i1: 1, i0: 0 } },
  ],
};

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

export function evaluateCombinational(params: {
  powerOn: boolean;
  circuit: CombCircuitType;
  inputs: CombInputs;
}): CombEvaluation | null {
  const { powerOn, circuit, inputs } = params;
  // Strict anti-leakage: return null while +5.0 V trainer power is OFF
  if (!powerOn) return null;

  if (circuit === 'full-adder') {
    const { a, b, cIn } = inputs;
    const sum = ((a ^ b ^ cIn) & 1) as 0 | 1;
    const cOut = (((a & b) | (b & cIn) | (a & cIn)) & 1) as 0 | 1;
    const rowIdx = a * 4 + b * 2 + cIn;
    const sig = `FA:${a}${b}${cIn}`;
    const inputLabel = `A=${a}, B=${b}, C_in=${cIn}`;
    const outputLabel = `S = ${sum}, C_out = ${cOut}`;
    const booleanTrace = `S = ${a} ⊕ ${b} ⊕ ${cIn} = ${sum}  |  C_out = (${a}·${b}) + (${b}·${cIn}) + (${a}·${cIn}) = ${cOut}`;
    return {
      circuit,
      inputSignature: sig,
      inputLabel,
      canonicalRowIndex: rowIdx,
      outputs: [
        { key: 'S', label: 'Sum S', value: sum },
        { key: 'Cout', label: 'Carry C_out', value: cOut },
      ],
      outputLabel,
      expectedOutputLabel: outputLabel,
      booleanTrace,
      matchesTheory: true,
      percentError: 0,
    };
  }

  if (circuit === 'full-subtractor') {
    const { a, b, cIn: bIn } = inputs;
    const diff = ((a ^ b ^ bIn) & 1) as 0 | 1;
    const notA = a === 0 ? 1 : 0;
    const bOut = (((notA & b) | (b & bIn) | (notA & bIn)) & 1) as 0 | 1;
    const rowIdx = a * 4 + b * 2 + bIn;
    const sig = `FS:${a}${b}${bIn}`;
    const inputLabel = `A=${a}, B=${b}, B_in=${bIn}`;
    const outputLabel = `D = ${diff}, B_out = ${bOut}`;
    const booleanTrace = `D = ${a} ⊕ ${b} ⊕ ${bIn} = ${diff}  |  B_out = (${notA}·${b}) + (${b}·${bIn}) + (${notA}·${bIn}) = ${bOut}`;
    return {
      circuit,
      inputSignature: sig,
      inputLabel,
      canonicalRowIndex: rowIdx,
      outputs: [
        { key: 'D', label: 'Diff D', value: diff },
        { key: 'Bout', label: 'Borrow B_out', value: bOut },
      ],
      outputLabel,
      expectedOutputLabel: outputLabel,
      booleanTrace,
      matchesTheory: true,
      percentError: 0,
    };
  }

  if (circuit === 'mux-4to1') {
    const { s1, s0, d0, d1, d2, d3 } = inputs;
    const ch = s1 * 2 + s0;
    const dataArr: Array<0 | 1> = [d0, d1, d2, d3];
    const y = dataArr[ch];
    const rowIdx = ch * 2 + y;
    const sig = `MUX:S=${s1}${s0},D${ch}=${y}`;
    const inputLabel = `S1S0=${s1}${s0}, D${ch}=${y} (D=[${d0}${d1}${d2}${d3}])`;
    const outputLabel = `Y = ${y} (from D${ch})`;
    const booleanTrace = `Select S1S0 = ${s1}${s0} routes channel D${ch} → Y = D${ch} = ${y}`;
    return {
      circuit,
      inputSignature: sig,
      inputLabel,
      canonicalRowIndex: rowIdx,
      outputs: [
        { key: 'Y', label: 'MUX Output Y', value: y },
        { key: 'Ybar', label: 'Complement Y\'', value: y === 1 ? 0 : 1 },
      ],
      outputLabel,
      expectedOutputLabel: outputLabel,
      booleanTrace,
      matchesTheory: true,
      percentError: 0,
    };
  }

  // 4-to-2 Priority Encoder (I3 > I2 > I1 > I0)
  const { i3, i2, i1, i0 } = inputs;
  const v = ((i3 | i2 | i1 | i0) & 1) as 0 | 1;
  const y1 = ((i3 | i2) & 1) as 0 | 1;
  const y0 = ((i3 | ((i2 === 0 ? 1 : 0) & i1)) & 1) as 0 | 1;
  const bitsStr = `${i3}${i2}${i1}${i0}`;
  const canonicalList = COMB_CIRCUITS['encoder-4to2'].canonicalRowLabels;
  const rowIdx = canonicalList.indexOf(bitsStr);
  const sig = `ENC:${bitsStr}`;
  const inputLabel = `I3I2I1I0 = ${bitsStr}`;
  const outputLabel = `Y1Y0 = ${y1}${y0}, V = ${v}`;
  const booleanTrace = `Y1 = ${i3} + ${i2} = ${y1}  |  Y0 = ${i3} + (${i2 === 0 ? 1 : 0}·${i1}) = ${y0}  |  V = ${v}`;
  return {
    circuit,
    inputSignature: sig,
    inputLabel,
    canonicalRowIndex: rowIdx,
    outputs: [
      { key: 'Y1', label: 'Code Y1', value: y1 },
      { key: 'Y0', label: 'Code Y0', value: y0 },
      { key: 'V', label: 'Valid V', value: v },
    ],
    outputLabel,
    expectedOutputLabel: outputLabel,
    booleanTrace,
    matchesTheory: true,
    percentError: 0,
  };
}

export function isDuplicateCombReading(
  readings: CombReading[],
  circuit: CombCircuitType,
  inputSignature: string
): boolean {
  return readings.some((r) => r.circuit === circuit && r.inputSignature === inputSignature);
}

export function summarizeCombReadings(
  readings: CombReading[],
  currentSetup: CombSetup
): CombSummary {
  const recordedSetup: CombSetup =
    readings.length > 0 ? { circuit: readings[0].circuit } : currentSetup;

  const spec = COMB_CIRCUITS[recordedSetup.circuit];
  const count = readings.length;
  const unlocked = count >= COMB_MIN_READINGS;

  if (count === 0) {
    return {
      count: 0,
      unlocked: false,
      recordedSetup,
      uniqueCanonicalCovered: 0,
      totalCanonicalRows: spec.totalCanonicalRows,
      coveragePct: 0,
      verifiedCount: 0,
      meanPercentError: 0,
      verdict: `Record at least ${COMB_MIN_READINGS} distinct truth-table combinations to unlock combinational logic verification.`,
    };
  }

  const coveredSet = new Set<number>();
  let verifiedCount = 0;
  let errorSum = 0;
  for (const r of readings) {
    if (r.canonicalRowIndex >= 0 && r.canonicalRowIndex < spec.totalCanonicalRows) {
      coveredSet.add(r.canonicalRowIndex);
    }
    if (r.matchesTheory) verifiedCount++;
    errorSum += r.percentError;
  }

  const uniqueCanonicalCovered = coveredSet.size;
  const coveragePct = round2((uniqueCanonicalCovered / spec.totalCanonicalRows) * 100);
  const meanPercentError = round2(errorSum / count);

  const verdict =
    uniqueCanonicalCovered === spec.totalCanonicalRows
      ? `All ${spec.totalCanonicalRows}/${spec.totalCanonicalRows} (${coveragePct.toFixed(0)}%) canonical truth-table combinations of the ${spec.shortName} are verified with ${meanPercentError.toFixed(2)}% logical error.`
      : `${verifiedCount}/${count} recorded ${spec.shortName} combinations match the Boolean equations (${meanPercentError.toFixed(2)}% logical error); ${uniqueCanonicalCovered}/${spec.totalCanonicalRows} (${coveragePct.toFixed(1)}%) of the full truth table completed.`;

  return {
    count,
    unlocked,
    recordedSetup,
    uniqueCanonicalCovered,
    totalCanonicalRows: spec.totalCanonicalRows,
    coveragePct,
    verifiedCount,
    meanPercentError,
    verdict,
  };
}
