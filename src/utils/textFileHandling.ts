export type FileTargetId = 'lab_data.txt' | 'experiment_log.txt';
export type FopenModeId = 'w' | 'a' | 'r';

export interface FileTargetSpec {
  id: FileTargetId;
  title: string;
  description: string;
  accentHex: string;
}

export const FILE_TARGETS: Record<FileTargetId, FileTargetSpec> = {
  'lab_data.txt': {
    id: 'lab_data.txt',
    title: 'lab_data.txt',
    description: 'Primary physics practical dataset file',
    accentHex: '#38bdf8',
  },
  'experiment_log.txt': {
    id: 'experiment_log.txt',
    title: 'experiment_log.txt',
    description: 'Secondary observation & log text file',
    accentHex: '#f59e0b',
  },
};

export const FILE_TARGET_LIST: FileTargetSpec[] = [
  FILE_TARGETS['lab_data.txt'],
  FILE_TARGETS['experiment_log.txt'],
];

export interface FopenModeSpec {
  id: FopenModeId;
  code: string;
  label: string;
  summary: string;
  accentHex: string;
}

export const FOPEN_MODES: Record<FopenModeId, FopenModeSpec> = {
  w: {
    id: 'w',
    code: '"w"',
    label: 'Write ("w")',
    summary: 'Create new file or truncate & write lines via fprintf()',
    accentHex: '#38bdf8',
  },
  a: {
    id: 'a',
    code: '"a"',
    label: 'Append ("a")',
    summary: 'Keep existing text & append new lines at EOF via fprintf()',
    accentHex: '#f59e0b',
  },
  r: {
    id: 'r',
    code: '"r"',
    label: 'Read ("r")',
    summary: 'Open existing file read-only & scan lines via fgets()',
    accentHex: '#34d399',
  },
};

export const FOPEN_MODE_LIST: FopenModeSpec[] = [FOPEN_MODES.w, FOPEN_MODES.a, FOPEN_MODES.r];

export const TEXT_FILE_MIN_READINGS = 3;

export interface TextPayloadPreset {
  id: string;
  label: string;
  recommendedMode: FopenModeId;
  payload: string;
}

export const TEXT_PAYLOAD_PRESETS: TextPayloadPreset[] = [
  {
    id: 'tpl-header',
    label: 'Write Header & Trial 1',
    recommendedMode: 'w',
    payload: 'Lab Session: Honours Physics C File I/O\nTrial 1: length = 100 cm, period = 2.01 s',
  },
  {
    id: 'tpl-append-2',
    label: 'Append Trial 2',
    recommendedMode: 'a',
    payload: 'Trial 2: length = 80 cm, period = 1.79 s',
  },
  {
    id: 'tpl-append-3',
    label: 'Append Trial 3',
    recommendedMode: 'a',
    payload: 'Trial 3: length = 60 cm, period = 1.55 s\nStatus: verified gravity constant g = 9.81 m/s2',
  },
];

export interface TextFileSetup {
  targetFile: FileTargetId;
}

export function setupsMatch(a: TextFileSetup, b: TextFileSetup): boolean {
  return a.targetFile === b.targetFile;
}

export interface TextStats {
  lines: string[];
  lineCount: number;
  wordCount: number;
  charCount: number;
}

export function normalizeLines(raw: string): string[] {
  return raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);
}

export function countTextStats(lines: string[]): TextStats {
  const cleanLines = lines.filter((l) => l.trim().length > 0);
  const lineCount = cleanLines.length;
  let wordCount = 0;
  let charCount = 0;

  for (const line of cleanLines) {
    const words = line.trim().split(/\s+/).filter(Boolean);
    wordCount += words.length;
    // +1 for the '\n' newline byte written by fprintf("%s\n")
    charCount += line.length + 1;
  }

  return {
    lines: cleanLines,
    lineCount,
    wordCount,
    charCount,
  };
}

export function buildTextFileSource(targetFile: FileTargetId, mode: FopenModeId): string {
  if (mode === 'w' || mode === 'a') {
    const actionComment =
      mode === 'w'
        ? 'Open file in write ("w") mode — creates or overwrites'
        : 'Open file in append ("a") mode — preserves existing lines';
    return `#include <stdio.h>

int main(void) {
    /* ${actionComment} */
    FILE *fp = fopen("${targetFile}", "${mode}");
    if (fp == NULL) {
        printf("Error: could not open %s\\n", "${targetFile}");
        return 1;
    }

    fprintf(fp, "%s\\n", input_line);
    fclose(fp);
    printf("Mode \\"${mode}\\": wrote line(s) to %s\\n", "${targetFile}");
    return 0;
}`;
  }

  return `#include <stdio.h>
#include <ctype.h>

int main(void) {
    /* Open existing file in read ("r") mode */
    FILE *fp = fopen("${targetFile}", "r");
    if (fp == NULL) {
        printf("Error: %s not found (NULL pointer)\\n", "${targetFile}");
        return 1;
    }

    char buf[256];
    int lines = 0, words = 0, chars = 0;
    while (fgets(buf, sizeof(buf), fp) != NULL) {
        lines++;
        int inWord = 0;
        for (int i = 0; buf[i] != '\\0'; i++) {
            chars++;
            if (isspace((unsigned char)buf[i])) inWord = 0;
            else if (!inWord) { inWord = 1; words++; }
        }
    }
    fclose(fp);
    printf("Read %s: lines=%d words=%d chars=%d\\n", "${targetFile}", lines, words, chars);
    return 0;
}`;
}

export interface TextFileRunResult {
  ok: boolean;
  diagnostics: string[];
  targetFile: FileTargetId;
  mode: FopenModeId;
  payloadLines: string[];
  resultingLines: string[];
  linesWritten: number;
  linesReadBack: number;
  wordCount: number;
  charCount: number;
  contentMatches: boolean;
  signature: string;
  consoleLine: string;
}

export function compileAndRunTextFile(params: {
  powerOn: boolean;
  code: string;
  targetFile: FileTargetId;
  mode: FopenModeId;
  payloadText: string;
  currentFileLines: string[];
}): TextFileRunResult {
  const { powerOn, code, targetFile, mode, payloadText, currentFileLines } = params;
  const diagnostics: string[] = [];

  const fail = (diags: string[]): TextFileRunResult => ({
    ok: false,
    diagnostics: diags,
    targetFile,
    mode,
    payloadLines: [],
    resultingLines: currentFileLines,
    linesWritten: 0,
    linesReadBack: currentFileLines.length,
    wordCount: 0,
    charCount: 0,
    contentMatches: false,
    signature: '',
    consoleLine: '',
  });

  if (!powerOn) {
    return fail([
      'Workstation power is OFF. Switch power ON before compiling and executing file I/O.',
    ]);
  }

  if (!/#\s*include\s*<\s*stdio\.h\s*>/.test(code)) {
    diagnostics.push('Preprocessor error: missing #include <stdio.h>.');
  }
  if (!/\bFILE\s*\*/.test(code) || !/\bfopen\s*\(/.test(code)) {
    diagnostics.push('Structure check: program must declare FILE *fp and call fopen().');
  }
  if (!/\bfclose\s*\(/.test(code)) {
    diagnostics.push('Resource leak check: program must close the file stream with fclose(fp).');
  }
  if (!/\breturn\s+0\s*;/.test(code)) {
    diagnostics.push("Compiler error: missing 'return 0;' at end of main().");
  }

  const payloadLines = normalizeLines(payloadText);

  if ((mode === 'w' || mode === 'a') && payloadLines.length === 0) {
    diagnostics.push(
      `Input error: enter at least one non-empty line of text before running fopen(..., "${mode}").`
    );
  }
  if (mode === 'r' && currentFileLines.length === 0) {
    diagnostics.push(
      `Runtime NULL error: fopen("${targetFile}", "r") returned NULL because ${targetFile} does not exist yet. Run Write ("w") first.`
    );
  }

  if (diagnostics.length > 0) {
    return fail(diagnostics);
  }

  let resultingLines: string[];
  let linesWritten: number;

  if (mode === 'w') {
    resultingLines = [...payloadLines];
    linesWritten = payloadLines.length;
  } else if (mode === 'a') {
    resultingLines = [...currentFileLines, ...payloadLines];
    linesWritten = payloadLines.length;
  } else {
    resultingLines = [...currentFileLines];
    linesWritten = 0;
  }

  const stats = countTextStats(resultingLines);
  const contentMatches = resultingLines.join('\n') === stats.lines.join('\n');
  const signature = `${targetFile}|${mode}|${payloadLines.join('\\n')}|${stats.lines.join('\\n')}`;

  const consoleLine =
    mode === 'r'
      ? `Read "${targetFile}" ("r"): lines=${stats.lineCount}, words=${stats.wordCount}, chars=${stats.charCount} [MATCH]`
      : `Mode "${mode}" on "${targetFile}": wrote ${linesWritten} line(s) → total lines=${stats.lineCount}, words=${stats.wordCount}, chars=${stats.charCount}`;

  return {
    ok: true,
    diagnostics: [],
    targetFile,
    mode,
    payloadLines,
    resultingLines: stats.lines,
    linesWritten,
    linesReadBack: stats.lineCount,
    wordCount: stats.wordCount,
    charCount: stats.charCount,
    contentMatches,
    signature,
    consoleLine,
  };
}

export interface TextFileReading {
  id: string;
  stepNumber: number;
  targetFile: FileTargetId;
  mode: FopenModeId;
  linesWritten: number;
  linesReadBack: number;
  wordCount: number;
  charCount: number;
  contentMatches: boolean;
  resultingLines: string[];
  signature: string;
  setup: TextFileSetup;
}

export interface TextFileValidation {
  canRecord: boolean;
  reason: string | null;
}

export function validateTextFileReading(
  powerOn: boolean,
  runResult: TextFileRunResult | null,
  readings: TextFileReading[],
  activeSetup: TextFileSetup
): TextFileValidation {
  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch the Lab Workstation power ON before logging file operations.',
    };
  }
  if (readings.length > 0 && !setupsMatch(readings[0].setup, activeSetup)) {
    return {
      canRecord: false,
      reason:
        'Active target filename differs from your recorded file log. Restore the recorded file target or clear the table first.',
    };
  }
  if (!runResult || !runResult.ok) {
    return {
      canRecord: false,
      reason: 'Compile and execute a valid fopen() operation cleanly before recording.',
    };
  }
  if (readings.some((r) => r.signature === runResult.signature)) {
    return {
      canRecord: false,
      reason:
        'Duplicate file operation (identical mode and file content already recorded). Switch mode (w / a / r) or enter new text lines.',
    };
  }
  return { canRecord: true, reason: null };
}

export interface TextFileSummary {
  recordedSetup: TextFileSetup;
  setupMismatch: boolean;
  count: number;
  modesVerified: FopenModeId[];
  totalLinesWritten: number;
  latestReading: TextFileReading | null;
  allMatched: boolean;
  unlocked: boolean;
}

export function computeTextFileSummary(
  readings: TextFileReading[],
  activeSetup: TextFileSetup
): TextFileSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !setupsMatch(recordedSetup, activeSetup);
  const modeSet = new Set<FopenModeId>(readings.map((r) => r.mode));
  const modesVerified = (['w', 'a', 'r'] as FopenModeId[]).filter((m) => modeSet.has(m));
  const totalLinesWritten = readings.reduce((acc, r) => acc + r.linesWritten, 0);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;
  const allMatched = readings.every((r) => r.contentMatches);

  return {
    recordedSetup,
    setupMismatch,
    count: readings.length,
    modesVerified,
    totalLinesWritten,
    latestReading,
    allMatched,
    unlocked: readings.length >= TEXT_FILE_MIN_READINGS,
  };
}
