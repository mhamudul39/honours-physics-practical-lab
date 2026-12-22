import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAR_LENGTH_CM,
  MAX_PIVOT_L_CM,
  MIN_PIVOT_L_CM,
  OSCILLATIONS_COUNT,
  TRUE_G_MS2,
  TRUE_K_CM,
  buildCompoundCurveBranches,
  calculateCompoundPeriodS,
  computeCompoundSummary,
  createCompoundReading,
  generateAutoCompoundReadings,
  getTheoreticalConjugatePoints,
  getTheoreticalMinPeriodS,
  sampleStopwatchNoiseS,
} from './compoundPendulum';

function seededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

test('compound pendulum period is minimum at l = k ≈ 28.9 cm with T_min ≈ 1.52 s and rises on both sides', () => {
  assert.ok(Math.abs(TRUE_K_CM - 28.8675) < 0.01);
  assert.equal(BAR_LENGTH_CM, 100);

  const tMin = getTheoreticalMinPeriodS();
  assert.ok(tMin >= 1.515 && tMin <= 1.535, `Expected T_min ≈ 1.52 s, got ${tMin}`);

  const tAt289 = calculateCompoundPeriodS(28.9);
  assert.ok(Math.abs(tAt289 - tMin) < 0.001);

  // Rises for smaller l and larger l
  const t10 = calculateCompoundPeriodS(10);
  const t15 = calculateCompoundPeriodS(15);
  const t20 = calculateCompoundPeriodS(20);
  const t35 = calculateCompoundPeriodS(35);
  const t45 = calculateCompoundPeriodS(45);

  assert.ok(t10 > t15 && t15 > t20 && t20 > tMin);
  assert.ok(t45 > t35 && t35 > tMin);
});

test('conjugate points satisfy l1 * l2 = k^2 and l1 + l2 = g*T^2 / (4*pi^2)', () => {
  const refT = 1.56;
  const conj = getTheoreticalConjugatePoints(refT);
  assert.ok(conj);
  assert.ok(conj.l1Cm < TRUE_K_CM && conj.l2Cm > TRUE_K_CM);

  const kCheck = Math.sqrt(conj.l1Cm * conj.l2Cm);
  assert.ok(Math.abs(kCheck - TRUE_K_CM) < 0.05, `k check: ${kCheck}`);

  const gCheck = (4 * Math.PI * Math.PI * (conj.equivalentLengthCm / 100)) / (refT * refT);
  assert.ok(Math.abs(gCheck - TRUE_G_MS2) < 0.02, `g check: ${gCheck}`);

  // Equal period at both conjugate points
  const t1 = calculateCompoundPeriodS(conj.l1Cm);
  const t2 = calculateCompoundPeriodS(conj.l2Cm);
  assert.ok(Math.abs(t1 - refT) < 0.002);
  assert.ok(Math.abs(t2 - refT) < 0.002);
});

test('stopwatch timing noise stays within ±0.10 s and creates non-identical realistic readings', () => {
  const rng = seededRng(101);
  for (let i = 0; i < 100; i++) {
    const n = sampleStopwatchNoiseS(rng);
    assert.ok(Math.abs(n) <= 0.1 + 1e-9, `Noise out of bounds: ${n}`);
    assert.ok(Math.abs(n) >= 0.02 - 1e-9, `Noise unexpectedly zero: ${n}`);
  }

  const r1 = createCompoundReading('a', 1, 25, 'above', { rng });
  const r2 = createCompoundReading('b', 2, 25, 'below', { rng });
  assert.equal(r1.oscillations, OSCILLATIONS_COUNT);
  assert.equal(r1.signedLCm, 25);
  assert.equal(r2.signedLCm, -25);
  assert.ok(Math.abs(r1.time20s - calculateCompoundPeriodS(25) * 20) <= 0.11);
});

test('computeCompoundSummary refuses single-reading theoretical-k fallback and requires conjugate/graph method', () => {
  const rng = seededRng(7);
  const single = [createCompoundReading('s1', 1, 20, 'above', { rng })];
  const singleSummary = computeCompoundSummary(single);
  assert.equal(singleSummary.method, 'insufficient');
  assert.equal(singleSummary.conjugate, null);
  assert.equal(singleSummary.calculatedG, null);
  assert.equal(singleSummary.calculatedKCm, null);

  // Auto demo readings (12 readings: 15,20,25,30,35,40 both sides)
  const autoReadings = generateAutoCompoundReadings(seededRng(2026));
  assert.equal(autoReadings.length, 12);
  assert.equal(autoReadings.filter((r) => r.side === 'above').length, 6);
  assert.equal(autoReadings.filter((r) => r.side === 'below').length, 6);

  const summary = computeCompoundSummary(autoReadings);
  assert.equal(summary.method, 'conjugate');
  assert.ok(summary.conjugate !== null);
  assert.ok(summary.calculatedG !== null);
  assert.ok(summary.calculatedKCm !== null);
  assert.ok(summary.gPercentError !== null && summary.gPercentError < 2.0, `g error ${summary.gPercentError}%`);
  assert.ok(summary.kPercentError !== null && summary.kPercentError < 2.5, `k error ${summary.kPercentError}%`);
  assert.ok(summary.conjugate.l1Cm >= MIN_PIVOT_L_CM && summary.conjugate.l2Cm <= MAX_PIVOT_L_CM);
  assert.ok(summary.conjugate.l1Cm < summary.calculatedKCm && summary.conjugate.l2Cm > summary.calculatedKCm);
});

test('buildCompoundCurveBranches produces symmetric smooth curves from ±10 to ±45 cm', () => {
  const { negative, positive } = buildCompoundCurveBranches();
  assert.equal(positive[0].signedLCm, MIN_PIVOT_L_CM);
  assert.equal(positive[positive.length - 1].signedLCm, MAX_PIVOT_L_CM);
  assert.equal(negative[0].signedLCm, -MAX_PIVOT_L_CM);
  assert.equal(negative[negative.length - 1].signedLCm, -MIN_PIVOT_L_CM);
  assert.equal(negative.length, positive.length);
  assert.equal(negative[0].periodS, positive[positive.length - 1].periodS);
});
