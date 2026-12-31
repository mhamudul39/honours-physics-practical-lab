import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFormulaSubscripts, type FormulaSegment } from './formulaSubscript.ts';

function renderPseudoHtml(input: string): string {
  const segs = parseFormulaSubscripts(input);
  if (!segs) return input;
  return segs
    .map((s: FormulaSegment) => {
      if (s.type === 'text') return s.text;
      if (s.type === 'sub') return `${s.base}<sub>${s.sub}</sub>`;
      if (s.type === 'sup') return `${s.base}<sup>${renderPseudoHtml(s.sup)}</sup>`;
      return `${s.mantissa} × 10<sup>${s.exp}</sup>`;
    })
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
    ['V_{p,n+1}', 'V<sub>p,n+1</sub>'],
    ['2R_B', '2R<sub>B</sub>'],
    ['2k_B', '2k<sub>B</sub>'],
    ['y_{n+1}', 'y<sub>n+1</sub>'],
    ['Q_0', 'Q<sub>0</sub>'],
    ['Q_3..Q_0', 'Q<sub>3</sub>..Q<sub>0</sub>'],
    ["Q'_next", "Q'<sub>next</sub>"],
  ];

  for (const [raw, expected] of examples) {
    assert.equal(renderPseudoHtml(raw), expected, `Expected ${raw} -> ${expected}`);
  }
});

test('converts superscripts and scientific e-notation into proper HTML superscript form', () => {
  const examples: Array<[string, string]> = [
    ['2^n', '2<sup>n</sup>'],
    ['2^k', '2<sup>k</sup>'],
    ['e^(-mu x)', 'e<sup>−μx</sup>'],
    ['I(x) = I₀e^(−μx)', 'I(x) = I₀e<sup>−μx</sup>'],
    ['(4/5)^(3/2)', '(4/5)<sup>3/2</sup>'],
    ['e^(−0.8(x − x₀))', 'e<sup>−0.8(x − x₀)</sup>'],
    ['e^(−T_W / R_A C)', 'e<sup>−T<sub>W</sub> / R<sub>A</sub> C</sup>'],
    ['5.7200e-3', '5.7200 × 10<sup>−3</sup>'],
    ['1.66e-27', '1.66 × 10<sup>−27</sup>'],
    ['5.145e+13', '5.145 × 10<sup>13</sup>'],
    ['1.23 × 10^22', '1.23 × 10<sup>22</sup>'],
    ['D_n^2', 'D<sub>n</sub><sup>2</sup>'],
  ];

  for (const [raw, expected] of examples) {
    assert.equal(renderPseudoHtml(raw), expected, `Expected ${raw} -> ${expected}`);
  }
});

test('handles compound expressions, Greek symbols, differentials, and comma qualifiers', () => {
  assert.equal(
    renderPseudoHtml('V_out = 2V_in / (1 + e^(-T/2τ))'),
    'V<sub>out</sub> = 2V<sub>in</sub> / (1 + e<sup>−T/2τ</sup>)'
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
  assert.equal(
    renderPseudoHtml('f = 1.44 / ((R_A + 2R_B)C)'),
    'f = 1.44 / ((R<sub>A</sub> + 2R<sub>B</sub>)C)'
  );
  assert.equal(
    renderPseudoHtml('ΔE = e(V_{p,n+1} − V_{p,n})'),
    'ΔE = e(V<sub>p,n+1</sub> − V<sub>p,n</sub>)'
  );
});

test('preserves real filenames, C identifiers, bitwise XOR, URLs, and emails untouched', () => {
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
    'prev ^ mask',
    'var2x_1',
  ];

  for (const text of untouched) {
    assert.equal(parseFormulaSubscripts(text), null, `Expected "${text}" to remain untouched`);
  }
});

test('transforms physics tokens alongside filenames in the same sentence without touching filenames', () => {
  assert.equal(
    renderPseudoHtml('Save R_net, 2k_B, and 5.7200e-3 in experiment_log.txt via add_two.c'),
    'Save R<sub>net</sub>, 2k<sub>B</sub>, and 5.7200 × 10<sup>−3</sup> in experiment_log.txt via add_two.c'
  );
});
