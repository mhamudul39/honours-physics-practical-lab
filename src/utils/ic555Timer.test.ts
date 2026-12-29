import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateTimer555,
  isDuplicateTimer555Reading,
  summarizeTimer555Readings,
  validateTimer555Inputs,
  type Timer555Reading,
} from './ic555Timer';

test('Power OFF and untriggered Monostable return null to prevent answer leakage', () => {
  assert.equal(
    evaluateTimer555({
      powerOn: false,
      mode: 'astable',
      raKohm: 10,
      rbKohm: 10,
      cUf: 0.1,
      vcc: 9,
      triggerFired: false,
    }),
    null
  );

  assert.equal(
    evaluateTimer555({
      powerOn: true,
      mode: 'monostable',
      raKohm: 10,
      rbKohm: 10,
      cUf: 0.1,
      vcc: 9,
      triggerFired: false,
    }),
    null
  );
});

test('Astable evaluation matches f = 1.44/((RA+2RB)C) and D = (RA+RB)/(RA+2RB) with exact displayed reproducibility', () => {
  const m = evaluateTimer555({
    powerOn: true,
    mode: 'astable',
    raKohm: 10,
    rbKohm: 10,
    cUf: 0.1,
    vcc: 9,
    triggerFired: false,
  });
  assert.ok(m);

  // Theoretical: denom = (10 + 20) * 0.1 = 3.0 ms => f_calc = 1440 / 3 = 480.00 Hz
  // D_calc = (10 + 10) / (10 + 20) * 100 = 66.67%
  assert.equal(m.freqCalcHz, 480);
  assert.equal(m.dutyCalcPct, 66.67);
  assert.equal(m.vUpperThreshold, 6);
  assert.equal(m.vLowerThreshold, 3);

  // Displayed values strictly reproduce T, f, D, and % errors
  assert.equal(Number((m.tHighMs + m.tLowMs).toFixed(3)), m.periodMs);
  assert.equal(Number((1000 / m.periodMs).toFixed(2)), m.freqMeasuredHz);
  assert.equal(Number(((m.tHighMs / m.periodMs) * 100).toFixed(2)), m.dutyMeasuredPct);
  assert.equal(
    Number(((Math.abs(m.freqMeasuredHz - m.freqCalcHz) / m.freqCalcHz) * 100).toFixed(2)),
    m.freqErrorPct
  );
  assert.ok(m.freqErrorPct < 2.5, 'Realistic bench error should stay below 2.5%');
  assert.ok(m.dutyMeasuredPct > 50, 'Standard 555 astable duty cycle must exceed 50%');
});

test('Monostable evaluation matches T_W = 1.1 * RA * C when triggered and rejects invalid R_A = 0', () => {
  assert.ok(
    validateTimer555Inputs({
      mode: 'astable',
      raKohm: 0,
      rbKohm: 10,
      cUf: 0.1,
      vcc: 9,
    }) !== null
  );

  const m = evaluateTimer555({
    powerOn: true,
    mode: 'monostable',
    raKohm: 22,
    rbKohm: 0,
    cUf: 0.1,
    vcc: 12,
    triggerFired: true,
  });
  assert.ok(m);
  // 1.1 * 22 * 0.1 = 2.42 ms
  assert.equal(m.tHighCalcMs, 2.42);
  assert.equal(m.tLowMs, 0);
  assert.equal(m.periodMs, m.tHighMs);
  assert.ok(m.pulseWidthErrorPct < 2.5);
});

test('Duplicate rejection, >=3 unlock threshold, and frozen recordedSetup on mode switch', () => {
  const configs = [
    { raKohm: 10, rbKohm: 10, cUf: 0.1, vcc: 9 },
    { raKohm: 4.7, rbKohm: 10, cUf: 0.1, vcc: 9 },
    { raKohm: 22, rbKohm: 10, cUf: 0.1, vcc: 9 },
  ];

  const readings: Timer555Reading[] = configs.map((cfg, i) => {
    const m = evaluateTimer555({
      powerOn: true,
      mode: 'astable',
      ...cfg,
      triggerFired: false,
    })!;
    return { id: `r-${i}`, ...m };
  });

  // Duplicate check
  assert.equal(
    isDuplicateTimer555Reading(readings, {
      mode: 'astable',
      raKohm: 10,
      rbKohm: 10,
      cUf: 0.1,
      vcc: 9,
    }),
    true
  );
  assert.equal(
    isDuplicateTimer555Reading(readings, {
      mode: 'astable',
      raKohm: 1,
      rbKohm: 10,
      cUf: 0.1,
      vcc: 9,
    }),
    false
  );

  // Under 3 readings stays locked
  assert.equal(summarizeTimer555Readings(readings.slice(0, 2), { mode: 'astable' }).unlocked, false);

  // 3 readings unlocks AND stays frozen to astable even if fallback setup changes to monostable
  const summary = summarizeTimer555Readings(readings, { mode: 'monostable' });
  assert.equal(summary.unlocked, true);
  assert.equal(summary.recordedSetup.mode, 'astable');
  assert.equal(summary.count, 3);
});
