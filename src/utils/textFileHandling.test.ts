import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TEXT_FILE_MIN_READINGS,
  buildTextFileSource,
  compileAndRunTextFile,
  computeTextFileSummary,
  countTextStats,
  validateTextFileReading,
  type TextFileReading,
} from './textFileHandling';

test('Power OFF and reading a non-existent file are cleanly refused', () => {
  const offRun = compileAndRunTextFile({
    powerOn: false,
    code: buildTextFileSource('lab_data.txt', 'w'),
    targetFile: 'lab_data.txt',
    mode: 'w',
    payloadText: 'Hello lab',
    currentFileLines: [],
  });
  assert.equal(offRun.ok, false);

  const nullRead = compileAndRunTextFile({
    powerOn: true,
    code: buildTextFileSource('lab_data.txt', 'r'),
    targetFile: 'lab_data.txt',
    mode: 'r',
    payloadText: '',
    currentFileLines: [],
  });
  assert.equal(nullRead.ok, false);
  assert.match(nullRead.diagnostics[0], /NULL/);
});

test('Write -> Append -> Read sequence tracks exact line, word, and character counts', () => {
  const wRun = compileAndRunTextFile({
    powerOn: true,
    code: buildTextFileSource('lab_data.txt', 'w'),
    targetFile: 'lab_data.txt',
    mode: 'w',
    payloadText: 'Alpha Beta\nGamma Delta Epsilon',
    currentFileLines: [],
  });
  assert.equal(wRun.ok, true);
  assert.equal(wRun.linesWritten, 2);
  assert.equal(wRun.linesReadBack, 2);
  assert.equal(wRun.wordCount, 5);
  assert.equal(wRun.charCount, countTextStats(wRun.resultingLines).charCount);
  assert.equal(wRun.contentMatches, true);

  const aRun = compileAndRunTextFile({
    powerOn: true,
    code: buildTextFileSource('lab_data.txt', 'a'),
    targetFile: 'lab_data.txt',
    mode: 'a',
    payloadText: 'Zeta Eta',
    currentFileLines: wRun.resultingLines,
  });
  assert.equal(aRun.ok, true);
  assert.equal(aRun.linesWritten, 1);
  assert.equal(aRun.linesReadBack, 3);
  assert.equal(aRun.wordCount, 7);

  const rRun = compileAndRunTextFile({
    powerOn: true,
    code: buildTextFileSource('lab_data.txt', 'r'),
    targetFile: 'lab_data.txt',
    mode: 'r',
    payloadText: '',
    currentFileLines: aRun.resultingLines,
  });
  assert.equal(rRun.ok, true);
  assert.equal(rRun.linesWritten, 0);
  assert.equal(rRun.linesReadBack, 3);
  assert.equal(rRun.wordCount, 7);
  assert.equal(rRun.contentMatches, true);
});

test('Duplicate operation refused, unlocks at >= 3 operations, and freezes Result on file target switch', () => {
  const readings: TextFileReading[] = [];
  let fileLines: string[] = [];

  const steps: Array<{ mode: 'w' | 'a' | 'r'; payload: string }> = [
    { mode: 'w', payload: 'Line one text' },
    { mode: 'a', payload: 'Line two appended' },
    { mode: 'r', payload: '' },
  ];

  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    const res = compileAndRunTextFile({
      powerOn: true,
      code: buildTextFileSource('lab_data.txt', st.mode),
      targetFile: 'lab_data.txt',
      mode: st.mode,
      payloadText: st.payload,
      currentFileLines: fileLines,
    });
    assert.equal(res.ok, true);
    const val = validateTextFileReading(true, res, readings, { targetFile: 'lab_data.txt' });
    assert.equal(val.canRecord, true);
    fileLines = res.resultingLines;
    readings.push({
      id: `op-${i}`,
      stepNumber: i + 1,
      targetFile: 'lab_data.txt',
      mode: st.mode,
      linesWritten: res.linesWritten,
      linesReadBack: res.linesReadBack,
      wordCount: res.wordCount,
      charCount: res.charCount,
      contentMatches: res.contentMatches,
      resultingLines: res.resultingLines,
      signature: res.signature,
      setup: { targetFile: 'lab_data.txt' },
    });
  }

  // Duplicate consecutive read refused
  const dupRead = compileAndRunTextFile({
    powerOn: true,
    code: buildTextFileSource('lab_data.txt', 'r'),
    targetFile: 'lab_data.txt',
    mode: 'r',
    payloadText: '',
    currentFileLines: fileLines,
  });
  const dupVal = validateTextFileReading(true, dupRead, readings, { targetFile: 'lab_data.txt' });
  assert.equal(dupVal.canRecord, false);

  assert.equal(readings.length, TEXT_FILE_MIN_READINGS);
  const summary = computeTextFileSummary(readings, { targetFile: 'lab_data.txt' });
  assert.equal(summary.unlocked, true);
  assert.equal(summary.setupMismatch, false);
  assert.deepEqual(summary.modesVerified, ['w', 'a', 'r']);

  // Switch active file target -> mismatch true, Result stays unlocked & frozen to lab_data.txt
  const frozen = computeTextFileSummary(readings, { targetFile: 'experiment_log.txt' });
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.unlocked, true);
  assert.equal(frozen.recordedSetup.targetFile, 'lab_data.txt');
});
