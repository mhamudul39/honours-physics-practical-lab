import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROG_TASKS,
  applySingleDiagnosticFix,
  compileCSource,
  computeProgSummary,
  runCompiledCSource,
  validateProgReading,
  type ProgReading,
  type ProgSetup,
} from './programmingEnvironment';

const DEFAULT_SETUP: ProgSetup = { standardId: 'c11' };

test('Workstation starts OFF and refuses recording before power ON and execution', () => {
  const res = validateProgReading(false, 'hello-world', null, null, [], DEFAULT_SETUP);
  assert.equal(res.canRecord, false);
  assert.match(res.reason ?? '', /power ON/i);
});

test('Starter buggy C programs produce exact preprocessor, compiler, and linker errors and fix cleanly', () => {
  const helloBug = compileCSource(PROG_TASKS['hello-world'].starterBuggyCode, 'c11');
  assert.equal(helloBug.success, false);
  assert.ok(helloBug.diagnostics.some((d) => d.stage === 'Preprocessor'));
  assert.ok(helloBug.diagnostics.some((d) => d.stage === 'Compiler'));

  // Apply fixes one by one until clean
  let src = PROG_TASKS['hello-world'].starterBuggyCode;
  for (let i = 0; i < 4; i++) {
    const check = compileCSource(src, 'c11');
    if (check.success) break;
    src = applySingleDiagnosticFix(src, PROG_TASKS['hello-world'], 'c11').nextSource;
  }
  const helloClean = compileCSource(src, 'c11');
  assert.equal(helloClean.success, true);
  assert.equal(helloClean.stagesPassed, 3);

  const run = runCompiledCSource(src, PROG_TASKS['hello-world']);
  assert.equal(run.executed, true);
  assert.equal(run.exitCode, 0);
  assert.equal(run.stdout, 'Hello, Honours Physics Lab!');
  assert.equal(run.outputMatched, true);

  // Check linker error detection on add-two (prinf typo)
  const addBug = compileCSource(PROG_TASKS['add-two'].starterBuggyCode, 'c11');
  assert.equal(addBug.success, false);
  assert.ok(addBug.diagnostics.some((d) => d.stage === 'Linker'));
});

test('All 4 clean C programs evaluate exact expected arithmetic outputs', () => {
  for (const task of Object.values(PROG_TASKS)) {
    const compiled = compileCSource(task.cleanCode, 'c11');
    assert.equal(compiled.success, true, `Clean code should compile for ${task.id}`);
    const ran = runCompiledCSource(task.cleanCode, task);
    assert.equal(ran.outputMatched, true, `Output should match for ${task.id}`);
    assert.equal(ran.stdout, task.expectedOutput);
  }
});

test('Refuses duplicate task, unlocks at 3 distinct tasks, and keeps result visible and frozen on compiler standard change', () => {
  const readings: ProgReading[] = (['hello-world', 'add-two', 'rect-area'] as const).map((id, i) => {
    const task = PROG_TASKS[id];
    const run = runCompiledCSource(task.cleanCode, task);
    return {
      id: `r-${i}`,
      taskId: id,
      taskTitle: task.shortTitle,
      fileName: task.fileName,
      errorsFound: 2,
      errorsFixed: 2,
      compileAttempts: 2,
      consoleOutput: run.stdout,
      outputMatched: run.outputMatched,
      pipelineStagesCompleted: 4,
      setup: DEFAULT_SETUP,
    };
  });

  // Duplicate refused
  const compiled = compileCSource(PROG_TASKS['add-two'].cleanCode, 'c11');
  const ran = runCompiledCSource(PROG_TASKS['add-two'].cleanCode, PROG_TASKS['add-two']);
  const dup = validateProgReading(true, 'add-two', compiled, ran, readings, DEFAULT_SETUP);
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /Duplicate/i);

  // Result unlocked and stays unlocked/frozen when switching to c89
  const switchedSummary = computeProgSummary(readings, { standardId: 'c89' });
  assert.equal(switchedSummary.unlocked, true);
  assert.equal(switchedSummary.setupMismatch, true);
  assert.equal(switchedSummary.recordedSetup.standardId, 'c11');
  assert.equal(switchedSummary.matchPercent, 100);
  assert.equal(switchedSummary.discrepancyPercent, 0);
  assert.equal(switchedSummary.helloWorldDone, true);
  assert.equal(switchedSummary.arithmeticDone, true);
});
