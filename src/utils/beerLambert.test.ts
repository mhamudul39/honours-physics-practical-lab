import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BeerLambertReading,
  SOLUTIONS,
  computeBeerLambertLiveState,
  computeBeerLambertSummary,
  computeOpticalResponse,
  createBeerLambertReading,
  makeBeerLambertSetupSignature,
  validateBeerLambertReading,
} from './beerLambert';

test('Beer-Lambert law satisfies A = εcl and A = -log10(T)', () => {
  const r = computeOpticalResponse('kmno4', 525, 1.0, 0.2);
  assert.ok(Math.abs(r.absorbance - 0.48) < 1e-6);
  assert.ok(Math.abs(-Math.log10(r.transmittanceFrac) - r.absorbance) < 1e-9);
});

test('spectrophotometer starts Power OFF, hides T% and A, and refuses recording', () => {
  const off = computeBeerLambertLiveState({
    powerOn: false,
    solutionId: 'kmno4',
    pathLengthCm: 1.0,
    wavelengthNm: 525,
    sampleMode: 'standard',
    concMm: 0.1,
  });
  assert.equal(off.transmittancePct, null);
  assert.equal(off.absorbance, null);
  const val = validateBeerLambertReading(off, []);
  assert.equal(val.ok, false);
  assert.match(val.reason ?? '', /on/i);
});

test('calibration curve recovers exact molar absorptivity ε and unknown concentration c_x, refuses duplicates, and freezes on setup change', () => {
  const sig = makeBeerLambertSetupSignature('kmno4', 1.0, 525);
  const concs = [0.05, 0.15, 0.25, 0.35];
  const readings: BeerLambertReading[] = [];

  for (const concMm of concs) {
    const live = computeBeerLambertLiveState({
      powerOn: true,
      solutionId: 'kmno4',
      pathLengthCm: 1.0,
      wavelengthNm: 525,
      sampleMode: 'standard',
      concMm,
    });
    assert.equal(validateBeerLambertReading(live, readings).ok, true);
    readings.push(createBeerLambertReading(live));
  }

  // Duplicate refused
  const dup = computeBeerLambertLiveState({
    powerOn: true,
    solutionId: 'kmno4',
    pathLengthCm: 1.0,
    wavelengthNm: 525,
    sampleMode: 'standard',
    concMm: 0.15,
  });
  assert.equal(validateBeerLambertReading(dup, readings).ok, false);

  // Measure unknown cuvette
  const unkLive = computeBeerLambertLiveState({
    powerOn: true,
    solutionId: 'kmno4',
    pathLengthCm: 1.0,
    wavelengthNm: 525,
    sampleMode: 'unknown',
    concMm: 0.15,
  });
  const summary = computeBeerLambertSummary(readings, sig, {
    setupSignature: sig,
    transmittancePct: unkLive.transmittancePct!,
    absorbance: unkLive.absorbance!,
  });

  assert.equal(summary.isUnlocked, true);
  assert.ok(summary.measuredEpsilon !== null && Math.abs(summary.measuredEpsilon - 2400) < 15);
  assert.ok(
    summary.measuredUnknownConcMm !== null &&
      Math.abs(summary.measuredUnknownConcMm - SOLUTIONS.kmno4.unknownConcMm) < 0.005
  );
  assert.ok(summary.pctErrorUnknown !== null && summary.pctErrorUnknown < 1.5);

  // Setup change freezes result
  const changedSig = makeBeerLambertSetupSignature('cuso4', 1.0, 635);
  const frozen = computeBeerLambertSummary(readings, changedSig, null);
  assert.equal(frozen.setupMismatch, true);
  assert.equal(frozen.isUnlocked, true);
  assert.equal(frozen.measuredEpsilon, summary.measuredEpsilon);
});
