/**
 * Global physics formula parser for display rendering.
 *
 * Converts physics/electronics notation into structured display tokens for HTML
 * (<sub> / <sup>) or SVG (<tspan>) rendering:
 *   - Subscripts: R_net, B_centre, V_oc, V_{p,n+1}, 2R_B, 2k_B, y_{n+1}, Q_0, Q'_next,
 *     V_OH,min, ΔV_CE, λ_max, μ_0, ε_0, NM_H, SS_res, Π_{j≠i}, Σ_{j>i}
 *   - Superscripts: 2^n, 2^k, 10^-3, e^(-mu x), e^(−T/2τ), (4/5)^(3/2), x^{n+1}
 *   - Scientific e-notation: 5.7200e-3, 1.66e-27, 5.145e+13 -> mantissa × 10^(exp)
 *
 * Strictly preserves real filenames (add_two.c, rect_area.c, experiment_log.txt),
 * URLs, emails, bitwise operators with spaces (a ^ b), and C snake_case code identifiers.
 */

export type FormulaSegment =
  | { type: 'text'; text: string }
  | { type: 'sub'; base: string; sub: string }
  | { type: 'sup'; base: string; sup: string }
  | { type: 'sci'; mantissa: string; exp: string };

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

const BASE_CHAR_CLASS = 'A-Za-zα-ωΑ-ΩλμθωφπσρβγντξψχΠΣ';

const BASE_PATTERN = `(?:${MULTI_LETTER_PHYSICS_PREFIXES}|[dΔ][${BASE_CHAR_CLASS}]|[${BASE_CHAR_CLASS}])['′]?`;

const UNBRACED_SUB_PATTERN = `[A-Za-z0-9Ωμµ]+(?:,(?:min|max|th|meas|calc|obs|avg|eff|eq|net|0|1|2))?`;

// Match anchored at current scan offset for subscripts
const SUB_AT_START_RE = new RegExp(
  `^(${BASE_PATTERN})_(?:\\{([^}]+)\\}|(${UNBRACED_SUB_PATTERN}))`
);

// Match anchored at current scan offset for scientific e-notation (e.g. 5.7200e-3, 1.66e-27, 5.145e+13)
const SCI_AT_START_RE = /^(\d+(?:\.\d+)?)[eE]([+-]?\d+)(?![A-Za-z0-9_])/;

// Match anchored at current scan offset for bare superscript token after '^'
const BARE_SUP_RE = /^([+-−]?[A-Za-z0-9α-ωΑ-Ω]+(?:\/[A-Za-z0-9α-ωΑ-Ω]+)?)/;

// Detect URLs, emails, relative executables, and real filenames so they are never altered.
const SKIP_SPAN_RE =
  /(?:https?:\/\/\S+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\.\/[A-Za-z0-9_.-]+|\b[A-Za-z0-9][A-Za-z0-9_-]*\.(?:c|h|cpp|cc|hpp|py|m|txt|dat|csv|tsv|json|xml|html|css|js|ts|tsx|jsx|pdf|png|jpg|jpeg|svg|out|exe|sh|log|md)\b)/g;

const GREEK_EXPONENT_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\blambda\b/g, 'λ'],
  [/\bepsilon\b/g, 'ε'],
  [/\bomega\b/g, 'ω'],
  [/\btheta\b/g, 'θ'],
  [/\balpha\b/g, 'α'],
  [/\bgamma\b/g, 'γ'],
  [/\bsigma\b/g, 'σ'],
  [/\bdelta\b/g, 'δ'],
  [/\bDelta\b/g, 'Δ'],
  [/\bbeta\b/g, 'β'],
  [/\bmu\b/g, 'μ'],
  [/\btau\b/g, 'τ'],
  [/\bphi\b/g, 'φ'],
  [/\bpsi\b/g, 'ψ'],
  [/\brho\b/g, 'ρ'],
  [/\beta\b/g, 'η'],
  [/\bpi\b/g, 'π'],
];

const SCI_FAST_RE = /[0-9][eE][+-]?[0-9]/;

function isInsideRanges(
  start: number,
  end: number,
  ranges: Array<[number, number]>
): boolean {
  for (let i = 0; i < ranges.length; i++) {
    const [rStart, rEnd] = ranges[i];
    if (start < rEnd && end > rStart) return true;
  }
  return false;
}

function formatScientificExponent(rawExp: string): string {
  const negative = rawExp.startsWith('-');
  const digits = rawExp.replace(/^[+-]/, '').replace(/^0+(?=\d)/, '');
  if (digits === '0') return '0';
  return negative ? `−${digits}` : digits;
}

function formatExponentText(rawExp: string): string {
  let out = rawExp.trim().replace(/-/g, '−');
  for (let i = 0; i < GREEK_EXPONENT_REPLACEMENTS.length; i++) {
    const [re, sym] = GREEK_EXPONENT_REPLACEMENTS[i];
    out = out.replace(re, sym);
  }
  // Tighten space between Greek symbol and single Latin variable (e.g. "−μ x" -> "−μx")
  out = out.replace(/([α-ωΑ-Ω])\s+([A-Za-z])(?![A-Za-z])/g, '$1$2');
  return out;
}

function findBalancedEnd(text: string, openPos: number, openChar: string, closeChar: string): number {
  let depth = 0;
  for (let i = openPos; i < text.length; i++) {
    const ch = text[i];
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function hasValidSubPrefixBoundary(text: string, pos: number): boolean {
  if (pos === 0) return true;
  const prev = text[pos - 1];
  if (/[A-Za-z_\\@]/.test(prev)) return false;
  if (prev === '.') {
    // Allow range ellipsis like Q_3..Q_0, reject property/extension dots like obj.a_b
    return pos >= 2 && text[pos - 2] === '.';
  }
  if (/[0-9]/.test(prev)) {
    // Allow numeric physics multipliers like 2R_B, 2k_B, 2V_in, 10R_1
    // Reject alphanumeric identifiers like var2x_1 or ic74x_out
    let k = pos - 1;
    while (k >= 0 && /[0-9]/.test(text[k])) {
      k--;
    }
    if (k >= 0 && /[A-Za-z_]/.test(text[k])) {
      return false;
    }
    return true;
  }
  return true;
}

function hasValidSubSuffixBoundary(text: string, endPos: number, isBraced: boolean): boolean {
  if (endPos >= text.length) return true;
  const after = text.slice(endPos);
  if (!isBraced) {
    if (/^[A-Za-z0-9_@]/.test(after)) return false;
    // Reject file extensions like a_b.txt (but allow ellipsis Q_0..Q_3)
    if (/^\.[A-Za-z0-9]+/.test(after)) return false;
  }
  return true;
}

function shouldSkipSubMatch(
  fullText: string,
  matchStart: number,
  matchEnd: number,
  base: string,
  sub: string,
  isBraced: boolean
): boolean {
  if (!isBraced) {
    const after = fullText.slice(matchEnd);
    if (/^\.[A-Za-z0-9]{1,5}(?![A-Za-z0-9])/.test(after)) {
      return true;
    }
  }
  const beforeChar = matchStart > 0 ? fullText[matchStart - 1] : '';
  if (beforeChar === '/' && matchStart >= 2 && fullText[matchStart - 2] === '.') {
    return true;
  }
  if (beforeChar === ':' && matchStart >= 2 && fullText[matchStart - 2] === '/') {
    return true;
  }
  if (base === 'e' && sub.toLowerCase() === 'mail') {
    return true;
  }
  return false;
}

function hasValidSupPrefix(text: string, pos: number, prevWasFormulaToken: boolean): boolean {
  if (prevWasFormulaToken) return true;
  if (pos === 0) return false;
  const prev = text[pos - 1];
  return /[A-Za-z0-9α-ωΑ-Ω)\]}'′]/.test(prev);
}

/**
 * Fast check to avoid scanning strings that contain no subscript, superscript, or e-notation markers.
 */
export function hasPotentialFormulaSubscript(text: string): boolean {
  return text.includes('_') || text.includes('^') || SCI_FAST_RE.test(text);
}

/**
 * Parses a display string into plain text, subscript, superscript, and scientific notation segments.
 * Returns null if no physics/math tokens are found (fast zero-wrap path).
 */
export function parseFormulaSubscripts(text: string): FormulaSegment[] | null {
  if (!text || !hasPotentialFormulaSubscript(text)) return null;

  const skipRanges: Array<[number, number]> = [];
  if (
    text.includes('://') ||
    text.includes('@') ||
    text.includes('.') ||
    text.includes('./')
  ) {
    SKIP_SPAN_RE.lastIndex = 0;
    let skipMatch: RegExpExecArray | null;
    while ((skipMatch = SKIP_SPAN_RE.exec(text)) !== null) {
      skipRanges.push([skipMatch.index, skipMatch.index + skipMatch[0].length]);
    }
  }

  const segments: FormulaSegment[] = [];
  let textStart = 0;
  let pos = 0;
  let foundAny = false;
  let prevWasFormulaToken = false;

  const flushText = (end: number) => {
    if (end > textStart) {
      segments.push({ type: 'text', text: text.slice(textStart, end) });
    }
  };

  while (pos < text.length) {
    // Skip ahead if inside a protected URL, email, or filename range
    let jumped = false;
    for (let r = 0; r < skipRanges.length; r++) {
      const [rStart, rEnd] = skipRanges[r];
      if (pos >= rStart && pos < rEnd) {
        pos = rEnd;
        prevWasFormulaToken = false;
        jumped = true;
        break;
      }
    }
    if (jumped) continue;

    const ch = text[pos];

    // 1. Scientific e-notation (e.g. 5.7200e-3, 1.66e-27, 5.145e+13)
    if (ch >= '0' && ch <= '9') {
      const prevChar = pos > 0 ? text[pos - 1] : '';
      if (!/[A-Za-z0-9_.]/.test(prevChar)) {
        const sciMatch = SCI_AT_START_RE.exec(text.slice(pos));
        if (sciMatch) {
          const matchEnd = pos + sciMatch[0].length;
          if (!isInsideRanges(pos, matchEnd, skipRanges)) {
            flushText(pos);
            segments.push({
              type: 'sci',
              mantissa: sciMatch[1],
              exp: formatScientificExponent(sciMatch[2]),
            });
            pos = matchEnd;
            textStart = pos;
            foundAny = true;
            prevWasFormulaToken = true;
            continue;
          }
        }
      }
    }

    // 2. Superscript (^n, ^k, ^{n+1}, ^(-mu x), ^(3/2))
    if (ch === '^' && hasValidSupPrefix(text, pos, prevWasFormulaToken)) {
      const nextCh = pos + 1 < text.length ? text[pos + 1] : '';
      let rawExp: string | null = null;
      let matchEnd = -1;

      if (nextCh === '{') {
        const closeIdx = findBalancedEnd(text, pos + 1, '{', '}');
        if (closeIdx > pos + 2) {
          rawExp = text.slice(pos + 2, closeIdx);
          matchEnd = closeIdx + 1;
        }
      } else if (nextCh === '(') {
        const closeIdx = findBalancedEnd(text, pos + 1, '(', ')');
        if (closeIdx > pos + 2) {
          rawExp = text.slice(pos + 2, closeIdx);
          matchEnd = closeIdx + 1;
        }
      } else if (nextCh) {
        const bareMatch = BARE_SUP_RE.exec(text.slice(pos + 1));
        if (bareMatch) {
          rawExp = bareMatch[1];
          matchEnd = pos + 1 + bareMatch[0].length;
        }
      }

      if (rawExp !== null && matchEnd > pos + 1 && !isInsideRanges(pos, matchEnd, skipRanges)) {
        flushText(pos);
        segments.push({
          type: 'sup',
          base: '',
          sup: formatExponentText(rawExp),
        });
        pos = matchEnd;
        textStart = pos;
        foundAny = true;
        prevWasFormulaToken = true;
        continue;
      }
    }

    // 3. Subscript (V_{p,n+1}, 2R_B, 2k_B, y_{n+1}, Q_0, Q'_next, R_net, etc.)
    if (hasValidSubPrefixBoundary(text, pos)) {
      const subMatch = SUB_AT_START_RE.exec(text.slice(pos));
      if (subMatch) {
        const base = subMatch[1];
        const bracedSub = subMatch[2];
        const unbracedSub = subMatch[3];
        const isBraced = bracedSub !== undefined;
        const sub = isBraced ? bracedSub : unbracedSub;
        const matchEnd = pos + subMatch[0].length;

        if (
          hasValidSubSuffixBoundary(text, matchEnd, isBraced) &&
          !isInsideRanges(pos, matchEnd, skipRanges) &&
          !shouldSkipSubMatch(text, pos, matchEnd, base, sub, isBraced)
        ) {
          flushText(pos);
          segments.push({
            type: 'sub',
            base,
            sub,
          });
          pos = matchEnd;
          textStart = pos;
          foundAny = true;
          prevWasFormulaToken = true;
          continue;
        }
      }
    }

    prevWasFormulaToken = false;
    pos++;
  }

  if (!foundAny) return null;

  flushText(text.length);
  return segments;
}
