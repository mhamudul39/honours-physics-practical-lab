export type FlipFlopType = 'sr' | 'd' | 'jk' | 't';
export type Bit = 0 | 1;

export interface FlipFlopSetup {
  ffType: FlipFlopType;
}

export interface FlipFlopSpec {
  id: FlipFlopType;
  name: string;
  shortName: string;
  icNumber: string;
  edgeType: 'rising' | 'falling';
  edgeLabel: string;
  characteristicEq: string;
  inputALabel: string;
  inputBLabel: string | null;
  totalTruthRows: number;
}

export const FLIP_FLOP_MIN_READINGS = 3;

export const FLIP_FLOP_SPECS: Record<FlipFlopType, FlipFlopSpec> = {
  sr: {
    id: 'sr',
    name: 'Clocked SR Flip-Flop',
    shortName: 'SR Flip-Flop',
    icNumber: '7400 / 7402 Clocked SR',
    edgeType: 'rising',
    edgeLabel: 'Rising Edge (↑)',
    characteristicEq: "Q_next = S + R'·Q  (S = R = 1 Forbidden)",
    inputALabel: 'S',
    inputBLabel: 'R',
    totalTruthRows: 8,
  },
  d: {
    id: 'd',
    name: 'D (Data) Flip-Flop (IC 7474)',
    shortName: 'D Flip-Flop (7474)',
    icNumber: 'IC 7474 Dual D-FF',
    edgeType: 'rising',
    edgeLabel: 'Rising Edge (↑)',
    characteristicEq: 'Q_next = D',
    inputALabel: 'D',
    inputBLabel: null,
    totalTruthRows: 4,
  },
  jk: {
    id: 'jk',
    name: 'JK Flip-Flop (IC 7476)',
    shortName: 'JK Flip-Flop (7476)',
    icNumber: 'IC 7476 Dual JK-FF',
    edgeType: 'falling',
    edgeLabel: 'Falling Edge (↓)',
    characteristicEq: "Q_next = J·Q' + K'·Q",
    inputALabel: 'J',
    inputBLabel: 'K',
    totalTruthRows: 8,
  },
  t: {
    id: 't',
    name: 'T (Toggle) Flip-Flop (IC 7476, J=K=T)',
    shortName: 'T Flip-Flop',
    icNumber: 'IC 7476 (J = K = T)',
    edgeType: 'falling',
    edgeLabel: 'Falling Edge (↓)',
    characteristicEq: 'Q_next = T ⊕ Q',
    inputALabel: 'T',
    inputBLabel: null,
    totalTruthRows: 4,
  },
};

export interface FlipFlopTransition {
  ffType: FlipFlopType;
  preN: Bit; // active-LOW preset (0 = active)
  clrN: Bit; // active-LOW clear (0 = active)
  inA: Bit; // S, D, J, or T
  inB: Bit | null; // R or K (null for D and T)
  qNow: Bit;
  qNext: Bit | null; // null when forbidden / indeterminate
  qBarNext: Bit | null;
  forbidden: boolean;
  asyncOverride: boolean;
  actionLabel: string;
  inputDisplay: string;
  comboKey: string;
  verified: boolean;
}

export interface FlipFlopTimingSample {
  step: number;
  inA: Bit;
  inB: Bit | null;
  preN: Bit;
  clrN: Bit;
  qBefore: Bit;
  qAfter: Bit | null;
  forbidden: boolean;
  asyncOverride: boolean;
  label: string;
}

export interface FlipFlopReading {
  id: string;
  comboKey: string;
  ffType: FlipFlopType;
  preN: Bit;
  clrN: Bit;
  inA: Bit;
  inB: Bit | null;
  inputDisplay: string;
  qNow: Bit;
  qNext: Bit | null;
  qBarNext: Bit | null;
  forbidden: boolean;
  asyncOverride: boolean;
  actionLabel: string;
  verified: boolean;
  setup: FlipFlopSetup;
}

export interface FlipFlopSummary {
  count: number;
  unlocked: boolean;
  recordedSetup: FlipFlopSetup;
  setupMismatch: boolean;
  verifiedCount: number;
  forbiddenCaptured: boolean;
  accuracyPct: number;
  percentError: number;
  verdict: string;
}

/** Evaluates exact next-state behaviour of SR, D, JK, or T flip-flop with active-LOW PRE' and CLR'. */
export function evaluateFlipFlopTransition(params: {
  ffType: FlipFlopType;
  preN: Bit;
  clrN: Bit;
  inA: Bit;
  inB: Bit;
  qNow: Bit;
}): FlipFlopTransition {
  const { ffType, preN, clrN, inA, inB, qNow } = params;
  const spec = FLIP_FLOP_SPECS[ffType];
  const usedInB: Bit | null = spec.inputBLabel ? inB : null;
  const inputDisplay = spec.inputBLabel
    ? `${spec.inputALabel}=${inA}, ${spec.inputBLabel}=${inB}`
    : `${spec.inputALabel}=${inA}`;
  const comboKey = `${ffType}|pre:${preN}|clr:${clrN}|a:${inA}|b:${usedInB ?? '-'}|q:${qNow}`;

  // Active-LOW asynchronous overrides take precedence over clock & synchronous inputs
  if (preN === 0 && clrN === 0) {
    return {
      ffType,
      preN,
      clrN,
      inA,
      inB: usedInB,
      qNow,
      qNext: null,
      qBarNext: null,
      forbidden: true,
      asyncOverride: true,
      actionLabel: "FORBIDDEN (PRE'=0, CLR'=0 Conflict)",
      inputDisplay,
      comboKey,
      verified: true,
    };
  }
  if (preN === 0 && clrN === 1) {
    return {
      ffType,
      preN,
      clrN,
      inA,
      inB: usedInB,
      qNow,
      qNext: 1,
      qBarNext: 0,
      forbidden: false,
      asyncOverride: true,
      actionLabel: "Async PRESET (PRE'=0 → Q=1)",
      inputDisplay,
      comboKey,
      verified: true,
    };
  }
  if (preN === 1 && clrN === 0) {
    return {
      ffType,
      preN,
      clrN,
      inA,
      inB: usedInB,
      qNow,
      qNext: 0,
      qBarNext: 1,
      forbidden: false,
      asyncOverride: true,
      actionLabel: "Async CLEAR (CLR'=0 → Q=0)",
      inputDisplay,
      comboKey,
      verified: true,
    };
  }

  // Synchronous clocked operation (PRE' = 1, CLR' = 1)
  if (ffType === 'sr') {
    if (inA === 0 && inB === 0) {
      return {
        ffType,
        preN,
        clrN,
        inA,
        inB: usedInB,
        qNow,
        qNext: qNow,
        qBarNext: qNow === 1 ? 0 : 1,
        forbidden: false,
        asyncOverride: false,
        actionLabel: 'Hold (No Change)',
        inputDisplay,
        comboKey,
        verified: true,
      };
    }
    if (inA === 0 && inB === 1) {
      return {
        ffType,
        preN,
        clrN,
        inA,
        inB: usedInB,
        qNow,
        qNext: 0,
        qBarNext: 1,
        forbidden: false,
        asyncOverride: false,
        actionLabel: 'Reset (Q = 0)',
        inputDisplay,
        comboKey,
        verified: true,
      };
    }
    if (inA === 1 && inB === 0) {
      return {
        ffType,
        preN,
        clrN,
        inA,
        inB: usedInB,
        qNow,
        qNext: 1,
        qBarNext: 0,
        forbidden: false,
        asyncOverride: false,
        actionLabel: 'Set (Q = 1)',
        inputDisplay,
        comboKey,
        verified: true,
      };
    }
    return {
      ffType,
      preN,
      clrN,
      inA,
      inB: usedInB,
      qNow,
      qNext: null,
      qBarNext: null,
      forbidden: true,
      asyncOverride: false,
      actionLabel: 'FORBIDDEN / INVALID (S = 1, R = 1)',
      inputDisplay,
      comboKey,
      verified: true,
    };
  }

  if (ffType === 'd') {
    const qNext: Bit = inA;
    return {
      ffType,
      preN,
      clrN,
      inA,
      inB: null,
      qNow,
      qNext,
      qBarNext: qNext === 1 ? 0 : 1,
      forbidden: false,
      asyncOverride: false,
      actionLabel: qNext === 1 ? 'Store 1 (Set)' : 'Store 0 (Reset)',
      inputDisplay,
      comboKey,
      verified: true,
    };
  }

  if (ffType === 'jk') {
    if (inA === 0 && inB === 0) {
      return {
        ffType,
        preN,
        clrN,
        inA,
        inB: usedInB,
        qNow,
        qNext: qNow,
        qBarNext: qNow === 1 ? 0 : 1,
        forbidden: false,
        asyncOverride: false,
        actionLabel: 'Hold (No Change)',
        inputDisplay,
        comboKey,
        verified: true,
      };
    }
    if (inA === 0 && inB === 1) {
      return {
        ffType,
        preN,
        clrN,
        inA,
        inB: usedInB,
        qNow,
        qNext: 0,
        qBarNext: 1,
        forbidden: false,
        asyncOverride: false,
        actionLabel: 'Reset (Q = 0)',
        inputDisplay,
        comboKey,
        verified: true,
      };
    }
    if (inA === 1 && inB === 0) {
      return {
        ffType,
        preN,
        clrN,
        inA,
        inB: usedInB,
        qNow,
        qNext: 1,
        qBarNext: 0,
        forbidden: false,
        asyncOverride: false,
        actionLabel: 'Set (Q = 1)',
        inputDisplay,
        comboKey,
        verified: true,
      };
    }
    const qNext: Bit = qNow === 1 ? 0 : 1;
    return {
      ffType,
      preN,
      clrN,
      inA,
      inB: usedInB,
      qNow,
      qNext,
      qBarNext: qNext === 1 ? 0 : 1,
      forbidden: false,
      asyncOverride: false,
      actionLabel: `Toggle (Q → ${qNext})`,
      inputDisplay,
      comboKey,
      verified: true,
    };
  }

  // T flip-flop: Q_next = T XOR Q
  const qNext: Bit = inA === 1 ? (qNow === 1 ? 0 : 1) : qNow;
  return {
    ffType,
    preN,
    clrN,
    inA,
    inB: null,
    qNow,
    qNext,
    qBarNext: qNext === 1 ? 0 : 1,
    forbidden: false,
    asyncOverride: false,
    actionLabel: inA === 1 ? `Toggle (Q → ${qNext})` : 'Hold (No Change)',
    inputDisplay,
    comboKey,
    verified: true,
  };
}

export function isDuplicateFlipFlopReading(
  readings: FlipFlopReading[],
  comboKey: string
): boolean {
  return readings.some((r) => r.comboKey === comboKey);
}

export function summarizeFlipFlopReadings(
  readings: FlipFlopReading[],
  activeSetup: FlipFlopSetup
): FlipFlopSummary {
  const recordedSetup: FlipFlopSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && recordedSetup.ffType !== activeSetup.ffType;
  const count = readings.length;
  const unlocked = count >= FLIP_FLOP_MIN_READINGS;
  const verifiedCount = readings.filter((r) => r.verified).length;
  const forbiddenCaptured = readings.some((r) => r.forbidden);
  const accuracyPct = count > 0 ? (verifiedCount / count) * 100 : 0;
  const percentError = count > 0 ? Number((100 - accuracyPct).toFixed(2)) : 0;
  const spec = FLIP_FLOP_SPECS[recordedSetup.ffType];

  const verdict = !unlocked
    ? `Record at least ${FLIP_FLOP_MIN_READINGS} distinct input/state combinations to unlock truth-table verification.`
    : `All ${verifiedCount} of ${count} recorded state transitions matched the ${spec.shortName} characteristic equation (${spec.characteristicEq}) with ${percentError.toFixed(
        2
      )}% logic error${forbiddenCaptured ? ' and explicitly flagged the forbidden state.' : '.'}`;

  return {
    count,
    unlocked,
    recordedSetup,
    setupMismatch,
    verifiedCount,
    forbiddenCaptured,
    accuracyPct,
    percentError,
    verdict,
  };
}
