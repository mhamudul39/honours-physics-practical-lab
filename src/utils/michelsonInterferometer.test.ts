import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MICHELSON_SOURCES,
  buildMichelsonReading,
  computeDisplacementForFringesUm,
  computeMichelsonLiveState,
  computeMichelsonSummary,
  validateMichelsonReading,
} from './michelsonInterferometer';

test('Michelson mirror displacement obeys 2d = N lambda with bright central fringe at integer N', () => {
  const d40 = computeDisplacementForFringesUm(40, 'hene-red');
  assert.ok(Math.abs(d40 - 12.66) < 0.01);

  const live = computeMichelsonLiveState(true, 'hene-red', d40);
  assert.equal(live.nearestFringeN, 40);
  assert.equal(live.isFringeAligned, true);
  assert.ok(live.centralIntensity > 0.98);
});

test('validateMichelsonReading refuses power OFF, small N < 10, unaligned fringe, duplicates, and source mismatch', () => {
  const d20 = computeDisplacementForFringesUm(20, 'sodium-yellow');
  const off = computeMichelsonLiveState(false, 'sodium-yellow', d20);
  assert.equal(validateMichelsonReading(off, []).ok, false);

  const tooSmall = computeMichelsonLiveState(true, 'sodium-yellow', 1.47);
  assert.equal(validateMichelsonReading(tooSmall, []).ok, false);

  const darkHalf = computeMichelsonLiveState(true, 'sodium-yellow', d20 + 0.147);
  assert.equal(validateMichelsonReading(darkHalf, []).ok, false);

  const on20 = computeMichelsonLiveState(true, 'sodium-yellow', d20);
  assert.equal(validateMichelsonReading(on20, []).ok, true);
  const r1 = buildMichelsonReading(on20)!;
  assert.equal(validateMichelsonReading(on20, [r1]).ok, false);

  const otherSrc = computeMichelsonLiveState(
    true,
    'mercury-green',
    computeDisplacementForFringesUm(40, 'mercury-green')
  );
  assert.equal(validateMichelsonReading(otherSrc, [r1]).ok, false);
});

test('computeMichelsonSummary locks below 3 displacements, recovers lambda = 2 * slope, and gates on source change without hiding readings', () => {
  const readings = [20, 40, 60, 80].map((N) => {
    const d = computeDisplacementForFringesUm(N, 'hene-red');
    const live = computeMichelsonLiveState(true, 'hene-red', d);
    return buildMichelsonReading(live)!;
  });

  const locked = computeMichelsonSummary(readings.slice(0, 2), 'hene-red');
  assert.equal(locked.isUnlocked, false);
  assert.equal(locked.lambdaSlopeNm, null);

  const unlocked = computeMichelsonSummary(readings, 'hene-red');
  assert.equal(unlocked.isUnlocked, true);
  assert.equal(unlocked.totalReadings, 4);
  assert.ok(unlocked.lambdaSlopeNm !== null);
  assert.ok(
    Math.abs(unlocked.lambdaSlopeNm - MICHELSON_SOURCES['hene-red'].wavelengthNm) < 0.8,
    `Expected ~632.8 nm, got ${unlocked.lambdaSlopeNm}`
  );
  assert.ok(unlocked.percentError !== null && unlocked.percentError < 0.2);

  const mismatch = computeMichelsonSummary(readings, 'sodium-yellow');
  assert.equal(mismatch.hasSetupMismatch, true);
  assert.equal(mismatch.isUnlocked, true);
  assert.equal(mismatch.recordedSourceId, 'hene-red');
  assert.equal(mismatch.lambdaSlopeNm, unlocked.lambdaSlopeNm);
  assert.equal(mismatch.totalReadings, 4);
});
