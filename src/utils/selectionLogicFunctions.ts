export type SelectionModeId = 'grade' | 'max3' | 'factorial';

export interface SelectionModeSpec {
  id: SelectionModeId;
  title: string;
  functionName: string;
  fileName: string;
  formulaLabel: string;
  accentHex: string;
  inputLabel: string;
  inputSymbol: string;
  outputLabel: string;
  outputUnit: string;
  defaultPrimary: number;
  presets: number[];
  usesBC: boolean;
  defaultB: number;
  defaultC: number;
  totalBranches: number;
}

export const SELECTION_MODES: Record<SelectionModeId, SelectionModeSpec> = {
  grade: {
    id: 'grade',
    title: 'Grade Boundaries (if-else & switch)',
    functionName: 'gradePoint(marks)',
    fileName: 'grade_switch.c',
    formulaLabel: 'if/else if (marks ≥ 80..40) + switch(tier) → GPA',
    accentHex: '#38bdf8',
    inputLabel: 'Exam Marks (0–100)',
    inputSymbol: 'm',
    outputLabel: 'Returned GPA',
    outputUnit: 'GPA',
    defaultPrimary: 85,
    presets: [92, 76, 68, 52, 42, 32],
    usesBC: false,
    defaultB: 0,
    defaultC: 0,
    totalBranches: 10,
  },
  max3: {
    id: 'max3',
    title: 'Maximum of 3 Numbers (if-else function)',
    functionName: 'maxOfThree(a, b, c)',
    fileName: 'max_three.c',
    formulaLabel: 'max(a, b, c) via if / else if / else',
    accentHex: '#f59e0b',
    inputLabel: 'First Number (a)',
    inputSymbol: 'a',
    outputLabel: 'Returned Maximum',
    outputUnit: '',
    defaultPrimary: 15,
    presets: [10, 25, 35, 45, 60, 80],
    usesBC: true,
    defaultB: 25,
    defaultC: 40,
    totalBranches: 3,
  },
  factorial: {
    id: 'factorial',
    title: 'Factorial by User Function (n!)',
    functionName: 'factorial(n)',
    fileName: 'factorial_fn.c',
    formulaLabel: 'n! = 1 (n ≤ 1), n × (n−1)! (n ≥ 2)',
    accentHex: '#34d399',
    inputLabel: 'Non-negative Integer (n)',
    inputSymbol: 'n',
    outputLabel: 'Returned Factorial n!',
    outputUnit: '',
    defaultPrimary: 5,
    presets: [0, 1, 2, 3, 4, 5, 6],
    usesBC: false,
    defaultB: 0,
    defaultC: 0,
    totalBranches: 2,
  },
};

export const SELECTION_MODE_LIST: SelectionModeSpec[] = [
  SELECTION_MODES.grade,
  SELECTION_MODES.max3,
  SELECTION_MODES.factorial,
];

export const SELECTION_MIN_READINGS = 3;

export interface SelectionSetup {
  modeId: SelectionModeId;
  paramB: number;
  paramC: number;
}

export function setupsMatch(a: SelectionSetup, b: SelectionSetup): boolean {
  if (a.modeId !== b.modeId) return false;
  if (a.modeId === 'max3') {
    return Math.abs(a.paramB - b.paramB) < 1e-4 && Math.abs(a.paramC - b.paramC) < 1e-4;
  }
  return true;
}

export function buildSelectionSource(modeId: SelectionModeId): string {
  switch (modeId) {
    case 'grade':
      return `#include <stdio.h>

double gradePoint(int marks, const char **letter) {
    int tier;
    if (marks >= 80)      { tier = 1; *letter = "A+"; }
    else if (marks >= 70) { tier = 2; *letter = "A"; }
    else if (marks >= 60) { tier = 3; *letter = "B"; }
    else if (marks >= 50) { tier = 4; *letter = "C"; }
    else if (marks >= 40) { tier = 5; *letter = "D"; }
    else                  { tier = 0; *letter = "F"; }

    switch (tier) {
        case 1: return 4.00;
        case 2: return 3.50;
        case 3: return 3.00;
        case 4: return 2.50;
        case 5: return 2.00;
        default: return 0.00;
    }
}

int main(void) {
    int m; const char *g;
    scanf("%d", &m);
    double gpa = gradePoint(m, &g);
    printf("Grade = %s, GPA = %.2f\\n", g, gpa);
    return 0;
}`;
    case 'max3':
      return `#include <stdio.h>

int maxOfThree(int a, int b, int c) {
    if (a >= b && a >= c) {
        return a;
    } else if (b >= a && b >= c) {
        return b;
    } else {
        return c;
    }
}

int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    int m = maxOfThree(a, b, c);
    printf("Max = %d\\n", m);
    return 0;
}`;
    case 'factorial':
      return `#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) {
        return 1;
    } else {
        long long res = 1;
        for (int i = 2; i <= n; i++) {
            res *= i;
        }
        return res;
    }
}

int main(void) {
    int n;
    scanf("%d", &n);
    long long f = factorial(n);
    printf("%d! = %lld\\n", n, f);
    return 0;
}`;
  }
}

export interface SelectionRunResult {
  ok: boolean;
  diagnostics: string[];
  branchKey: string;
  branchLabel: string;
  returnValue: number | null;
  returnDisplay: string;
  consoleLine: string;
  expectedValue: number | null;
  errorPct: number;
}

export function compileAndRunSelection(params: {
  powerOn: boolean;
  code: string;
  setup: SelectionSetup;
  primaryInput: number;
}): SelectionRunResult {
  const { powerOn, code, setup, primaryInput } = params;
  const diagnostics: string[] = [];

  if (!powerOn) {
    return {
      ok: false,
      diagnostics: ['Workstation power is OFF. Switch power ON before compiling and executing.'],
      branchKey: '',
      branchLabel: '—',
      returnValue: null,
      returnDisplay: '—',
      consoleLine: '',
      expectedValue: null,
      errorPct: 0,
    };
  }

  if (!/#\s*include\s*<\s*stdio\.h\s*>/.test(code)) {
    diagnostics.push('Preprocessor error: missing #include <stdio.h>.');
  }
  if (!/\bif\s*\(/.test(code)) {
    diagnostics.push('Structure check: program must include an if / else selection statement.');
  }
  if (setup.modeId === 'grade' && !/\bswitch\s*\(/.test(code)) {
    diagnostics.push('Structure check: Grade program must include a switch(tier) statement.');
  }
  const requiredFn =
    setup.modeId === 'grade'
      ? 'gradePoint'
      : setup.modeId === 'max3'
        ? 'maxOfThree'
        : 'factorial';
  if (!new RegExp(`\\b${requiredFn}\\s*\\(`).test(code)) {
    diagnostics.push(`Linker error: missing user-defined function '${requiredFn}()'.`);
  }
  if (!/\breturn\s+0\s*;/.test(code)) {
    diagnostics.push("Compiler error: missing 'return 0;' at end of main().");
  }

  if (!Number.isFinite(primaryInput) || !Number.isInteger(primaryInput)) {
    diagnostics.push('Input error: enter a valid integer test value.');
  } else if (setup.modeId === 'grade' && (primaryInput < 0 || primaryInput > 100)) {
    diagnostics.push('Domain error: marks must be an integer between 0 and 100.');
  } else if (setup.modeId === 'factorial' && (primaryInput < 0 || primaryInput > 12)) {
    diagnostics.push('Domain error: enter an integer n between 0 and 12 (to prevent 32/64-bit overflow).');
  } else if (
    setup.modeId === 'max3' &&
    (!Number.isInteger(setup.paramB) || !Number.isInteger(setup.paramC))
  ) {
    diagnostics.push('Input error: parameters b and c must be valid integers.');
  }

  if (diagnostics.length > 0) {
    return {
      ok: false,
      diagnostics,
      branchKey: '',
      branchLabel: '—',
      returnValue: null,
      returnDisplay: '—',
      consoleLine: '',
      expectedValue: null,
      errorPct: 0,
    };
  }

  if (setup.modeId === 'grade') {
    let branchKey = 'tier-0';
    let branchLabel = 'else (m < 40) → switch default (F)';
    let letter = 'F';
    let gpa = 0.0;

    if (primaryInput >= 80) {
      branchKey = 'tier-1';
      branchLabel = 'if (m ≥ 80) → switch case 1 (A+)';
      letter = 'A+';
      gpa = 4.0;
    } else if (primaryInput >= 70) {
      branchKey = 'tier-2';
      branchLabel = 'else if (70 ≤ m < 80) → switch case 2 (A)';
      letter = 'A';
      gpa = 3.5;
    } else if (primaryInput >= 60) {
      branchKey = 'tier-3';
      branchLabel = 'else if (60 ≤ m < 70) → switch case 3 (B)';
      letter = 'B';
      gpa = 3.0;
    } else if (primaryInput >= 50) {
      branchKey = 'tier-4';
      branchLabel = 'else if (50 ≤ m < 60) → switch case 4 (C)';
      letter = 'C';
      gpa = 2.5;
    } else if (primaryInput >= 40) {
      branchKey = 'tier-5';
      branchLabel = 'else if (40 ≤ m < 50) → switch case 5 (D)';
      letter = 'D';
      gpa = 2.0;
    }

    return {
      ok: true,
      diagnostics: [],
      branchKey,
      branchLabel,
      returnValue: gpa,
      returnDisplay: `${letter} (${gpa.toFixed(2)})`,
      consoleLine: `Grade = ${letter}, GPA = ${gpa.toFixed(2)}`,
      expectedValue: gpa,
      errorPct: 0,
    };
  }

  if (setup.modeId === 'max3') {
    const a = primaryInput;
    const b = setup.paramB;
    const c = setup.paramC;
    let branchKey = 'branch-c';
    let branchLabel = 'else (c is max)';
    let ret = c;
    if (a >= b && a >= c) {
      branchKey = 'branch-a';
      branchLabel = 'if (a ≥ b && a ≥ c)';
      ret = a;
    } else if (b >= a && b >= c) {
      branchKey = 'branch-b';
      branchLabel = 'else if (b ≥ a && b ≥ c)';
      ret = b;
    }
    const expected = Math.max(a, b, c);
    return {
      ok: true,
      diagnostics: [],
      branchKey,
      branchLabel,
      returnValue: ret,
      returnDisplay: String(ret),
      consoleLine: `Max = ${ret}`,
      expectedValue: expected,
      errorPct: expected !== 0 ? (Math.abs(ret - expected) / Math.abs(expected)) * 100 : 0,
    };
  }

  // factorial
  const n = primaryInput;
  let fact = 1;
  for (let i = 2; i <= n; i++) fact *= i;
  const branchKey = n <= 1 ? 'base-case' : 'loop-branch';
  const branchLabel = n <= 1 ? 'if (n ≤ 1) → return 1' : `else → multiply 2..${n}`;

  return {
    ok: true,
    diagnostics: [],
    branchKey,
    branchLabel,
    returnValue: fact,
    returnDisplay: String(fact),
    consoleLine: `${n}! = ${fact}`,
    expectedValue: fact,
    errorPct: 0,
  };
}

export interface SelectionReading {
  id: string;
  modeId: SelectionModeId;
  primaryInput: number;
  inputDisplay: string;
  branchKey: string;
  branchLabel: string;
  functionCall: string;
  returnValue: number;
  returnDisplay: string;
  errorPct: number;
  setup: SelectionSetup;
}

export interface SelectionValidation {
  canRecord: boolean;
  reason: string | null;
}

export function validateSelectionReading(
  powerOn: boolean,
  runResult: SelectionRunResult | null,
  primaryInput: number,
  readings: SelectionReading[],
  activeSetup: SelectionSetup
): SelectionValidation {
  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch the Lab Workstation power ON before executing or recording test cases.',
    };
  }
  if (readings.length > 0 && !setupsMatch(readings[0].setup, activeSetup)) {
    return {
      canRecord: false,
      reason:
        'Active C function or fixed parameters differ from your recorded table. Restore the recorded setup or clear the table first.',
    };
  }
  if (!runResult || !runResult.ok || runResult.returnValue === null) {
    return {
      canRecord: false,
      reason: 'Compile and execute the C function cleanly on your input case before recording.',
    };
  }
  if (readings.some((r) => r.primaryInput === primaryInput)) {
    return {
      canRecord: false,
      reason: `Duplicate test case (${SELECTION_MODES[activeSetup.modeId].inputSymbol} = ${primaryInput}). Enter a distinct input value.`,
    };
  }
  return { canRecord: true, reason: null };
}

export interface SelectionSummary {
  recordedSetup: SelectionSetup;
  setupMismatch: boolean;
  count: number;
  distinctBranches: number;
  meanErrorPct: number;
  unlocked: boolean;
  sortedReadings: SelectionReading[];
}

export function computeSelectionSummary(
  readings: SelectionReading[],
  activeSetup: SelectionSetup
): SelectionSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !setupsMatch(recordedSetup, activeSetup);
  const sortedReadings = [...readings].sort((a, b) => a.primaryInput - b.primaryInput);
  const distinctBranches = new Set(readings.map((r) => r.branchKey)).size;
  const meanErrorPct =
    readings.length > 0
      ? readings.reduce((acc, r) => acc + r.errorPct, 0) / readings.length
      : 0;

  return {
    recordedSetup,
    setupMismatch,
    count: readings.length,
    distinctBranches,
    meanErrorPct,
    unlocked: readings.length >= SELECTION_MIN_READINGS,
    sortedReadings,
  };
}
