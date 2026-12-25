import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAFE_MAX_IC_MA,
  SAFE_MAX_VCE_V,
  STANDARD_BETA_DC,
  computeBaseCurrentUa,
  computeCollectorCurrentMa,
  computeTransistorSummary,
  createTransistorReading,
  evaluateTransistorCircuit,
  isTransistorResultUnlocked,
  validateTransistorReading,
} from './transistorCe';

test('NPN CE transistor exhibits cutoff, saturation knee, active-region gain (~100), and silicon B-E input knee', () => {
  // Cutoff: I_B = 0 -> tiny leakage I_CEO << 0.1 mA
  const icCutoff = computeCollectorCurrentMa(0, 6.0);
  assert.ok(icCutoff >= 0 && icCutoff < 0.05, `Expected tiny cutoff leakage, got ${icCutoff}`);

  // Saturation knee: V_CE = 0 -> I_C = 0; V_CE = 0.2 V -> below active value
  assert.equal(computeCollectorCurrentMa(40, 0), 0);
  const icSat = computeCollectorCurrentMa(40, 0.15);
  const icActive = computeCollectorCurrentMa(40, 6.0);
  assert.ok(icSat < icActive * 0.85, `Expected saturation knee drop: ${icSat} vs ${icActive}`);

  // Active region: I_C / I_B ≈ 100 * (1 + V_CE/100) ≈ 106 at V_CE = 6 V
  const beta = icActive / 0.04;
  assert.ok(beta > 100 && beta < 112, `Expected β near 106 at V_CE=6V, got ${beta}`);

  // Input B-E diode: negligible below 0.4 V, rises steeply around 0.65–0.75 V
  assert.ok(computeBaseCurrentUa(0.35, 5.0) < 0.5);
  const ib68 = computeBaseCurrentUa(0.68, 5.0);
  const ib74 = computeBaseCurrentUa(0.74, 5.0);
  assert.ok(ib68 > 15 && ib68 < 60, `Expected I_B at 0.68V around 25-45 μA, got ${ib68}`);
  assert.ok(ib74 > ib68 * 2.5, `Expected steep exponential rise past knee: ${ib68} -> ${ib74}`);
});

test('power OFF, over-rating safety limits (V_CE > 12 V or I_C > 15 mA), and duplicates are strictly refused', () => {
  // Power OFF
  const offState = evaluateTransistorCircuit({
    mode: 'output',
    powerOn: false,
    outputIbUa: 40,
    outputVceV: 6.0,
    inputVceV: 5.0,
    inputVbeV: 0.68,
  });
  assert.equal(offState.icMa, 0);
  assert.equal(offState.ibUa, 0);
  const vOff = validateTransistorReading(offState, []);
  assert.equal(vOff.allowed, false);
  assert.match(vOff.reason ?? '', /power/i);

  // Over V_CE > 12 V safety limit
  const overVce = evaluateTransistorCircuit({
    mode: 'output',
    powerOn: true,
    outputIbUa: 40,
    outputVceV: SAFE_MAX_VCE_V + 1.0,
    inputVceV: 5.0,
    inputVbeV: 0.68,
  });
  assert.equal(overVce.overVceLimit, true);
  assert.equal(overVce.overLimit, true);
  const vOverVce = validateTransistorReading(overVce, []);
  assert.equal(vOverVce.allowed, false);
  assert.match(vOverVce.reason ?? '', /safety|rating/i);

  // Over I_C > 15 mA safety limit (I_B = 160 μA at V_CE = 6 V -> I_C > 16 mA)
  const overIc = evaluateTransistorCircuit({
    mode: 'output',
    powerOn: true,
    outputIbUa: 160,
    outputVceV: 6.0,
    inputVceV: 5.0,
    inputVbeV: 0.68,
  });
  assert.ok(overIc.icMa > SAFE_MAX_IC_MA);
  assert.equal(overIc.overIcLimit, true);
  const vOverIc = validateTransistorReading(overIc, []);
  assert.equal(vOverIc.allowed, false);
  assert.match(vOverIc.reason ?? '', /safety|rating/i);

  // Duplicate refusal
  const validState = evaluateTransistorCircuit({
    mode: 'output',
    powerOn: true,
    outputIbUa: 40,
    outputVceV: 6.0,
    inputVceV: 5.0,
    inputVbeV: 0.68,
  });
  assert.equal(validateTransistorReading(validState, []).allowed, true);
  const r1 = createTransistorReading(1, validState);
  const vDup = validateTransistorReading(validState, [r1]);
  assert.equal(vDup.allowed, false);
  assert.match(vDup.reason ?? '', /duplicate/i);
});

test('results stay strictly locked until 3 distinct active I_B, output V_CE sweep, and input readings are recorded', () => {
  const mkOut = (id: number, ibUa: number, vceV: number) =>
    createTransistorReading(
      id,
      evaluateTransistorCircuit({
        mode: 'output',
        powerOn: true,
        outputIbUa: ibUa,
        outputVceV: vceV,
        inputVceV: 5.0,
        inputVbeV: 0.68,
      })
    );
  const mkIn = (id: number, vbeV: number) =>
    createTransistorReading(
      id,
      evaluateTransistorCircuit({
        mode: 'input',
        powerOn: true,
        outputIbUa: 40,
        outputVceV: 6.0,
        inputVceV: 5.0,
        inputVbeV: vbeV,
      })
    );

  // 2 distinct I_B values -> locked!
  const twoIb = [mkOut(1, 20, 6.0), mkOut(2, 40, 2.0), mkOut(3, 40, 6.0), mkOut(4, 40, 10.0)];
  assert.equal(isTransistorResultUnlocked(twoIb), false);
  const sumLocked = computeTransistorSummary(twoIb);
  assert.equal(sumLocked.unlocked, false);
  assert.equal(sumLocked.meanBetaDc, null);

  // 3 distinct I_B + V_CE sweep, but NO input readings yet -> STILL locked!
  const threeIbWithSweepNoInput = [...twoIb, mkOut(5, 60, 6.0)];
  assert.equal(isTransistorResultUnlocked(threeIbWithSweepNoInput), false);
  const sumNoInput = computeTransistorSummary(threeIbWithSweepNoInput);
  assert.equal(sumNoInput.unlocked, false);
  assert.equal(sumNoInput.hasOutputVceSweep, true);
  assert.equal(sumNoInput.hasInputCharacteristics, false);

  // Add 3 input readings (>=2 conducting) -> unlocked!
  const complete = [...threeIbWithSweepNoInput, mkIn(6, 0.62), mkIn(7, 0.68), mkIn(8, 0.74)];
  assert.equal(isTransistorResultUnlocked(complete), true);
  const sumUnlocked = computeTransistorSummary(complete);
  assert.equal(sumUnlocked.unlocked, true);
  assert.equal(sumUnlocked.distinctActiveIbCount, 3);
  assert.equal(sumUnlocked.hasOutputVceSweep, true);
  assert.equal(sumUnlocked.hasInputCharacteristics, true);
  assert.ok(sumUnlocked.meanBetaDc !== null && sumUnlocked.meanBetaDc > 100 && sumUnlocked.meanBetaDc < 115);
  assert.ok(sumUnlocked.acBetaFromSlope !== null && Math.abs(sumUnlocked.acBetaFromSlope - STANDARD_BETA_DC) < 15);
  assert.ok(sumUnlocked.outputResistanceKOhm !== null && sumUnlocked.outputResistanceKOhm > 10 && sumUnlocked.outputResistanceKOhm < 40);
});

test('input characteristics readings extract dynamic input resistance r_i and knee voltage V_BE', () => {
  const mkIn = (id: number, vbeV: number) =>
    createTransistorReading(
      id,
      evaluateTransistorCircuit({
        mode: 'input',
        powerOn: true,
        outputIbUa: 40,
        outputVceV: 6.0,
        inputVceV: 5.0,
        inputVbeV: vbeV,
      })
    );

  const inputs = [mkIn(1, 0.62), mkIn(2, 0.68), mkIn(3, 0.74)];
  const summary = computeTransistorSummary(inputs);
  // Output gain still locked because no 3 distinct output I_B values yet
  assert.equal(summary.unlocked, false);
  assert.equal(summary.inputCount, 3);
  assert.ok(summary.inputDynamicResistanceOhm !== null && summary.inputDynamicResistanceOhm > 400 && summary.inputDynamicResistanceOhm < 6000);
  assert.ok(summary.inputKneeV !== null && summary.inputKneeV > 0.5 && summary.inputKneeV < 0.72);
});
