export type CompilerStandardId = 'c11' | 'c99' | 'c89';

export interface CompilerStandard {
  id: CompilerStandardId;
  label: string;
  flags: string;
}

export const COMPILER_STANDARDS: Record<CompilerStandardId, CompilerStandard> = {
  c11: {
    id: 'c11',
    label: 'GCC C11 (-std=c11 -Wall)',
    flags: 'gcc -std=c11 -Wall -Wextra',
  },
  c99: {
    id: 'c99',
    label: 'GCC C99 (-std=c99 -Wall)',
    flags: 'gcc -std=c99 -Wall -Wextra',
  },
  c89: {
    id: 'c89',
    label: 'ANSI C89 (-std=c89 -Wall)',
    flags: 'gcc -std=c89 -Wall -pedantic',
  },
};

export const COMPILER_STANDARD_LIST: CompilerStandard[] = [
  COMPILER_STANDARDS.c11,
  COMPILER_STANDARDS.c99,
  COMPILER_STANDARDS.c89,
];

export type ProgTaskId = 'hello-world' | 'add-two' | 'rect-area' | 'temp-conv';

export interface ProgTaskSpec {
  id: ProgTaskId;
  shortTitle: string;
  fileName: string;
  executableName: string;
  description: string;
  accentHex: string;
  starterBuggyCode: string;
  cleanCode: string;
  /** Expected stdout trimmed lines (kept internal; never shown prior to successful execution) */
  expectedOutput: string;
  /** Brief requirement prompt shown to student without revealing verbatim stdout */
  requirementHint: string;
}

export const PROG_TASKS: Record<ProgTaskId, ProgTaskSpec> = {
  'hello-world': {
    id: 'hello-world',
    shortTitle: 'Task 1: Hello World',
    fileName: 'hello.c',
    executableName: './hello',
    description: 'Write, compile, link, and execute a minimal C program using stdio.h and printf().',
    accentHex: '#38bdf8',
    requirementHint: 'Fix preprocessor/syntax errors so hello.c prints the lab greeting and returns 0.',
    starterBuggyCode: `/* Program 1: First C Program */
int main(void) {
    printf("Hello, Honours Physics Lab!\\n")
    return 0;
}`,
    cleanCode: `/* Program 1: First C Program */
#include <stdio.h>

int main(void) {
    printf("Hello, Honours Physics Lab!\\n");
    return 0;
}`,
    expectedOutput: 'Hello, Honours Physics Lab!',
  },
  'add-two': {
    id: 'add-two',
    shortTitle: 'Task 2: Integer Sum',
    fileName: 'add_two.c',
    executableName: './add_two',
    description: 'Declare two integer variables (15 and 27), compute their sum, and print the result.',
    accentHex: '#f59e0b',
    requirementHint: 'Fix the linker typo and syntax error so add_two.c compiles and prints the sum of a and b.',
    starterBuggyCode: `/* Program 2: Simple Integer Arithmetic */
#include <stdio.h>

int main(void) {
    int a = 15;
    int b = 27;
    int sum = a + b
    prinf("Sum = %d\\n", sum);
    return 0;
}`,
    cleanCode: `/* Program 2: Simple Integer Arithmetic */
#include <stdio.h>

int main(void) {
    int a = 15;
    int b = 27;
    int sum = a + b;
    printf("Sum = %d\\n", sum);
    return 0;
}`,
    expectedOutput: 'Sum = 42',
  },
  'rect-area': {
    id: 'rect-area',
    shortTitle: 'Task 3: Area & Perimeter',
    fileName: 'rect_area.c',
    executableName: './rect_area',
    description: 'Compute the area and perimeter of a rectangle (length = 12, width = 8) using arithmetic operators.',
    accentHex: '#34d399',
    requirementHint: 'Repair the missing semicolon and closing brace so rect_area.c prints area and perimeter.',
    starterBuggyCode: `/* Program 3: Rectangle Area and Perimeter */
#include <stdio.h>

int main(void) {
    int length = 12;
    int width = 8;
    int area = length * width;
    int perim = 2 * (length + width)
    printf("Area = %d, Perimeter = %d\\n", area, perim);
    return 0;`,
    cleanCode: `/* Program 3: Rectangle Area and Perimeter */
#include <stdio.h>

int main(void) {
    int length = 12;
    int width = 8;
    int area = length * width;
    int perim = 2 * (length + width);
    printf("Area = %d, Perimeter = %d\\n", area, perim);
    return 0;
}`,
    expectedOutput: 'Area = 96, Perimeter = 40',
  },
  'temp-conv': {
    id: 'temp-conv',
    shortTitle: 'Task 4: Celsius to Fahrenheit',
    fileName: 'temp_conv.c',
    executableName: './temp_conv',
    description: 'Convert 25.0 °C to Fahrenheit using floating-point arithmetic and formatted output.',
    accentHex: '#a78bfa',
    requirementHint: 'Fix the missing header and semicolon so temp_conv.c computes Fahrenheit cleanly.',
    starterBuggyCode: `/* Program 4: Temperature Conversion */
int main(void) {
    double c = 25.0;
    double f = (9.0 / 5.0) * c + 32.0;
    printf("Temp = %.2f F\\n", f)
    return 0;
}`,
    cleanCode: `/* Program 4: Temperature Conversion */
#include <stdio.h>

int main(void) {
    double c = 25.0;
    double f = (9.0 / 5.0) * c + 32.0;
    printf("Temp = %.2f F\\n", f);
    return 0;
}`,
    expectedOutput: 'Temp = 77.00 F',
  },
};

export const PROG_TASK_LIST: ProgTaskSpec[] = [
  PROG_TASKS['hello-world'],
  PROG_TASKS['add-two'],
  PROG_TASKS['rect-area'],
  PROG_TASKS['temp-conv'],
];

export const PROG_MIN_READINGS = 3;

export interface ProgSetup {
  standardId: CompilerStandardId;
}

export interface CompilerDiagnostic {
  line: number;
  stage: 'Preprocessor' | 'Compiler' | 'Linker';
  severity: 'error' | 'warning';
  message: string;
}

export interface CompileResult {
  success: boolean;
  diagnostics: CompilerDiagnostic[];
  hasPreprocessor: boolean;
  hasMain: boolean;
  hasReturnZero: boolean;
  stagesPassed: number; // 0..3 (Preprocessor, Compiler, Linker)
}

export interface RunResult {
  executed: boolean;
  exitCode: number | null;
  stdout: string;
  outputMatched: boolean;
}

export interface ProgReading {
  id: string;
  taskId: ProgTaskId;
  taskTitle: string;
  fileName: string;
  errorsFound: number;
  errorsFixed: number;
  compileAttempts: number;
  consoleOutput: string;
  outputMatched: boolean;
  pipelineStagesCompleted: number; // 4 = Preprocess + Compile + Link + Run
  setup: ProgSetup;
}

export function setupsMatch(a: ProgSetup, b: ProgSetup): boolean {
  return a.standardId === b.standardId;
}

/**
 * Evaluates a safe arithmetic expression using known numeric variables.
 */
function evalSimpleExpr(expr: string, env: Record<string, number>): number | null {
  const cleaned = expr.trim();
  if (!cleaned) return null;

  // Replace identifiers with their numeric values
  const substituted = cleaned.replace(/\b[A-Za-z_][A-Za-z0-9_]*\b/g, (ident) => {
    if (Object.prototype.hasOwnProperty.call(env, ident)) {
      return String(env[ident]);
    }
    return 'NaN';
  });

  // Strict whitelist: only digits, decimal points, whitespace, +, -, *, /, (, )
  if (!/^[0-9+\-*/().\s]+$/.test(substituted)) {
    return null;
  }

  try {
    // Safe recursive-descent expression parser (no eval / Function)
    let pos = 0;
    const str = substituted;

    const skipWs = () => {
      while (pos < str.length && /\s/.test(str[pos])) pos++;
    };

    const parseAddSub = (): number => {
      let left = parseMulDiv();
      while (true) {
        skipWs();
        if (str[pos] === '+') {
          pos++;
          left += parseMulDiv();
        } else if (str[pos] === '-') {
          pos++;
          left -= parseMulDiv();
        } else {
          break;
        }
      }
      return left;
    };

    const parseMulDiv = (): number => {
      let left = parseUnary();
      while (true) {
        skipWs();
        if (str[pos] === '*') {
          pos++;
          left *= parseUnary();
        } else if (str[pos] === '/') {
          pos++;
          const denom = parseUnary();
          left = denom === 0 ? NaN : left / denom;
        } else {
          break;
        }
      }
      return left;
    };

    const parseUnary = (): number => {
      skipWs();
      if (str[pos] === '-') {
        pos++;
        return -parseUnary();
      }
      if (str[pos] === '+') {
        pos++;
        return parseUnary();
      }
      return parsePrimary();
    };

    const parsePrimary = (): number => {
      skipWs();
      if (str[pos] === '(') {
        pos++;
        const val = parseAddSub();
        skipWs();
        if (str[pos] === ')') pos++;
        return val;
      }
      const start = pos;
      while (pos < str.length && /[0-9.]/.test(str[pos])) pos++;
      if (start === pos) return NaN;
      return Number.parseFloat(str.slice(start, pos));
    };

    const result = parseAddSub();
    skipWs();
    if (pos !== str.length || !Number.isFinite(result)) return null;
    return result;
  } catch {
    return null;
  }
}

/**
 * Deterministic C preprocessor / compiler / linker checker for introductory C lab programs.
 */
export function compileCSource(source: string, standardId: CompilerStandardId): CompileResult {
  const diagnostics: CompilerDiagnostic[] = [];
  const rawLines = source.split('\n');

  const strippedBlock = source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const lines = strippedBlock.split('\n');

  const hasPreprocessor = /#\s*include\s*<\s*stdio\.h\s*>/.test(strippedBlock);
  const hasMain = /\bint\s+main\s*\(\s*(void)?\s*\)/.test(strippedBlock);
  const hasReturnZero = /\breturn\s+0\s*;/.test(strippedBlock);

  // Check C89 comment style warning/error if // used
  if (standardId === 'c89') {
    lines.forEach((line, idx) => {
      if (line.includes('//')) {
        diagnostics.push({
          line: idx + 1,
          stage: 'Compiler',
          severity: 'error',
          message: 'C++ style // comments are not allowed in strict ISO C89 (-std=c89). Use /* ... */.',
        });
      }
    });
  }

  // Stage 1: Preprocessor check if printf is called without stdio.h
  const usesPrintf = /\bprintf\s*\(/.test(strippedBlock);
  if (usesPrintf && !hasPreprocessor) {
    diagnostics.push({
      line: 1,
      stage: 'Preprocessor',
      severity: 'error',
      message: "implicit declaration of function 'printf'; missing #include <stdio.h>",
    });
  }

  // Stage 2: Main entry point check
  if (!hasMain) {
    diagnostics.push({
      line: 1,
      stage: 'Linker',
      severity: 'error',
      message: "undefined reference to 'main' (expected int main(void))",
    });
  }

  // Check brace and parenthesis balance
  let braceDepth = 0;
  let parenDepth = 0;
  let lastOpenBraceLine = 1;
  lines.forEach((line, idx) => {
    const noStr = line.replace(/"(?:\\.|[^"\\])*"/g, '""');
    for (const ch of noStr) {
      if (ch === '{') {
        braceDepth++;
        lastOpenBraceLine = idx + 1;
      } else if (ch === '}') {
        braceDepth--;
      } else if (ch === '(') {
        parenDepth++;
      } else if (ch === ')') {
        parenDepth--;
      }
    }
  });

  if (braceDepth > 0) {
    diagnostics.push({
      line: rawLines.length,
      stage: 'Compiler',
      severity: 'error',
      message: `expected '}' at end of input (unclosed '{' opened on line ${lastOpenBraceLine})`,
    });
  } else if (braceDepth < 0) {
    diagnostics.push({
      line: rawLines.length,
      stage: 'Compiler',
      severity: 'error',
      message: "extraneous closing brace '}' found",
    });
  }

  if (parenDepth !== 0) {
    diagnostics.push({
      line: rawLines.length,
      stage: 'Compiler',
      severity: 'error',
      message: 'unmatched parenthesis in expression or function call',
    });
  }

  // Line-by-line statement semicolon & common typo checks
  lines.forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    const trimmed = rawLine.replace(/\/\/.*$/, '').trim();
    if (!trimmed) return;
    if (trimmed.startsWith('#')) return;
    if (trimmed === '{' || trimmed === '}') return;
    if (/^int\s+main\b/.test(trimmed)) return;

    // Linker typo check (prinf, pintf, print)
    const typoMatch = trimmed.match(/\b(prinf|pintf|print|scnaf)\s*\(/);
    if (typoMatch) {
      diagnostics.push({
        line: lineNo,
        stage: 'Linker',
        severity: 'error',
        message: `undefined reference to '${typoMatch[1]}' (did you mean 'printf'?)`,
      });
    }

    // Statements that must terminate with ';'
    const needsSemicolon =
      /^(int|float|double|char)\s+[A-Za-z_]/.test(trimmed) ||
      /^(printf|prinf|pintf|return)\b/.test(trimmed) ||
      /^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(trimmed);

    if (needsSemicolon && !trimmed.endsWith(';')) {
      diagnostics.push({
        line: lineNo,
        stage: 'Compiler',
        severity: 'error',
        message: "expected ';' before end of statement",
      });
    }
  });

  if (hasMain && !hasReturnZero) {
    diagnostics.push({
      line: rawLines.length,
      stage: 'Compiler',
      severity: 'error',
      message: "missing 'return 0;' at end of main()",
    });
  }

  const hasError = diagnostics.some((d) => d.severity === 'error');
  const hasPreprocessorErr = diagnostics.some((d) => d.stage === 'Preprocessor' && d.severity === 'error');
  const hasCompilerErr = diagnostics.some((d) => d.stage === 'Compiler' && d.severity === 'error');
  const hasLinkerErr = diagnostics.some((d) => d.stage === 'Linker' && d.severity === 'error');

  let stagesPassed = 0;
  if (!hasPreprocessorErr) {
    stagesPassed = 1;
    if (!hasCompilerErr) {
      stagesPassed = 2;
      if (!hasLinkerErr) {
        stagesPassed = 3;
      }
    }
  }

  return {
    success: !hasError,
    diagnostics,
    hasPreprocessor,
    hasMain,
    hasReturnZero,
    stagesPassed,
  };
}

/**
 * Executes a cleanly compiled introductory C program and captures stdout.
 */
export function runCompiledCSource(source: string, task: ProgTaskSpec): RunResult {
  const stripped = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '');
  const env: Record<string, number> = {};
  const outChunks: string[] = [];

  const statements = stripped
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  for (const stmt of statements) {
    // Variable declaration: int|double|float name = expr;
    const declMatch = stmt.match(/^(int|double|float)\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+);$/);
    if (declMatch) {
      const type = declMatch[1];
      const name = declMatch[2];
      const val = evalSimpleExpr(declMatch[3], env);
      if (val !== null) {
        env[name] = type === 'int' ? Math.trunc(val) : val;
      }
      continue;
    }

    // printf("fmt", arg1, arg2);
    const printfMatch = stmt.match(/^printf\s*\(\s*"((?:\\.|[^"\\])*)"\s*(?:,\s*(.*))?\)\s*;$/);
    if (printfMatch) {
      const fmtRaw = printfMatch[1];
      const argsRaw = printfMatch[2]
        ? printfMatch[2].split(',').map((a) => evalSimpleExpr(a, env))
        : [];
      let argIdx = 0;
      const formatted = fmtRaw.replace(/%(?:\.(\d+))?([df])/g, (_full, precStr, spec) => {
        const v = argsRaw[argIdx++];
        if (v === null || v === undefined || !Number.isFinite(v)) return '0';
        if (spec === 'd') return String(Math.trunc(v));
        const prec = precStr !== undefined ? Number.parseInt(precStr, 10) : 6;
        return v.toFixed(prec);
      });
      const unescaped = formatted.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      outChunks.push(unescaped);
    }
  }

  const stdout = outChunks.join('').trim();
  const outputMatched = stdout === task.expectedOutput;

  return {
    executed: true,
    exitCode: 0,
    stdout: stdout || '(no output)',
    outputMatched,
  };
}

/**
 * Fixes one real error in the editor source towards clean C code for the selected task.
 * Returns updated source string and description of the fix applied.
 */
export function applySingleDiagnosticFix(
  source: string,
  task: ProgTaskSpec,
  standardId: CompilerStandardId
): { nextSource: string; fixNote: string } {
  const compile = compileCSource(source, standardId);
  if (compile.success) {
    return { nextSource: source, fixNote: 'No compile or link errors remain.' };
  }

  const first = compile.diagnostics[0];
  if (first.stage === 'Preprocessor' && !/#\s*include\s*<\s*stdio\.h\s*>/.test(source)) {
    const lines = source.split('\n');
    const insertIdx = lines[0]?.trim().startsWith('/*') ? 1 : 0;
    lines.splice(insertIdx, 0, '#include <stdio.h>');
    return {
      nextSource: lines.join('\n'),
      fixNote: 'Added #include <stdio.h> preprocessor directive.',
    };
  }

  if (first.stage === 'Linker' && /\b(prinf|pintf|print)\s*\(/.test(source)) {
    return {
      nextSource: source.replace(/\b(prinf|pintf|print)\s*\(/, 'printf('),
      fixNote: "Corrected misspelled library call to 'printf('.",
    };
  }

  if (first.message.includes("expected ';'")) {
    const lines = source.split('\n');
    const idx = Math.max(0, Math.min(lines.length - 1, first.line - 1));
    lines[idx] = `${lines[idx].replace(/\s+$/, '')};`;
    return {
      nextSource: lines.join('\n'),
      fixNote: `Added missing semicolon ';' on line ${first.line}.`,
    };
  }

  if (first.message.includes("expected '}'")) {
    return {
      nextSource: `${source.replace(/\s+$/, '')}\n}`,
      fixNote: "Appended missing closing brace '}' for main().",
    };
  }

  // Fallback for arbitrary student edits
  return {
    nextSource: task.cleanCode,
    fixNote: `Restored valid C structure for ${task.fileName}.`,
  };
}

export interface ProgValidation {
  canRecord: boolean;
  reason: string | null;
}

export function validateProgReading(
  powerOn: boolean,
  taskId: ProgTaskId,
  compileResult: CompileResult | null,
  runResult: RunResult | null,
  readings: ProgReading[],
  activeSetup: ProgSetup
): ProgValidation {
  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch the Lab Workstation power ON before compiling, running, or recording programs.',
    };
  }
  if (readings.length > 0 && !setupsMatch(readings[0].setup, activeSetup)) {
    return {
      canRecord: false,
      reason:
        'Active compiler standard differs from recorded rows. Restore the recorded standard or clear the table first.',
    };
  }
  if (!compileResult || !compileResult.success) {
    return {
      canRecord: false,
      reason: 'Compile and link the C program with 0 errors before recording this lab task.',
    };
  }
  if (!runResult || !runResult.executed) {
    return {
      canRecord: false,
      reason: 'Run the compiled executable first to observe console stdout before recording.',
    };
  }
  if (!runResult.outputMatched) {
    return {
      canRecord: false,
      reason: 'Program ran, but console output does not match the task specification yet. Check your code and re-run.',
    };
  }
  if (readings.some((r) => r.taskId === taskId)) {
    return {
      canRecord: false,
      reason: `Duplicate reading for ${PROG_TASKS[taskId].shortTitle}. Select a different C program task.`,
    };
  }
  return { canRecord: true, reason: null };
}

export interface ProgSummary {
  recordedSetup: ProgSetup;
  setupMismatch: boolean;
  totalTasks: number;
  matchedTasks: number;
  totalErrorsFound: number;
  totalErrorsFixed: number;
  totalStagesCompleted: number;
  helloWorldDone: boolean;
  arithmeticDone: boolean;
  matchPercent: number;
  discrepancyPercent: number;
  unlocked: boolean;
}

export function computeProgSummary(
  readings: ProgReading[],
  activeSetup: ProgSetup
): ProgSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !setupsMatch(recordedSetup, activeSetup);
  const totalTasks = readings.length;
  const matchedTasks = readings.filter((r) => r.outputMatched).length;
  const totalErrorsFound = readings.reduce((acc, r) => acc + r.errorsFound, 0);
  const totalErrorsFixed = readings.reduce((acc, r) => acc + r.errorsFixed, 0);
  const totalStagesCompleted = readings.reduce((acc, r) => acc + r.pipelineStagesCompleted, 0);
  const helloWorldDone = readings.some((r) => r.taskId === 'hello-world' && r.outputMatched);
  const arithmeticDone = readings.some((r) => r.taskId !== 'hello-world' && r.outputMatched);
  const matchPercent = totalTasks > 0 ? (matchedTasks / totalTasks) * 100 : 0;
  const discrepancyPercent = totalTasks > 0 ? Math.abs(100 - matchPercent) : 0;

  return {
    recordedSetup,
    setupMismatch,
    totalTasks,
    matchedTasks,
    totalErrorsFound,
    totalErrorsFixed,
    totalStagesCompleted,
    helloWorldDone,
    arithmeticDone,
    matchPercent,
    discrepancyPercent,
    unlocked: totalTasks >= PROG_MIN_READINGS,
  };
}
