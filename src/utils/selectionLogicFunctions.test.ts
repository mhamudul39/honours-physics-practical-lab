import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSelectionSource,
  compileAndRunSelection,
  computeSelectionSummary,
  validateSelectionReading,
  type SelectionReading,
  type SelectionSetup,
} from './selectionLogicFunctions';

test('Workstation starts OFF and refuses run and recording', () => {
  const setup: SelectionSetup = { modeId: 'grade', paramB: 0, paramC: 0 };
  const run = compileAndRunSelection({
    powerOn: false,
    code: buildSelectionSource('grade'),
    setup,
    primaryInput: 85,
  });
  assert.equal(run.ok, false);
  const val = validateSelectionReading(false, run, 85, [], setup);
  assert.equal(val.canRecord, false);
  assert.match(val.reason ?? '', /power ON/i);
});

test('Grade switch/if-else, maxOfThree, and factorial return exact branches and values', () => {
  const gA = compileAndRunSelection({
    powerOn: true,
    code: buildSelectionSource('grade'),
    setup: { modeId: 'grade', paramB: 0, paramC: 0 },
    primaryInput: 85,
  });
  assert.equal(gA.ok, true);
  assert.equal(gA.returnValue, 4.0);
  assert.equal(gA.branchKey, 'tier-1');

  const gF = compileAndRunSelection({
    powerOn: true,
    code: buildSelectionSource('grade'),
    setup: { modeId: 'grade', paramB: 0, paramC: 0 },
    primaryInput: 32,
  });
  assert.equal(gF.ok, true);
  assert.equal(gF.returnValue, 0.0);
  assert.equal(gF.branchKey, 'tier-0');

  const mMax = compileAndRunSelection({
    powerOn: true,
    code: buildSelectionSource('max3'),
    setup: { modeId: 'max3', paramB: 25, paramC: 40 },
    primaryInput: 60,
  });
  assert.equal(mMax.ok, true);
  assert.equal(mMax.returnValue, 60);
  assert.equal(mMax.branchKey, 'branch-a');

  const f0 = compileAndRunSelection({
    powerOn: true,
    code: buildSelectionSource('factorial'),
    setup: { modeId: 'factorial', paramB: 0, paramC: 0 },
    primaryInput: 0,
  });
  assert.equal(f0.ok, true);
  assert.equal(f0.returnValue, 1);
  assert.equal(f0.branchKey, 'base-case');

  const f5 = compileAndRunSelection({
    powerOn: true,
    code: buildSelectionSource('factorial'),
    setup: { modeId: 'factorial', paramB: 0, paramC: 0 },
    primaryInput: 5,
  });
  assert.equal(f5.ok, true);
  assert.equal(f5.returnValue, 120);
  assert.equal(f5.branchKey, 'loop-branch');
});

test('Refuses duplicate case, unlocks at 3 cases, and freezes result on mode switch', () => {
  const setup: SelectionSetup = { modeId: 'grade', paramB: 0, paramC: 0 };
  const code = buildSelectionSource('grade');
  const readings: SelectionReading[] = [92, 68, 32].map((m, idx) => {
    const r = compileAndRunSelection({ powerOn: true, code, setup, primaryInput: m });
    return {
      id: `s-${idx}`,
      modeId: 'grade',
      primaryInput: m,
      inputDisplay: `m = ${m}`,
      branchKey: r.branchKey,
      branchLabel: r.branchLabel,
      functionCall: `gradePoint(${m})`,
      returnValue: r.returnValue ?? 0,
      returnDisplay: r.returnDisplay,
      errorPct: r.errorPct,
      setup,
    };
  });

  const dupRun = compileAndRunSelection({ powerOn: true, code, setup, primaryInput: 68 });
  const dup = validateSelectionReading(true, dupRun, 68, readings, setup);
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /Duplicate/i);

  const summary = computeSelectionSummary(readings, { modeId: 'factorial', paramB: 0, paramC: 0 });
  assert.equal(summary.unlocked, true);
  assert.equal(summary.setupMismatch, true);
  assert.equal(summary.recordedSetup.modeId, 'grade');
  assert.equal(summary.distinctBranches, 3);
  assert.equal(summary.meanErrorPct, 0);
});

test('Grade C source code assigns "A+" for 80+ and matches all 6 grade tiers', () => {
  const code = buildSelectionSource('grade');
  assert.match(code, /\*letter = "A\+"/);
  assert.match(code, /\*letter = "A"/);
  assert.match(code, /printf\("Grade = %s, GPA = %\.2f\\n", g, gpa\)/);

  const cases: Array<[number, string, string]> = [
    [92, 'A+ (4.00)', 'Grade = A+, GPA = 4.00'],
    [74, 'A (3.50)', 'Grade = A, GPA = 3.50'],
    [65, 'B (3.00)', 'Grade = B, GPA = 3.00'],
    [52, 'C (2.50)', 'Grade = C, GPA = 2.50'],
    [41, 'D (2.00)', 'Grade = D, GPA = 2.00'],
    [32, 'F (0.00)', 'Grade = F, GPA = 0.00'],
  ];

  const setup: SelectionSetup = { modeId: 'grade', paramB: 0, paramC: 0 };
  for (const [marks, expectedDisplay, expectedConsole] of cases) {
    const res = compileAndRunSelection({ powerOn: true, code, setup, primaryInput: marks });
    assert.equal(res.ok, true);
    assert.equal(res.returnDisplay, expectedDisplay);
    assert.equal(res.consoleLine, expectedConsole);
  }
});
