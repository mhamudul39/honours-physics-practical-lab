export type LoopConstructId = 'for' | 'while';

export interface LoopConstructSpec {
  id: LoopConstructId;
  title: string;
  fileName: string;
  syntaxLabel: string;
  accentHex: string;
}

export const LOOP_CONSTRUCTS: Record<LoopConstructId, LoopConstructSpec> = {
  for: {
    id: 'for',
    title: 'for Loop Traversal',
    fileName: 'loops_array_ptr_for.c',
    syntaxLabel: 'for (i = 0; i < n; i++)',
    accentHex: '#38bdf8',
  },
  while: {
    id: 'while',
    title: 'while Loop Traversal',
    fileName: 'loops_array_ptr_while.c',
    syntaxLabel: 'while (i < n) { ... i++; }',
    accentHex: '#f59e0b',
  },
};

export const LOOP_CONSTRUCT_LIST: LoopConstructSpec[] = [
  LOOP_CONSTRUCTS.for,
  LOOP_CONSTRUCTS.while,
];

export const LOOPS_ASP_MIN_READINGS = 3;
export const BASE_STACK_ADDR = 0x7ffd1000;
export const SIZEOF_INT = 4;

export interface LoopsAspPreset {
  id: string;
  label: string;
  arrayText: string;
  stringText: string;
  ptrIndex: number;
}

export const LOOPS_ASP_PRESETS: LoopsAspPreset[] = [
  {
    id: 'preset-1',
    label: 'Lab Data A (5 pts)',
    arrayText: '12, 25, 18, 34, 21',
    stringText: 'PHYSICS',
    ptrIndex: 2,
  },
  {
    id: 'preset-2',
    label: 'Lab Data B (6 pts)',
    arrayText: '8, 14, 29, 22, 41, 16',
    stringText: 'POINTER',
    ptrIndex: 4,
  },
  {
    id: 'preset-3',
    label: 'Lab Data C (5 pts)',
    arrayText: '45, 30, 55, 20, 40',
    stringText: 'VECTOR',
    ptrIndex: 1,
  },
  {
    id: 'preset-4',
    label: 'Lab Data D (4 pts)',
    arrayText: '10, 28, 19, 35',
    stringText: 'MATRIX',
    ptrIndex: 3,
  },
];

export interface LoopsAspSetup {
  loopType: LoopConstructId;
}

export function setupsMatch(a: LoopsAspSetup, b: LoopsAspSetup): boolean {
  return a.loopType === b.loopType;
}

export function formatHexAddress(index: number): string {
  const addr = BASE_STACK_ADDR + index * SIZEOF_INT;
  return `0x${addr.toString(16)}`;
}

export function parseArrayInput(raw: string): {
  values: number[];
  error: string | null;
} {
  const cleaned = raw.trim();
  if (!cleaned) {
    return { values: [], error: 'Enter 3 to 10 comma- or space-separated integers for the array.' };
  }
  const tokens = cleaned.split(/[\s,]+/).filter(Boolean);
  if (tokens.length < 3 || tokens.length > 10) {
    return {
      values: [],
      error: `Array length must be between 3 and 10 elements (currently ${tokens.length}).`,
    };
  }
  const values: number[] = [];
  for (const tok of tokens) {
    const n = Number(tok);
    if (!Number.isFinite(n) || !Number.isInteger(n) || Math.abs(n) > 10000) {
      return {
        values: [],
        error: `Invalid array element "${tok}". Use integers between -10000 and 10000.`,
      };
    }
    values.push(n);
  }
  return { values, error: null };
}

export function buildLoopsAspSource(loopType: LoopConstructId): string {
  if (loopType === 'for') {
    return `#include <stdio.h>
#include <string.h>

int main(void) {
    int arr[10], n, k, sum = 0, maxVal;
    char str[32], rev[32];
    int *p = arr;

    /* Traverse array with for loop */
    maxVal = arr[0];
    for (int i = 0; i < n; i++) {
        sum += *(p + i);
        if (*(p + i) > maxVal) maxVal = *(p + i);
    }
    double avg = (double)sum / n;

    /* Compute string length & reverse with for loop */
    int len = (int)strlen(str);
    for (int i = 0; i < len; i++) {
        rev[i] = str[len - 1 - i];
    }
    rev[len] = '\\0';

    printf("Sum=%d Avg=%.2f Max=%d | Len=%d Rev=%s | *(p+%d)=%d @ %p\\n",
           sum, avg, maxVal, len, rev, k, *(p + k), (void *)(p + k));
    return 0;
}`;
  }

  return `#include <stdio.h>
#include <string.h>

int main(void) {
    int arr[10], n, k, sum = 0, maxVal, i = 0;
    char str[32], rev[32];
    int *p = arr;

    /* Traverse array with while loop */
    maxVal = arr[0];
    while (i < n) {
        sum += *(p + i);
        if (*(p + i) > maxVal) maxVal = *(p + i);
        i++;
    }
    double avg = (double)sum / n;

    /* Compute string length & reverse with while loop */
    int len = 0;
    while (str[len] != '\\0') len++;
    int j = 0;
    while (j < len) {
        rev[j] = str[len - 1 - j];
        j++;
    }
    rev[len] = '\\0';

    printf("Sum=%d Avg=%.2f Max=%d | Len=%d Rev=%s | *(p+%d)=%d @ %p\\n",
           sum, avg, maxVal, len, rev, k, *(p + k), (void *)(p + k));
    return 0;
}`;
}

export interface LoopsAspRunResult {
  ok: boolean;
  diagnostics: string[];
  values: number[];
  loopType: LoopConstructId;
  arrayIterations: number;
  stringIterations: number;
  sum: number;
  average: number;
  maxValue: number;
  maxIndex: number;
  stringInput: string;
  stringLength: number;
  reversedString: string;
  ptrIndex: number;
  ptrAddress: string;
  ptrDerefValue: number;
  pointerVerified: boolean;
  consoleLine: string;
}

export function compileAndRunLoopsAsp(params: {
  powerOn: boolean;
  code: string;
  loopType: LoopConstructId;
  arrayText: string;
  stringText: string;
  ptrIndex: number;
}): LoopsAspRunResult {
  const { powerOn, code, loopType, arrayText, stringText, ptrIndex } = params;
  const diagnostics: string[] = [];

  const emptyFailure = (diags: string[]): LoopsAspRunResult => ({
    ok: false,
    diagnostics: diags,
    values: [],
    loopType,
    arrayIterations: 0,
    stringIterations: 0,
    sum: 0,
    average: 0,
    maxValue: 0,
    maxIndex: 0,
    stringInput: '',
    stringLength: 0,
    reversedString: '',
    ptrIndex: 0,
    ptrAddress: '—',
    ptrDerefValue: 0,
    pointerVerified: false,
    consoleLine: '',
  });

  if (!powerOn) {
    return emptyFailure([
      'Workstation power is OFF. Switch power ON before compiling and executing.',
    ]);
  }

  if (!/#\s*include\s*<\s*stdio\.h\s*>/.test(code)) {
    diagnostics.push('Preprocessor error: missing #include <stdio.h>.');
  }
  if (loopType === 'for' && !/\bfor\s*\(/.test(code)) {
    diagnostics.push('Structure check: active for-loop template must contain a for (...) loop.');
  }
  if (loopType === 'while' && !/\bwhile\s*\(/.test(code)) {
    diagnostics.push('Structure check: active while-loop template must contain a while (...) loop.');
  }
  if (!/\*\s*p\b|\*\s*\(\s*p\s*\+/.test(code)) {
    diagnostics.push('Pointer check: program must declare and dereference pointer p (e.g. *(p + k)).');
  }
  if (!/\breturn\s+0\s*;/.test(code)) {
    diagnostics.push("Compiler error: missing 'return 0;' at end of main().");
  }

  const parsed = parseArrayInput(arrayText);
  if (parsed.error) {
    diagnostics.push(parsed.error);
  }

  const trimmedStr = stringText.trim();
  if (trimmedStr.length < 1 || trimmedStr.length > 20) {
    diagnostics.push('String error: enter a C string between 1 and 20 characters.');
  } else if (!/^[\x21-\x7E]+$/.test(trimmedStr)) {
    diagnostics.push('String error: use printable ASCII characters without spaces (e.g. PHYSICS).');
  }

  if (
    parsed.values.length > 0 &&
    (!Number.isInteger(ptrIndex) || ptrIndex < 0 || ptrIndex >= parsed.values.length)
  ) {
    diagnostics.push(
      `Pointer bounds error: index k must be an integer from 0 to ${parsed.values.length - 1}.`
    );
  }

  if (diagnostics.length > 0) {
    return emptyFailure(diagnostics);
  }

  const values = parsed.values;
  let sum = 0;
  let maxValue = values[0];
  let maxIndex = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (values[i] > maxValue) {
      maxValue = values[i];
      maxIndex = i;
    }
  }
  const average = sum / values.length;
  const stringLength = trimmedStr.length;
  const reversedString = trimmedStr.split('').reverse().join('');
  const ptrAddress = formatHexAddress(ptrIndex);
  const ptrDerefValue = values[ptrIndex];
  const pointerVerified = ptrDerefValue === values[ptrIndex];

  const consoleLine = `Sum=${sum} Avg=${average.toFixed(2)} Max=${maxValue} | Len=${stringLength} Rev=${reversedString} | *(p+${ptrIndex})=${ptrDerefValue} @ ${ptrAddress}`;

  return {
    ok: true,
    diagnostics: [],
    values,
    loopType,
    arrayIterations: values.length,
    stringIterations: stringLength,
    sum,
    average,
    maxValue,
    maxIndex,
    stringInput: trimmedStr,
    stringLength,
    reversedString,
    ptrIndex,
    ptrAddress,
    ptrDerefValue,
    pointerVerified,
    consoleLine,
  };
}

export function buildLoopsAspDedupeKey(
  values: number[],
  stringInput: string,
  ptrIndex: number
): string {
  return `${values.join(',')}|${stringInput}|${ptrIndex}`;
}

export interface LoopsAspReading {
  id: string;
  loopType: LoopConstructId;
  values: number[];
  arrayIterations: number;
  sum: number;
  average: number;
  maxValue: number;
  maxIndex: number;
  stringInput: string;
  stringLength: number;
  reversedString: string;
  ptrIndex: number;
  ptrAddress: string;
  ptrDerefValue: number;
  pointerVerified: boolean;
  setup: LoopsAspSetup;
}

export interface LoopsAspValidation {
  canRecord: boolean;
  reason: string | null;
}

export function validateLoopsAspReading(
  powerOn: boolean,
  runResult: LoopsAspRunResult | null,
  readings: LoopsAspReading[],
  activeSetup: LoopsAspSetup
): LoopsAspValidation {
  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch the Lab Workstation power ON before executing or recording runs.',
    };
  }
  if (readings.length > 0 && !setupsMatch(readings[0].setup, activeSetup)) {
    return {
      canRecord: false,
      reason:
        'Active loop construct differs from your recorded table. Restore the recorded loop setup or clear the table first.',
    };
  }
  if (!runResult || !runResult.ok) {
    return {
      canRecord: false,
      reason: 'Compile and execute the C program cleanly before recording a reading.',
    };
  }
  const key = buildLoopsAspDedupeKey(runResult.values, runResult.stringInput, runResult.ptrIndex);
  if (
    readings.some(
      (r) => buildLoopsAspDedupeKey(r.values, r.stringInput, r.ptrIndex) === key
    )
  ) {
    return {
      canRecord: false,
      reason:
        'Duplicate dataset (same array, string, and pointer index). Modify the array, string, or pointer index k.',
    };
  }
  return { canRecord: true, reason: null };
}

export interface LoopsAspSummary {
  recordedSetup: LoopsAspSetup;
  setupMismatch: boolean;
  count: number;
  totalIterations: number;
  meanAverage: number;
  allPointersVerified: boolean;
  unlocked: boolean;
  latestReading: LoopsAspReading | null;
}

export function computeLoopsAspSummary(
  readings: LoopsAspReading[],
  activeSetup: LoopsAspSetup
): LoopsAspSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !setupsMatch(recordedSetup, activeSetup);
  const totalIterations = readings.reduce((acc, r) => acc + r.arrayIterations, 0);
  const meanAverage =
    readings.length > 0
      ? readings.reduce((acc, r) => acc + r.average, 0) / readings.length
      : 0;
  const allPointersVerified = readings.every((r) => r.pointerVerified);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;

  return {
    recordedSetup,
    setupMismatch,
    count: readings.length,
    totalIterations,
    meanAverage,
    allPointersVerified,
    unlocked: readings.length >= LOOPS_ASP_MIN_READINGS,
    latestReading,
  };
}
