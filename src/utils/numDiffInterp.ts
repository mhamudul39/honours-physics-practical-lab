/**
 * Pure numerical analysis engine for:
 *   1. Numerical Differentiation (Forward & Central Finite Differences)
 *   2. Lagrange Polynomial Interpolation
 *
 * Formulas:
 *   Forward difference:  D_f(h) = [f(x + h) - f(x)] / h          (error O(h))
 *   Central difference:  D_c(h) = [f(x + h) - f(x - h)] / (2h)   (error O(h^2))
 *   Lagrange polynomial: P_n(x) = Σ y_i · L_i(x),
 *                        L_i(x) = Π_{j ≠ i} (x - x_j) / (x_i - x_j)
 *
 * Includes a safe, zero-eval recursive-descent mathematical expression parser
 * supporting +, -, *, /, ^, parentheses, x, pi, e, sin, cos, tan, exp, ln, log, sqrt.
 */

export type NumFuncPresetId = 'sin' | 'exp' | 'poly3' | 'cos' | 'custom';

export interface NumFuncPreset {
  id: NumFuncPresetId;
  label: string;
  expression: string;
  derivativeLabel: string;
  defaultX: number;
  defaultNodesX: number[];
}

export const NUM_FUNC_PRESETS: Record<Exclude<NumFuncPresetId, 'custom'>, NumFuncPreset> = {
  sin: {
    id: 'sin',
    label: 'f(x) = sin(x)',
    expression: 'sin(x)',
    derivativeLabel: 'cos(x)',
    defaultX: 0.75,
    defaultNodesX: [0.0, 0.5, 1.0, 1.5, 2.0],
  },
  exp: {
    id: 'exp',
    label: 'f(x) = exp(x)',
    expression: 'exp(x)',
    derivativeLabel: 'exp(x)',
    defaultX: 0.75,
    defaultNodesX: [0.0, 0.4, 0.8, 1.2, 1.6],
  },
  poly3: {
    id: 'poly3',
    label: 'f(x) = x^3 - 2*x^2 + 3*x + 1',
    expression: 'x^3 - 2*x^2 + 3*x + 1',
    derivativeLabel: '3x² − 4x + 3',
    defaultX: 0.75,
    defaultNodesX: [0.0, 0.5, 1.0, 1.5, 2.0],
  },
  cos: {
    id: 'cos',
    label: 'f(x) = cos(x)',
    expression: 'cos(x)',
    derivativeLabel: '−sin(x)',
    defaultX: 0.75,
    defaultNodesX: [0.0, 0.5, 1.0, 1.5, 2.0],
  },
};

export const NUM_FUNC_PRESET_LIST: NumFuncPreset[] = [
  NUM_FUNC_PRESETS.sin,
  NUM_FUNC_PRESETS.exp,
  NUM_FUNC_PRESETS.poly3,
  NUM_FUNC_PRESETS.cos,
];

export const NUM_STEP_PRESETS = [0.5, 0.25, 0.1, 0.05, 0.02, 0.01, 0.005] as const;
export const NUM_DIFF_MIN_READINGS = 3;

export interface InterpolationNode {
  x: number;
  y: number;
}

// ============================================================================
// Safe Mathematical Expression Parser (Zero eval / zero Function constructor)
// ============================================================================

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.trim();
  if (!s) return null;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let start = i;
      let dots = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') dots++;
        i++;
      }
      if (dots > 1) return null;
      const val = Number(s.slice(start, i));
      if (!Number.isFinite(val)) return null;
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let start = i;
      while (i < s.length && /[a-zA-Z0-9]/.test(s[i])) i++;
      tokens.push({ type: 'ident', value: s.slice(start, i).toLowerCase() });
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    return null;
  }
  return tokens;
}

export function evaluateMathExpression(expr: string, xVal: number): number | null {
  const tokens = tokenize(expr);
  if (!tokens || tokens.length === 0) return null;
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (true) {
      const t = peek();
      if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
        consume();
        const right = parseTerm();
        if (right === null) return null;
        left = t.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return Number.isFinite(left) ? left : null;
  }

  function parseTerm(): number | null {
    let left = parsePower();
    if (left === null) return null;
    while (true) {
      const t = peek();
      if (t && t.type === 'op' && (t.value === '*' || t.value === '/')) {
        consume();
        const right = parsePower();
        if (right === null) return null;
        if (t.value === '/') {
          if (Math.abs(right) < 1e-14) return null;
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return Number.isFinite(left) ? left : null;
  }

  function parsePower(): number | null {
    const base = parseUnary();
    if (base === null) return null;
    const t = peek();
    if (t && t.type === 'op' && t.value === '^') {
      consume();
      const exp = parsePower();
      if (exp === null) return null;
      const res = Math.pow(base, exp);
      return Number.isFinite(res) ? res : null;
    }
    return base;
  }

  function parseUnary(): number | null {
    const t = peek();
    if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
      consume();
      const val = parseUnary();
      if (val === null) return null;
      return t.value === '-' ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary(): number | null {
    const t = peek();
    if (!t) return null;
    if (t.type === 'num') {
      consume();
      return t.value;
    }
    if (t.type === 'ident') {
      consume();
      if (t.value === 'x') return xVal;
      if (t.value === 'pi') return Math.PI;
      if (t.value === 'e') return Math.E;
      // Function call
      const next = peek();
      if (!next || next.type !== 'lparen') return null;
      consume();
      const arg = parseExpression();
      if (arg === null) return null;
      const close = peek();
      if (!close || close.type !== 'rparen') return null;
      consume();
      switch (t.value) {
        case 'sin':
          return Math.sin(arg);
        case 'cos':
          return Math.cos(arg);
        case 'tan':
          return Math.tan(arg);
        case 'exp':
          return Math.exp(arg);
        case 'ln':
        case 'log':
          return arg > 0 ? Math.log(arg) : null;
        case 'sqrt':
          return arg >= 0 ? Math.sqrt(arg) : null;
        case 'abs':
          return Math.abs(arg);
        default:
          return null;
      }
    }
    if (t.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (val === null) return null;
      const close = peek();
      if (!close || close.type !== 'rparen') return null;
      consume();
      return val;
    }
    return null;
  }

  const result = parseExpression();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}

/**
 * Exact analytic derivative for built-in presets, or ultra-high-accuracy
 * 4th-order Richardson stencil (h = 1e-4) for arbitrary custom expressions.
 */
export function exactDerivativeForExpression(
  presetId: NumFuncPresetId,
  expr: string,
  x: number
): number | null {
  if (presetId === 'sin' && expr.trim() === 'sin(x)') return Math.cos(x);
  if (presetId === 'exp' && expr.trim() === 'exp(x)') return Math.exp(x);
  if (presetId === 'cos' && expr.trim() === 'cos(x)') return -Math.sin(x);
  if (presetId === 'poly3' && expr.trim() === 'x^3 - 2*x^2 + 3*x + 1') {
    return 3 * x * x - 4 * x + 3;
  }
  const eps = 1e-4;
  const f1 = evaluateMathExpression(expr, x + eps);
  const f_1 = evaluateMathExpression(expr, x - eps);
  const f2 = evaluateMathExpression(expr, x + 2 * eps);
  const f_2 = evaluateMathExpression(expr, x - 2 * eps);
  if (f1 === null || f_1 === null || f2 === null || f_2 === null) return null;
  return (-f2 + 8 * f1 - 8 * f_1 + f_2) / (12 * eps);
}

/**
 * Evaluates Lagrange interpolating polynomial P_n(x) and basis values L_i(x).
 */
export function evaluateLagrange(
  nodes: InterpolationNode[],
  x: number
): { value: number; basis: number[] } | null {
  if (nodes.length < 2) return null;
  // Ensure distinct x_i
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (Math.abs(nodes[i].x - nodes[j].x) < 1e-9) return null;
    }
  }

  const basis: number[] = [];
  let sum = 0;
  for (let i = 0; i < nodes.length; i++) {
    let li = 1;
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      li *= (x - nodes[j].x) / (nodes[i].x - nodes[j].x);
    }
    basis.push(li);
    sum += nodes[i].y * li;
  }
  if (!Number.isFinite(sum)) return null;
  return { value: sum, basis };
}

export function buildNodesForExpression(
  expr: string,
  xs: number[]
): InterpolationNode[] {
  return xs.map((xv) => {
    const yv = evaluateMathExpression(expr, xv);
    return {
      x: Number(xv.toFixed(4)),
      y: yv !== null ? Number(yv.toFixed(6)) : 0,
    };
  });
}

// ============================================================================
// Live State, Validation, Readings & Summary
// ============================================================================

export interface NumDiffInterpLiveParams {
  powerOn: boolean;
  presetId: NumFuncPresetId;
  expression: string;
  xPoint: number;
  stepH: number;
  nodes: InterpolationNode[];
}

export interface NumDiffInterpLiveState {
  powerOn: boolean;
  presetId: NumFuncPresetId;
  expression: string;
  expressionValid: boolean;
  nodesValid: boolean;
  xPoint: number;
  stepH: number;
  nodes: InterpolationNode[];
  fx: number | null;
  fxPlusH: number | null;
  fxMinusH: number | null;
  forwardDiff: number | null;
  centralDiff: number | null;
  exactDeriv: number | null;
  forwardAbsError: number | null;
  centralAbsError: number | null;
  forwardPctError: number | null;
  centralPctError: number | null;
  lagrangeValue: number | null;
  lagrangeBasis: number[];
  interpAbsError: number | null;
  interpPctError: number | null;
  statusText: string;
}

export interface NumDiffInterpReading {
  id: string;
  setupSignature: string;
  expression: string;
  xPoint: number;
  stepH: number;
  fx: number;
  fxPlusH: number;
  fxMinusH: number;
  forwardDiff: number;
  centralDiff: number;
  exactDeriv: number;
  forwardAbsError: number;
  centralAbsError: number;
  forwardPctError: number;
  centralPctError: number;
  lagrangeValue: number;
  interpAbsError: number;
  interpPctError: number;
}

export interface NumDiffInterpValidation {
  ok: boolean;
  reason: string | null;
}

export interface NumDiffInterpSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: NumDiffInterpReading[]; // ascending by stepH
  recordedSignature: string | null;
  recordedExpression: string | null;
  recordedXPoint: number | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  bestCentralReading: NumDiffInterpReading | null;
  bestForwardReading: NumDiffInterpReading | null;
  meanCentralPctError: number | null;
  meanForwardPctError: number | null;
  latestInterpValue: number | null;
  latestInterpAbsError: number | null;
  latestInterpPctError: number | null;
  exactFxAtRecordedX: number | null;
  exactDerivAtRecordedX: number | null;
}

export function makeNumSetupSignature(expression: string, xPoint: number): string {
  return `${expression.trim().replace(/\s+/g, '')}@x=${xPoint.toFixed(3)}`;
}

export function computeNumDiffInterpLiveState(
  params: NumDiffInterpLiveParams
): NumDiffInterpLiveState {
  const { powerOn, presetId, expression, nodes } = params;
  const xPoint = Number(Math.max(-5, Math.min(5, params.xPoint)).toFixed(4));
  const stepH = Number(Math.max(0.001, Math.min(1.0, params.stepH)).toFixed(4));

  const fx = evaluateMathExpression(expression, xPoint);
  const fxPlusH = evaluateMathExpression(expression, xPoint + stepH);
  const fxMinusH = evaluateMathExpression(expression, xPoint - stepH);
  const exactDeriv = exactDerivativeForExpression(presetId, expression, xPoint);
  const expressionValid =
    fx !== null && fxPlusH !== null && fxMinusH !== null && exactDeriv !== null;

  const lagrangeRes = evaluateLagrange(nodes, xPoint);
  const nodesValid = lagrangeRes !== null;

  if (!powerOn) {
    return {
      powerOn: false,
      presetId,
      expression,
      expressionValid,
      nodesValid,
      xPoint,
      stepH,
      nodes,
      fx: null,
      fxPlusH: null,
      fxMinusH: null,
      forwardDiff: null,
      centralDiff: null,
      exactDeriv: null,
      forwardAbsError: null,
      centralAbsError: null,
      forwardPctError: null,
      centralPctError: null,
      lagrangeValue: null,
      lagrangeBasis: [],
      interpAbsError: null,
      interpPctError: null,
      statusText:
        'Workbench Power OFF — switch Numerical Evaluator ON to compute finite differences and Lagrange interpolation.',
    };
  }

  if (!expressionValid || !nodesValid || !lagrangeRes) {
    return {
      powerOn: true,
      presetId,
      expression,
      expressionValid,
      nodesValid,
      xPoint,
      stepH,
      nodes,
      fx,
      fxPlusH,
      fxMinusH,
      forwardDiff: null,
      centralDiff: null,
      exactDeriv: null,
      forwardAbsError: null,
      centralAbsError: null,
      forwardPctError: null,
      centralPctError: null,
      lagrangeValue: null,
      lagrangeBasis: [],
      interpAbsError: null,
      interpPctError: null,
      statusText: !expressionValid
        ? 'Invalid mathematical function expression. Use x with +, -, *, /, ^, sin, cos, exp, ln, sqrt.'
        : 'Data points table requires at least 2 distinct x_i nodes.',
    };
  }

  // Round sampled function values cleanly so displayed numbers reproduce calculation identically
  const fxR = Number(fx!.toFixed(6));
  const fxPlusR = Number(fxPlusH!.toFixed(6));
  const fxMinusR = Number(fxMinusH!.toFixed(6));
  const exactR = Number(exactDeriv!.toFixed(6));

  const forwardDiff = Number(((fxPlusR - fxR) / stepH).toFixed(6));
  const centralDiff = Number(((fxPlusR - fxMinusR) / (2 * stepH)).toFixed(6));
  const forwardAbsError = Number(Math.abs(forwardDiff - exactR).toFixed(6));
  const centralAbsError = Number(Math.abs(centralDiff - exactR).toFixed(6));
  const derivDenom = Math.max(1e-6, Math.abs(exactR));
  const forwardPctError = Number(((forwardAbsError / derivDenom) * 100).toFixed(4));
  const centralPctError = Number(((centralAbsError / derivDenom) * 100).toFixed(4));

  const lagrangeValue = Number(lagrangeRes.value.toFixed(6));
  const interpAbsError = Number(Math.abs(lagrangeValue - fxR).toFixed(6));
  const fxDenom = Math.max(1e-6, Math.abs(fxR));
  const interpPctError = Number(((interpAbsError / fxDenom) * 100).toFixed(4));

  return {
    powerOn: true,
    presetId,
    expression,
    expressionValid: true,
    nodesValid: true,
    xPoint,
    stepH,
    nodes,
    fx: fxR,
    fxPlusH: fxPlusR,
    fxMinusH: fxMinusR,
    forwardDiff,
    centralDiff,
    exactDeriv: exactR,
    forwardAbsError,
    centralAbsError,
    forwardPctError,
    centralPctError,
    lagrangeValue,
    lagrangeBasis: lagrangeRes.basis,
    interpAbsError,
    interpPctError,
    statusText: `Evaluated at x = ${xPoint.toFixed(2)}, h = ${stepH}: D_f = ${forwardDiff.toFixed(5)}, D_c = ${centralDiff.toFixed(5)}, P(x) = ${lagrangeValue.toFixed(5)}.`,
  };
}

export function validateNumDiffInterpReading(
  live: NumDiffInterpLiveState,
  readings: NumDiffInterpReading[]
): NumDiffInterpValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch Computation Workbench ON before evaluating and recording readings.',
    };
  }
  if (!live.expressionValid || live.centralDiff === null || live.forwardDiff === null) {
    return {
      ok: false,
      reason: 'Enter a valid mathematical function f(x) before recording.',
    };
  }
  if (!live.nodesValid || live.lagrangeValue === null) {
    return {
      ok: false,
      reason: 'Interpolation table needs at least 2 distinct x_i data points.',
    };
  }
  const sig = makeNumSetupSignature(live.expression, live.xPoint);
  if (readings.length > 0 && readings[0].setupSignature !== sig) {
    return {
      ok: false,
      reason: `Function or point x changed after recording (recorded ${readings[0].expression} at x = ${readings[0].xPoint.toFixed(2)}). Restore recorded setup or clear the table.`,
    };
  }
  const dup = readings.some((r) => Math.abs(r.stepH - live.stepH) < 1e-6);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate step size: h = ${live.stepH} is already recorded. Select a different step h.`,
    };
  }
  return { ok: true, reason: null };
}

export function createNumDiffInterpReading(
  live: NumDiffInterpLiveState
): NumDiffInterpReading {
  return {
    id: `numdiff-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    setupSignature: makeNumSetupSignature(live.expression, live.xPoint),
    expression: live.expression.trim(),
    xPoint: live.xPoint,
    stepH: live.stepH,
    fx: live.fx ?? 0,
    fxPlusH: live.fxPlusH ?? 0,
    fxMinusH: live.fxMinusH ?? 0,
    forwardDiff: live.forwardDiff ?? 0,
    centralDiff: live.centralDiff ?? 0,
    exactDeriv: live.exactDeriv ?? 0,
    forwardAbsError: live.forwardAbsError ?? 0,
    centralAbsError: live.centralAbsError ?? 0,
    forwardPctError: live.forwardPctError ?? 0,
    centralPctError: live.centralPctError ?? 0,
    lagrangeValue: live.lagrangeValue ?? 0,
    interpAbsError: live.interpAbsError ?? 0,
    interpPctError: live.interpPctError ?? 0,
  };
}

export function computeNumDiffInterpSummary(
  readings: NumDiffInterpReading[],
  currentExpression: string,
  currentXPoint: number
): NumDiffInterpSummary {
  const recordedSignature = readings.length > 0 ? readings[0].setupSignature : null;
  const activeRows =
    recordedSignature !== null
      ? readings.filter((r) => r.setupSignature === recordedSignature)
      : [];

  const sortedReadings = [...activeRows].sort((a, b) => a.stepH - b.stepH);
  const distinctKeys = new Set(sortedReadings.map((r) => r.stepH.toFixed(5)));
  const distinctReadingsCount = distinctKeys.size;

  const currentSig = makeNumSetupSignature(currentExpression, currentXPoint);
  const setupMismatch = recordedSignature !== null && recordedSignature !== currentSig;
  const recordedExpression = sortedReadings[0]?.expression ?? null;
  const recordedXPoint = sortedReadings[0]?.xPoint ?? null;

  const mismatchDetail = setupMismatch
    ? `Recorded for f(x) = ${recordedExpression} at x = ${recordedXPoint!.toFixed(2)}, currently viewing f(x) = ${currentExpression.trim()} at x = ${currentXPoint.toFixed(2)}.`
    : null;

  const isUnlocked = distinctReadingsCount >= NUM_DIFF_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${NUM_DIFF_MIN_READINGS} distinct step sizes h (${distinctReadingsCount}/${NUM_DIFF_MIN_READINGS} recorded).`;

  const bestCentralReading =
    sortedReadings.length > 0
      ? sortedReadings.reduce((best, r) =>
          r.centralAbsError < best.centralAbsError ? r : best
        )
      : null;

  const bestForwardReading =
    sortedReadings.length > 0
      ? sortedReadings.reduce((best, r) =>
          r.forwardAbsError < best.forwardAbsError ? r : best
        )
      : null;

  const meanCentralPctError =
    isUnlocked && sortedReadings.length > 0
      ? Number(
          (
            sortedReadings.reduce((acc, r) => acc + r.centralPctError, 0) /
            sortedReadings.length
          ).toFixed(4)
        )
      : null;

  const meanForwardPctError =
    isUnlocked && sortedReadings.length > 0
      ? Number(
          (
            sortedReadings.reduce((acc, r) => acc + r.forwardPctError, 0) /
            sortedReadings.length
          ).toFixed(4)
        )
      : null;

  const latest = activeRows[activeRows.length - 1] ?? null;

  return {
    totalReadings: sortedReadings.length,
    distinctReadingsCount,
    sortedReadings,
    recordedSignature,
    recordedExpression,
    recordedXPoint,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    bestCentralReading,
    bestForwardReading,
    meanCentralPctError,
    meanForwardPctError,
    latestInterpValue: latest ? latest.lagrangeValue : null,
    latestInterpAbsError: latest ? latest.interpAbsError : null,
    latestInterpPctError: latest ? latest.interpPctError : null,
    exactFxAtRecordedX: latest ? latest.fx : null,
    exactDerivAtRecordedX: latest ? latest.exactDeriv : null,
  };
}
