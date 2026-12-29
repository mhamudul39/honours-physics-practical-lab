import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VCC_555,
  V_OUT_HIGH,
  V_THRESH_HIGH,
  evaluatePulse555,
  isDuplicatePulse555Reading,
  samplePulse555Waveforms,
  summarizePulse555Readings,
  type Pulse555Reading,
} from './pulseGenerators555';

test('Power OFF and un-triggered Monostable return null to prevent answer leakage', () => {
  assert.equal(
    evaluatePulse555({
      powerOn: false,
      mode: 'astable',
      triggered: false,
      raKOhm: 10,
      rbKOhm: 20,
      cMicroF: 0.1,
    }),
    null
  );

  assert.equal(
    evaluatePulse555({
      powerOn: true,
      mode: 'monostable',
      triggered: false,
      raKOhm: 10,
      rbKOhm: 0,
      cMicroF: 0.1,
    }),
    null
  );
});

test('Astable IC 555 matches f = 1.44 / ((RA + 2RB)C) and reproduces percentage error exactly', () => {
  const res = evaluatePulse555({
    powerOn: true,
    mode: 'astable',
    triggered: false,
    raKOhm: 10,
    rbKOhm: 20,
    cMicroF: 0.1,
  });
  assert.ok(res);
  // 1440 / ((10 + 40) * 0.1) = 1440 / 5 = 288 Hz
  assert.equal(res.theoreticalFreqHz, 288);
  // Duty = (10 + 20) / (10 + 40) * 100 = 60%
  assert.equal(res.theoreticalDutyPct, 60);
  const expectedErr =
    Math.round(
      ((Math.abs(res.measuredFreqHz - res.theoreticalFreqHz) / res.theoreticalFreqHz) * 100) * 100
    ) / 100;
  assert.equal(res.percentError, expectedErr);

  const wave = samplePulse555Waveforms(res, 32);
  assert.equal(wave.samples[0].timeMs, 0);
  assert.ok(Math.abs(wave.samples[wave.samples.length - 1].timeMs - wave.totalTimeMs) < 1e-9);
  for (const s of wave.samples) {
    assert.ok(s.vout >= 0 && s.vout <= V_OUT_HIGH + 1e-9);
    assert.ok(s.vcap >= 0 && s.vcap <= VCC_555);
  }
});

test('Monostable IC 555 matches T_W = 1.1 RC when triggered and bounds timing waveform', () => {
  const res = evaluatePulse555({
    powerOn: true,
    mode: 'monostable',
    triggered: true,
    raKOhm: 20,
    rbKOhm: 0,
    cMicroF: 0.1,
  });
  assert.ok(res);
  // 1.1 * 20 * 0.1 = 2.200 ms
  assert.equal(res.theoreticalPulseWidthMs, 2.2);
  const expectedErr =
    Math.round(
      ((Math.abs(res.measuredPulseWidthMs - res.theoreticalPulseWidthMs) /
        res.theoreticalPulseWidthMs) *
        100) *
        100
    ) / 100;
  assert.equal(res.percentError, expectedErr);

  const wave = samplePulse555Waveforms(res, 32);
  assert.equal(wave.samples[0].timeMs, 0);
  assert.ok(Math.abs(wave.samples[wave.samples.length - 1].timeMs - 2 * res.measuredPulseWidthMs) < 1e-9);
  const maxCap = Math.max(...wave.samples.map((s) => s.vcap));
  assert.ok(maxCap <= V_THRESH_HIGH + 0.01 && maxCap > 3.0);
});

test('Duplicate refusal, >=3 unlock, and frozen recorded setup when switching modes', () => {
  const r1 = evaluatePulse555({ powerOn: true, mode: 'astable', triggered: false, raKOhm: 10, rbKOhm: 20, cMicroF: 0.1 })!;
  const r2 = evaluatePulse555({ powerOn: true, mode: 'astable', triggered: false, raKOhm: 10, rbKOhm: 10, cMicroF: 0.1 })!;
  const r3 = evaluatePulse555({ powerOn: true, mode: 'astable', triggered: false, raKOhm: 10, rbKOhm: 50, cMicroF: 0.1 })!;

  const list2: Pulse555Reading[] = [
    { ...r1, id: '1' },
    { ...r2, id: '2' },
  ];
  assert.equal(isDuplicatePulse555Reading(list2, r1), true);
  assert.equal(isDuplicatePulse555Reading(list2, r3), false);
  assert.equal(summarizePulse555Readings(list2, { mode: 'astable' }).unlocked, false);

  const list3: Pulse555Reading[] = [...list2, { ...r3, id: '3' }];
  // Switching live mode to monostable must keep recordedSetup frozen as astable
  const frozen = summarizePulse555Readings(list3, { mode: 'monostable' });
  assert.equal(frozen.unlocked, true);
  assert.equal(frozen.recordedSetup.mode, 'astable');
});
