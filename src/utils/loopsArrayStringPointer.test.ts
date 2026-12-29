import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_STACK_ADDR,
  LOOPS_ASP_MIN_READINGS,
  SIZEOF_INT,
  buildLoopsAspSource,
  compileAndRunLoopsAsp,
  computeLoopsAspSummary,
  formatHexAddress,
  parseArrayInput,
  validateLoopsAspReading,
  type LoopsAspReading,
} from './loopsArrayStringPointer';

test('Power OFF refuses compilation and recording', () => {
  const code = buildLoopsAspSource('for');
  const res = compileAndRunLoopsAsp({
    powerOn: false,
    code,
    loopType: 'for',
    arrayText: '12, 25, 18, 34, 21',
    stringText: 'PHYSICS',
    ptrIndex: 2,
  });
  assert.equal(res.ok, false);
  const val = validateLoopsAspReading(false, res, [], { loopType: 'for' });
  assert.equal(val.canRecord, false);
});

test('for loop computes exact sum, average, max, string length/reverse, and pointer dereference', () => {
  const code = buildLoopsAspSource('for');
  const res = compileAndRunLoopsAsp({
    powerOn: true,
    code,
    loopType: 'for',
    arrayText: '12, 25, 18, 34, 21',
    stringText: 'PHYSICS',
    ptrIndex: 2,
  });
  assert.equal(res.ok, true);
  assert.equal(res.arrayIterations, 5);
  assert.equal(res.sum, 110);
  assert.equal(res.average, 22);
  assert.equal(res.maxValue, 34);
  assert.equal(res.maxIndex, 3);
  assert.equal(res.stringLength, 7);
  assert.equal(res.reversedString, 'SCISYHP');
  assert.equal(res.ptrDerefValue, 18);
  assert.equal(res.ptrAddress, formatHexAddress(2));
  assert.equal(res.ptrAddress, `0x${(BASE_STACK_ADDR + 2 * SIZEOF_INT).toString(16)}`);
  assert.equal(res.pointerVerified, true);
});

test('while loop validates matching construct and refuses missing while keyword', () => {
  const whileCode = buildLoopsAspSource('while');
  const okRun = compileAndRunLoopsAsp({
    powerOn: true,
    code: whileCode,
    loopType: 'while',
    arrayText: '10, 20, 30, 40',
    stringText: 'VECTOR',
    ptrIndex: 3,
  });
  assert.equal(okRun.ok, true);
  assert.equal(okRun.sum, 100);
  assert.equal(okRun.average, 25);
  assert.equal(okRun.reversedString, 'ROTCEV');
  assert.equal(okRun.ptrDerefValue, 40);

  const badRun = compileAndRunLoopsAsp({
    powerOn: true,
    code: buildLoopsAspSource('for'),
    loopType: 'while',
    arrayText: '10, 20, 30, 40',
    stringText: 'VECTOR',
    ptrIndex: 0,
  });
  assert.equal(badRun.ok, false);
});

test('Array parser validates length bounds and non-integers', () => {
  assert.ok(parseArrayInput('1, 2').error !== null);
  assert.ok(parseArrayInput('1, 2, 3.5').error !== null);
  assert.equal(parseArrayInput('5 10 15 20').error, null);
  assert.deepEqual(parseArrayInput('5 10 15 20').values, [5, 10, 15, 20]);
});

test('Duplicate dataset refused, result unlocks at >= 3 runs, and stays frozen on loop switch', () => {
  const code = buildLoopsAspSource('for');
  const datasets = [
    { arr: '12, 25, 18, 34, 21', str: 'PHYSICS', k: 2 },
    { arr: '8, 14, 29, 22, 41, 16', str: 'POINTER', k: 4 },
    { arr: '45, 30, 55, 20, 40', str: 'VECTOR', k: 1 },
  ];

  const readings: LoopsAspReading[] = [];
  for (let i = 0; i < datasets.length; i++) {
    const d = datasets[i];
    const run = compileAndRunLoopsAsp({
      powerOn: true,
      code,
      loopType: 'for',
      arrayText: d.arr,
      stringText: d.str,
      ptrIndex: d.k,
    });
    assert.equal(run.ok, true);
    const val = validateLoopsAspReading(true, run, readings, { loopType: 'for' });
    assert.equal(val.canRecord, true);
    readings.push({
      id: `r-${i}`,
      loopType: 'for',
      values: run.values,
      arrayIterations: run.arrayIterations,
      sum: run.sum,
      average: run.average,
      maxValue: run.maxValue,
      maxIndex: run.maxIndex,
      stringInput: run.stringInput,
      stringLength: run.stringLength,
      reversedString: run.reversedString,
      ptrIndex: run.ptrIndex,
      ptrAddress: run.ptrAddress,
      ptrDerefValue: run.ptrDerefValue,
      pointerVerified: run.pointerVerified,
      setup: { loopType: 'for' },
    });
  }

  // Duplicate check
  const dupRun = compileAndRunLoopsAsp({
    powerOn: true,
    code,
    loopType: 'for',
    arrayText: datasets[0].arr,
    stringText: datasets[0].str,
    ptrIndex: datasets[0].k,
  });
  const dupVal = validateLoopsAspReading(true, dupRun, readings, { loopType: 'for' });
  assert.equal(dupVal.canRecord, false);

  // Unlocked at >= 3
  assert.equal(readings.length, LOOPS_ASP_MIN_READINGS);
  const sumOk = computeLoopsAspSummary(readings, { loopType: 'for' });
  assert.equal(sumOk.unlocked, true);
  assert.equal(sumOk.setupMismatch, false);

  // Switch loop construct to while -> mismatch true, Result remains unlocked & frozen to 'for'
  const sumFrozen = computeLoopsAspSummary(readings, { loopType: 'while' });
  assert.equal(sumFrozen.setupMismatch, true);
  assert.equal(sumFrozen.unlocked, true);
  assert.equal(sumFrozen.recordedSetup.loopType, 'for');
});
