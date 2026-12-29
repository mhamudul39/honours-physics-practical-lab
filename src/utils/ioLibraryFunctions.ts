export type MathFuncId = 'sqrt' | 'pow' | 'sin' | 'log';
export type PrintfFormatId = '%.2f' | '%.4f' | '%.6f' | '%e';

export const PRINTF_FORMATS: PrintfFormatId[] = ['%.2f', '%.4f', '%.6f', '%e'];

export interface MathFuncSpec {
  id: MathFuncId;
  callName: string;
  title: string;
  formulaLabel: string;
  fileName: string;
  accentHex: string;
  inputLabel: string;
  inputSymbol: string;
  inputUnit: string;
  outputLabel: string;
  outputSymbol: string;
  outputUnit: string;
  usesSecondaryB: boolean;
  defaultPrimary: number;
  defaultSecondaryB: number;
  presets: number[];
  minInput: number;
  maxInput: number;
}

export const MATH_FUNCS: Record<MathFuncId, MathFuncSpec> = {
  sqrt: {
    id: 'sqrt',
    callName: 'sqrt()',
    title: 'sqrt() — Hypotenuse h = √(a² + b²)',
    formulaLabel: 'h = sqrt(a*a + b*b)',
    fileName: 'hypotenuse_sqrt.c',
    accentHex: '#38bdf8',
    inputLabel: 'Side Leg a',
    inputSymbol: 'a',
    inputUnit: 'cm',
    outputLabel: 'Hypotenuse h',
    outputSymbol: 'h',
    outputUnit: 'cm',
    usesSecondaryB: true,
    defaultPrimary: 3,
    defaultSecondaryB: 4,
    presets: [1, 2, 3, 4, 6, 8],
    minInput: 0.1,
    maxInput: 100,
  },
  pow: {
    id: 'pow',
    callName: 'pow()',
    title: 'pow() — Circle Area A = π r²',
    formulaLabel: 'A = PI * pow(r, 2.0)',
    fileName: 'circle_area_pow.c',
    accentHex: '#f59e0b',
    inputLabel: 'Circle Radius r',
    inputSymbol: 'r',
    inputUnit: 'cm',
    outputLabel: 'Circle Area A',
    outputSymbol: 'A',
    outputUnit: 'cm²',
    usesSecondaryB: false,
    defaultPrimary: 2,
    defaultSecondaryB: 0,
    presets: [1, 2, 3, 4, 5, 6],
    minInput: 0.1,
    maxInput: 50,
  },
  sin: {
    id: 'sin',
    callName: 'sin()',
    title: 'sin() — Sine y = sin(θ)',
    formulaLabel: 'y = sin(deg * PI / 180.0)',
    fileName: 'sine_wave.c',
    accentHex: '#34d399',
    inputLabel: 'Angle θ',
    inputSymbol: 'θ',
    inputUnit: 'deg',
    outputLabel: 'sin(θ)',
    outputSymbol: 'sin(θ)',
    outputUnit: '',
    usesSecondaryB: false,
    defaultPrimary: 30,
    defaultSecondaryB: 0,
    presets: [0, 30, 45, 60, 90, 120, 150, 180],
    minInput: 0,
    maxInput: 360,
  },
  log: {
    id: 'log',
    callName: 'log()',
    title: 'log() — Natural Log y = ln(x)',
    formulaLabel: 'y = log(x)',
    fileName: 'natural_log.c',
    accentHex: '#a78bfa',
    inputLabel: 'Positive Value x',
    inputSymbol: 'x',
    inputUnit: '',
    outputLabel: 'ln(x)',
    outputSymbol: 'ln(x)',
    outputUnit: '',
    usesSecondaryB: false,
    defaultPrimary: 2,
    defaultSecondaryB: 0,
    presets: [1, 2, 3, 5, 10, 20],
    minInput: 0.1,
    maxInput: 500,
  },
};

export const MATH_FUNC_LIST: MathFuncSpec[] = [
  MATH_FUNCS.sqrt,
  MATH_FUNCS.pow,
  MATH_FUNCS.sin,
  MATH_FUNCS.log,
];

export const IO_MIN_READINGS = 3;

export interface IoSetup {
  fnId: MathFuncId;
  secondaryB: number; // Used when fnId === 'sqrt'
}

export function setupsMatch(a: IoSetup, b: IoSetup): boolean {
  if (a.fnId !== b.fnId) return false;
  if (a.fnId === 'sqrt') {
    return Math.abs(a.secondaryB - b.secondaryB) < 1e-4;
  }
  return true;
}

export function buildCSourceTemplate(fnId: MathFuncId, formatSpec: PrintfFormatId): string {
  switch (fnId) {
    case 'sqrt':
      return `#include <stdio.h>
#include <math.h>

int main(void) {
    double a, b, h;
    scanf("%lf %lf", &a, &b);
    h = sqrt(a * a + b * b);
    printf("Hypotenuse h = ${formatSpec}\\n", h);
    return 0;
}`;
    case 'pow':
      return `#include <stdio.h>
#include <math.h>

int main(void) {
    const double PI = 3.141592653589793;
    double r, area;
    scanf("%lf", &r);
    area = PI * pow(r, 2.0);
    printf("Circle Area A = ${formatSpec}\\n", area);
    return 0;
}`;
    case 'sin':
      return `#include <stdio.h>
#include <math.h>

int main(void) {
    const double PI = 3.141592653589793;
    double deg, rad, y;
    scanf("%lf", &deg);
    rad = deg * PI / 180.0;
    y = sin(rad);
    printf("sin(%.1f deg) = ${formatSpec}\\n", deg, y);
    return 0;
}`;
    case 'log':
      return `#include <stdio.h>
#include <math.h>

int main(void) {
    double x, y;
    scanf("%lf", &x);
    y = log(x);
    printf("ln(%.2f) = ${formatSpec}\\n", x, y);
    return 0;
}`;
  }
}

export function formatByPrintfSpec(value: number, spec: PrintfFormatId): string {
  switch (spec) {
    case '%.2f':
      return value.toFixed(2);
    case '%.4f':
      return value.toFixed(4);
    case '%.6f':
      return value.toFixed(6);
    case '%e':
      return value.toExponential(6);
  }
}

export function evaluateMathFunction(
  fnId: MathFuncId,
  primaryInput: number,
  secondaryB: number
): number | null {
  if (!Number.isFinite(primaryInput)) return null;
  switch (fnId) {
    case 'sqrt':
      if (!Number.isFinite(secondaryB) || primaryInput < 0 || secondaryB < 0) return null;
      return Math.sqrt(primaryInput * primaryInput + secondaryB * secondaryB);
    case 'pow':
      if (primaryInput <= 0) return null;
      return Math.PI * Math.pow(primaryInput, 2);
    case 'sin':
      return Math.sin((primaryInput * Math.PI) / 180);
    case 'log':
      if (primaryInput <= 0) return null;
      return Math.log(primaryInput);
  }
}

export interface IoCompileRunResult {
  ok: boolean;
  diagnostics: string[];
  exactOutput: number | null;
  formattedOutput: string;
  displayedNumericValue: number | null;
  consoleLine: string;
  roundingErrorPct: number;
}

/**
 * Validates the student's C I/O + <math.h> source code and executes it on the entered stdin values.
 */
export function compileAndRunIoProgram(params: {
  powerOn: boolean;
  code: string;
  fnId: MathFuncId;
  primaryInput: number;
  secondaryB: number;
  formatSpec: PrintfFormatId;
  linkMathFlag: boolean;
}): IoCompileRunResult {
  const { powerOn, code, fnId, primaryInput, secondaryB, formatSpec, linkMathFlag } = params;
  const diagnostics: string[] = [];

  if (!powerOn) {
    return {
      ok: false,
      diagnostics: ['Workstation power is OFF. Switch power ON before compiling and running.'],
      exactOutput: null,
      formattedOutput: '—',
      displayedNumericValue: null,
      consoleLine: '',
      roundingErrorPct: 0,
    };
  }

  if (!/#\s*include\s*<\s*stdio\.h\s*>/.test(code)) {
    diagnostics.push("Preprocessor error: missing #include <stdio.h> for scanf() and printf().");
  }
  if (!/#\s*include\s*<\s*math\.h\s*>/.test(code)) {
    diagnostics.push(`Preprocessor error: missing #include <math.h> for ${fnId}().`);
  }
  if (!/\bscanf\s*\(/.test(code)) {
    diagnostics.push("Verification error: program must read input using scanf().");
  }
  if (!/\bprintf\s*\(/.test(code)) {
    diagnostics.push("Verification error: program must display formatted output using printf().");
  }
  if (!new RegExp(`\\b${fnId}\\s*\\(`).test(code)) {
    diagnostics.push(`Verification error: expected call to math.h function ${fnId}() in main().`);
  }
  if (!linkMathFlag) {
    diagnostics.push(`Linker error: undefined reference to '${fnId}' (enable the -lm math library flag).`);
  }
  if (!/\breturn\s+0\s*;/.test(code)) {
    diagnostics.push("Compiler error: missing 'return 0;' at end of main().");
  }

  const spec = MATH_FUNCS[fnId];
  if (!Number.isFinite(primaryInput)) {
    diagnostics.push(`Input error: enter a valid numeric value for ${spec.inputLabel}.`);
  } else if (fnId === 'log' && primaryInput <= 0) {
    diagnostics.push('Domain error: log(x) requires strictly positive input x > 0.');
  } else if (fnId === 'pow' && primaryInput <= 0) {
    diagnostics.push('Domain error: circle radius r must be positive (r > 0).');
  } else if (fnId === 'sqrt' && (primaryInput < 0 || !Number.isFinite(secondaryB) || secondaryB < 0)) {
    diagnostics.push('Domain error: right-triangle legs a and b must be non-negative numbers.');
  }

  if (diagnostics.length > 0) {
    return {
      ok: false,
      diagnostics,
      exactOutput: null,
      formattedOutput: '—',
      displayedNumericValue: null,
      consoleLine: '',
      roundingErrorPct: 0,
    };
  }

  const exactOutput = evaluateMathFunction(fnId, primaryInput, secondaryB);
  if (exactOutput === null || !Number.isFinite(exactOutput)) {
    return {
      ok: false,
      diagnostics: ['Runtime math domain error: output is not finite.'],
      exactOutput: null,
      formattedOutput: '—',
      displayedNumericValue: null,
      consoleLine: '',
      roundingErrorPct: 0,
    };
  }

  const formattedOutput = formatByPrintfSpec(exactOutput, formatSpec);
  const displayedNumericValue = Number.parseFloat(formattedOutput);
  const roundingErrorPct =
    Math.abs(exactOutput) > 1e-12
      ? (Math.abs(displayedNumericValue - exactOutput) / Math.abs(exactOutput)) * 100
      : Math.abs(displayedNumericValue - exactOutput) * 100;

  let consoleLine = '';
  if (fnId === 'sqrt') {
    consoleLine = `Hypotenuse h = ${formattedOutput}`;
  } else if (fnId === 'pow') {
    consoleLine = `Circle Area A = ${formattedOutput}`;
  } else if (fnId === 'sin') {
    consoleLine = `sin(${primaryInput.toFixed(1)} deg) = ${formattedOutput}`;
  } else {
    consoleLine = `ln(${primaryInput.toFixed(2)}) = ${formattedOutput}`;
  }

  return {
    ok: true,
    diagnostics: [],
    exactOutput,
    formattedOutput,
    displayedNumericValue,
    consoleLine,
    roundingErrorPct,
  };
}

export interface IoReading {
  id: string;
  fnId: MathFuncId;
  primaryInput: number;
  secondaryB: number;
  inputDisplay: string;
  scanfSpec: string;
  printfSpec: PrintfFormatId;
  formattedOutput: string;
  displayedNumericValue: number;
  exactOutput: number;
  roundingErrorPct: number;
  consoleLine: string;
  setup: IoSetup;
}

export interface IoValidation {
  canRecord: boolean;
  reason: string | null;
}

export function validateIoReading(
  powerOn: boolean,
  runResult: IoCompileRunResult | null,
  primaryInput: number,
  readings: IoReading[],
  activeSetup: IoSetup
): IoValidation {
  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch the Lab Workstation power ON before running or recording I/O trials.',
    };
  }
  if (readings.length > 0 && !setupsMatch(readings[0].setup, activeSetup)) {
    return {
      canRecord: false,
      reason:
        'Active <math.h> function or fixed parameter differs from your recorded table. Restore the recorded setup or clear the table first.',
    };
  }
  if (!runResult || !runResult.ok || runResult.exactOutput === null) {
    return {
      canRecord: false,
      reason: 'Compile and execute the C program cleanly with valid stdin input before recording.',
    };
  }
  if (readings.some((r) => Math.abs(r.primaryInput - primaryInput) < 1e-4)) {
    return {
      canRecord: false,
      reason: `Duplicate input value (${MATH_FUNCS[activeSetup.fnId].inputSymbol} = ${primaryInput}). Enter a distinct input value.`,
    };
  }
  return { canRecord: true, reason: null };
}

export interface IoSummary {
  recordedSetup: IoSetup;
  setupMismatch: boolean;
  count: number;
  meanRoundingErrorPct: number;
  maxRoundingErrorPct: number;
  formatsUsed: PrintfFormatId[];
  unlocked: boolean;
  sortedReadings: IoReading[];
}

export function computeIoSummary(readings: IoReading[], activeSetup: IoSetup): IoSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !setupsMatch(recordedSetup, activeSetup);
  const sortedReadings = [...readings].sort((a, b) => a.primaryInput - b.primaryInput);
  const count = readings.length;
  const meanRoundingErrorPct =
    count > 0 ? readings.reduce((acc, r) => acc + r.roundingErrorPct, 0) / count : 0;
  const maxRoundingErrorPct =
    count > 0 ? Math.max(...readings.map((r) => r.roundingErrorPct)) : 0;
  const formatsUsed = Array.from(new Set(readings.map((r) => r.printfSpec)));

  return {
    recordedSetup,
    setupMismatch,
    count,
    meanRoundingErrorPct,
    maxRoundingErrorPct,
    formatsUsed,
    unlocked: count >= IO_MIN_READINGS,
    sortedReadings,
  };
}
