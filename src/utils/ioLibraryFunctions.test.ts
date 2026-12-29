import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCSourceTemplate,
  compileAndRunIoProgram,
  computeIoSummary,
  validateIoReading,
  type IoReading,
  type IoSetup,
} from './ioLibraryFunctions';

test('Workstation starts OFF and refuses compile/run and recording', () => {
  const code = buildCSourceTemplate('sqrt', '%.4f');
  const res = compileAndRunIoProgram({
    powerOn: false,
    code,
    fnId: 'sqrt',
    primaryInput: 3,
    secondaryB: 4,
    formatSpec: '%.4f',
    linkMathFlag: true,
  });
  assert.equal(res.ok, false);
  const val = validateIoReading(false, res, 3, [], { fnId: 'sqrt', secondaryB: 4 });
  assert.equal(val.canRecord, false);
  assert.match(val.reason ?? '', /power ON/i);
});

test('Evaluates hypotenuse sqrt(a^2+b^2), circle area pi*r^2, sin(deg), and log(x) accurately', () => {
  // 1. Hypotenuse 3-4-5
  const rSqrt = compileAndRunIoProgram({
    powerOn: true,
    code: buildCSourceTemplate('sqrt', '%.4f'),
    fnId: 'sqrt',
    primaryInput: 3,
    secondaryB: 4,
    formatSpec: '%.4f',
    linkMathFlag: true,
  });
  assert.equal(rSqrt.ok, true);
  assert.equal(rSqrt.formattedOutput, '5.0000');
  assert.equal(rSqrt.roundingErrorPct, 0);

  // 2. Circle area r = 5 -> 25 * pi = 78.539816...
  const rPow = compileAndRunIoProgram({
    powerOn: true,
    code: buildCSourceTemplate('pow', '%.4f'),
    fnId: 'pow',
    primaryInput: 5,
    secondaryB: 0,
    formatSpec: '%.4f',
    linkMathFlag: true,
  });
  assert.equal(rPow.ok, true);
  assert.equal(rPow.formattedOutput, '78.5398');
  assert.ok(rPow.roundingErrorPct < 0.001);

  // 3. Sine 30 deg -> 0.5000
  const rSin = compileAndRunIoProgram({
    powerOn: true,
    code: buildCSourceTemplate('sin', '%.4f'),
    fnId: 'sin',
    primaryInput: 30,
    secondaryB: 0,
    formatSpec: '%.4f',
    linkMathFlag: true,
  });
  assert.equal(rSin.ok, true);
  assert.equal(rSin.formattedOutput, '0.5000');

  // 4. Natural log domain check and value
  const rLogBad = compileAndRunIoProgram({
    powerOn: true,
    code: buildCSourceTemplate('log', '%.4f'),
    fnId: 'log',
    primaryInput: 0,
    secondaryB: 0,
    formatSpec: '%.4f',
    linkMathFlag: true,
  });
  assert.equal(rLogBad.ok, false);
  assert.match(rLogBad.diagnostics[0], /Domain error/i);

  const rLogGood = compileAndRunIoProgram({
    powerOn: true,
    code: buildCSourceTemplate('log', '%.4f'),
    fnId: 'log',
    primaryInput: Math.E,
    secondaryB: 0,
    formatSpec: '%.4f',
    linkMathFlag: true,
  });
  assert.equal(rLogGood.ok, true);
  assert.equal(rLogGood.formattedOutput, '1.0000');
});

test('Missing -lm flag produces linker error, duplicates refused, and setup switch freezes recorded result', () => {
  const missingLm = compileAndRunIoProgram({
    powerOn: true,
    code: buildCSourceTemplate('pow', '%.4f'),
    fnId: 'pow',
    primaryInput: 3,
    secondaryB: 0,
    formatSpec: '%.4f',
    linkMathFlag: false,
  });
  assert.equal(missingLm.ok, false);
  assert.match(missingLm.diagnostics[0], /-lm/);

  const setup: IoSetup = { fnId: 'sqrt', secondaryB: 4 };
  const code = buildCSourceTemplate('sqrt', '%.4f');
  const readings: IoReading[] = [3, 4, 6].map((a, idx) => {
    const run = compileAndRunIoProgram({
      powerOn: true,
      code,
      fnId: 'sqrt',
      primaryInput: a,
      secondaryB: 4,
      formatSpec: '%.4f',
      linkMathFlag: true,
    });
    return {
      id: `io-${idx}`,
      fnId: 'sqrt',
      primaryInput: a,
      secondaryB: 4,
      inputDisplay: `a=${a}, b=4`,
      scanfSpec: '%lf %lf',
      printfSpec: '%.4f',
      formattedOutput: run.formattedOutput,
      displayedNumericValue: run.displayedNumericValue ?? 0,
      exactOutput: run.exactOutput ?? 0,
      roundingErrorPct: run.roundingErrorPct,
      consoleLine: run.consoleLine,
      setup,
    };
  });

  // Duplicate refused
  const dupRun = compileAndRunIoProgram({
    powerOn: true,
    code,
    fnId: 'sqrt',
    primaryInput: 4,
    secondaryB: 4,
    formatSpec: '%.4f',
    linkMathFlag: true,
  });
  const dupCheck = validateIoReading(true, dupRun, 4, readings, setup);
  assert.equal(dupCheck.canRecord, false);
  assert.match(dupCheck.reason ?? '', /Duplicate/i);

  // Switch function to pow -> result stays unlocked and frozen to recorded sqrt setup
  const summary = computeIoSummary(readings, { fnId: 'pow', secondaryB: 0 });
  assert.equal(summary.unlocked, true);
  assert.equal(summary.setupMismatch, true);
  assert.equal(summary.recordedSetup.fnId, 'sqrt');
  assert.equal(summary.count, 3);
  assert.ok(summary.meanRoundingErrorPct < 0.01);
});
