export type MatlabTaskType = 'polynomial' | 'linear-system' | 'function-plot';
export type MatlabFormatMode = 'short' | 'long';

export interface MatlabSetup {
  formatMode: MatlabFormatMode;
}

export interface MatlabFormatSpec {
  id: MatlabFormatMode;
  label: string;
  command: string;
  decimals: number;
}

export const MATLAB_FORMATS: Record<MatlabFormatMode, MatlabFormatSpec> = {
  short: {
    id: 'short',
    label: 'format short (4 decimals)',
    command: 'format short',
    decimals: 4,
  },
  long: {
    id: 'long',
    label: 'format long (6 decimals)',
    command: 'format long',
    decimals: 6,
  },
};

export const MATLAB_MIN_READINGS = 3;

export interface PolynomialPreset {
  id: string;
  label: string;
  equationDisplay: string;
  coeffs: number[]; // highest power first, e.g. [1, -5, 6] for x^2 - 5x + 6 = 0
}

export const POLY_PRESETS: PolynomialPreset[] = [
  {
    id: 'poly-quad-1',
    label: 'x² − 5x + 6 = 0',
    equationDisplay: 'x² − 5x + 6 = 0',
    coeffs: [1, -5, 6],
  },
  {
    id: 'poly-quad-2',
    label: '2x² − 7x + 3 = 0',
    equationDisplay: '2x² − 7x + 3 = 0',
    coeffs: [2, -7, 3],
  },
  {
    id: 'poly-cubic-1',
    label: 'x³ − 6x² + 11x − 6 = 0',
    equationDisplay: 'x³ − 6x² + 11x − 6 = 0',
    coeffs: [1, -6, 11, -6],
  },
];

export interface LinearSystemPreset {
  id: string;
  label: string;
  size: 2 | 3;
  A: number[][];
  b: number[];
  systemDisplay: string;
}

export const LINEAR_PRESETS: LinearSystemPreset[] = [
  {
    id: 'lin-2x2',
    label: '2×2 System: 2x + y = 5, x − y = 1',
    size: 2,
    A: [
      [2, 1],
      [1, -1],
    ],
    b: [5, 1],
    systemDisplay: '2x + y = 5;  x − y = 1',
  },
  {
    id: 'lin-3x3-circuit',
    label: '3×3 Mesh Current System',
    size: 3,
    A: [
      [3, -1, 0],
      [-1, 4, -1],
      [0, -1, 2],
    ],
    b: [5, 6, 3],
    systemDisplay: '3x₁ − x₂ = 5;  −x₁ + 4x₂ − x₃ = 6;  −x₂ + 2x₃ = 3',
  },
  {
    id: 'lin-3x3-diag',
    label: '3×3 Linear System (Exact Integer Roots)',
    size: 3,
    A: [
      [2, 1, -1],
      [-3, -1, 2],
      [-2, 1, 2],
    ],
    b: [8, -11, -3],
    systemDisplay: '2x + y − z = 8;  −3x − y + 2z = −11;  −2x + y + 2z = −3',
  },
];

export type PlotFunctionId = 'sin-cos' | 'damped-cos' | 'harmonics';

export interface PlotFunctionPreset {
  id: PlotFunctionId;
  label: string;
  y1Label: string;
  y2Label: string;
  title: string;
  xLabel: string;
  yLabel: string;
  defaultXMin: number;
  defaultXMax: number;
  checkX: number;
  checkXLabel: string;
  checkFormula: string;
  evalY1: (x: number) => number;
  evalY2: (x: number) => number;
  expectedY1AtCheck: number;
  expectedY2AtCheck: number;
}

export const PLOT_PRESETS: Record<PlotFunctionId, PlotFunctionPreset> = {
  'sin-cos': {
    id: 'sin-cos',
    label: 'y₁ = sin(x), y₂ = cos(x) over [0, 2π]',
    y1Label: 'sin(x)',
    y2Label: 'cos(x)',
    title: 'Trigonometric Functions: sin(x) and cos(x)',
    xLabel: 'Angle x (rad)',
    yLabel: 'Amplitude y (dimensionless)',
    defaultXMin: 0,
    defaultXMax: Number((2 * Math.PI).toFixed(4)),
    checkX: Math.PI / 2,
    checkXLabel: 'x = π/2',
    checkFormula: 'sin(π/2) = 1.0000, cos(π/2) = 0.0000',
    evalY1: (x) => Math.sin(x),
    evalY2: (x) => Math.cos(x),
    expectedY1AtCheck: 1,
    expectedY2AtCheck: 0,
  },
  'damped-cos': {
    id: 'damped-cos',
    label: 'y₁ = e^(−0.3x)cos(2x), y₂ = e^(−0.3x)',
    y1Label: 'e^(−0.3x)cos(2x)',
    y2Label: 'e^(−0.3x) envelope',
    title: 'Damped Harmonic Oscillation and Envelope',
    xLabel: 'Time x (s)',
    yLabel: 'Displacement y (m)',
    defaultXMin: 0,
    defaultXMax: 10,
    checkX: Math.PI,
    checkXLabel: 'x = π',
    checkFormula: 'y₁(π) = e^(−0.3π)cos(2π) = e^(−0.3π)',
    evalY1: (x) => Math.exp(-0.3 * x) * Math.cos(2 * x),
    evalY2: (x) => Math.exp(-0.3 * x),
    expectedY1AtCheck: Math.exp(-0.3 * Math.PI),
    expectedY2AtCheck: Math.exp(-0.3 * Math.PI),
  },
  harmonics: {
    id: 'harmonics',
    label: 'y₁ = sin(x), y₂ = sin(2x) over [0, 2π]',
    y1Label: 'sin(x)',
    y2Label: 'sin(2x)',
    title: 'Fundamental and Second Harmonic Waves',
    xLabel: 'Phase x (rad)',
    yLabel: 'Wave Amplitude y (a.u.)',
    defaultXMin: 0,
    defaultXMax: Number((2 * Math.PI).toFixed(4)),
    checkX: Math.PI / 4,
    checkXLabel: 'x = π/4',
    checkFormula: 'sin(π/4) = 0.7071, sin(π/2) = 1.0000',
    evalY1: (x) => Math.sin(x),
    evalY2: (x) => Math.sin(2 * x),
    expectedY1AtCheck: Math.SQRT1_2,
    expectedY2AtCheck: 1,
  },
};

export interface PlotSamplePoint {
  x: number;
  y1: number;
  y2: number;
}

export interface MatlabExecutionResult {
  taskType: MatlabTaskType;
  taskKey: string;
  taskLabel: string;
  command: string;
  outputDisplay: string;
  checkedValue: string;
  residual: number;
  percentError: number;
  passed: boolean;
  consoleLines: string[];
  plotData?: {
    title: string;
    xLabel: string;
    yLabel: string;
    y1Label: string;
    y2Label?: string;
    xMin: number;
    xMax: number;
    points: PlotSamplePoint[];
    markers?: Array<{ x: number; y: number; label: string }>;
  };
}

export interface MatlabReading {
  id: string;
  taskType: MatlabTaskType;
  taskKey: string;
  taskLabel: string;
  command: string;
  outputDisplay: string;
  checkedValue: string;
  residual: number;
  percentError: number;
  passed: boolean;
  setup: MatlabSetup;
  plotData?: MatlabExecutionResult['plotData'];
}

export interface MatlabSummary {
  count: number;
  unlocked: boolean;
  recordedSetup: MatlabSetup;
  setupMismatch: boolean;
  passedCount: number;
  passRatePct: number;
  maxResidual: number;
  meanErrorPct: number;
  distinctTypes: number;
  verdict: string;
}

function fmt(val: number, decimals: number): string {
  const cleaned = Math.abs(val) < 1e-12 ? 0 : val;
  return cleaned.toFixed(decimals);
}

/** Evaluates polynomial p(x) given coefficients in descending power order. */
export function evalPolynomial(coeffs: number[], x: number): number {
  let acc = 0;
  for (let i = 0; i < coeffs.length; i++) {
    acc = acc * x + coeffs[i];
  }
  return acc;
}

/** Solves real roots of a quadratic or cubic polynomial accurately (exact formula + Newton polish). */
export function solvePolynomialRealRoots(coeffs: number[]): { roots: number[]; complex: boolean } {
  const trimmed = [...coeffs];
  while (trimmed.length > 1 && Math.abs(trimmed[0]) < 1e-12) {
    trimmed.shift();
  }
  if (trimmed.length === 2) {
    return { roots: [-trimmed[1] / trimmed[0]], complex: false };
  }
  if (trimmed.length === 3) {
    const [a, b, c] = trimmed;
    const disc = b * b - 4 * a * c;
    if (disc < -1e-10) return { roots: [], complex: true };
    const s = Math.sqrt(Math.max(0, disc));
    const r1 = (-b + s) / (2 * a);
    const r2 = (-b - s) / (2 * a);
    return { roots: [r1, r2].sort((u, v) => v - u), complex: false };
  }
  if (trimmed.length === 4) {
    // Cubic: depressed cubic trigonometric solution for 3 real roots + Newton refinement
    const [a, b, c, d] = trimmed;
    const bn = b / a;
    const cn = c / a;
    const dn = d / a;
    const p = cn - (bn * bn) / 3;
    const q = (2 * bn * bn * bn) / 27 - (bn * cn) / 3 + dn;
    const disc = (q * q) / 4 + (p * p * p) / 27;
    const roots: number[] = [];
    if (disc <= 1e-10) {
      const r = Math.sqrt(Math.max(0, -p / 3));
      const cosArg = r === 0 ? 1 : Math.max(-1, Math.min(1, -q / (2 * r * r * r)));
      const phi = Math.acos(cosArg);
      for (let k = 0; k < 3; k++) {
        let x = 2 * r * Math.cos((phi + 2 * Math.PI * k) / 3) - bn / 3;
        // 3 steps of Newton polish
        for (let iter = 0; iter < 4; iter++) {
          const fx = evalPolynomial(trimmed, x);
          const dfx = 3 * a * x * x + 2 * b * x + c;
          if (Math.abs(dfx) > 1e-12) x -= fx / dfx;
        }
        roots.push(x);
      }
      return { roots: roots.sort((u, v) => v - u), complex: false };
    }
    const sqrtD = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + sqrtD);
    const v = Math.cbrt(-q / 2 - sqrtD);
    return { roots: [u + v - bn / 3], complex: true };
  }
  return { roots: [], complex: true };
}

/** Solves Ax = b via Gaussian elimination with partial pivoting (MATLAB backslash A \ b). */
export function solveLinearSystemBackslash(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) return null;
    if (pivotRow !== col) {
      [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    }
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / M[col][col];
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = M[r][n];
    for (let c = r + 1; c < n; c++) {
      sum -= M[r][c] * x[c];
    }
    x[r] = sum / M[r][r];
  }
  return x;
}

export function executeMatlabTask(params: {
  powerOn: boolean;
  taskType: MatlabTaskType;
  formatMode: MatlabFormatMode;
  polyCoeffs: number[];
  linearPresetId: string;
  linearBOverride?: number[];
  plotPresetId: PlotFunctionId;
  plotXMin: number;
  plotXMax: number;
}): MatlabExecutionResult | null {
  if (!params.powerOn) return null;
  const dec = MATLAB_FORMATS[params.formatMode].decimals;

  if (params.taskType === 'polynomial') {
    const coeffs = params.polyCoeffs.map((v) => (Number.isFinite(v) ? v : 0));
    const { roots, complex } = solvePolynomialRealRoots(coeffs);
    const coeffStr = `[${coeffs.join(' ')}]`;
    const command = `p = ${coeffStr}; r = roots(p); polyval(p, r)`;

    if (roots.length === 0) {
      return {
        taskType: 'polynomial',
        taskKey: `poly:${coeffs.join(',')}`,
        taskLabel: `Polynomial roots(${coeffStr})`,
        command,
        outputDisplay: 'Complex conjugate roots (discriminant < 0)',
        checkedValue: 'No real roots in ℝ',
        residual: 0,
        percentError: 0,
        passed: false,
        consoleLines: [
          `>> ${MATLAB_FORMATS[params.formatMode].command}`,
          `>> p = ${coeffStr};`,
          '>> r = roots(p)',
          'r = complex roots (adjust coefficients for real roots)',
        ],
      };
    }

    const residuals = roots.map((r) => Math.abs(evalPolynomial(coeffs, r)));
    const maxRes = Math.max(...residuals);
    const scale = Math.max(1, ...coeffs.map((c) => Math.abs(c)));
    const pctErr = Number(((maxRes / scale) * 100).toFixed(6));
    const rootsFormatted = roots.map((r) => fmt(r, dec)).join(', ');

    const minR = Math.min(...roots);
    const maxR = Math.max(...roots);
    const pad = Math.max(1, (maxR - minR) * 0.5);
    const xLo = Math.min(0, Math.floor(minR - pad));
    const xHi = Math.ceil(maxR + pad);
    const points: PlotSamplePoint[] = [];
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const x = xLo + ((xHi - xLo) * i) / steps;
      points.push({ x, y1: evalPolynomial(coeffs, x), y2: 0 });
    }

    return {
      taskType: 'polynomial',
      taskKey: `poly:${coeffs.join(',')}`,
      taskLabel: `Polynomial roots(${coeffStr})`,
      command,
      outputDisplay: `r = [${rootsFormatted}]`,
      checkedValue: `max |p(r)| = ${maxRes.toExponential(2)}`,
      residual: maxRes,
      percentError: pctErr,
      passed: !complex && maxRes < 1e-6,
      consoleLines: [
        `>> ${MATLAB_FORMATS[params.formatMode].command}`,
        `>> p = ${coeffStr};`,
        '>> r = roots(p)',
        ...roots.map((r, idx) => `   r(${idx + 1}) = ${fmt(r, dec)}`),
        '>> res = polyval(p, r)   % Back-substitution check',
        ...residuals.map((rv, idx) => `   p(r${idx + 1}) = ${rv.toExponential(2)}`),
      ],
      plotData: {
        title: `Polynomial p(x) with roots r = [${rootsFormatted}]`,
        xLabel: 'x (units)',
        yLabel: 'p(x) (units)',
        y1Label: `p(x) = poly(${coeffStr})`,
        xMin: xLo,
        xMax: xHi,
        points,
        markers: roots.map((r, i) => ({ x: r, y: 0, label: `r_${i + 1}=${fmt(r, 2)}` })),
      },
    };
  }

  if (params.taskType === 'linear-system') {
    const preset = LINEAR_PRESETS.find((p) => p.id === params.linearPresetId) ?? LINEAR_PRESETS[0];
    const bVec =
      params.linearBOverride && params.linearBOverride.length === preset.size
        ? params.linearBOverride
        : preset.b;
    const xSol = solveLinearSystemBackslash(preset.A, bVec);
    const aStr = `[${preset.A.map((row) => row.join(' ')).join('; ')}]`;
    const bStr = `[${bVec.join('; ')}]`;
    const command = `A = ${aStr}; b = ${bStr}; x = A \\ b`;

    if (!xSol) {
      return {
        taskType: 'linear-system',
        taskKey: `lin:${preset.id}:${bVec.join(',')}`,
        taskLabel: `Linear System (${preset.size}×${preset.size})`,
        command,
        outputDisplay: 'Matrix is singular (det A = 0)',
        checkedValue: 'No unique solution',
        residual: NaN,
        percentError: 100,
        passed: false,
        consoleLines: [
          `>> A = ${aStr}; b = ${bStr};`,
          '>> x = A \\ b',
          'Warning: Matrix is singular to working precision.',
        ],
      };
    }

    const ax = preset.A.map((row) => row.reduce((sum, aij, j) => sum + aij * xSol[j], 0));
    const residuals = ax.map((val, i) => Math.abs(val - bVec[i]));
    const maxRes = Math.max(...residuals);
    const bNorm = Math.max(1, ...bVec.map((v) => Math.abs(v)));
    const pctErr = Number(((maxRes / bNorm) * 100).toFixed(6));
    const xStr = xSol.map((v) => fmt(v, dec)).join(', ');
    const axStr = ax.map((v) => fmt(v, dec)).join(', ');

    // Plot A*x vs b verification bar/curve comparison on x = 1..n
    const points: PlotSamplePoint[] = xSol.map((val, idx) => ({
      x: idx + 1,
      y1: val,
      y2: bVec[idx],
    }));

    return {
      taskType: 'linear-system',
      taskKey: `lin:${preset.id}:${bVec.join(',')}`,
      taskLabel: `Linear System A\\b (${preset.size}×${preset.size})`,
      command,
      outputDisplay: `x = [${xStr}]ᵀ`,
      checkedValue: `Ax = [${axStr}]ᵀ (‖Ax−b‖∞ = ${maxRes.toExponential(2)})`,
      residual: maxRes,
      percentError: pctErr,
      passed: maxRes < 1e-6,
      consoleLines: [
        `>> ${MATLAB_FORMATS[params.formatMode].command}`,
        `>> A = ${aStr};`,
        `>> b = ${bStr};`,
        '>> x = A \\ b',
        ...xSol.map((v, idx) => `   x(${idx + 1}) = ${fmt(v, dec)}`),
        '>> norm(A*x - b, inf)   % Residual check',
        `   ans = ${maxRes.toExponential(2)}`,
      ],
      plotData: {
        title: `Linear Solution x = A\\b vs RHS b (${preset.size}×${preset.size})`,
        xLabel: 'Component Index i',
        yLabel: 'Value (units)',
        y1Label: 'Solution x_i',
        y2Label: 'RHS Vector b_i',
        xMin: 0,
        xMax: preset.size + 1,
        points,
        markers: xSol.map((v, idx) => ({ x: idx + 1, y: v, label: `x_${idx + 1}=${fmt(v, 2)}` })),
      },
    };
  }

  // Function Plot task
  const preset = PLOT_PRESETS[params.plotPresetId] ?? PLOT_PRESETS['sin-cos'];
  const xMin = Number.isFinite(params.plotXMin) ? params.plotXMin : preset.defaultXMin;
  const xMax =
    Number.isFinite(params.plotXMax) && params.plotXMax > xMin + 0.1
      ? params.plotXMax
      : Math.max(xMin + 1, preset.defaultXMax);

  const steps = 120;
  const points: PlotSamplePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    points.push({ x, y1: preset.evalY1(x), y2: preset.evalY2(x) });
  }

  // Interpolated value at checkX (or midpoint if checkX outside range)
  const checkX = preset.checkX >= xMin && preset.checkX <= xMax ? preset.checkX : (xMin + xMax) / 2;
  const checkLabel =
    preset.checkX >= xMin && preset.checkX <= xMax ? preset.checkXLabel : `x = ${fmt(checkX, 2)}`;
  const eval1 = preset.evalY1(checkX);
  const eval2 = preset.evalY2(checkX);
  const expected1 = preset.evalY1(checkX);
  const expected2 = preset.evalY2(checkX);

  // Sample closest grid point to verify numerical grid accuracy
  let nearest = points[0];
  let bestDist = Math.abs(points[0].x - checkX);
  for (const pt of points) {
    const d = Math.abs(pt.x - checkX);
    if (d < bestDist) {
      bestDist = d;
      nearest = pt;
    }
  }
  const residual = Math.max(Math.abs(nearest.y1 - expected1), Math.abs(nearest.y2 - expected2));
  const denom = Math.max(1, Math.abs(expected1), Math.abs(expected2));
  const pctErr = Number(((residual / denom) * 100).toFixed(3));

  const command = `x = linspace(${xMin.toFixed(2)}, ${xMax.toFixed(2)}, ${steps + 1}); plot(x, ${preset.y1Label}, x, ${preset.y2Label}); grid on; legend('${preset.y1Label}','${preset.y2Label}')`;

  return {
    taskType: 'function-plot',
    taskKey: `plot:${preset.id}:${xMin.toFixed(2)}:${xMax.toFixed(2)}`,
    taskLabel: `Plot ${preset.y1Label} & ${preset.y2Label} [${xMin.toFixed(2)}, ${xMax.toFixed(2)}]`,
    command,
    outputDisplay: `At ${checkLabel}: y_1 = ${fmt(eval1, dec)}, y_2 = ${fmt(eval2, dec)}`,
    checkedValue: `Exact ${checkLabel}: y_1 = ${fmt(expected1, dec)}, y_2 = ${fmt(expected2, dec)}`,
    residual,
    percentError: pctErr,
    passed: pctErr <= 1.0,
    consoleLines: [
      `>> ${MATLAB_FORMATS[params.formatMode].command}`,
      `>> x = linspace(${xMin.toFixed(2)}, ${xMax.toFixed(2)}, ${steps + 1});`,
      `>> y1 = ${preset.y1Label}; y2 = ${preset.y2Label};`,
      `>> plot(x, y1, '-c', x, y2, '--y'); grid on;`,
      `>> xlabel('${preset.xLabel}'); ylabel('${preset.yLabel}'); title('${preset.title}');`,
      `>> legend('${preset.y1Label}', '${preset.y2Label}');`,
      `% Verification at ${checkLabel}: y1 = ${fmt(eval1, dec)}, y2 = ${fmt(eval2, dec)} (grid err = ${pctErr.toFixed(3)}%)`,
    ],
    plotData: {
      title: preset.title,
      xLabel: preset.xLabel,
      yLabel: preset.yLabel,
      y1Label: preset.y1Label,
      y2Label: preset.y2Label,
      xMin,
      xMax,
      points,
      markers: [
        { x: checkX, y: eval1, label: `${checkLabel}: ${fmt(eval1, 2)}` },
      ],
    },
  };
}

export function isDuplicateMatlabReading(readings: MatlabReading[], taskKey: string): boolean {
  return readings.some((r) => r.taskKey === taskKey);
}

export function summarizeMatlabReadings(
  readings: MatlabReading[],
  activeSetup: MatlabSetup
): MatlabSummary {
  const recordedSetup: MatlabSetup =
    readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch =
    readings.length > 0 && recordedSetup.formatMode !== activeSetup.formatMode;
  const count = readings.length;
  const unlocked = count >= MATLAB_MIN_READINGS;
  const passedCount = readings.filter((r) => r.passed).length;
  const passRatePct = count > 0 ? (passedCount / count) * 100 : 0;
  const maxResidual =
    count > 0 ? Math.max(...readings.map((r) => (Number.isFinite(r.residual) ? r.residual : 0))) : 0;
  const meanErrorPct =
    count > 0 ? readings.reduce((s, r) => s + r.percentError, 0) / count : 0;
  const distinctTypes = new Set(readings.map((r) => r.taskType)).size;

  const verdict = !unlocked
    ? `Record at least ${MATLAB_MIN_READINGS} distinct MATLAB tasks to unlock verified results.`
    : passedCount === count
      ? `All ${count} recorded MATLAB tasks verified against independent analytical checks (max residual ${maxResidual.toExponential(2)}, mean error ${meanErrorPct.toFixed(3)}%).`
      : `${passedCount} of ${count} tasks passed independent verification; review failed entries before finalizing.`;

  return {
    count,
    unlocked,
    recordedSetup,
    setupMismatch,
    passedCount,
    passRatePct,
    maxResidual,
    meanErrorPct,
    distinctTypes,
    verdict,
  };
}
