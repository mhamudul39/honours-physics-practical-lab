export type ShiftModeId = 'siso' | 'sipo' | 'piso' | 'pipo' | 'ring' | 'johnson';
export type Bit = 0 | 1;

export interface ShiftRegisterSetup {
  dataWord: string; // 4-bit binary string e.g. '1011' (MSB first: D3 D2 D1 D0)
  clockFreqKHz: number;
}

export interface ShiftModeSpec {
  id: ShiftModeId;
  name: string;
  shortName: string;
  icLabel: string;
  category: 'data-transfer' | 'counter-feedback';
  totalCyclePulses: number;
  parallelReadyPulses: number | null; // pulses needed for full 4-bit word on parallel outputs
  serialCompletePulses: number | null; // pulses needed for full word to emerge at serial output
  stateCountFormula: string;
  summary: string;
}

export const SHIFT_REG_BITS = 4;
export const SHIFT_MIN_READINGS = 3;
export const SHIFT_CLOCK_OPTIONS_KHZ = [1, 10, 100, 1000] as const;
export const PRESET_DATA_WORDS = ['1011', '1101', '1010', '0110'] as const;

export const SHIFT_MODE_SPECS: Record<ShiftModeId, ShiftModeSpec> = {
  siso: {
    id: 'siso',
    name: 'Serial-In Serial-Out (SISO)',
    shortName: 'SISO (7495)',
    icLabel: 'IC 7495 (4-Bit Serial Delay)',
    category: 'data-transfer',
    totalCyclePulses: 8,
    parallelReadyPulses: 4,
    serialCompletePulses: 7,
    stateCountFormula: 'Delay = n = 4 pulses (first bit out at P4, full word out by P7)',
    summary: 'Shifts 1 bit in per clock pulse; delays serial bitstream by n = 4 clock periods.',
  },
  sipo: {
    id: 'sipo',
    name: 'Serial-In Parallel-Out (SIPO)',
    shortName: 'SIPO (74164)',
    icLabel: 'IC 74164 (8-Bit / 4-Bit SIPO)',
    category: 'data-transfer',
    totalCyclePulses: 4,
    parallelReadyPulses: 4,
    serialCompletePulses: null,
    stateCountFormula: 'Load = n = 4 pulses → all 4 bits simultaneously valid on Q_3..Q_0',
    summary: 'Converts a serial input bitstream into a 4-bit parallel word after n = 4 clock pulses.',
  },
  piso: {
    id: 'piso',
    name: 'Parallel-In Serial-Out (PISO)',
    shortName: 'PISO (74165)',
    icLabel: 'IC 74165 (Parallel Load / Serial Out)',
    category: 'data-transfer',
    totalCyclePulses: 4,
    parallelReadyPulses: 1,
    serialCompletePulses: 4,
    stateCountFormula: '1 load pulse + (n − 1) = 3 shift pulses → 4 total pulses for serial word',
    summary: 'Latches all 4 parallel bits simultaneously on pulse 1, then shifts them out serially.',
  },
  pipo: {
    id: 'pipo',
    name: 'Parallel-In Parallel-Out (PIPO)',
    shortName: 'PIPO (7495)',
    icLabel: 'IC 7495 (Parallel Mode)',
    category: 'data-transfer',
    totalCyclePulses: 2,
    parallelReadyPulses: 1,
    serialCompletePulses: null,
    stateCountFormula: 'Single clock edge transfer (1 pulse = 1 / f_clock)',
    summary: 'Transfers all 4 bits simultaneously from parallel inputs to parallel outputs in 1 clock pulse.',
  },
  ring: {
    id: 'ring',
    name: '4-Bit Ring Counter (Q_3 → D_0)',
    shortName: 'Ring (n = 4)',
    icLabel: 'IC 7495 Feedback Q_3 → D_0',
    category: 'counter-feedback',
    totalCyclePulses: 4,
    parallelReadyPulses: 1,
    serialCompletePulses: 4,
    stateCountFormula: 'Unique states = n = 4 (1000 → 0100 → 0010 → 0001)',
    summary: 'Feeds Q_3 directly back into D_0, circulating a single logic-1 token across n = 4 states.',
  },
  johnson: {
    id: 'johnson',
    name: "4-Bit Johnson Counter (Q'_3 → D_0)",
    shortName: 'Johnson (2n = 8)',
    icLabel: "IC 7495 Twisted Feedback Q'_3 → D_0",
    category: 'counter-feedback',
    totalCyclePulses: 8,
    parallelReadyPulses: 4,
    serialCompletePulses: 8,
    stateCountFormula: 'Unique states = 2n = 8 (0000 → 1000 → 1100 → ... → 0001)',
    summary: "Feeds inverted output Q'_3 back to D_0, producing 2n = 8 glitch-free states.",
  },
};

export interface ShiftPulseState {
  pulse: number; // 0 = initial cleared/seeded state, 1..N = after pulse k
  serialIn: Bit;
  qBits: [Bit, Bit, Bit, Bit]; // [Q0, Q1, Q2, Q3] where Q0 is entry stage, Q3 is serial out stage
  binaryDisplay: string; // Q0 Q1 Q2 Q3 or MSB->LSB standard word view
  decimalValue: number; // numeric value of [Q3 Q2 Q1 Q0]
  serialOut: Bit; // Q3
  operationNote: string;
}

export interface ShiftReading {
  id: string;
  readingKey: string; // `${mode}:${pulse}`
  mode: ShiftModeId;
  modeShortName: string;
  pulse: number;
  serialIn: Bit;
  observedBinary: string;
  expectedBinary: string;
  decimalValue: number;
  serialOut: Bit;
  parallelPulsesNeeded: number | null;
  serialPulsesNeeded: number | null;
  transferTimeUs: number; // pulse / f_clock (in microseconds when f_clock is kHz: pulse * 1000 / f_clock)
  matched: boolean;
  setup: ShiftRegisterSetup;
}

export interface ShiftRegisterSummary {
  count: number;
  unlocked: boolean;
  recordedSetup: ShiftRegisterSetup;
  setupMismatch: boolean;
  distinctModes: number;
  matchedCount: number;
  correctPct: number;
  percentError: number;
  verdict: string;
}

/** Parses a 4-bit binary string (e.g. '1011') into [b3, b2, b1, b0] MSB->LSB. */
export function parseDataWord(word: string): [Bit, Bit, Bit, Bit] {
  const clean = word.replace(/[^01]/g, '').padEnd(4, '0').slice(0, 4);
  return [
    (clean[0] === '1' ? 1 : 0) as Bit,
    (clean[1] === '1' ? 1 : 0) as Bit,
    (clean[2] === '1' ? 1 : 0) as Bit,
    (clean[3] === '1' ? 1 : 0) as Bit,
  ];
}

/** Computes exact expected state sequence [pulse 0 .. totalCyclePulses] for a given shift mode & 4-bit word. */
export function computeExpectedShiftSequence(
  mode: ShiftModeId,
  dataWord: string
): ShiftPulseState[] {
  // wordBits = [b3, b2, b1, b0] e.g. '1011' -> b3=1, b2=0, b1=1, b0=1
  // For serial-in modes (SISO, SIPO), we enter LSB-first or MSB-first?
  // Standard classroom convention: enter LSB first (b0, b1, b2, b3) into stage Q0 -> Q1 -> Q2 -> Q3
  // so after 4 pulses [Q0 Q1 Q2 Q3] = [b3 b2 b1 b0] == dataWord!
  const wordBits = parseDataWord(dataWord); // [b3, b2, b1, b0]
  const entryStream: Bit[] = [wordBits[3], wordBits[2], wordBits[1], wordBits[0]];
  const spec = SHIFT_MODE_SPECS[mode];
  const states: ShiftPulseState[] = [];

  // Pulse 0 initial state
  let reg: [Bit, Bit, Bit, Bit] = mode === 'ring' ? [1, 0, 0, 0] : [0, 0, 0, 0];

  const makeState = (
    pulse: number,
    serialIn: Bit,
    r: [Bit, Bit, Bit, Bit],
    note: string
  ): ShiftPulseState => {
    const bin = `${r[0]}${r[1]}${r[2]}${r[3]}`;
    const dec = r[0] * 8 + r[1] * 4 + r[2] * 2 + r[3];
    return {
      pulse,
      serialIn,
      qBits: [...r] as [Bit, Bit, Bit, Bit],
      binaryDisplay: bin,
      decimalValue: dec,
      serialOut: r[3],
      operationNote: note,
    };
  };

  states.push(
    makeState(
      0,
      mode === 'siso' || mode === 'sipo' ? entryStream[0] : 0,
      reg,
      mode === 'ring' ? 'Preset seed 1000' : 'Cleared 0000'
    )
  );

  for (let p = 1; p <= spec.totalCyclePulses; p++) {
    if (mode === 'siso') {
      const bitIn: Bit = p <= 4 ? entryStream[p - 1] : 0;
      reg = [bitIn, reg[0], reg[1], reg[2]];
      const note =
        p <= 4
          ? `Shift in bit #${p} (${bitIn})${p === 4 ? ' — Full word loaded, LSB at Q_3' : ''}`
          : `Shift out serial bit (${reg[3]} at Q_3)${p === 7 ? ' — Final bit at Q_3' : ''}`;
      states.push(makeState(p, bitIn, reg, note));
    } else if (mode === 'sipo') {
      const bitIn: Bit = p <= 4 ? entryStream[p - 1] : 0;
      reg = [bitIn, reg[0], reg[1], reg[2]];
      const note =
        p < 4
          ? `Serial bit #${p} (${bitIn}) shifted right`
          : `All 4 bits (${reg.join('')}) valid on parallel outputs Q_0..Q_3`;
      states.push(makeState(p, bitIn, reg, note));
    } else if (mode === 'piso') {
      if (p === 1) {
        reg = [...wordBits] as [Bit, Bit, Bit, Bit];
        states.push(
          makeState(p, 0, reg, `Parallel Load ${wordBits.join('')} (SH/LD'=0); first bit at Q_3`)
        );
      } else {
        reg = [0, reg[0], reg[1], reg[2]];
        states.push(makeState(p, 0, reg, `Serial shift right → Q_3 outputs ${reg[3]}`));
      }
    } else if (mode === 'pipo') {
      if (p === 1) {
        reg = [...wordBits] as [Bit, Bit, Bit, Bit];
        states.push(makeState(p, 0, reg, `Parallel Latch ${wordBits.join('')} in 1 clock pulse`));
      } else {
        states.push(makeState(p, 0, reg, `Hold latched parallel word ${reg.join('')}`));
      }
    } else if (mode === 'ring') {
      const fb: Bit = reg[3];
      reg = [fb, reg[0], reg[1], reg[2]];
      states.push(
        makeState(p, fb, reg, `Ring feedback Q_3=${fb} → D_0 (State ${(p % 4) + 1} of 4)`)
      );
    } else {
      // Johnson counter: inverted feedback Q'_3 -> D_0
      const fb: Bit = reg[3] === 1 ? 0 : 1;
      reg = [fb, reg[0], reg[1], reg[2]];
      states.push(
        makeState(p, fb, reg, `Twisted feedback Q'_3=${fb} → D_0 (State ${p} of 8)`)
      );
    }
  }

  return states;
}

/** Computes data transfer time in microseconds: t = pulses / f_clock (with f_clock in kHz). */
export function computeTransferTimeUs(pulses: number, clockFreqKHz: number): number {
  if (clockFreqKHz <= 0) return 0;
  return Number(((pulses * 1000) / clockFreqKHz).toFixed(2));
}

export function isDuplicateShiftReading(readings: ShiftReading[], readingKey: string): boolean {
  return readings.some((r) => r.readingKey === readingKey);
}

export function summarizeShiftReadings(
  readings: ShiftReading[],
  activeSetup: ShiftRegisterSetup
): ShiftRegisterSummary {
  const recordedSetup: ShiftRegisterSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch =
    readings.length > 0 &&
    (recordedSetup.dataWord !== activeSetup.dataWord ||
      Math.abs(recordedSetup.clockFreqKHz - activeSetup.clockFreqKHz) > 1e-6);

  const count = readings.length;
  const unlocked = count >= SHIFT_MIN_READINGS;
  const distinctModes = new Set(readings.map((r) => r.mode)).size;
  const matchedCount = readings.filter((r) => r.matched).length;
  const correctPct = count > 0 ? Number(((matchedCount / count) * 100).toFixed(2)) : 0;
  const percentError = count > 0 ? Number((100 - correctPct).toFixed(2)) : 0;

  const verdict = !unlocked
    ? `Record at least ${SHIFT_MIN_READINGS} verified shift states across modes to unlock pulse-by-pulse sequence verification.`
    : `Verified ${matchedCount} of ${count} recorded shift states (${correctPct.toFixed(
        1
      )}% match, ${percentError.toFixed(2)}% error) across ${distinctModes} register mode${
        distinctModes === 1 ? '' : 's'
      } for 4-bit word ${recordedSetup.dataWord} at f_clock = ${recordedSetup.clockFreqKHz} kHz.`;

  return {
    count,
    unlocked,
    recordedSetup,
    setupMismatch,
    distinctModes,
    matchedCount,
    correctPct,
    percentError,
    verdict,
  };
}
