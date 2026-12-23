import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PoiseuilleConfig,
  calculateEtaFromSlope,
  calculateFlowRateMlPerS,
  calculateSingleEtaPaS,
  computePoiseuilleSummary,
  createPoiseuilleReading,
  evaluateFlowRegime,
  formatViscosityMPaS,
  formatViscosityPaS,
  getWaterDensityKgM3,
  getWaterViscosityPaS,
  validatePoiseuilleReading,
} from './poiseuilleViscosity';

test('standard water viscosity at 20 C is ~0.001 Pa s and decreases markedly with temperature', () => {
  const e10 = getWaterViscosityPaS(10);
  const e20 = getWaterViscosityPaS(20);
  const e30 = getWaterViscosityPaS(30);
  const e40 = getWaterViscosityPaS(40);

  assert.equal(e20, 0.001002);
  assert.ok(e10 > e20);
  assert.ok(e20 > e30);
  assert.ok(e30 > e40);
  assert.equal(getWaterDensityKgM3(20), 998.2);
});

test('Poiseuille flow rate scales with h, r^4, 1/l, and 1/eta and inverts cleanly', () => {
  const cfg: PoiseuilleConfig = { radiusMm: 0.55, lengthCm: 25, temperatureC: 20 };
  const q20 = calculateFlowRateMlPerS(20, cfg);
  const q40 = calculateFlowRateMlPerS(40, cfg);
  assert.ok(Math.abs(q40 / q20 - 2.0) < 1e-6);

  // Check r^4 scaling
  const qWide = calculateFlowRateMlPerS(20, { ...cfg, radiusMm: 0.7 });
  assert.ok(Math.abs(qWide / q20 - Math.pow(0.7 / 0.55, 4)) < 1e-6);

  // Check temperature effect (higher temp -> lower eta -> faster flow Q)
  const qWarm = calculateFlowRateMlPerS(20, { ...cfg, temperatureC: 35 });
  assert.ok(qWarm > q20);

  // Exact inversion via single reading
  const vol30 = q20 * 30;
  const etaRecovered = calculateSingleEtaPaS(20, vol30, 30, cfg);
  assert.ok(Math.abs(etaRecovered - 0.001002) < 1e-7);
});

test('validation rejects turbulent flow, short/running stopwatch, config mismatch, and warns on duplicate head h', () => {
  const cfg: PoiseuilleConfig = { radiusMm: 0.55, lengthCm: 25, temperatureC: 20 };

  // Laminar under normal settings
  assert.equal(evaluateFlowRegime(20, cfg).level, 'laminar');

  // Turbulent under wide short tube, high head, warm water
  const turbCfg: PoiseuilleConfig = { radiusMm: 0.85, lengthCm: 15, temperatureC: 40 };
  assert.equal(evaluateFlowRegime(50, turbCfg).level, 'turbulent');
  const turbVal = validatePoiseuilleReading(50, 30, 300, false, turbCfg, []);
  assert.equal(turbVal.allowed, false);
  assert.match(turbVal.warning ?? '', /turbulent|laminar/i);

  // Running stopwatch blocked
  const runningVal = validatePoiseuilleReading(20, 25, 7, true, cfg, []);
  assert.equal(runningVal.allowed, false);
  assert.match(runningVal.warning ?? '', /still running/i);

  // Too short collection time blocked
  const shortVal = validatePoiseuilleReading(20, 4, 1.1, false, cfg, []);
  assert.equal(shortVal.allowed, false);
  assert.match(shortVal.warning ?? '', /at least 10 s/i);

  // Valid first reading
  const q20 = calculateFlowRateMlPerS(20, cfg);
  const okVal = validatePoiseuilleReading(20, 30, q20 * 30, false, cfg, []);
  assert.equal(okVal.allowed, true);
  assert.equal(okVal.warning, null);

  const r1 = createPoiseuilleReading('p1', 1, 20, 30, cfg, () => 0.5);

  // Duplicate head h refused
  const dupVal = validatePoiseuilleReading(20, 30, q20 * 30, false, cfg, [r1]);
  assert.equal(dupVal.allowed, false);
  assert.equal(dupVal.isDuplicate, true);
  assert.match(dupVal.warning ?? '', /already|duplicate/i);

  // Temperature / tube config mismatch blocked
  const mismatchCfg: PoiseuilleConfig = { ...cfg, temperatureC: 30 };
  const misVal = validatePoiseuilleReading(30, 30, 15, false, mismatchCfg, [r1]);
  assert.equal(misVal.allowed, false);
  assert.match(misVal.warning ?? '', /settings changed/i);
});

test('computePoiseuilleSummary recovers standard water viscosity from V/t vs h slope', () => {
  const cfg: PoiseuilleConfig = { radiusMm: 0.55, lengthCm: 25, temperatureC: 20 };
  const heads = [10, 20, 30, 40];
  const readings = heads.map((h, i) =>
    createPoiseuilleReading(`p-${i + 1}`, i + 1, h, 30, cfg, () => 0.5)
  );
  const summary = computePoiseuilleSummary(readings, cfg);

  assert.equal(summary.distinctHeadCount, 4);
  assert.ok(summary.slopeMlPerSCm !== null && summary.slopeMlPerSCm > 0);
  assert.ok(summary.slopeM2PerS !== null);
  assert.ok(summary.slopeEtaPaS !== null);
  assert.ok(Math.abs(summary.slopeEtaPaS - 0.001002) < 0.00001);
  assert.ok(summary.percentError !== null && summary.percentError < 0.5);

  // Direct slope check at 35 C
  const cfg35: PoiseuilleConfig = { radiusMm: 0.55, lengthCm: 25, temperatureC: 35 };
  const q10 = calculateFlowRateMlPerS(10, cfg35);
  const slope35SI = (q10 / 10) * 1e-4;
  assert.ok(Math.abs(calculateEtaFromSlope(slope35SI, cfg35) - getWaterViscosityPaS(35)) < 1e-6);

  assert.equal(formatViscosityPaS(0.001002), '0.00100 Pa·s');
  assert.equal(formatViscosityMPaS(0.001002), '1.002 mPa·s');
});
