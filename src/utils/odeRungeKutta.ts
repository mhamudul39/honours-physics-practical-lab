/**
 * Pure numerical ODE solver engine comparing:
 *   1. Euler's Method (1st order, O(h)):
 *        y_{n+1} = y_n + h · f(x_n, y_n)
 *   2. Classical 4th-Order Runge-Kutta (RK4, O(h^4)):
 *        k1 = h · f(x_n, y_n)
 *        k2 = h · f(x_n + h/2, y_n + k1/2)
 *        k3 = h · f(x_n + h/2, y_n + k2/2)
 *        k4 = h · f(x_n + h, y_n + k3)
 *        y_{n+1} = y_n + (k1 + 2*k2 + 2*k3 + k4) / 6
 *
 * Includes a safe zero-eval two-variable math expression parser for f(x, y).
 */

export type OdePresetId = 'expGrowth' | 'decay' | 'linearDriven' | 'cooling' | 'custom';

export interface OdePreset {
  id: Exclude<OdePresetId, 'custom'>;
  label: string;
  expression: string;
  exactLabel: string;
  x0: number;
  y0: number;
  xFinal: number;
  defaultH: number;
  exactFn: (x: number, x0: number, y0: number) => number;
}

export const ODE_PRESETS: Record<Exclude<OdePresetId, 'custom'>, OdePreset> = {
  expGrowth: {
    id: 'expGrowth',
    label: 'dy/dx = y (Exponential Growth)',
    expression: 'y',
    exactLabel: 'y(x) = y₀ e^(x − x₀)',
    x0: 0,
    y0: 1,
    xFinal: 2.0,
    defaultH: 0.2,
    exactFn: (x, x0, y0) => y0 * Math.exp(x - x0),
  },
  decay: {
    id: 'decay',
    label: 'dy/dx = -0.8*y (Radioactive / RC Decay)',
    expression: '-0.8*y',
    exactLabel: 'y(x) = y₀ e^(−0.8(x − x₀))',
    x0: 0,
    y0: 4,
    xFinal: 2.4,
    defaultH: 0.2,
    exactFn: (x, x0, y0) => y0 * Math.exp(-0.8 * (x - x0)),
  },
  linearDriven: {
    id: 'linearDriven',
    label: 'dy/dx = x + y (Driven Linear ODE)',
    expression: 'x + y',
    exactLabel: 'y(x) = (y₀ + x₀ + 1)e^(x − x₀) − x − 1',
    x0: 0,
    y0: 1,
    xFinal: 1.6,
    defaultH: 0.2,
    exactFn: (x, x0, y0) => (y0 + x0 + 1) * Math.exp(x - x0) - x - 1,
  },
  cooling: {
    id: 'cooling',
    label: 'dy/dx = 2 - y (Newton Cooling / Charging)',
    expression: '2 - y',
    exactLabel: 'y(x) = 2 + (y₀ − 2)e^(−(x − x₀))',
    x0: 0,
    y0: 0,
    xFinal: 2.4,
    defaultH: 0.2,
    exactFn: (x, x0, y0) => 2 + (y0 - 2) * Math.exp(-(x - x0)),
  },
};

export const ODE_PRESET_LIST: OdePreset[] = [
  ODE_PRESETS.expGrowth,
  ODE_PRESETS.decay,
  ODE_PRESETS.linearDriven,
  ODE_PRESETS.cooling,
];

export const ODE_STEP_PRESETS = [0.4, 0.2, 0.1, 0.05] as const;
export const ODE_MIN_READINGS = 3;

// ============================================================================
// Safe Zero-Eval 2-Variable Expression Parser f(x, y)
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
      const start = i;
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
      const start = i;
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

export function evaluateOdeRhs(expr: string, xVal: number, yVal: number): number | null {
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
      if (t.value === 'y') return yVal;
      if (t.value === 'pi') return Math.PI;
      if (t.value === 'e') return Math.E;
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

  const res = parseExpression();
  if (res === null || pos !== tokens.length || !Number.isFinite(res)) return null;
  return res;
}

// ============================================================================
// ODE Integration Trajectory (Euler, RK4, Exact)
// ============================================================================

export interface OdeStepPoint {
  stepIndex: number;
  x: number;
  eulerY: number;
  rk4Y: number;
  exactY: number | null;
  hasAnalyticalExact: boolean;
  // Slopes that produced THIS step (from previous step n-1 -> n; null at n=0)
  prevX: number | null;
  prevEulerY: number | null;
  prevRk4Y: number | null;
  eulerSlope: number | null;
  k1: number | null;
  k2: number | null;
  k3: number | null;
  k4: number | null;
  eulerAbsError: number | null;
  rk4AbsError: number | null;
  eulerPctError: number | null;
  rk4PctError: number | null;
}

export function integrateOdeTrajectory(params: {
  presetId: OdePresetId;
  expression: string;
  x0: number;
  y0: number;
  xFinal: number;
  stepH: number;
}): { valid: boolean; reason: string | null; steps: OdeStepPoint[] } {
  const { presetId, expression, x0, y0, xFinal } = params;
  const h = Number(Math.max(0.02, Math.min(1.0, params.stepH)).toFixed(4));
  if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(xFinal)) {
    return { valid: false, reason: 'Enter finite numbers for x₀, y₀, and final x.', steps: [] };
  }
  if (xFinal <= x0 + 1e-6) {
    return { valid: false, reason: 'Final x must be strictly greater than initial x₀.', steps: [] };
  }
  const numSteps = Math.min(60, Math.max(1, Math.round((xFinal - x0) / h)));
  const testVal = evaluateOdeRhs(expression, x0, y0);
  if (testVal === null) {
    return {
      valid: false,
      reason: 'Invalid dy/dx = f(x, y) expression. Use x, y with +, -, *, /, ^, sin, cos, exp.',
      steps: [],
    };
  }

  const preset =
    presetId !== 'custom' && ODE_PRESETS[presetId].expression === expression.trim()
      ? ODE_PRESETS[presetId]
      : null;

  const steps: OdeStepPoint[] = [];
  let x = x0;
  let yEuler = y0;
  let yRk4 = y0;
  let yRef = y0; // Ultra-fine RK4 reference for custom expressions

  const initialExact = preset ? preset.exactFn(x0, x0, y0) : y0;
  steps.push({
    stepIndex: 0,
    x: Number(x0.toFixed(5)),
    eulerY: Number(y0.toFixed(6)),
    rk4Y: Number(y0.toFixed(6)),
    exactY: Number(initialExact.toFixed(6)),
    hasAnalyticalExact: preset !== null,
    prevX: null,
    prevEulerY: null,
    prevRk4Y: null,
    eulerSlope: null,
    k1: null,
    k2: null,
    k3: null,
    k4: null,
    eulerAbsError: 0,
    rk4AbsError: 0,
    eulerPctError: 0,
    rk4PctError: 0,
  });

  for (let n = 1; n <= numSteps; n++) {
    const prevX = x;
    const prevEulerY = yEuler;
    const prevRk4Y = yRk4;

    const fEuler = evaluateOdeRhs(expression, prevX, prevEulerY);
    const f1 = evaluateOdeRhs(expression, prevX, prevRk4Y);
    if (fEuler === null || f1 === null) {
      return { valid: false, reason: 'ODE evaluation diverged or encountered invalid domain.', steps: [] };
    }
    const k1 = h * f1;
    const f2 = evaluateOdeRhs(expression, prevX + h / 2, prevRk4Y + k1 / 2);
    if (f2 === null) return { valid: false, reason: 'ODE evaluation diverged at k₂.', steps: [] };
    const k2 = h * f2;
    const f3 = evaluateOdeRhs(expression, prevX + h / 2, prevRk4Y + k2 / 2);
    if (f3 === null) return { valid: false, reason: 'ODE evaluation diverged at k₃.', steps: [] };
    const k3 = h * f3;
    const f4 = evaluateOdeRhs(expression, prevX + h, prevRk4Y + k3);
    if (f4 === null) return { valid: false, reason: 'ODE evaluation diverged at k₄.', steps: [] };
    const k4 = h * f4;

    yEuler = prevEulerY + h * fEuler;
    yRk4 = prevRk4Y + (k1 + 2 * k2 + 2 * k3 + k4) / 6;
    x = Number((x0 + n * h).toFixed(5));

    if (!Number.isFinite(yEuler) || !Number.isFinite(yRk4) || Math.abs(yEuler) > 1e7 || Math.abs(yRk4) > 1e7) {
      return { valid: false, reason: 'Solution magnitude exceeded numerical display range. Reduce final x or step size h.', steps: [] };
    }

    let exactVal: number | null = null;
    if (preset) {
      exactVal = preset.exactFn(x, x0, y0);
    } else {
      // 20 sub-steps RK4 reference for custom ODEs
      const subN = 20;
      const sh = h / subN;
      let rx = prevX;
      let ry = yRef;
      let okRef = true;
      for (let s = 0; s < subN; s++) {
        const rf1 = evaluateOdeRhs(expression, rx, ry);
        if (rf1 === null) { okRef = false; break; }
        const rk1 = sh * rf1;
        const rf2 = evaluateOdeRhs(expression, rx + sh / 2, ry + rk1 / 2);
        if (rf2 === null) { okRef = false; break; }
        const rk2 = sh * rf2;
        const rf3 = evaluateOdeRhs(expression, rx + sh / 2, ry + rk2 / 2);
        if (rf3 === null) { okRef = false; break; }
        const rk3 = sh * rf3;
        const rf4 = evaluateOdeRhs(expression, rx + sh, ry + rk3);
        if (rf4 === null) { okRef = false; break; }
        const rk4 = sh * rf4;
        ry = ry + (rk1 + 2 * rk2 + 2 * rk3 + rk4) / 6;
        rx += sh;
      }
      if (okRef && Number.isFinite(ry)) {
        yRef = ry;
        exactVal = ry;
      }
    }

    const eY = Number(yEuler.toFixed(6));
    const rY = Number(yRk4.toFixed(6));
    const exY = exactVal !== null ? Number(exactVal.toFixed(6)) : null;

    const eAbs = exY !== null ? Number(Math.abs(eY - exY).toFixed(6)) : null;
    const rAbs = exY !== null ? Number(Math.abs(rY - exY).toFixed(6)) : null;
    const denom = exY !== null ? Math.max(1e-6, Math.abs(exY)) : 1;
    const ePct = eAbs !== null ? Number(((eAbs / denom) * 100).toFixed(4)) : null;
    const rPct = rAbs !== null ? Number(((rAbs / denom) * 100).toFixed(4)) : null;

    steps.push({
      stepIndex: n,
      x,
      eulerY: eY,
      rk4Y: rY,
      exactY: exY,
      hasAnalyticalExact: preset !== null,
      prevX: Number(prevX.toFixed(5)),
      prevEulerY: Number(prevEulerY.toFixed(6)),
      prevRk4Y: Number(prevRk4Y.toFixed(6)),
      eulerSlope: Number(fEuler.toFixed(6)),
      k1: Number(k1.toFixed(6)),
      k2: Number(k2.toFixed(6)),
      k3: Number(k3.toFixed(6)),
      k4: Number(k4.toFixed(6)),
      eulerAbsError: eAbs,
      rk4AbsError: rAbs,
      eulerPctError: ePct,
      rk4PctError: rPct,
    });
  }

  return { valid: true, reason: null, steps };
}

// ============================================================================
// Live State, Readings, Validation & Summary
// ============================================================================

export function makeOdeSetupSignature(
  expression: string,
  x0: number,
  y0: number,
  xFinal: number,
  stepH: number
): string {
  return `${expression.trim().replace(/\s+/g, '')}|x0=${x0.toFixed(3)}|y0=${y0.toFixed(3)}|xf=${xFinal.toFixed(3)}|h=${stepH.toFixed(4)}`;
}

export interface OdeLiveParams {
  powerOn: boolean;
  presetId: OdePresetId;
  expression: string;
  x0: number;
  y0: number;
  xFinal: number;
  stepH: number;
  activeStepIndex: number;
}

export interface OdeLiveState {
  powerOn: boolean;
  presetId: OdePresetId;
  expression: string;
  x0: number;
  y0: number;
  xFinal: number;
  stepH: number;
  setupSignature: string;
  valid: boolean;
  invalidReason: string | null;
  totalSteps: number;
  activeStepIndex: number;
  currentPoint: OdeStepPoint | null;
  trajectoryUpToActive: OdeStepPoint[];
  statusText: string;
}

export interface OdeReading {
  id: string;
  setupSignature: string;
  expression: string;
  x0: number;
  y0: number;
  xFinal: number;
  stepH: number;
  stepIndex: number;
  x: number;
  eulerY: number;
  rk4Y: number;
  exactY: number | null;
  hasAnalyticalExact: boolean;
  prevX: number | null;
  prevEulerY: number | null;
  prevRk4Y: number | null;
  eulerSlope: number | null;
  k1: number | null;
  k2: number | null;
  k3: number | null;
  k4: number | null;
  eulerAbsError: number | null;
  rk4AbsError: number | null;
  eulerPctError: number | null;
  rk4PctError: number | null;
}

export interface OdeValidation {
  ok: boolean;
  reason: string | null;
}

export interface OdeSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: OdeReading[]; // ascending by x
  recordedSignature: string | null;
  recordedSetup: {
    expression: string;
    x0: number;
    y0: number;
    xFinal: number;
    stepH: number;
  } | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  finalPoint: OdeReading | null;
  maxEulerAbsError: number | null;
  maxRk4AbsError: number | null;
  meanEulerPctError: number | null;
  meanRk4PctError: number | null;
  rk4ImprovementFactor: number | null;
}

export function computeOdeLiveState(params: OdeLiveParams): OdeLiveState {
  const { powerOn, presetId, expression, x0, y0, xFinal, stepH } = params;
  const setupSignature = makeOdeSetupSignature(expression, x0, y0, xFinal, stepH);
  const solved = integrateOdeTrajectory({ presetId, expression, x0, y0, xFinal, stepH });

  const totalSteps = Math.max(0, solved.steps.length - 1);
  const activeStepIndex = Math.max(0, Math.min(totalSteps, Math.round(params.activeStepIndex)));

  if (!powerOn) {
    return {
      powerOn: false,
      presetId,
      expression,
      x0,
      y0,
      xFinal,
      stepH,
      setupSignature,
      valid: solved.valid,
      invalidReason: solved.reason,
      totalSteps,
      activeStepIndex,
      currentPoint: null,
      trajectoryUpToActive: [],
      statusText:
        'ODE Solver Workbench OFF — switch Integrator ON to march Euler and RK4 solutions step by step.',
    };
  }

  if (!solved.valid) {
    return {
      powerOn: true,
      presetId,
      expression,
      x0,
      y0,
      xFinal,
      stepH,
      setupSignature,
      valid: false,
      invalidReason: solved.reason,
      totalSteps: 0,
      activeStepIndex: 0,
      currentPoint: null,
      trajectoryUpToActive: [],
      statusText: solved.reason ?? 'Invalid ODE setup.',
    };
  }

  const pt = solved.steps[activeStepIndex] ?? solved.steps[0];
  return {
    powerOn: true,
    presetId,
    expression,
    x0,
    y0,
    xFinal,
    stepH,
    setupSignature,
    valid: true,
    invalidReason: null,
    totalSteps,
    activeStepIndex,
    currentPoint: pt,
    trajectoryUpToActive: solved.steps.slice(0, activeStepIndex + 1),
    statusText: `Step n = ${pt.stepIndex} (x = ${pt.x.toFixed(2)}): Euler y = ${pt.eulerY.toFixed(5)}, RK4 y = ${pt.rk4Y.toFixed(5)}${pt.exactY !== null ? `, Exact y = ${pt.exactY.toFixed(5)}` : ''}.`,
  };
}

export function validateOdeReading(live: OdeLiveState, readings: OdeReading[]): OdeValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch ODE Integrator Workbench ON before recording solution steps.',
    };
  }
  if (!live.valid || !live.currentPoint) {
    return {
      ok: false,
      reason: live.invalidReason ?? 'Enter a valid ODE setup before recording.',
    };
  }
  if (readings.length > 0 && readings[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'ODE equation, initial condition, or step size h changed after recording. Restore recorded setup or clear the table.',
    };
  }
  const dup = readings.some((r) => Math.abs(r.x - live.currentPoint!.x) < 1e-5);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate x value: x = ${live.currentPoint.x.toFixed(2)} is already recorded. Advance to another step x_n.`,
    };
  }
  return { ok: true, reason: null };
}

export function createOdeReading(live: OdeLiveState): OdeReading {
  const pt = live.currentPoint!;
  return {
    id: `ode-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    setupSignature: live.setupSignature,
    expression: live.expression.trim(),
    x0: live.x0,
    y0: live.y0,
    xFinal: live.xFinal,
    stepH: live.stepH,
    stepIndex: pt.stepIndex,
    x: pt.x,
    eulerY: pt.eulerY,
    rk4Y: pt.rk4Y,
    exactY: pt.exactY,
    hasAnalyticalExact: pt.hasAnalyticalExact,
    prevX: pt.prevX,
    prevEulerY: pt.prevEulerY,
    prevRk4Y: pt.prevRk4Y,
    eulerSlope: pt.eulerSlope,
    k1: pt.k1,
    k2: pt.k2,
    k3: pt.k3,
    k4: pt.k4,
    eulerAbsError: pt.eulerAbsError,
    rk4AbsError: pt.rk4AbsError,
    eulerPctError: pt.eulerPctError,
    rk4PctError: pt.rk4PctError,
  };
}

export function computeOdeSummary(
  readings: OdeReading[],
  currentSignature: string
): OdeSummary {
  const recordedSignature = readings.length > 0 ? readings[0].setupSignature : null;
  const activeRows =
    recordedSignature !== null
      ? readings.filter((r) => r.setupSignature === recordedSignature)
      : [];

  const sortedReadings = [...activeRows].sort((a, b) => a.x - b.x);
  const distinctKeys = new Set(sortedReadings.map((r) => r.x.toFixed(5)));
  const distinctReadingsCount = distinctKeys.size;
  const steppedRows = sortedReadings.filter((r) => r.stepIndex > 0);

  const first = sortedReadings[0] ?? null;
  const recordedSetup = first
    ? {
        expression: first.expression,
        x0: first.x0,
        y0: first.y0,
        xFinal: first.xFinal,
        stepH: first.stepH,
      }
    : null;

  const setupMismatch = recordedSignature !== null && recordedSignature !== currentSignature;
  const mismatchDetail =
    setupMismatch && recordedSetup
      ? `Recorded for dy/dx = ${recordedSetup.expression} (y(${recordedSetup.x0}) = ${recordedSetup.y0}, h = ${recordedSetup.stepH}).`
      : null;

  const isUnlocked = distinctReadingsCount >= ODE_MIN_READINGS && steppedRows.length >= 2;
  const unlockReason = isUnlocked
    ? null
    : distinctReadingsCount < ODE_MIN_READINGS
      ? `Record at least ${ODE_MIN_READINGS} distinct x steps (${distinctReadingsCount}/${ODE_MIN_READINGS} recorded).`
      : 'Record at least 2 stepped points (n ≥ 1) to compare Euler and RK4 errors.';

  const finalPoint = sortedReadings[sortedReadings.length - 1] ?? null;
  const withErrors = steppedRows.filter(
    (r) => r.eulerAbsError !== null && r.rk4AbsError !== null && r.eulerPctError !== null && r.rk4PctError !== null
  );

  const maxEulerAbsError =
    withErrors.length > 0 ? Math.max(...withErrors.map((r) => r.eulerAbsError!)) : null;
  const maxRk4AbsError =
    withErrors.length > 0 ? Math.max(...withErrors.map((r) => r.rk4AbsError!)) : null;
  const meanEulerPctError =
    isUnlocked && withErrors.length > 0
      ? Number(
          (withErrors.reduce((acc, r) => acc + r.eulerPctError!, 0) / withErrors.length).toFixed(4)
        )
      : null;
  const meanRk4PctError =
    isUnlocked && withErrors.length > 0
      ? Number(
          (withErrors.reduce((acc, r) => acc + r.rk4PctError!, 0) / withErrors.length).toFixed(4)
        )
      : null;
  const rk4ImprovementFactor =
    maxEulerAbsError !== null && maxRk4AbsError !== null && maxRk4AbsError > 1e-12
      ? Number((maxEulerAbsError / maxRk4AbsError).toFixed(1))
      : null;

  return {
    totalReadings: sortedReadings.length,
    distinctReadingsCount,
    sortedReadings,
    recordedSignature,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    finalPoint,
    maxEulerAbsError,
    maxRk4AbsError,
    meanEulerPctError,
    meanRk4PctError,
    rk4ImprovementFactor,
  };
}
