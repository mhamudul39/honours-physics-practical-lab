/**
 * Pure numerical linear algebra engine for:
 *   Solving Linear Equations (A x = b) by Gauss Elimination with Partial Pivoting
 *
 * Supports 3×3 and 4×4 real linear systems.
 * Stages for an n×n system:
 *   stageIndex = 1 .. n - 1 : Forward Elimination Column k (with partial pivoting)
 *   stageIndex = n          : Back Substitution (solving U x = c & verifying A x = b)
 *
 * Thus a 3×3 system has 3 distinct stages (Col 1, Col 2, Back Sub) and a 4×4
 * system has 4 distinct stages (Col 1, Col 2, Col 3, Back Sub).
 */

export type GaussSystemSize = 3 | 4;
export type GaussPresetId = 'circuit3' | 'force3' | 'node4' | 'custom';

export interface GaussPreset {
  id: Exclude<GaussPresetId, 'custom'>;
  label: string;
  size: GaussSystemSize;
  matrixA: number[][];
  vectorB: number[];
  description: string;
}

export const GAUSS_PRESETS: Record<Exclude<GaussPresetId, 'custom'>, GaussPreset> = {
  circuit3: {
    id: 'circuit3',
    label: '3×3 Circuit Loop Currents (Pivot Swap)',
    size: 3,
    matrixA: [
      [0, 2, 1],
      [2, 1, -1],
      [4, -3, 2],
    ],
    vectorB: [5, 2, 11],
    description: 'Zero a₁₁ entry demonstrates mandatory partial pivoting (R₁ ↔ R₃).',
  },
  force3: {
    id: 'force3',
    label: '3×3 Static Force Equilibrium',
    size: 3,
    matrixA: [
      [1, 1, 1],
      [2, -1, 3],
      [4, 2, -1],
    ],
    vectorB: [6, 9, 5],
    description: 'Well-conditioned 3×3 equilibrium equations with partial pivoting.',
  },
  node4: {
    id: 'node4',
    label: '4×4 Network Node Voltages',
    size: 4,
    matrixA: [
      [1, 2, -1, 1],
      [3, -1, 2, -1],
      [2, 3, 1, -2],
      [4, 1, -2, 3],
    ],
    vectorB: [8, -3, 3, 14],
    description: '4×4 linear network solved through 3 elimination columns and back substitution.',
  },
};

export const GAUSS_PRESET_LIST: GaussPreset[] = [
  GAUSS_PRESETS.circuit3,
  GAUSS_PRESETS.force3,
  GAUSS_PRESETS.node4,
];

export const GAUSS_MIN_READINGS = 3;

export function getVariableNames(size: GaussSystemSize): string[] {
  return size === 3 ? ['x', 'y', 'z'] : ['x₁', 'x₂', 'x₃', 'x₄'];
}

export function cloneMatrix(m: number[][]): number[][] {
  return m.map((row) => [...row]);
}

export function makeGaussMatrixSignature(
  size: GaussSystemSize,
  matrixA: number[][],
  vectorB: number[]
): string {
  const flatA = matrixA
    .slice(0, size)
    .map((r) => r.slice(0, size).map((v) => Number(v).toFixed(3)).join(','))
    .join(';');
  const flatB = vectorB
    .slice(0, size)
    .map((v) => Number(v).toFixed(3))
    .join(',');
  return `${size}x${size}|${flatA}|${flatB}`;
}

export interface GaussStageStep {
  stageIndex: number; // 1 .. n
  kind: 'elimination' | 'back-substitution';
  label: string;
  columnIndex: number | null; // 1-based for elimination, null for back-sub
  pivotRowFrom: number | null; // 1-based original row index swapped into pivot slot
  pivotRowTo: number | null; // 1-based pivot row slot
  swapped: boolean;
  pivotValue: number | null;
  multipliers: Array<{ row: number; factor: number }>; // 1-based target row
  augmentedBefore: number[][];
  augmentedAfter: number[][];
  solution: number[] | null;
  axValues: number[] | null;
  residuals: number[] | null;
  maxResidual: number | null;
  relativeResidualPct: number | null;
}

export interface GaussSolveResult {
  size: GaussSystemSize;
  singular: boolean;
  singularReason: string | null;
  initialAugmented: number[][];
  stages: GaussStageStep[];
  upperAugmented: number[][] | null;
  solution: number[] | null;
  axValues: number[] | null;
  residuals: number[] | null;
  maxResidual: number | null;
  relativeResidualPct: number | null;
}

function cleanZero(v: number): number {
  return Math.abs(v) < 1e-12 ? 0 : Number(v.toFixed(6));
}

/**
 * Performs exact Gauss Elimination with Partial Pivoting and Back Substitution,
 * capturing every elimination stage [A^(k) | b^(k)] cleanly.
 */
export function solveGaussWithSteps(
  matrixA: number[][],
  vectorB: number[]
): GaussSolveResult {
  const size = (matrixA.length === 4 ? 4 : 3) as GaussSystemSize;
  const aug: number[][] = [];
  for (let i = 0; i < size; i++) {
    const row: number[] = [];
    for (let j = 0; j < size; j++) {
      const val = matrixA[i]?.[j];
      if (!Number.isFinite(val)) {
        return {
          size,
          singular: true,
          singularReason: 'Matrix contains an invalid or empty number.',
          initialAugmented: [],
          stages: [],
          upperAugmented: null,
          solution: null,
          axValues: null,
          residuals: null,
          maxResidual: null,
          relativeResidualPct: null,
        };
      }
      row.push(val);
    }
    const bv = vectorB[i];
    if (!Number.isFinite(bv)) {
      return {
        size,
        singular: true,
        singularReason: 'Right-hand side vector b contains an invalid number.',
        initialAugmented: [],
        stages: [],
        upperAugmented: null,
        solution: null,
        axValues: null,
        residuals: null,
        maxResidual: null,
        relativeResidualPct: null,
      };
    }
    row.push(bv);
    aug.push(row);
  }

  const initialAugmented = cloneMatrix(aug);
  const stages: GaussStageStep[] = [];

  for (let k = 0; k < size - 1; k++) {
    const before = cloneMatrix(aug);

    // Partial pivoting: find row r >= k maximizing |aug[r][k]|
    let pivotIdx = k;
    let maxAbs = Math.abs(aug[k][k]);
    for (let r = k + 1; r < size; r++) {
      const cand = Math.abs(aug[r][k]);
      if (cand > maxAbs) {
        maxAbs = cand;
        pivotIdx = r;
      }
    }

    if (maxAbs < 1e-10) {
      return {
        size,
        singular: true,
        singularReason: `Singular or near-singular matrix: zero pivot encountered in Column ${k + 1}.`,
        initialAugmented,
        stages,
        upperAugmented: null,
        solution: null,
        axValues: null,
        residuals: null,
        maxResidual: null,
        relativeResidualPct: null,
      };
    }

    const swapped = pivotIdx !== k;
    if (swapped) {
      const tmp = aug[k];
      aug[k] = aug[pivotIdx];
      aug[pivotIdx] = tmp;
    }

    const pivotVal = aug[k][k];
    const multipliers: Array<{ row: number; factor: number }> = [];

    for (let i = k + 1; i < size; i++) {
      const m = aug[i][k] / pivotVal;
      multipliers.push({ row: i + 1, factor: cleanZero(m) });
      aug[i][k] = 0;
      for (let j = k + 1; j <= size; j++) {
        aug[i][j] = aug[i][j] - m * aug[k][j];
      }
    }

    const after = aug.map((r) => r.map(cleanZero));
    stages.push({
      stageIndex: k + 1,
      kind: 'elimination',
      label: `Stage ${k + 1}: Col ${k + 1} Pivot & Elim`,
      columnIndex: k + 1,
      pivotRowFrom: pivotIdx + 1,
      pivotRowTo: k + 1,
      swapped,
      pivotValue: cleanZero(pivotVal),
      multipliers,
      augmentedBefore: before.map((r) => r.map(cleanZero)),
      augmentedAfter: after,
      solution: null,
      axValues: null,
      residuals: null,
      maxResidual: null,
      relativeResidualPct: null,
    });
  }

  // Check last diagonal pivot U[n-1][n-1]
  if (Math.abs(aug[size - 1][size - 1]) < 1e-10) {
    return {
      size,
      singular: true,
      singularReason: `Singular matrix: final diagonal pivot U_${size}${size} is zero.`,
      initialAugmented,
      stages,
      upperAugmented: null,
      solution: null,
      axValues: null,
      residuals: null,
      maxResidual: null,
      relativeResidualPct: null,
    };
  }

  // Back Substitution
  const sol = new Array<number>(size).fill(0);
  for (let i = size - 1; i >= 0; i--) {
    let rhs = aug[i][size];
    for (let j = i + 1; j < size; j++) {
      rhs -= aug[i][j] * sol[j];
    }
    sol[i] = rhs / aug[i][i];
  }

  const cleanSol = sol.map((v) => cleanZero(v));

  // Direct substitution verification against original A and b
  const axValues: number[] = [];
  const residuals: number[] = [];
  for (let i = 0; i < size; i++) {
    let sum = 0;
    for (let j = 0; j < size; j++) {
      sum += initialAugmented[i][j] * cleanSol[j];
    }
    axValues.push(cleanZero(sum));
    residuals.push(Number(Math.abs(sum - initialAugmented[i][size]).toFixed(8)));
  }

  const maxResidual = Number(Math.max(...residuals).toFixed(8));
  const bInfNorm = Math.max(
    1e-9,
    ...initialAugmented.map((r) => Math.abs(r[size]))
  );
  const relativeResidualPct = Number(((maxResidual / bInfNorm) * 100).toFixed(6));

  const upperClean = aug.map((r) => r.map(cleanZero));
  stages.push({
    stageIndex: size,
    kind: 'back-substitution',
    label: `Stage ${size}: Back Substitution`,
    columnIndex: null,
    pivotRowFrom: size,
    pivotRowTo: size,
    swapped: false,
    pivotValue: cleanZero(aug[size - 1][size - 1]),
    multipliers: [],
    augmentedBefore: upperClean,
    augmentedAfter: upperClean,
    solution: cleanSol,
    axValues,
    residuals,
    maxResidual,
    relativeResidualPct,
  });

  return {
    size,
    singular: false,
    singularReason: null,
    initialAugmented: initialAugmented.map((r) => r.map(cleanZero)),
    stages,
    upperAugmented: upperClean,
    solution: cleanSol,
    axValues,
    residuals,
    maxResidual,
    relativeResidualPct,
  };
}

// ============================================================================
// Live State, Readings, Validation & Summary
// ============================================================================

export interface GaussLiveParams {
  powerOn: boolean;
  size: GaussSystemSize;
  matrixA: number[][];
  vectorB: number[];
  activeStage: number; // 1 .. size
}

export interface GaussLiveState {
  powerOn: boolean;
  size: GaussSystemSize;
  matrixA: number[][];
  vectorB: number[];
  matrixSignature: string;
  activeStage: number;
  singular: boolean;
  singularReason: string | null;
  currentStageStep: GaussStageStep | null;
  displayedAugmented: number[][];
  solution: number[] | null;
  axValues: number[] | null;
  residuals: number[] | null;
  maxResidual: number | null;
  relativeResidualPct: number | null;
  statusText: string;
}

export interface GaussReading {
  id: string;
  matrixSignature: string;
  size: GaussSystemSize;
  stageIndex: number;
  stageLabel: string;
  kind: 'elimination' | 'back-substitution';
  pivotInfo: string;
  pivotValue: number;
  multipliersText: string;
  augmentedSnapshot: number[][];
  initialMatrixA: number[][];
  initialVectorB: number[];
  solution: number[] | null;
  axValues: number[] | null;
  residuals: number[] | null;
  maxResidual: number | null;
  relativeResidualPct: number | null;
}

export interface GaussValidation {
  ok: boolean;
  reason: string | null;
}

export interface GaussSummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: GaussReading[]; // ascending by stageIndex
  recordedSignature: string | null;
  recordedSize: GaussSystemSize | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  hasBackSubStage: boolean;
  isUnlocked: boolean;
  unlockReason: string | null;
  solution: number[] | null;
  axValues: number[] | null;
  residuals: number[] | null;
  maxResidual: number | null;
  relativeResidualPct: number | null;
  initialMatrixA: number[][] | null;
  initialVectorB: number[] | null;
}

export function computeGaussLiveState(params: GaussLiveParams): GaussLiveState {
  const { powerOn, size, matrixA, vectorB } = params;
  const activeStage = Math.max(1, Math.min(size, Math.round(params.activeStage)));
  const matrixSignature = makeGaussMatrixSignature(size, matrixA, vectorB);
  const solved = solveGaussWithSteps(matrixA, vectorB);

  const initialAug = matrixA.slice(0, size).map((r, i) => [
    ...r.slice(0, size),
    vectorB[i] ?? 0,
  ]);

  if (!powerOn) {
    return {
      powerOn: false,
      size,
      matrixA,
      vectorB,
      matrixSignature,
      activeStage,
      singular: solved.singular,
      singularReason: solved.singularReason,
      currentStageStep: null,
      displayedAugmented: initialAug,
      solution: null,
      axValues: null,
      residuals: null,
      maxResidual: null,
      relativeResidualPct: null,
      statusText:
        'Solver Workbench OFF — switch Gauss Elimination Engine ON to step through pivoting, elimination, and back substitution.',
    };
  }

  if (solved.singular) {
    return {
      powerOn: true,
      size,
      matrixA,
      vectorB,
      matrixSignature,
      activeStage,
      singular: true,
      singularReason: solved.singularReason,
      currentStageStep: null,
      displayedAugmented: initialAug,
      solution: null,
      axValues: null,
      residuals: null,
      maxResidual: null,
      relativeResidualPct: null,
      statusText: solved.singularReason ?? 'Matrix is singular — no unique solution.',
    };
  }

  const stage = solved.stages[activeStage - 1] ?? null;
  const vars = getVariableNames(size);
  const solText =
    stage?.solution
      ? stage.solution.map((v, i) => `${vars[i]} = ${v.toFixed(4)}`).join(', ')
      : null;

  return {
    powerOn: true,
    size,
    matrixA,
    vectorB,
    matrixSignature,
    activeStage,
    singular: false,
    singularReason: null,
    currentStageStep: stage,
    displayedAugmented: stage ? stage.augmentedAfter : initialAug,
    solution: stage?.kind === 'back-substitution' ? solved.solution : null,
    axValues: stage?.kind === 'back-substitution' ? solved.axValues : null,
    residuals: stage?.kind === 'back-substitution' ? solved.residuals : null,
    maxResidual: stage?.kind === 'back-substitution' ? solved.maxResidual : null,
    relativeResidualPct:
      stage?.kind === 'back-substitution' ? solved.relativeResidualPct : null,
    statusText:
      stage?.kind === 'back-substitution' && solText
        ? `Stage ${stage.stageIndex} Back Substitution complete: ${solText} (max |r_i| = ${solved.maxResidual!.toExponential(2)}).`
        : stage
          ? `${stage.label}: Pivot ${stage.pivotValue!.toFixed(3)} ${stage.swapped ? `(Swapped R${stage.pivotRowTo} ↔ R${stage.pivotRowFrom})` : `(Row ${stage.pivotRowTo})`}.`
          : 'Ready.',
  };
}

export function validateGaussReading(
  live: GaussLiveState,
  readings: GaussReading[]
): GaussValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch Solver Workbench ON before recording elimination stages.',
    };
  }
  if (live.singular || !live.currentStageStep) {
    return {
      ok: false,
      reason: live.singularReason ?? 'System matrix is singular and cannot be solved uniquely.',
    };
  }
  if (readings.length > 0 && readings[0].matrixSignature !== live.matrixSignature) {
    return {
      ok: false,
      reason:
        'Matrix [A | b] or size changed after recording. Restore recorded matrix or clear the table to start a new system.',
    };
  }
  const dup = readings.some((r) => r.stageIndex === live.activeStage);
  if (dup) {
    return {
      ok: false,
      reason: `Duplicate stage: Stage ${live.activeStage} is already recorded. Advance to the next stage.`,
    };
  }
  return { ok: true, reason: null };
}

export function createGaussReading(live: GaussLiveState): GaussReading {
  const step = live.currentStageStep!;
  const pivotInfo =
    step.kind === 'back-substitution'
      ? `U_${live.size}${live.size} = ${step.pivotValue!.toFixed(3)}`
      : step.swapped
        ? `R${step.pivotRowTo} ↔ R${step.pivotRowFrom} (pivot ${step.pivotValue!.toFixed(3)})`
        : `Row ${step.pivotRowTo} (pivot ${step.pivotValue!.toFixed(3)})`;

  const multipliersText =
    step.kind === 'back-substitution'
      ? 'Upper triangular solved'
      : step.multipliers
          .map((m) => `m_${m.row}${step.columnIndex}=${m.factor.toFixed(3)}`)
          .join(', ');

  return {
    id: `gauss-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    matrixSignature: live.matrixSignature,
    size: live.size,
    stageIndex: step.stageIndex,
    stageLabel: step.label,
    kind: step.kind,
    pivotInfo,
    pivotValue: step.pivotValue ?? 0,
    multipliersText,
    augmentedSnapshot: cloneMatrix(step.augmentedAfter),
    initialMatrixA: cloneMatrix(live.matrixA.slice(0, live.size).map((r) => r.slice(0, live.size))),
    initialVectorB: [...live.vectorB.slice(0, live.size)],
    solution: step.solution ? [...step.solution] : null,
    axValues: step.axValues ? [...step.axValues] : null,
    residuals: step.residuals ? [...step.residuals] : null,
    maxResidual: step.maxResidual,
    relativeResidualPct: step.relativeResidualPct,
  };
}

export function computeGaussSummary(
  readings: GaussReading[],
  currentSignature: string
): GaussSummary {
  const recordedSignature = readings.length > 0 ? readings[0].matrixSignature : null;
  const activeRows =
    recordedSignature !== null
      ? readings.filter((r) => r.matrixSignature === recordedSignature)
      : [];

  const sortedReadings = [...activeRows].sort((a, b) => a.stageIndex - b.stageIndex);
  const distinctKeys = new Set(sortedReadings.map((r) => String(r.stageIndex)));
  const distinctReadingsCount = distinctKeys.size;
  const recordedSize = sortedReadings[0]?.size ?? null;

  const setupMismatch = recordedSignature !== null && recordedSignature !== currentSignature;
  const mismatchDetail = setupMismatch
    ? `Recorded for a ${recordedSize}×${recordedSize} system; current matrix [A | b] has been modified.`
    : null;

  const backSubRow =
    sortedReadings.find((r) => r.kind === 'back-substitution' && r.solution !== null) ?? null;
  const hasBackSubStage = backSubRow !== null;

  const isUnlocked = distinctReadingsCount >= GAUSS_MIN_READINGS && hasBackSubStage;
  const unlockReason = isUnlocked
    ? null
    : distinctReadingsCount < GAUSS_MIN_READINGS
      ? `Record at least ${GAUSS_MIN_READINGS} distinct stages including Back Substitution (${distinctReadingsCount}/${GAUSS_MIN_READINGS} recorded).`
      : 'Record the final Back Substitution stage to unlock the verified solution vector.';

  return {
    totalReadings: sortedReadings.length,
    distinctReadingsCount,
    sortedReadings,
    recordedSignature,
    recordedSize,
    setupMismatch,
    mismatchDetail,
    hasBackSubStage,
    isUnlocked,
    unlockReason,
    solution: backSubRow?.solution ?? null,
    axValues: backSubRow?.axValues ?? null,
    residuals: backSubRow?.residuals ?? null,
    maxResidual: backSubRow?.maxResidual ?? null,
    relativeResidualPct: backSubRow?.relativeResidualPct ?? null,
    initialMatrixA: sortedReadings[0]?.initialMatrixA ?? null,
    initialVectorB: sortedReadings[0]?.initialVectorB ?? null,
  };
}
