/**
 * Pure combinational logic physics & truth-table verification for
 * 4-to-1 Multiplexer (IC 74153) and 1-to-4 Demultiplexer (IC 74139 / 74155).
 *
 * 4:1 MUX Boolean expression:
 *   Y = S1'·S0'·I0 + S1'·S0·I1 + S1·S0'·I2 + S1·S0·I3
 *
 * 1:4 DEMUX Boolean expressions:
 *   Y0 = S1'·S0'·D_in
 *   Y1 = S1'·S0·D_in
 *   Y2 = S1·S0'·D_in
 *   Y3 = S1·S0·D_in
 */

export type LogicBit = 0 | 1;
export type MuxDemuxMode = 'mux' | 'demux';

export interface MuxInputs {
  i0: LogicBit;
  i1: LogicBit;
  i2: LogicBit;
  i3: LogicBit;
}

export interface DemuxOutputs {
  y0: LogicBit;
  y1: LogicBit;
  y2: LogicBit;
  y3: LogicBit;
}

export interface MuxModeSpec {
  id: MuxDemuxMode;
  label: string;
  shortName: string;
  icLabel: string;
  formula: string;
}

export const MUX_MODES: Record<MuxDemuxMode, MuxModeSpec> = {
  mux: {
    id: 'mux',
    label: '4-to-1 Multiplexer (MUX · 4 Inputs I₀–I₃ → Output Y)',
    shortName: '4-to-1 MUX',
    icLabel: '74153 4:1 MUX',
    formula: "Y = S₁'S₀'I₀ + S₁'S₀I₁ + S₁S₀'I₂ + S₁S₀I₃",
  },
  demux: {
    id: 'demux',
    label: '1-to-4 Demultiplexer (DEMUX · Input D_in → Outputs Y₀–Y₃)',
    shortName: '1-to-4 DEMUX',
    icLabel: '74139 1:4 DEMUX',
    formula: "Y₀ = S₁'S₀'D, Y₁ = S₁'S₀D, Y₂ = S₁S₀'D, Y₃ = S₁S₀D",
  },
};

export const MUX_MODE_LIST: MuxModeSpec[] = [MUX_MODES.mux, MUX_MODES.demux];
export const MUX_MIN_READINGS = 3;

export interface MuxLiveParams {
  powerOn: boolean;
  mode: MuxDemuxMode;
  s1: LogicBit;
  s0: LogicBit;
  muxInputs: MuxInputs;
  dIn: LogicBit;
}

export interface MuxLiveState {
  powerOn: boolean;
  mode: MuxDemuxMode;
  s1: LogicBit;
  s0: LogicBit;
  selectIndex: 0 | 1 | 2 | 3;
  selectCode: '00' | '01' | '10' | '11';
  muxInputs: MuxInputs;
  dIn: LogicBit;
  routedInput: LogicBit;
  muxOutputY: LogicBit;
  demuxOutputs: DemuxOutputs;
  activeChannelLabel: string;
  statusText: string;
}

export interface MuxReading {
  id: string;
  mode: MuxDemuxMode;
  s1: LogicBit;
  s0: LogicBit;
  selectIndex: 0 | 1 | 2 | 3;
  selectCode: '00' | '01' | '10' | '11';
  routedInput: LogicBit;
  muxInputsStr: string;
  outputY: LogicBit;
  y0: LogicBit;
  y1: LogicBit;
  y2: LogicBit;
  y3: LogicBit;
  expectedMatch: boolean;
}

export interface MuxValidation {
  ok: boolean;
  reason: string | null;
}

export interface MuxSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  distinctSelectCount: number;
  sortedReadings: MuxReading[];
  recordedMode: MuxDemuxMode | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  matchedRows: number;
  logicErrorPct: number | null;
  allFourChannelsVerified: boolean;
  verificationLabel: string;
}

export function selectBitsToIndex(s1: LogicBit, s0: LogicBit): 0 | 1 | 2 | 3 {
  return (s1 * 2 + s0) as 0 | 1 | 2 | 3;
}

export function selectBitsToCode(s1: LogicBit, s0: LogicBit): '00' | '01' | '10' | '11' {
  return `${s1}${s0}` as '00' | '01' | '10' | '11';
}

export function evaluateMux4to1(s1: LogicBit, s0: LogicBit, inputs: MuxInputs): LogicBit {
  const idx = selectBitsToIndex(s1, s0);
  if (idx === 0) return inputs.i0;
  if (idx === 1) return inputs.i1;
  if (idx === 2) return inputs.i2;
  return inputs.i3;
}

export function evaluateDemux1to4(s1: LogicBit, s0: LogicBit, dIn: LogicBit): DemuxOutputs {
  const idx = selectBitsToIndex(s1, s0);
  return {
    y0: idx === 0 ? dIn : 0,
    y1: idx === 1 ? dIn : 0,
    y2: idx === 2 ? dIn : 0,
    y3: idx === 3 ? dIn : 0,
  };
}

export function computeMuxLiveState(params: MuxLiveParams): MuxLiveState {
  const { powerOn, mode, s1, s0, muxInputs, dIn } = params;
  const selectIndex = selectBitsToIndex(s1, s0);
  const selectCode = selectBitsToCode(s1, s0);

  const rawMuxY = evaluateMux4to1(s1, s0, muxInputs);
  const rawDemux = evaluateDemux1to4(s1, s0, dIn);

  const muxOutputY: LogicBit = powerOn ? rawMuxY : 0;
  const demuxOutputs: DemuxOutputs = powerOn
    ? rawDemux
    : { y0: 0, y1: 0, y2: 0, y3: 0 };

  const routedInput: LogicBit =
    mode === 'mux' ? rawMuxY : dIn;

  const activeChannelLabel =
    mode === 'mux' ? `I${selectIndex} → Y` : `D_in → Y${selectIndex}`;

  let statusText = 'Power OFF — switch +5 V DC supply ON to energize logic IC.';
  if (powerOn) {
    statusText =
      mode === 'mux'
        ? `Select S₁S₀ = ${selectCode} routes I${selectIndex} (${routedInput}) to output Y = ${muxOutputY}.`
        : `Select S₁S₀ = ${selectCode} routes D_in (${dIn}) to Y${selectIndex} = ${dIn} (other outputs 0).`;
  }

  return {
    powerOn,
    mode,
    s1,
    s0,
    selectIndex,
    selectCode,
    muxInputs,
    dIn,
    routedInput,
    muxOutputY,
    demuxOutputs,
    activeChannelLabel,
    statusText,
  };
}

export function validateMuxReading(live: MuxLiveState, readings: MuxReading[]): MuxValidation {
  if (!live.powerOn) {
    return { ok: false, reason: 'Switch +5 V Logic Power ON before recording truth-table rows.' };
  }
  if (readings.length > 0 && readings[0].mode !== live.mode) {
    const recSpec = MUX_MODES[readings[0].mode];
    return {
      ok: false,
      reason: `Operating mode changed after recording (${recSpec.shortName}). Restore recorded mode or clear table to record in a new mode.`,
    };
  }
  const duplicate = readings.some(
    (r) =>
      r.mode === live.mode &&
      r.selectCode === live.selectCode &&
      r.routedInput === live.routedInput
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `Duplicate entry: S₁S₀ = ${live.selectCode} with routed input = ${live.routedInput} is already recorded. Change S₁/S₀ or toggle the selected data bit.`,
    };
  }
  return { ok: true, reason: null };
}

export function createMuxReading(live: MuxLiveState): MuxReading {
  const { i0, i1, i2, i3 } = live.muxInputs;
  const expectedMatch =
    live.mode === 'mux'
      ? live.muxOutputY === live.routedInput
      : (() => {
          const exp = evaluateDemux1to4(live.s1, live.s0, live.dIn);
          return (
            live.demuxOutputs.y0 === exp.y0 &&
            live.demuxOutputs.y1 === exp.y1 &&
            live.demuxOutputs.y2 === exp.y2 &&
            live.demuxOutputs.y3 === exp.y3
          );
        })();

  return {
    id: `mux-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode: live.mode,
    s1: live.s1,
    s0: live.s0,
    selectIndex: live.selectIndex,
    selectCode: live.selectCode,
    routedInput: live.routedInput,
    muxInputsStr: `${i0}${i1}${i2}${i3}`,
    outputY: live.mode === 'mux' ? live.muxOutputY : live.routedInput,
    y0: live.demuxOutputs.y0,
    y1: live.demuxOutputs.y1,
    y2: live.demuxOutputs.y2,
    y3: live.demuxOutputs.y3,
    expectedMatch,
  };
}

export function computeMuxSummary(
  readings: MuxReading[],
  currentMode: MuxDemuxMode
): MuxSummary {
  const recordedMode = readings.length > 0 ? readings[0].mode : null;
  const activeRows = recordedMode ? readings.filter((r) => r.mode === recordedMode) : [];

  const sortedReadings = [...activeRows].sort((a, b) => {
    if (a.selectIndex !== b.selectIndex) return a.selectIndex - b.selectIndex;
    return a.routedInput - b.routedInput;
  });

  const distinctRowKeys = new Set(
    sortedReadings.map((r) => `${r.selectCode}-${r.routedInput}`)
  );
  const distinctSelectCodes = new Set(sortedReadings.map((r) => r.selectCode));
  const distinctReadingsCount = distinctRowKeys.size;
  const distinctSelectCount = distinctSelectCodes.size;

  const setupMismatch = recordedMode !== null && recordedMode !== currentMode;
  const mismatchDetail = setupMismatch
    ? `Recorded in ${MUX_MODES[recordedMode].shortName}, currently viewing ${MUX_MODES[currentMode].shortName}.`
    : null;

  let matchedRows = 0;
  for (const row of sortedReadings) {
    if (row.mode === 'mux') {
      if (row.outputY === row.routedInput) matchedRows += 1;
    } else {
      const exp = evaluateDemux1to4(row.s1, row.s0, row.routedInput);
      if (
        row.y0 === exp.y0 &&
        row.y1 === exp.y1 &&
        row.y2 === exp.y2 &&
        row.y3 === exp.y3
      ) {
        matchedRows += 1;
      }
    }
  }

  const isUnlocked = distinctSelectCount >= MUX_MIN_READINGS;
  let unlockReason: string | null = null;
  if (!isUnlocked) {
    unlockReason = `Record truth-table states for at least ${MUX_MIN_READINGS} distinct select combinations S₁S₀ (${distinctSelectCount}/${MUX_MIN_READINGS} recorded).`;
  }

  const logicErrorPct =
    isUnlocked && sortedReadings.length > 0
      ? Number((((sortedReadings.length - matchedRows) / sortedReadings.length) * 100).toFixed(2))
      : null;

  const allFourChannelsVerified = distinctSelectCount === 4;
  const modeShort = recordedMode ? MUX_MODES[recordedMode].shortName : 'MUX/DEMUX';
  const verificationLabel = !isUnlocked
    ? 'Pending Verification'
    : allFourChannelsVerified
      ? `${modeShort} Verified — All 4 Select Channels (00–11)`
      : `${modeShort} Verified (${distinctSelectCount}/4 Select Channels)`;

  return {
    totalReadings: sortedReadings.length,
    distinctReadingsCount,
    distinctSelectCount,
    sortedReadings,
    recordedMode,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    matchedRows,
    logicErrorPct,
    allFourChannelsVerified,
    verificationLabel,
  };
}
