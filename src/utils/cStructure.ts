export type StructSortModeId = 'avg-desc' | 'roll-asc';

export interface StructSortModeSpec {
  id: StructSortModeId;
  title: string;
  fileName: string;
  ruleLabel: string;
  accentHex: string;
}

export const STRUCT_SORT_MODES: Record<StructSortModeId, StructSortModeSpec> = {
  'avg-desc': {
    id: 'avg-desc',
    title: 'Sort by Average Marks (Descending)',
    fileName: 'student_struct_merit.c',
    ruleLabel: 'if (s[j].avg < s[j+1].avg) swap(s[j], s[j+1])',
    accentHex: '#38bdf8',
  },
  'roll-asc': {
    id: 'roll-asc',
    title: 'Sort by Roll Number (Ascending)',
    fileName: 'student_struct_roll.c',
    ruleLabel: 'if (s[j].roll > s[j+1].roll) swap(s[j], s[j+1])',
    accentHex: '#f59e0b',
  },
};

export const STRUCT_SORT_MODE_LIST: StructSortModeSpec[] = [
  STRUCT_SORT_MODES['avg-desc'],
  STRUCT_SORT_MODES['roll-asc'],
];

export const C_STRUCT_MIN_READINGS = 3;
export const SIZEOF_STUDENT_STRUCT = 60; // char[32] + 4*int(16) + double(8) + char[4]

export interface StudentPreset {
  id: string;
  label: string;
  name: string;
  roll: number;
  m1: number;
  m2: number;
  m3: number;
}

export const STUDENT_PRESETS: StudentPreset[] = [
  { id: 'stu-1', label: 'Roll 101 · Arif', name: 'Arif', roll: 101, m1: 86, m2: 82, m3: 88 },
  { id: 'stu-2', label: 'Roll 102 · Nadia', name: 'Nadia', roll: 102, m1: 74, m2: 78, m3: 73 },
  { id: 'stu-3', label: 'Roll 103 · Tariq', name: 'Tariq', roll: 103, m1: 62, m2: 65, m3: 68 },
  { id: 'stu-4', label: 'Roll 104 · Maya', name: 'Maya', roll: 104, m1: 91, m2: 94, m3: 89 },
  { id: 'stu-5', label: 'Roll 105 · Rafi', name: 'Rafi', roll: 105, m1: 52, m2: 55, m3: 49 },
];

export interface CStructSetup {
  sortMode: StructSortModeId;
}

export function setupsMatch(a: CStructSetup, b: CStructSetup): boolean {
  return a.sortMode === b.sortMode;
}

export function gradeFromAverage(avg: number): { letter: string; gpa: number } {
  if (avg >= 80) return { letter: 'A+', gpa: 4.0 };
  if (avg >= 70) return { letter: 'A', gpa: 3.5 };
  if (avg >= 60) return { letter: 'B', gpa: 3.0 };
  if (avg >= 50) return { letter: 'C', gpa: 2.5 };
  if (avg >= 40) return { letter: 'D', gpa: 2.0 };
  return { letter: 'F', gpa: 0.0 };
}

export function buildCStructSource(sortMode: StructSortModeId): string {
  const compareCondition =
    sortMode === 'avg-desc' ? 's[j].avg < s[j + 1].avg' : 's[j].roll > s[j + 1].roll';
  const sortComment =
    sortMode === 'avg-desc'
      ? 'Sort array of structures by average (descending)'
      : 'Sort array of structures by roll number (ascending)';

  return `#include <stdio.h>
#include <string.h>

struct Student {
    char name[32];
    int roll;
    int m1, m2, m3;
    int total;
    double avg;
    char grade[4];
};

void assignGrade(struct Student *st) {
    st->total = st->m1 + st->m2 + st->m3;
    st->avg = st->total / 3.0;
    if (st->avg >= 80.0)      strcpy(st->grade, "A+");
    else if (st->avg >= 70.0) strcpy(st->grade, "A");
    else if (st->avg >= 60.0) strcpy(st->grade, "B");
    else if (st->avg >= 50.0) strcpy(st->grade, "C");
    else if (st->avg >= 40.0) strcpy(st->grade, "D");
    else                      strcpy(st->grade, "F");
}

int main(void) {
    struct Student s[20];
    int n;
    /* ${sortComment} */
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (${compareCondition}) {
                struct Student tmp = s[j];
                s[j] = s[j + 1];
                s[j + 1] = tmp;
            }
        }
    }
    return 0;
}`;
}

export interface CStructRunResult {
  ok: boolean;
  diagnostics: string[];
  name: string;
  roll: number;
  m1: number;
  m2: number;
  m3: number;
  total: number;
  average: number;
  grade: string;
  gpa: number;
  consoleLine: string;
}

export function compileAndEvaluateStudent(params: {
  powerOn: boolean;
  code: string;
  name: string;
  roll: number;
  m1: number;
  m2: number;
  m3: number;
}): CStructRunResult {
  const { powerOn, code, name, roll, m1, m2, m3 } = params;
  const diagnostics: string[] = [];

  const fail = (diags: string[]): CStructRunResult => ({
    ok: false,
    diagnostics: diags,
    name: '',
    roll: 0,
    m1: 0,
    m2: 0,
    m3: 0,
    total: 0,
    average: 0,
    grade: '—',
    gpa: 0,
    consoleLine: '',
  });

  if (!powerOn) {
    return fail([
      'Workstation power is OFF. Switch power ON before compiling and evaluating struct Student.',
    ]);
  }

  if (!/#\s*include\s*<\s*stdio\.h\s*>/.test(code)) {
    diagnostics.push('Preprocessor error: missing #include <stdio.h>.');
  }
  if (!/\bstruct\s+Student\b/.test(code)) {
    diagnostics.push("Structure check: program must define 'struct Student'.");
  }
  if (!/\breturn\s+0\s*;/.test(code)) {
    diagnostics.push("Compiler error: missing 'return 0;' at end of main().");
  }

  const trimmedName = name.trim();
  if (trimmedName.length < 1 || trimmedName.length > 24) {
    diagnostics.push('Field error: enter a student name between 1 and 24 characters.');
  } else if (!/^[A-Za-z0-9 .-]+$/.test(trimmedName)) {
    diagnostics.push('Field error: use ASCII letters, digits, spaces, dots, or hyphens for name.');
  }

  if (!Number.isInteger(roll) || roll < 1 || roll > 9999) {
    diagnostics.push('Field error: Roll number must be an integer between 1 and 9999.');
  }

  const marks = [
    { label: 'Physics (m1)', val: m1 },
    { label: 'Maths (m2)', val: m2 },
    { label: 'Lab (m3)', val: m3 },
  ];
  for (const mk of marks) {
    if (!Number.isInteger(mk.val) || mk.val < 0 || mk.val > 100) {
      diagnostics.push(`Field error: ${mk.label} must be an integer between 0 and 100.`);
    }
  }

  if (diagnostics.length > 0) {
    return fail(diagnostics);
  }

  const total = m1 + m2 + m3;
  const average = total / 3;
  const { letter, gpa } = gradeFromAverage(average);
  const consoleLine = `struct Student { roll=${roll}, name="${trimmedName}", total=${total}, avg=${average.toFixed(2)}, grade="${letter}" }`;

  return {
    ok: true,
    diagnostics: [],
    name: trimmedName,
    roll,
    m1,
    m2,
    m3,
    total,
    average,
    grade: letter,
    gpa,
    consoleLine,
  };
}

export interface StudentStructReading {
  id: string;
  name: string;
  roll: number;
  m1: number;
  m2: number;
  m3: number;
  total: number;
  average: number;
  grade: string;
  gpa: number;
  setup: CStructSetup;
}

export interface CStructValidation {
  canRecord: boolean;
  reason: string | null;
}

export function validateStudentReading(
  powerOn: boolean,
  runResult: CStructRunResult | null,
  readings: StudentStructReading[],
  activeSetup: CStructSetup
): CStructValidation {
  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch the Lab Workstation power ON before adding student records.',
    };
  }
  if (readings.length > 0 && !setupsMatch(readings[0].setup, activeSetup)) {
    return {
      canRecord: false,
      reason:
        'Active sort order differs from your recorded array of structures. Restore the recorded sort setup or clear the table first.',
    };
  }
  if (!runResult || !runResult.ok) {
    return {
      canRecord: false,
      reason: 'Compile and evaluate the student record cleanly before inserting into struct Student[].',
    };
  }
  if (readings.some((r) => r.roll === runResult.roll)) {
    return {
      canRecord: false,
      reason: `Duplicate roll number (Roll ${runResult.roll}). Each struct Student entry requires a unique roll number.`,
    };
  }
  return { canRecord: true, reason: null };
}

export interface CStructSummary {
  recordedSetup: CStructSetup;
  setupMismatch: boolean;
  count: number;
  sortedReadings: StudentStructReading[];
  classAverage: number;
  topStudent: StudentStructReading | null;
  totalBytes: number;
  unlocked: boolean;
}

export function computeCStructSummary(
  readings: StudentStructReading[],
  activeSetup: CStructSetup
): CStructSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !setupsMatch(recordedSetup, activeSetup);

  const sortedReadings = [...readings].sort((a, b) => {
    if (recordedSetup.sortMode === 'avg-desc') {
      if (Math.abs(b.average - a.average) > 1e-6) return b.average - a.average;
      return a.roll - b.roll;
    }
    return a.roll - b.roll;
  });

  const classAverage =
    readings.length > 0
      ? readings.reduce((acc, r) => acc + r.average, 0) / readings.length
      : 0;

  let topStudent: StudentStructReading | null = null;
  for (const r of sortedReadings) {
    if (!topStudent || r.average > topStudent.average) {
      topStudent = r;
    }
  }

  return {
    recordedSetup,
    setupMismatch,
    count: readings.length,
    sortedReadings,
    classAverage,
    topStudent,
    totalBytes: readings.length * SIZEOF_STUDENT_STRUCT,
    unlocked: readings.length >= C_STRUCT_MIN_READINGS,
  };
}
