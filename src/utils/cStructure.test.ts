import test from 'node:test';
import assert from 'node:assert/strict';
import {
  C_STRUCT_MIN_READINGS,
  SIZEOF_STUDENT_STRUCT,
  buildCStructSource,
  compileAndEvaluateStudent,
  computeCStructSummary,
  gradeFromAverage,
  validateStudentReading,
  type StudentStructReading,
} from './cStructure';

test('Power OFF refuses compilation and insertion', () => {
  const code = buildCStructSource('avg-desc');
  const res = compileAndEvaluateStudent({
    powerOn: false,
    code,
    name: 'Arif',
    roll: 101,
    m1: 86,
    m2: 82,
    m3: 88,
  });
  assert.equal(res.ok, false);
  const val = validateStudentReading(false, res, [], { sortMode: 'avg-desc' });
  assert.equal(val.canRecord, false);
});

test('Computes exact total, average, and grade boundaries for struct Student', () => {
  const code = buildCStructSource('avg-desc');
  const res = compileAndEvaluateStudent({
    powerOn: true,
    code,
    name: 'Arif',
    roll: 101,
    m1: 86,
    m2: 82,
    m3: 88,
  });
  assert.equal(res.ok, true);
  assert.equal(res.total, 256);
  assert.ok(Math.abs(res.average - 256 / 3) < 1e-9);
  assert.equal(res.grade, 'A+');
  assert.equal(res.gpa, 4.0);

  assert.equal(gradeFromAverage(79.9).letter, 'A');
  assert.equal(gradeFromAverage(65).letter, 'B');
  assert.equal(gradeFromAverage(50).letter, 'C');
  assert.equal(gradeFromAverage(42).letter, 'D');
  assert.equal(gradeFromAverage(39.9).letter, 'F');
});

test('Duplicate roll refused, sorting verified, unlocks at >= 3 records, and freezes on sort switch', () => {
  const code = buildCStructSource('avg-desc');
  const inputs = [
    { name: 'Tariq', roll: 103, m1: 62, m2: 65, m3: 68 },
    { name: 'Maya', roll: 104, m1: 91, m2: 94, m3: 89 },
    { name: 'Nadia', roll: 102, m1: 74, m2: 78, m3: 73 },
  ];

  const readings: StudentStructReading[] = [];
  for (let i = 0; i < inputs.length; i++) {
    const s = inputs[i];
    const run = compileAndEvaluateStudent({ powerOn: true, code, ...s });
    assert.equal(run.ok, true);
    const val = validateStudentReading(true, run, readings, { sortMode: 'avg-desc' });
    assert.equal(val.canRecord, true);
    readings.push({
      id: `s-${i}`,
      name: run.name,
      roll: run.roll,
      m1: run.m1,
      m2: run.m2,
      m3: run.m3,
      total: run.total,
      average: run.average,
      grade: run.grade,
      gpa: run.gpa,
      setup: { sortMode: 'avg-desc' },
    });
  }

  // Duplicate roll 104 refused
  const dupRun = compileAndEvaluateStudent({
    powerOn: true,
    code,
    name: 'Duplicate',
    roll: 104,
    m1: 50,
    m2: 50,
    m3: 50,
  });
  const dupVal = validateStudentReading(true, dupRun, readings, { sortMode: 'avg-desc' });
  assert.equal(dupVal.canRecord, false);

  assert.equal(readings.length, C_STRUCT_MIN_READINGS);
  const summary = computeCStructSummary(readings, { sortMode: 'avg-desc' });
  assert.equal(summary.unlocked, true);
  assert.equal(summary.setupMismatch, false);
  assert.equal(summary.sortedReadings[0].name, 'Maya');
  assert.equal(summary.sortedReadings[1].name, 'Nadia');
  assert.equal(summary.sortedReadings[2].name, 'Tariq');
  assert.equal(summary.topStudent?.name, 'Maya');
  assert.equal(summary.totalBytes, 3 * SIZEOF_STUDENT_STRUCT);

  // Switch active sort mode -> mismatch true, Result stays unlocked & frozen in avg-desc
  const frozen = computeCStructSummary(readings, { sortMode: 'roll-asc' });
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.unlocked, true);
  assert.equal(frozen.recordedSetup.sortMode, 'avg-desc');
  assert.equal(frozen.sortedReadings[0].name, 'Maya');
});
