import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFormulaSubscripts, type FormulaSegment } from './formulaSubscript.ts';

function renderPseudoHtml(input: string): string {
  const segs = parseFormulaSubscripts(input);
  if (!segs) return input;
  return segs
    .map((s: FormulaSegment) => (s.type === 'text' ? s.text : `${s.base}<sub>${s.sub}</sub>`))
    .join('');
}

test('converts all user-cited physics formula underscore tokens into proper subscripts', () => {
  const examples: Array<[string, string]> = [
    ['R_net', 'R<sub>net</sub>'],
    ['B_centre', 'B<sub>centre</sub>'],
    ['V_oc', 'V<sub>oc</sub>'],
    ['I_sc', 'I<sub>sc</sub>'],
    ['P_max', 'P<sub>max</sub>'],
    ['E_max', 'E<sub>max</sub>'],
    ['R_H', 'R<sub>H</sub>'],
    ['C_out', 'C<sub>out</sub>'],
    ['C_in', 'C<sub>in</sub>'],
    ['N_A', 'N<sub>A</sub>'],
    ['V_out', 'V<sub>out</sub>'],
    ['f_calc', 'f<sub>calc</sub>'],
    ['T_high', 'T<sub>high</sub>'],
    ['A_max', 'A<sub>max</sub>'],
    ['f_c', 'f<sub>c</sub>'],
    ['N_total', 'N<sub>total</sub>'],
  ];

  for (const [raw, expected] of examples) {
    assert.equal(renderPseudoHtml(raw), expected, `Expected ${raw} -> ${expected}`);
  }
});

test('handles compound expressions, Greek symbols, differentials, and comma qualifiers', () => {
  assert.equal(
    renderPseudoHtml('V_out = 2 V_in / (1 + e^(-T/2τ))'),
    'V<sub>out</sub> = 2 V<sub>in</sub> / (1 + e^(-T/2τ))'
  );
  assert.equal(
    renderPseudoHtml('NM_H = V_OH,min − V_IH,min'),
    'NM<sub>H</sub> = V<sub>OH,min</sub> − V<sub>IH,min</sub>'
  );
  assert.equal(
    renderPseudoHtml('τ = (R_kΩ × C_nF) / 1000'),
    'τ = (R<sub>kΩ</sub> × C<sub>nF</sub>) / 1000'
  );
  assert.equal(
    renderPseudoHtml('β = dI_C / dI_B, ΔV_CE = 2 V'),
    'β = dI<sub>C</sub> / dI<sub>B</sub>, ΔV<sub>CE</sub> = 2 V'
  );
  assert.equal(
    renderPseudoHtml('μ_0 = 4π × 10⁻⁷, λ_max = 656 nm, R² = 1 − SS_res / SS_tot'),
    'μ<sub>0</sub> = 4π × 10⁻⁷, λ<sub>max</sub> = 656 nm, R² = 1 − SS<sub>res</sub> / SS<sub>tot</sub>'
  );
  assert.equal(
    renderPseudoHtml('R_1,R_2 in series'),
    'R<sub>1</sub>,R<sub>2</sub> in series'
  );
  assert.equal(
    renderPseudoHtml('A_v = V_out/V_in and β = I_C/I_B'),
    'A<sub>v</sub> = V<sub>out</sub>/V<sub>in</sub> and β = I<sub>C</sub>/I<sub>B</sub>'
  );
});

test('preserves real filenames, C identifiers, URLs, and emails untouched', () => {
  const untouched = [
    'add_two.c',
    'rect_area.c',
    'experiment_log.txt',
    'file_io_w.c',
    'grade_switch.c',
    'max_three.c',
    'factorial_fn.c',
    'loops_array_ptr_for.c',
    'gcc -std=c11 -Wall add_two.c -o add_two',
    './a_out',
    'total_marks = line_count + word_count;',
    'https://physicslabbd.vercel.app/experiments/rc_wave_test',
    'contact_us@physicslabbd.com',
    'a_b_c',
  ];

  for (const text of untouched) {
    assert.equal(parseFormulaSubscripts(text), null, `Expected "${text}" to remain untouched`);
  }
});

test('transforms physics tokens alongside filenames in the same sentence without touching filenames', () => {
  assert.equal(
    renderPseudoHtml('Save R_net and V_out readings in experiment_log.txt via add_two.c'),
    'Save R<sub>net</sub> and V<sub>out</sub> readings in experiment_log.txt via add_two.c'
  );
});
