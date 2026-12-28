export type FitDegree = 1 | 2 | 3;

export type CurveFitPresetId = 'hookesLinear' | 'freeFallQuad' | 'thermalCubic';

export interface DataPoint {
  x: number;
  y: number;
}

export interface CurveFitPreset {
  id: CurveFitPresetId;
  label: string;
  shortLabel: string;
  defaultDegree: FitDegree;
  xLabel: string;
  yLabel: string;
  description: string;
  points: DataPoint[];
}

export const CURVE_FIT_MIN_READINGS = 3;

export const CURVE_FIT_PRESETS: Record<CurveFitPresetId, CurveFitPreset> = {
  hookesLinear: {
    id: 'hookesLinear',
    label: "Hooke's Law — Extension vs Load (Linear)",
    shortLabel: "Hooke's Law (Linear)",
    defaultDegree: 1,
    xLabel: 'Load m (kg)',
    yLabel: 'Extension y (cm)',
    description: 'Spring extension increases linearly with suspended mass: y = a₀ + a₁x',
    points: [
      { x: 1.0, y: 2.1 },
      { x: 2.0, y: 4.0 },
      { x: 3.0, y: 5.9 },
      { x: 4.0, y: 8.1 },
      { x: 5.0, y: 10.0 },
      { x: 6.0, y: 12.1 },
    ],
  },
  freeFallQuad: {
    id: 'freeFallQuad',
    label: 'Free-Fall Distance vs Time (Quadratic)',
    shortLabel: 'Free-Fall (Quadratic)',
    defaultDegree: 2,
    xLabel: 'Time t (s)',
    yLabel: 'Distance s (m)',
    description: 'Uniformly accelerated motion follows a parabola: y = a₀ + a₁x + a₂x²',
    points: [
      { x: 0.5, y: 1.25 },
      { x: 1.0, y: 4.9 },
      { x: 1.5, y: 11.1 },
      { x: 2.0, y: 19.6 },
      { x: 2.5, y: 30.7 },
      { x: 3.0, y: 44.1 },
    ],
  },
  thermalCubic: {
    id: 'thermalCubic',
    label: 'Thermocouple Calibration EMF (Cubic)',
    shortLabel: 'Thermocouple (Cubic)',
    defaultDegree: 3,
    xLabel: 'Temp ΔT (×100 °C)',
    yLabel: 'EMF E (mV)',
    description: 'Non-linear Seebeck response modeled by a cubic polynomial: y = a₀ + a₁x + a₂x² + a₃x³',
    points: [
      { x: 0.0, y: 1.0 },
      { x: 1.0, y: 2.2 },
      { x: 2.0, y: 5.9 },
      { x: 3.0, y: 15.1 },
      { x: 4.0, y: 31.8 },
      { x: 5.0, y: 59.0 },
    ],
  },
};

export const CURVE_FIT_PRESET_LIST: CurveFitPreset[] = [
  CURVE_FIT_PRESETS.hookesLinear,
  CURVE_FIT_PRESETS.freeFallQuad,
  CURVE_FIT_PRESETS.thermalCubic,
];

export const DEGREE_LABELS: Record<FitDegree, string> = {
  1: 'Degree 1 — Straight Line (y = a₀ + a₁x)',
  2: 'Degree 2 — Quadratic (y = a₀ + a₁x + a₂x²)',
  3: 'Degree 3 — Cubic (y = a₀ + a₁x + a₂x² + a₃x³)',
};

export const DEGREE_SHORT_LABELS: Record<FitDegree, string> = {
  1: 'Linear (Deg 1)',
  2: 'Quadratic (Deg 2)',
  3: 'Cubic (Deg 3)',
};

export function roundTo(value: number, decimals = 4): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

export function makeCurveFitSetupSignature(presetId: CurveFitPresetId, degree: FitDegree): string {
  return `${presetId}|deg=${degree}`;
}

export function evaluatePolynomial(coeffs: number[], x: number): number {
  let sum = 0;
  let xp = 1;
  for (let k = 0; k < coeffs.length; k++) {
    sum += coeffs[k] * xp;
    xp *= x;
  }
  return sum;
}

export function formatPolynomialEquation(coeffs: number[]): string {
  if (coeffs.length === 0) return '—';
  const powers = ['', 'x', 'x²', 'x³'];
  const parts: string[] = [];
  coeffs.forEach((c, idx) => {
    const absVal = Math.abs(c).toFixed(4);
    if (idx === 0) {
      parts.push(`${c < 0 ? '−' : ''}${absVal}`);
    } else {
      const sign = c < 0 ? ' − ' : ' + ';
      parts.push(`${sign}${absVal}${powers[idx] ?? `x^${idx}`}`);
    }
  });
  return `y = ${parts.join('')}`;
}

export function countDistinctX(points: DataPoint[]): number {
  const keys = new Set(points.map((p) => p.x.toFixed(4)));
  return keys.size;
}

export interface FittedPoint {
  x: number;
  y: number;
  yHat: number;
  residual: number;
  absError: number;
  pctError: number | null;
}

export interface LeastSquaresSolution {
  degree: FitDegree;
  n: number;
  distinctX: number;
  normalMatrix: number[][];
  normalRhs: number[];
  sumX: number;
  sumX2: number;
  sumY: number;
  sumXY: number;
  yMean: number;
  coefficients: number[];
  equation: string;
  fittedPoints: FittedPoint[];
  ssRes: number;
  ssTot: number;
  rSquared: number;
  rmse: number;
  maxAbsResidual: number;
  meanAbsPctError: number;
}

/**
 * Solves (X^T X) a = X^T y via Gaussian elimination with partial pivoting.
 * Returns null if under-determined or numerically singular.
 */
export function solveLeastSquares(
  points: DataPoint[],
  degree: FitDegree
): LeastSquaresSolution | null {
  const n = points.length;
  const distinctX = countDistinctX(points);
  const m = degree + 1;
  if (n < m || distinctX < m) return null;

  // Build power sums S_k = sum(x_i^k) for k = 0 .. 2*degree
  const powerSums = new Array<number>(2 * degree + 1).fill(0);
  const rhs = new Array<number>(m).fill(0);

  for (const p of points) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
    let xp = 1;
    for (let k = 0; k <= 2 * degree; k++) {
      powerSums[k] += xp;
      if (k < m) {
        rhs[k] += xp * p.y;
      }
      xp *= p.x;
    }
  }

  const normalMatrix: number[][] = Array.from({ length: m }, (_, r) =>
    Array.from({ length: m }, (__, c) => powerSums[r + c])
  );
  const normalRhs = [...rhs];

  // Augmented matrix [M | b] for Gaussian elimination with partial pivoting
  const aug = normalMatrix.map((row, r) => [...row, normalRhs[r]]);

  for (let col = 0; col < m; col++) {
    let pivotRow = col;
    let maxAbs = Math.abs(aug[col][col]);
    for (let r = col + 1; r < m; r++) {
      const v = Math.abs(aug[r][col]);
      if (v > maxAbs) {
        maxAbs = v;
        pivotRow = r;
      }
    }
    if (maxAbs < 1e-12) return null;

    if (pivotRow !== col) {
      const tmp = aug[col];
      aug[col] = aug[pivotRow];
      aug[pivotRow] = tmp;
    }

    const pivot = aug[col][col];
    for (let r = col + 1; r < m; r++) {
      const factor = aug[r][col] / pivot;
      for (let c = col; c <= m; c++) {
        aug[r][c] -= factor * aug[col][c];
      }
    }
  }

  // Back-substitution
  const coeffs = new Array<number>(m).fill(0);
  for (let r = m - 1; r >= 0; r--) {
    let acc = aug[r][m];
    for (let c = r + 1; c < m; c++) {
      acc -= aug[r][c] * coeffs[c];
    }
    if (Math.abs(aug[r][r]) < 1e-12) return null;
    coeffs[r] = acc / aug[r][r];
    if (!Number.isFinite(coeffs[r])) return null;
  }

  const sumY = rhs[0];
  const yMean = sumY / n;

  let ssRes = 0;
  let ssTot = 0;
  let maxAbsResidual = 0;
  let pctErrSum = 0;
  let pctErrCount = 0;

  const fittedPoints: FittedPoint[] = points.map((p) => {
    const yHat = evaluatePolynomial(coeffs, p.x);
    const residual = p.y - yHat;
    const absError = Math.abs(residual);
    ssRes += residual * residual;
    ssTot += (p.y - yMean) * (p.y - yMean);
    if (absError > maxAbsResidual) maxAbsResidual = absError;
    const pctError = Math.abs(p.y) > 1e-6 ? (absError / Math.abs(p.y)) * 100 : null;
    if (pctError !== null) {
      pctErrSum += pctError;
      pctErrCount += 1;
    }
    return {
      x: p.x,
      y: p.y,
      yHat,
      residual,
      absError,
      pctError,
    };
  });

  const rSquared = ssTot > 1e-12 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 1;
  const rmse = Math.sqrt(ssRes / n);
  const meanAbsPctError = pctErrCount > 0 ? pctErrSum / pctErrCount : 0;

  return {
    degree,
    n,
    distinctX,
    normalMatrix,
    normalRhs,
    sumX: powerSums[1] ?? 0,
    sumX2: powerSums[2] ?? 0,
    sumY,
    sumXY: rhs[1] ?? 0,
    yMean,
    coefficients: coeffs,
    equation: formatPolynomialEquation(coeffs),
    fittedPoints,
    ssRes,
    ssTot,
    rSquared,
    rmse,
    maxAbsResidual,
    meanAbsPctError,
  };
}

export interface CurveFitReading {
  id: string;
  presetId: CurveFitPresetId;
  degree: FitDegree;
  setupSignature: string;
  x: number;
  y: number;
}

export interface CurveFitLiveInput {
  powerOn: boolean;
  presetId: CurveFitPresetId;
  degree: FitDegree;
  inputX: number;
  inputY: number;
  readings: CurveFitReading[];
}

export interface CurveFitLiveState {
  powerOn: boolean;
  presetId: CurveFitPresetId;
  degree: FitDegree;
  setupSignature: string;
  inputX: number;
  inputY: number;
  validInput: boolean;
  activePoints: DataPoint[];
  liveFit: LeastSquaresSolution | null;
  previewYHat: number | null;
  previewResidual: number | null;
  statusText: string;
}

export function computeCurveFitLiveState(input: CurveFitLiveInput): CurveFitLiveState {
  const { powerOn, presetId, degree, inputX, inputY, readings } = input;
  const setupSignature = makeCurveFitSetupSignature(presetId, degree);
  const validInput = Number.isFinite(inputX) && Number.isFinite(inputY);

  const activeRows =
    readings.length > 0
      ? readings.filter((r) => r.setupSignature === readings[0].setupSignature)
      : [];
  const activeDegree = activeRows.length > 0 ? activeRows[0].degree : degree;
  const activePoints = [...activeRows]
    .sort((a, b) => a.x - b.x)
    .map((r) => ({ x: r.x, y: r.y }));

  if (!powerOn) {
    return {
      powerOn: false,
      presetId,
      degree,
      setupSignature,
      inputX,
      inputY,
      validInput,
      activePoints,
      liveFit: null,
      previewYHat: null,
      previewResidual: null,
      statusText:
        'Least-Squares Workbench is OFF. Switch Power ON to record (x, y) points and solve the normal equations.',
    };
  }

  const liveFit = solveLeastSquares(activePoints, activeDegree);
  const previewYHat =
    liveFit && validInput ? evaluatePolynomial(liveFit.coefficients, inputX) : null;
  const previewResidual = previewYHat !== null ? inputY - previewYHat : null;

  const statusText = !validInput
    ? 'Enter finite numeric values for both x and y.'
    : liveFit
      ? `Online · ${DEGREE_SHORT_LABELS[activeDegree]} fit on ${liveFit.n} pts · R² = ${liveFit.rSquared.toFixed(5)} · RMSE = ${liveFit.rmse.toFixed(4)}`
      : `Online · Ready to record (${roundTo(inputX, 4)}, ${roundTo(inputY, 4)}) — need ${Math.max(CURVE_FIT_MIN_READINGS, activeDegree + 1)} distinct x points to solve normal equations.`;

  return {
    powerOn: true,
    presetId,
    degree,
    setupSignature,
    inputX,
    inputY,
    validInput,
    activePoints,
    liveFit,
    previewYHat,
    previewResidual,
    statusText,
  };
}

export interface ValidationResult {
  ok: boolean;
  reason: string | null;
}

export function validateCurveFitReading(
  live: CurveFitLiveState,
  readings: CurveFitReading[]
): ValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the Least-Squares Workbench ON before recording (x, y) readings.',
    };
  }
  if (!live.validInput) {
    return {
      ok: false,
      reason: 'Enter valid finite numbers for both x and y before recording.',
    };
  }
  if (readings.length > 0 && readings[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'Setup (dataset or polynomial degree) changed after recording. Restore the recorded setup to add more points, or clear the table to start a fresh fit.',
    };
  }
  const roundedX = roundTo(live.inputX, 4);
  const isDuplicate = readings.some(
    (r) => r.setupSignature === live.setupSignature && Math.abs(r.x - roundedX) < 1e-4
  );
  if (isDuplicate) {
    return {
      ok: false,
      reason: `Duplicate x = ${roundedX} already recorded. Enter a different x value or edit the existing row directly.`,
    };
  }
  return { ok: true, reason: null };
}

export function createCurveFitReading(live: CurveFitLiveState): CurveFitReading {
  const x = roundTo(live.inputX, 4);
  const y = roundTo(live.inputY, 4);
  return {
    id: `cf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    presetId: live.presetId,
    degree: live.degree,
    setupSignature: live.setupSignature,
    x,
    y,
  };
}

export interface DegreeComparisonRow {
  degree: FitDegree;
  label: string;
  rSquared: number;
  rmse: number;
  equation: string;
}

export interface CurveFitSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  minRequired: number;
  sortedReadings: CurveFitReading[];
  recordedSetup: {
    presetId: CurveFitPresetId;
    degree: FitDegree;
    setupSignature: string;
  } | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  fit: LeastSquaresSolution | null;
  comparisons: DegreeComparisonRow[];
  bestFitJudgement: string | null;
  bestDegree: FitDegree | null;
}

export function computeCurveFitSummary(
  readings: CurveFitReading[],
  currentSetupSignature: string
): CurveFitSummary {
  if (readings.length === 0) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      minRequired: CURVE_FIT_MIN_READINGS,
      sortedReadings: [],
      recordedSetup: null,
      setupMismatch: false,
      mismatchDetail: null,
      isUnlocked: false,
      unlockReason: `Record at least ${CURVE_FIT_MIN_READINGS} distinct (x, y) data points to solve the least-squares normal equations.`,
      fit: null,
      comparisons: [],
      bestFitJudgement: null,
      bestDegree: null,
    };
  }

  const first = readings[0];
  const recordedSetup = {
    presetId: first.presetId,
    degree: first.degree,
    setupSignature: first.setupSignature,
  };
  const activeRows = readings.filter((r) => r.setupSignature === first.setupSignature);
  const sortedReadings = [...activeRows].sort((a, b) => a.x - b.x);
  const distinctReadingsCount = countDistinctX(sortedReadings);
  const minRequired = Math.max(CURVE_FIT_MIN_READINGS, first.degree + 1);

  const setupMismatch = first.setupSignature !== currentSetupSignature;
  const mismatchDetail = setupMismatch
    ? `Recorded setup: ${CURVE_FIT_PRESETS[first.presetId].shortLabel} · ${DEGREE_SHORT_LABELS[first.degree]}.`
    : null;

  const points = sortedReadings.map((r) => ({ x: r.x, y: r.y }));
  const fit = distinctReadingsCount >= minRequired ? solveLeastSquares(points, first.degree) : null;
  const isUnlocked = distinctReadingsCount >= minRequired && fit !== null;

  const unlockReason = isUnlocked
    ? null
    : `Record at least ${minRequired} distinct x data points for ${DEGREE_SHORT_LABELS[first.degree]} (${distinctReadingsCount}/${minRequired} recorded).`;

  const comparisons: DegreeComparisonRow[] = [];
  if (isUnlocked) {
    const candidateDegrees: FitDegree[] = [1, 2, 3];
    for (const d of candidateDegrees) {
      if (distinctReadingsCount >= d + 1) {
        const sol = solveLeastSquares(points, d);
        if (sol) {
          comparisons.push({
            degree: d,
            label: DEGREE_SHORT_LABELS[d],
            rSquared: sol.rSquared,
            rmse: sol.rmse,
            equation: sol.equation,
          });
        }
      }
    }
  }

  let bestFitJudgement: string | null = null;
  let bestDegree: FitDegree | null = null;
  if (fit && comparisons.length > 0) {
    // Choose simplest degree that achieves R^2 >= 0.995, otherwise highest R^2
    const parsimonious = comparisons.find((c) => c.rSquared >= 0.995);
    const highest = [...comparisons].sort((a, b) => b.rSquared - a.rSquared)[0];
    const chosen = parsimonious ?? highest;
    bestDegree = chosen.degree;

    if (chosen.degree === fit.degree) {
      if (fit.rSquared >= 0.99) {
        bestFitJudgement = `Excellent ${DEGREE_SHORT_LABELS[fit.degree]} fit (R² = ${fit.rSquared.toFixed(5)}, RMSE = ${fit.rmse.toFixed(4)}). Residuals are small and centered around zero.`;
      } else if (fit.rSquared >= 0.95) {
        bestFitJudgement = `Good ${DEGREE_SHORT_LABELS[fit.degree]} fit (R² = ${fit.rSquared.toFixed(5)}, RMSE = ${fit.rmse.toFixed(4)}).`;
      } else {
        bestFitJudgement = `Moderate ${DEGREE_SHORT_LABELS[fit.degree]} fit (R² = ${fit.rSquared.toFixed(5)}). Check for scatter or outliers.`;
      }
    } else if (chosen.degree > fit.degree && chosen.rSquared - fit.rSquared > 0.01) {
      bestFitJudgement = `Curved data trend: ${DEGREE_SHORT_LABELS[chosen.degree]} improves R² from ${fit.rSquared.toFixed(4)} to ${chosen.rSquared.toFixed(5)} (RMSE drops from ${fit.rmse.toFixed(4)} to ${chosen.rmse.toFixed(4)}).`;
    } else if (chosen.degree < fit.degree) {
      bestFitJudgement = `Good fit (R² = ${fit.rSquared.toFixed(5)}), though simpler ${DEGREE_SHORT_LABELS[chosen.degree]} already achieves R² = ${chosen.rSquared.toFixed(5)} without extra polynomial terms.`;
    } else {
      bestFitJudgement = `${DEGREE_SHORT_LABELS[fit.degree]} achieves R² = ${fit.rSquared.toFixed(5)} (RMSE = ${fit.rmse.toFixed(4)}).`;
    }
  }

  return {
    totalReadings: activeRows.length,
    distinctReadingsCount,
    minRequired,
    sortedReadings,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    isUnlocked,
    unlockReason,
    fit,
    comparisons,
    bestFitJudgement,
    bestDegree,
  };
}
