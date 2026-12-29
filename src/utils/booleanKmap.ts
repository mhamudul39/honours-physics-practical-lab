/**
 * Pure Boolean Minimization & Karnaugh Map (K-Map) Solver (3 & 4 Variables)
 * Uses exact Quine-McCluskey prime implicant generation + exact minimum-cost
 * Petrick / branch-and-bound cover selection for 3-variable F(A,B,C) and
 * 4-variable F(A,B,C,D) Boolean functions.
 */

export type KmapNumVars = 3 | 4;

export interface KmapSetup {
  numVars: KmapNumVars;
}

export interface KmapCellCoord {
  minterm: number;
  row: number;
  col: number;
}

export interface KmapImplicantGroup {
  id: string;
  /** Bitmask where '0' = complemented, '1' = true, '-' = eliminated */
  pattern: string;
  /** Human-readable product term, e.g., "B'C'" or "A'D" or "1" */
  term: string;
  /** Sorted minterm indices covered by this prime implicant (power of two length) */
  minterms: number[];
  /** Number of covered cells (1, 2, 4, 8, or 16) */
  size: number;
  /** Number of literals in this product term (0 for tautology "1") */
  literalCount: number;
  /** Whether this prime implicant is strictly essential (covers a unique minterm) */
  isEssential: boolean;
  /** Sorted Gray-code row indices touched by this group */
  rows: number[];
  /** Sorted Gray-code column indices touched by this group */
  cols: number[];
  /** True if rows wrap across top/bottom edges of the 4-var K-map (rows 0 and 3, not 1/2) */
  wrapsRow: boolean;
  /** True if cols wrap across left/right edges of the K-map (cols 0 and 3, not 1/2) */
  wrapsCol: boolean;
  /** Rectangular sub-boxes on the Gray-code grid (1 box normally; 2 or 4 when wrapping) */
  boxes: Array<{ r0: number; r1: number; c0: number; c1: number }>;
}

export interface KmapTruthRow {
  minterm: number;
  bits: number[];
  targetY: 0 | 1;
  verifiedY: 0 | 1;
  matches: boolean;
}

export interface KmapEvaluation {
  numVars: KmapNumVars;
  varNames: string[];
  minterms: number[];
  totalRows: number;
  groups: KmapImplicantGroup[];
  minimizedSop: string;
  canonicalSop: string;
  canonicalTerms: number;
  canonicalLiterals: number;
  minimizedTerms: number;
  minimizedLiterals: number;
  literalReductionPct: number;
  verifiedRows: number;
  mismatchedRows: number;
  verificationErrorPct: number;
  truthTable: KmapTruthRow[];
}

export interface KmapReading {
  id: string;
  numVars: KmapNumVars;
  minterms: number[];
  mintermsLabel: string;
  groupCount: number;
  groupSizesLabel: string;
  minimizedSop: string;
  canonicalLiterals: number;
  minimizedLiterals: number;
  literalReductionPct: number;
  verifiedRows: number;
  totalRows: number;
  verificationErrorPct: number;
  groups: KmapImplicantGroup[];
}

export interface KmapSummary {
  count: number;
  unlocked: boolean;
  recordedSetup: KmapSetup;
  meanLiteralReductionPct: number;
  meanVerificationErrorPct: number;
  totalVerifiedRows: number;
  totalCheckedRows: number;
  bestReductionPct: number;
  latestSop: string;
  verdict: string;
}

export interface KmapPreset {
  label: string;
  shortDesc: string;
  numVars: KmapNumVars;
  minterms: number[];
}

export const KMAP_MIN_READINGS = 3;

export const KMAP_VAR_NAMES: Record<KmapNumVars, string[]> = {
  3: ['A', 'B', 'C'],
  4: ['A', 'B', 'C', 'D'],
};

/** Gray-code axis labels */
export const KMAP_ROW_LABELS: Record<KmapNumVars, string[]> = {
  3: ['0', '1'],
  4: ['00', '01', '11', '10'],
};

export const KMAP_COL_LABELS: Record<KmapNumVars, string[]> = {
  3: ['00', '01', '11', '10'],
  4: ['00', '01', '11', '10'],
};

/** Gray-code grid mapping [row][col] -> minterm index */
export const KMAP_GRID_MINTERMS: Record<KmapNumVars, number[][]> = {
  3: [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
  ],
  4: [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
    [12, 13, 15, 14],
    [8, 9, 11, 10],
  ],
};

export const KMAP_PRESETS: Record<KmapNumVars, KmapPreset[]> = {
  3: [
    {
      label: 'Σm(0,2,4,5,6)',
      shortDesc: 'Wrap-around Quad + Pair',
      numVars: 3,
      minterms: [0, 2, 4, 5, 6],
    },
    {
      label: 'Σm(1,3,5,7)',
      shortDesc: 'Single Quad (F = C)',
      numVars: 3,
      minterms: [1, 3, 5, 7],
    },
    {
      label: 'Σm(0,1,2,5,7)',
      shortDesc: 'Three Essential Pairs',
      numVars: 3,
      minterms: [0, 1, 2, 5, 7],
    },
    {
      label: 'Σm(2,3,4,5,6,7)',
      shortDesc: 'Two Overlapping Quads',
      numVars: 3,
      minterms: [2, 3, 4, 5, 6, 7],
    },
  ],
  4: [
    {
      label: 'Σm(0,2,8,10)',
      shortDesc: '4-Corner Wrap-Around Quad',
      numVars: 4,
      minterms: [0, 2, 8, 10],
    },
    {
      label: 'Σm(0,1,2,4,5,6,8,9,12,13,14)',
      shortDesc: 'Octet + Two Quads',
      numVars: 4,
      minterms: [0, 1, 2, 4, 5, 6, 8, 9, 12, 13, 14],
    },
    {
      label: 'Σm(0,2,5,7,8,10,13,15)',
      shortDesc: 'Dual Quads (B\'D\' + BD)',
      numVars: 4,
      minterms: [0, 2, 5, 7, 8, 10, 13, 15],
    },
    {
      label: 'Σm(1,3,7,11,15)',
      shortDesc: 'Column Quad + Pair',
      numVars: 4,
      minterms: [1, 3, 7, 11, 15],
    },
  ],
};

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

export function normalizeMinterms(numVars: KmapNumVars, raw: number[]): number[] {
  const maxMinterm = (1 << numVars) - 1;
  const set = new Set<number>();
  for (const m of raw) {
    if (Number.isInteger(m) && m >= 0 && m <= maxMinterm) {
      set.add(m);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function formatMintermSum(minterms: number[]): string {
  if (minterms.length === 0) return 'Σm()';
  return `Σm(${minterms.join(',')})`;
}

export function mintermToBits(minterm: number, numVars: KmapNumVars): number[] {
  const bits: number[] = [];
  for (let i = numVars - 1; i >= 0; i--) {
    bits.push((minterm >> i) & 1);
  }
  return bits;
}

export function patternToTerm(pattern: string, numVars: KmapNumVars): string {
  const names = KMAP_VAR_NAMES[numVars];
  let term = '';
  for (let i = 0; i < numVars; i++) {
    const ch = pattern[i];
    if (ch === '1') term += names[i];
    else if (ch === '0') term += `${names[i]}'`;
  }
  return term === '' ? '1' : term;
}

export function countPatternLiterals(pattern: string): number {
  let count = 0;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] !== '-') count++;
  }
  return count;
}

export function mintermToGridCoord(minterm: number, numVars: KmapNumVars): KmapCellCoord {
  const grid = KMAP_GRID_MINTERMS[numVars];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === minterm) {
        return { minterm, row: r, col: c };
      }
    }
  }
  return { minterm, row: 0, col: 0 };
}

function splitAxisRuns(indices: number[], axisLength: number): { runs: Array<[number, number]>; wraps: boolean } {
  const sorted = Array.from(new Set(indices)).sort((a, b) => a - b);
  if (sorted.length === 0) return { runs: [], wraps: false };
  if (sorted.length === axisLength) {
    return { runs: [[0, axisLength - 1]], wraps: false };
  }
  if (sorted.length === 1) {
    return { runs: [[sorted[0], sorted[0]]], wraps: false };
  }
  // For Gray-code axis of length 4, wrap-around occurs ONLY when indices are [0, 3]
  if (axisLength === 4 && sorted.length === 2 && sorted[0] === 0 && sorted[1] === 3) {
    return {
      runs: [
        [0, 0],
        [3, 3],
      ],
      wraps: true,
    };
  }
  // Otherwise contiguous run
  return {
    runs: [[sorted[0], sorted[sorted.length - 1]]],
    wraps: false,
  };
}

function buildGroupGeometry(
  numVars: KmapNumVars,
  minterms: number[]
): Pick<KmapImplicantGroup, 'rows' | 'cols' | 'wrapsRow' | 'wrapsCol' | 'boxes'> {
  const rowSet = new Set<number>();
  const colSet = new Set<number>();
  for (const m of minterms) {
    const { row, col } = mintermToGridCoord(m, numVars);
    rowSet.add(row);
    colSet.add(col);
  }
  const rows = Array.from(rowSet).sort((a, b) => a - b);
  const cols = Array.from(colSet).sort((a, b) => a - b);
  const numRows = KMAP_ROW_LABELS[numVars].length;
  const numCols = KMAP_COL_LABELS[numVars].length;

  const rowSplit = splitAxisRuns(rows, numRows);
  const colSplit = splitAxisRuns(cols, numCols);

  const boxes: Array<{ r0: number; r1: number; c0: number; c1: number }> = [];
  for (const [r0, r1] of rowSplit.runs) {
    for (const [c0, c1] of colSplit.runs) {
      boxes.push({ r0, r1, c0, c1 });
    }
  }

  return {
    rows,
    cols,
    wrapsRow: rowSplit.wraps,
    wrapsCol: colSplit.wraps,
    boxes,
  };
}

function combinePatterns(a: string, b: string): string | null {
  let diffIdx = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      if (diffIdx !== -1) return null;
      if (a[i] === '-' || b[i] === '-') return null;
      diffIdx = i;
    }
  }
  if (diffIdx === -1) return null;
  return `${a.slice(0, diffIdx)}-${a.slice(diffIdx + 1)}`;
}

interface RawImplicant {
  pattern: string;
  minterms: number[];
}

function generatePrimeImplicants(numVars: KmapNumVars, minterms: number[]): RawImplicant[] {
  if (minterms.length === 0) return [];

  let current = new Map<string, number[]>();
  for (const m of minterms) {
    const pat = m.toString(2).padStart(numVars, '0');
    current.set(pat, [m]);
  }

  const primes = new Map<string, number[]>();

  while (current.size > 0) {
    const entries = Array.from(current.entries());
    const used = new Set<string>();
    const next = new Map<string, number[]>();

    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const combined = combinePatterns(entries[i][0], entries[j][0]);
        if (combined !== null) {
          used.add(entries[i][0]);
          used.add(entries[j][0]);
          if (!next.has(combined)) {
            const merged = Array.from(new Set([...entries[i][1], ...entries[j][1]])).sort(
              (x, y) => x - y
            );
            next.set(combined, merged);
          }
        }
      }
    }

    for (const [pat, ms] of entries) {
      if (!used.has(pat)) {
        primes.set(pat, ms);
      }
    }

    current = next;
  }

  return Array.from(primes.entries())
    .map(([pattern, ms]) => ({ pattern, minterms: ms }))
    .sort((a, b) => {
      if (b.minterms.length !== a.minterms.length) return b.minterms.length - a.minterms.length;
      return a.pattern.localeCompare(b.pattern);
    });
}

function selectMinimumCover(
  primes: RawImplicant[],
  minterms: number[]
): { selected: RawImplicant[]; essentialPatterns: Set<string> } {
  const essentialPatterns = new Set<string>();
  const covered = new Set<number>();
  const selected: RawImplicant[] = [];

  // 1. Identify Essential Prime Implicants
  for (const m of minterms) {
    const covering = primes.filter((p) => p.minterms.includes(m));
    if (covering.length === 1) {
      essentialPatterns.add(covering[0].pattern);
    }
  }

  for (const p of primes) {
    if (essentialPatterns.has(p.pattern)) {
      selected.push(p);
      for (const m of p.minterms) covered.add(m);
    }
  }

  const remainingMinterms = minterms.filter((m) => !covered.has(m));
  if (remainingMinterms.length === 0) {
    return { selected, essentialPatterns };
  }

  // 2. Exact minimum-cost search over remaining prime implicants (fewest terms, then fewest literals)
  const candidates = primes.filter(
    (p) => !essentialPatterns.has(p.pattern) && p.minterms.some((m) => !covered.has(m))
  );

  let bestExtra: RawImplicant[] | null = null;
  let bestTermCount = Infinity;
  let bestLitCount = Infinity;

  const search = (
    uncovered: number[],
    chosen: RawImplicant[],
    chosenLits: number
  ) => {
    if (chosen.length > bestTermCount) return;
    if (chosen.length === bestTermCount && chosenLits >= bestLitCount) return;

    if (uncovered.length === 0) {
      bestExtra = [...chosen];
      bestTermCount = chosen.length;
      bestLitCount = chosenLits;
      return;
    }

    // Pick the uncovered minterm covered by the fewest candidates (MRV heuristic)
    let targetMinterm = uncovered[0];
    let targetOptions: RawImplicant[] = [];
    for (const m of uncovered) {
      const opts = candidates.filter((c) => c.minterms.includes(m));
      if (targetOptions.length === 0 || opts.length < targetOptions.length) {
        targetMinterm = m;
        targetOptions = opts;
      }
    }

    // Try larger groups (fewer literals) first
    targetOptions.sort((a, b) => countPatternLiterals(a.pattern) - countPatternLiterals(b.pattern));

    for (const opt of targetOptions) {
      const nextUncovered = uncovered.filter((m) => !opt.minterms.includes(m));
      if (nextUncovered.length === uncovered.length && !opt.minterms.includes(targetMinterm)) {
        continue;
      }
      chosen.push(opt);
      search(nextUncovered, chosen, chosenLits + countPatternLiterals(opt.pattern));
      chosen.pop();
    }
  };

  search(remainingMinterms, [], 0);

  if (bestExtra) {
    for (const p of bestExtra as RawImplicant[]) {
      selected.push(p);
    }
  }

  return { selected, essentialPatterns };
}

export function evaluatePatternOnMinterm(pattern: string, minterm: number, numVars: KmapNumVars): boolean {
  const bits = mintermToBits(minterm, numVars);
  for (let i = 0; i < numVars; i++) {
    const ch = pattern[i];
    if (ch === '1' && bits[i] !== 1) return false;
    if (ch === '0' && bits[i] !== 0) return false;
  }
  return true;
}

export function evaluateSopOnMinterm(
  groups: KmapImplicantGroup[],
  minterm: number,
  numVars: KmapNumVars
): 0 | 1 {
  for (const g of groups) {
    if (evaluatePatternOnMinterm(g.pattern, minterm, numVars)) {
      return 1;
    }
  }
  return 0;
}

export function evaluateBooleanKmap(params: {
  powerOn: boolean;
  numVars: KmapNumVars;
  minterms: number[];
}): KmapEvaluation | null {
  const { powerOn, numVars } = params;
  // Strict anti-leakage: return null while Digital Trainer power is OFF
  if (!powerOn) return null;

  const minterms = normalizeMinterms(numVars, params.minterms);
  const totalRows = 1 << numVars;
  const varNames = KMAP_VAR_NAMES[numVars];

  // Canonical SOP
  const canonicalTermsList = minterms.map((m) =>
    patternToTerm(m.toString(2).padStart(numVars, '0'), numVars)
  );
  const canonicalSop = canonicalTermsList.length > 0 ? canonicalTermsList.join(' + ') : '0';
  const canonicalTerms = minterms.length;
  const canonicalLiterals = canonicalTerms * numVars;

  let groups: KmapImplicantGroup[] = [];
  if (minterms.length > 0) {
    const primes = generatePrimeImplicants(numVars, minterms);
    const { selected, essentialPatterns } = selectMinimumCover(primes, minterms);
    // Stable sort: largest group first, then lexicographical term
    selected.sort((a, b) => {
      if (b.minterms.length !== a.minterms.length) return b.minterms.length - a.minterms.length;
      return patternToTerm(a.pattern, numVars).localeCompare(patternToTerm(b.pattern, numVars));
    });
    groups = selected.map((imp, idx) => {
      const geom = buildGroupGeometry(numVars, imp.minterms);
      return {
        id: `G${idx + 1}`,
        pattern: imp.pattern,
        term: patternToTerm(imp.pattern, numVars),
        minterms: imp.minterms,
        size: imp.minterms.length,
        literalCount: countPatternLiterals(imp.pattern),
        isEssential: essentialPatterns.has(imp.pattern),
        ...geom,
      };
    });
  }

  const minimizedSop = groups.length > 0 ? groups.map((g) => g.term).join(' + ') : '0';
  const minimizedTerms = groups.length;
  const minimizedLiterals = groups.reduce((acc, g) => acc + g.literalCount, 0);
  const literalReductionPct =
    canonicalLiterals > 0
      ? round2(((canonicalLiterals - minimizedLiterals) / canonicalLiterals) * 100)
      : 0;

  // Exhaustive truth-table verification over all 2^n rows
  const mintermSet = new Set(minterms);
  const truthTable: KmapTruthRow[] = [];
  let verifiedRows = 0;
  let mismatchedRows = 0;
  for (let m = 0; m < totalRows; m++) {
    const targetY: 0 | 1 = mintermSet.has(m) ? 1 : 0;
    const verifiedY = evaluateSopOnMinterm(groups, m, numVars);
    const matches = targetY === verifiedY;
    if (matches) verifiedRows++;
    else mismatchedRows++;
    truthTable.push({
      minterm: m,
      bits: mintermToBits(m, numVars),
      targetY,
      verifiedY,
      matches,
    });
  }

  const verificationErrorPct = round2((mismatchedRows / totalRows) * 100);

  return {
    numVars,
    varNames,
    minterms,
    totalRows,
    groups,
    minimizedSop,
    canonicalSop,
    canonicalTerms,
    canonicalLiterals,
    minimizedTerms,
    minimizedLiterals,
    literalReductionPct,
    verifiedRows,
    mismatchedRows,
    verificationErrorPct,
    truthTable,
  };
}

export function isDuplicateKmapReading(
  readings: KmapReading[],
  numVars: KmapNumVars,
  minterms: number[]
): boolean {
  const normalized = normalizeMinterms(numVars, minterms);
  const sig = `${numVars}:${normalized.join(',')}`;
  return readings.some((r) => `${r.numVars}:${r.minterms.join(',')}` === sig);
}

export function summarizeKmapReadings(
  readings: KmapReading[],
  currentSetup: KmapSetup
): KmapSummary {
  const recordedSetup: KmapSetup =
    readings.length > 0 ? { numVars: readings[0].numVars } : currentSetup;

  const count = readings.length;
  const unlocked = count >= KMAP_MIN_READINGS;

  if (count === 0) {
    return {
      count: 0,
      unlocked: false,
      recordedSetup,
      meanLiteralReductionPct: 0,
      meanVerificationErrorPct: 0,
      totalVerifiedRows: 0,
      totalCheckedRows: 0,
      bestReductionPct: 0,
      latestSop: '—',
      verdict: 'Record at least 3 distinct Boolean functions to unlock K-map minimization verification.',
    };
  }

  const meanLiteralReductionPct = round2(
    readings.reduce((acc, r) => acc + r.literalReductionPct, 0) / count
  );
  const meanVerificationErrorPct = round2(
    readings.reduce((acc, r) => acc + r.verificationErrorPct, 0) / count
  );
  const totalVerifiedRows = readings.reduce((acc, r) => acc + r.verifiedRows, 0);
  const totalCheckedRows = readings.reduce((acc, r) => acc + r.totalRows, 0);
  const bestReductionPct = Math.max(...readings.map((r) => r.literalReductionPct));
  const latestSop = `F = ${readings[readings.length - 1].minimizedSop}`;

  const verdict =
    meanVerificationErrorPct === 0
      ? `All ${count} minimized ${recordedSetup.numVars}-variable SOP expressions matched 100% of their truth-table rows (${totalVerifiedRows}/${totalCheckedRows}, 0.00% logical error) with a mean ${meanLiteralReductionPct.toFixed(2)}% literal reduction.`
      : `Verification completed across ${count} recorded Boolean functions with ${meanVerificationErrorPct.toFixed(2)}% mean error.`;

  return {
    count,
    unlocked,
    recordedSetup,
    meanLiteralReductionPct,
    meanVerificationErrorPct,
    totalVerifiedRows,
    totalCheckedRows,
    bestReductionPct,
    latestSop,
    verdict,
  };
}
