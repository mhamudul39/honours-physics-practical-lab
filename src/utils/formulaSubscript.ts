/**
 * Physics formula subscript parser for display rendering.
 *
 * Converts physics/electronics subscript notation such as:
 *   R_net, B_centre, V_oc, I_sc, P_max, E_max, R_H, C_out, C_in, N_A,
 *   V_out, f_calc, T_high, A_max, f_c, N_total, V_OH,min, R_kΩ, dV_in,
 *   ΔV_CE, λ_max, μ_0, ε_0, NM_H, SS_res, t_PHL
 * into structured base/subscript tokens for HTML <sub> or SVG <tspan> rendering,
 * while strictly preserving filenames (add_two.c, rect_area.c, experiment_log.txt),
 * URLs, emails, and C snake_case code identifiers.
 */

export type FormulaSegment =
  | { type: 'text'; text: string }
  | { type: 'sub'; base: string; sub: string };

/**
 * Curated multi-letter physics/electronics prefixes that legitimately take subscripts
 * (excluding general English/C snake_case words like add, rect, file, experiment, line, max, etc.).
 */
const MULTI_LETTER_PHYSICS_PREFIXES = [
  'epsilon',
  'lambda',
  'theta',
  'omega',
  'alpha',
  'gamma',
  'sigma',
  'delta',
  'beta',
  'phi',
  'psi',
  'tau',
  'rho',
  'eta',
  'mu',
  'NM',
  'GM',
  'SS',
  'RC',
  'LC',
  'RL',
  'AC',
  'DC',
  'IC',
  'BC',
  'BB',
  'qE',
  'qv',
  'nV',
  'rv',
  'nf',
  'nD',
].join('|');

// Base symbol:
// 1. Multi-letter curated physics prefix (case-sensitive for short uppercase ones, lowercase Greek names)
// 2. Differential or delta prefix + single Latin/Greek letter (e.g. dV_in, dI_B, ΔV_CE, dx_m, df_calc)
// 3. Single Latin or Greek/math letter (e.g. R_net, V_oc, f_c, λ_0, μ_0, ε_0)
const BASE_PATTERN = `(?:${MULTI_LETTER_PHYSICS_PREFIXES}|[dΔ][A-Za-zα-ωΑ-Ωλμθωφπσρβγντξψχ]|[A-Za-zα-ωΑ-Ωλμθωφπσρβγντξψχ])`;

// Subscript token:
// Alphanumeric + Greek/Ohm unit symbols (e.g. net, centre, oc, sc, max, H, out, in, A, calc, high, total, kΩ, nF, 0, 1)
// with optional comma-qualifier such as ",min" or ",max" (e.g. V_OH,min, V_IL,max).
const SUB_PATTERN = `[A-Za-z0-9Ωμµ]+(?:,(?:min|max|th|meas|calc|obs|avg|eff|eq|net|0|1|2))?`;

// Match only when NOT preceded by identifier/dot/backslash/email chars and NOT followed by identifier/underscore/file-extension chars.
// Slash '/' is allowed before the base so physics ratios like V_out/V_in, I_C/I_B, C_out/C_in render cleanly;
// full URLs are skipped via SKIP_SPAN_RE and relative ./executables are skipped in shouldSkipMatch.
const FORMULA_SUB_RE = new RegExp(
  `(?<![A-Za-z0-9_.\\\\@])(${BASE_PATTERN})_(${SUB_PATTERN})(?![A-Za-z0-9_@]|\\.[A-Za-z0-9]+)`,
  'g'
);

// Detect URL or email spans so we never touch underscores inside links or addresses.
const SKIP_SPAN_RE = /(?:https?:\/\/\S+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

/**
 * Checks whether a match at [start, end) falls inside a skipped URL/email span.
 */
function isInsideRanges(start: number, end: number, ranges: Array<[number, number]>): boolean {
  for (let i = 0; i < ranges.length; i++) {
    const [rStart, rEnd] = ranges[i];
    if (start >= rStart && end <= rEnd) return true;
    if (start < rEnd && end > rStart) return true;
  }
  return false;
}

/**
 * Heuristic guard against rare 1-letter C snake_case identifiers or file-like patterns:
 * - Reject if the subscript itself is purely lowercase and preceded by C-style declarations like "int x_val"
 *   Wait: physics formulas regularly use single-letter + lowercase word like f_calc, R_net, B_centre, T_high, N_total.
 *   We only reject explicit C function/format or path contexts (handled via regex lookarounds and file-extension check).
 * - Also reject standalone placeholder patterns like "_blank".
 */
function shouldSkipMatch(fullText: string, matchStart: number, matchEnd: number, base: string, sub: string): boolean {
  // Reject if part of a file extension path (e.g. a_b.txt or c_1.c) — already guarded by lookahead, double-check
  const after = fullText.slice(matchEnd);
  if (/^\.[A-Za-z0-9]{1,5}(?![A-Za-z0-9])/.test(after)) {
    return true;
  }
  // Reject relative executable paths like ./a_out or protocol fragments
  const beforeChar = matchStart > 0 ? fullText[matchStart - 1] : '';
  if (beforeChar === '/' && matchStart >= 2 && fullText[matchStart - 2] === '.') {
    return true;
  }
  if (beforeChar === ':' && matchStart >= 2 && fullText[matchStart - 2] === '/') {
    return true;
  }
  // Reject if base is single lowercase 'e' followed by 'mail' (e_mail)
  if (base === 'e' && sub.toLowerCase() === 'mail') {
    return true;
  }
  return false;
}

/**
 * Fast check to avoid regex allocation for the 99% of strings that contain no underscores.
 */
export function hasPotentialFormulaSubscript(text: string): boolean {
  return text.includes('_');
}

/**
 * Parses a display string into plain text and subscript segments.
 * Returns null if no physics subscript tokens are found (fast zero-wrap path).
 */
export function parseFormulaSubscripts(text: string): FormulaSegment[] | null {
  if (!text || !text.includes('_')) return null;

  const skipRanges: Array<[number, number]> = [];
  if (text.includes('://') || text.includes('@')) {
    SKIP_SPAN_RE.lastIndex = 0;
    let skipMatch: RegExpExecArray | null;
    while ((skipMatch = SKIP_SPAN_RE.exec(text)) !== null) {
      skipRanges.push([skipMatch.index, skipMatch.index + skipMatch[0].length]);
    }
  }

  const segments: FormulaSegment[] = [];
  let lastIndex = 0;
  let foundAny = false;

  FORMULA_SUB_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = FORMULA_SUB_RE.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    const base = match[1];
    const sub = match[2];

    if (isInsideRanges(start, end, skipRanges)) continue;
    if (shouldSkipMatch(text, start, end, base, sub)) continue;

    if (start > lastIndex) {
      segments.push({ type: 'text', text: text.slice(lastIndex, start) });
    }
    segments.push({ type: 'sub', base, sub });
    lastIndex = end;
    foundAny = true;
  }

  if (!foundAny) return null;

  if (lastIndex < text.length) {
    segments.push({ type: 'text', text: text.slice(lastIndex) });
  }
  return segments;
}
