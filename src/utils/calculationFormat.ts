/**
 * Shared calculation formatting utilities used by both the on-page
 * CalculationSection and the downloaded PDF GenericLabReportModal so both
 * render identical, easy-to-follow calculation blocks.
 *
 * Pure formatting/layout helpers only — never alters physics, values, or gating.
 */

export interface FormattedSummaryLine {
  raw: string;
  /** Optional bold lead label (e.g., "Mean I", "Percentage Error"). */
  label: string | null;
  /** Exact separator between label and following body/value. */
  separator: ':' | '=' | null;
  /** Optional middle substitution expression before the final value. */
  body: string;
  /** Optional trailing bold final value (e.g., "0.04480 kg·m²", "0.42%"). */
  finalValue: string | null;
}

/**
 * Cleans reading headings such as "Reading #1 (m = 1.0 kg)" -> "Reading 1 (m = 1.0 kg)"
 * while leaving non-reading step titles untouched.
 */
export function normalizeStepHeading(title: string): string {
  return title.trim().replace(/^Reading\s+#(\d+)/i, 'Reading $1');
}

/**
 * Returns true if a line looks primarily like a mathematical equation or
 * numeric substitution rather than plain prose.
 */
export function isMathEquationLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  // Prose instructions/sentences that happen to mention one short symbol should still word-wrap normally
  const wordCount = (trimmed.match(/\b[A-Za-z]{4,}\b/g) || []).length;
  const hasMathOp = /[=×÷±≈→]|\s[+−-]\s|\s\/\s/.test(trimmed);
  if (!hasMathOp) return false;
  // If a line has many long English words, treat it as prose so it wraps naturally without math hanging-indent
  const hasDigit = /\d/.test(trimmed);
  if (wordCount >= 14) return false;
  if (wordCount >= 7 && !hasDigit) return false;
  if (wordCount >= 10 && !trimmed.includes('=')) return false;
  return true;
}

/**
 * Splits a single calculation expression string into clean, one-step-per-line
 * strings (splitting on newlines, top-level step separators like ` · ` or ` | `
 * or `; `, and prose lead-ins followed by equations).
 */
export function splitExpressionIntoLines(expression: string): string[] {
  if (!expression || !expression.trim()) return [];

  const rawLines = expression
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const out: string[] = [];
  for (const raw of rawLines) {
    const parts = splitTopLevelSubsteps(raw);
    for (const part of parts) {
      const subParts = splitProseLeadIn(part);
      for (const sp of subParts) {
        const clean = sp.trim();
        if (clean) out.push(clean);
      }
    }
  }
  return out;
}

function splitTopLevelSubsteps(line: string): string[] {
  const result: string[] = [];
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let start = 0;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === '{') depthBrace++;
    else if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);

    if (depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
      // Split on ` | ` or `; `
      if (
        (ch === '|' && i > 0 && line[i - 1] === ' ' && i + 1 < line.length && line[i + 1] === ' ') ||
        (ch === ';' && i + 1 < line.length && line[i + 1] === ' ')
      ) {
        const left = line.slice(start, i).trim();
        if (left) result.push(left);
        start = i + 1;
        continue;
      }

      // Split on ` · ` (middle dot with spaces) ONLY when separating distinct equations or labeled clauses,
      // never when used as a multiplication dot like `−2000 · k_B · m` or `I · V`.
      if (ch === '·' && i > 0 && line[i - 1] === ' ' && i + 1 < line.length && line[i + 1] === ' ') {
        const left = line.slice(start, i).trim();
        const right = line.slice(i + 1).trim();
        const isDoubleSpaced =
          (i >= 2 && line[i - 2] === ' ') || (i + 2 < line.length && line[i + 2] === ' ');
        const rightStartsEquation =
          /^(?:[A-Za-zΔΣΠΩα-ωΑ-Ω%][A-Za-z0-9_{},′'()·/-]*\s*=|(?:Percentage|Percent|Standard|Mean|Average|Slope|Intercept|Linearity|Error|Using|At|For|From)\b)/i.test(
            right
          );
        const lastEqInLeft = left.lastIndexOf('=');
        const leftRhs = lastEqInLeft >= 0 ? left.slice(lastEqInLeft + 1).trim() : '';
        // A completed equation ends with a numeric value/unit (not a symbolic product containing another ` · `)
        const leftCompletedValue =
          lastEqInLeft >= 0 &&
          !leftRhs.includes(' · ') &&
          /\d/.test(leftRhs);

        if ((isDoubleSpaced || (leftCompletedValue && rightStartsEquation)) && left && right) {
          result.push(left);
          start = i + 1;
          continue;
        }
      }
    }
  }

  const tail = line.slice(start).trim();
  if (tail) result.push(tail);
  return result;
}

function splitProseLeadIn(line: string): string[] {
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;

  for (let i = 0; i < line.length - 2; i++) {
    const ch = line[i];
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === '{') depthBrace++;
    else if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);

    if (depthParen !== 0 || depthBracket !== 0 || depthBrace !== 0) continue;

    // Sentence boundary ". " or colon ": " separating explanatory prose from a following equation
    if ((ch === '.' || ch === ':') && line[i + 1] === ' ') {
      // Do not split decimal numbers like "3.37"
      if (ch === '.' && i > 0 && /\d/.test(line[i - 1]) && /\d/.test(line[i + 2] || '')) {
        continue;
      }
      const left = line.slice(0, i + 1).trim();
      const right = line.slice(i + 2).trim();
      const leftWords = (left.match(/\b[A-Za-z]{3,}\b/g) || []).length;
      const rightHasEq = right.includes('=');

      // Avoid splitting short prefixes like "Astable: f = ..." if total line is already concise
      if (leftWords >= 3 && rightHasEq && line.length > 58) {
        return [left, ...splitProseLeadIn(right)];
      }
    }
  }

  return [line];
}

const MAX_ATOMIC_GROUP_CHARS = 34;

/**
 * Tokenizes a mathematical expression line into atomic non-breaking chunks so that:
 *  - Numbers (and their attached units) never break across lines.
 *  - Bracket pairs `(...)`, `[...]`, `{...}`, `|...|` up to MAX_ATOMIC_GROUP_CHARS never break.
 *  - Line breaks occur ONLY before binary operators (`+`, `−`, `-`, `×`, `/`, `=`, `→`, `±`, `≈`)
 *    so wrapped continuations align cleanly under an indented hanging block.
 *  - Formula tokens (`V_{p,n+1}`, `e^(-mu x)`, `5.7200e-3`) remain completely intact for formula-jsx.
 */
export function tokenizeMathLineForWrap(line: string): string[] {
  const trimmed = line.trim();
  if (!trimmed) return [];
  if (!isMathEquationLine(trimmed)) return [trimmed];

  const rawChunks = splitAtOperatorsRespectingBrackets(trimmed, 0);
  if (rawChunks.length <= 1) return [trimmed];
  return rawChunks;
}

function findMatchingClose(text: string, openIdx: number): number {
  const openCh = text[openIdx];
  const closeCh =
    openCh === '(' ? ')' : openCh === '[' ? ']' : openCh === '{' ? '}' : openCh === '|' ? '|' : '';
  if (!closeCh) return -1;

  if (openCh === '|') {
    for (let i = openIdx + 1; i < text.length; i++) {
      if (text[i] === '|') return i;
    }
    return -1;
  }

  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === openCh) depth++;
    else if (text[i] === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function isBinaryOperatorAt(text: string, i: number): boolean {
  const ch = text[i];
  if (!/[=+−×÷±≈→/-]/.test(ch)) return false;
  // Require whitespace around binary operators so we NEVER break inside:
  // - scientific notation (5.7200e-3, 10^-7)
  // - compound exponents/subscripts (e^(-mu x), V_{p,n+1})
  // - hyphenated words or compact fractions (h/(2πr), m/s, kg·m²)
  const prevIsSpace = i > 0 && text[i - 1] === ' ';
  const nextIsSpace = i + 1 < text.length && text[i + 1] === ' ';
  return prevIsSpace && nextIsSpace;
}

function splitAtOperatorsRespectingBrackets(text: string, recursionDepth: number): string[] {
  const chunks: string[] = [];
  let start = 0;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    // Jump over bracketed groups so short/medium bracket pairs stay atomic
    if (ch === '(' || ch === '[' || ch === '{' || (ch === '|' && (i === 0 || text[i - 1] === ' ' || text[i - 1] === '=' || text[i - 1] === '('))) {
      // Never split formula syntax like `V_{...}` or `e^(...)`
      const isFormulaGroup =
        (ch === '{' && i > 0 && (text[i - 1] === '_' || text[i - 1] === '^')) ||
        (ch === '(' && i > 0 && text[i - 1] === '^');
      const closeIdx = findMatchingClose(text, i);
      if (closeIdx > i) {
        const groupLen = closeIdx - i + 1;
        if (isFormulaGroup || groupLen <= MAX_ATOMIC_GROUP_CHARS || recursionDepth >= 1) {
          i = closeIdx + 1;
          continue;
        }
        // Very long bracket pair (e.g. sum of 6+ readings): allow breaking at operators INSIDE it
        // while keeping the opening bracket attached to the first operand and closing bracket to the last.
        const beforeGroup = text.slice(start, i).trim();
        const inner = text.slice(i + 1, closeIdx);
        const innerParts = splitAtOperatorsRespectingBrackets(inner, recursionDepth + 1);
        if (innerParts.length > 1) {
          const openCh = text[i];
          const closeCh = text[closeIdx];
          // Attach trailing exponent/unit immediately after closing bracket (e.g. `)²`)
          let afterEnd = closeIdx + 1;
          while (afterEnd < text.length && text[afterEnd] !== ' ') {
            afterEnd++;
          }
          const suffix = text.slice(closeIdx + 1, afterEnd);

          const firstCombined = beforeGroup
            ? `${beforeGroup} ${openCh}${innerParts[0]}`
            : `${openCh}${innerParts[0]}`;
          chunks.push(firstCombined.trim());
          for (let k = 1; k < innerParts.length - 1; k++) {
            chunks.push(innerParts[k]);
          }
          chunks.push(`${innerParts[innerParts.length - 1]}${closeCh}${suffix}`.trim());
          i = afterEnd;
          while (i < text.length && text[i] === ' ') i++;
          start = i;
          continue;
        }
        i = closeIdx + 1;
        continue;
      }
    }

    if (isBinaryOperatorAt(text, i)) {
      const left = text.slice(start, i).trim();
      if (left) {
        chunks.push(left);
        // Keep the operator attached to the start of the next chunk so wrapped lines begin cleanly with "+ ...", "× ...", "/ ...", "= ..."
        start = i;
      }
    }

    i++;
  }

  const tail = text.slice(start).trim();
  if (tail) chunks.push(tail);
  return chunks;
}

/**
 * Splits summary entries so Mean, Slope, Standard value, and Percentage Error
 * each appear on their own clean line.
 */
export function splitSummaryLines(summaryLines: string[]): string[] {
  const out: string[] = [];
  for (const raw of summaryLines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const parts = splitTopLevelSubsteps(trimmed);
    for (const p of parts) {
      if (p.trim()) out.push(p.trim());
    }
  }
  return out;
}

function findTopLevelToken(text: string, token: string, fromLast = false): number {
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let match = -1;

  for (let i = 0; i <= text.length - token.length; i++) {
    const ch = text[i];
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === '{') depthBrace++;
    else if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);

    if (depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
      if (text.startsWith(token, i)) {
        if (!fromLast) return i;
        match = i;
      }
    }
  }
  return match;
}

/**
 * Parses a summary line into optional bold label, body, and trailing bold final result
 * without modifying any characters or values. Only considers delimiters outside
 * parentheses/brackets so parenthetical notes like `(R = ΔV / ΔI)` or `(I₀ = 0.045 kg·m²)`
 * never break label detection, and long prose sentences stay regular weight.
 */
export function parseSummaryLine(line: string): FormattedSummaryLine {
  const trimmed = line.trim();

  // Pattern 1: "Label: value" or "Label: substitution = finalValue" (top-level colon)
  const colonIdx = findTopLevelToken(trimmed, ': ', false);
  const firstTopEq = findTopLevelToken(trimmed, ' = ', false);

  if (colonIdx > 0 && colonIdx <= 68 && (firstTopEq === -1 || firstTopEq > colonIdx)) {
    const label = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 2).trim();
    const lastEqInRest = findTopLevelToken(rest, ' = ', true);
    if (lastEqInRest > 0) {
      return {
        raw: trimmed,
        label,
        separator: ':',
        body: rest.slice(0, lastEqInRest).trim(),
        finalValue: rest.slice(lastEqInRest).trim(),
      };
    }
    return { raw: trimmed, label, separator: ':', body: '', finalValue: rest };
  }

  // Pattern 2: "Label = substitution = finalValue" (only when label before first top-level ` = ` is concise)
  const lastTopEq = findTopLevelToken(trimmed, ' = ', true);
  if (firstTopEq > 0 && firstTopEq <= 68 && lastTopEq > firstTopEq) {
    const label = trimmed.slice(0, firstTopEq).trim();
    const body = trimmed.slice(firstTopEq, lastTopEq).trim();
    const finalValue = trimmed.slice(lastTopEq).trim();
    return { raw: trimmed, label, separator: null, body, finalValue };
  }

  // Pattern 3: Single concise "Label = value"
  if (firstTopEq > 0 && firstTopEq <= 68) {
    const label = trimmed.slice(0, firstTopEq).trim();
    const finalValue = trimmed.slice(firstTopEq + 3).trim();
    return { raw: trimmed, label, separator: '=', body: '', finalValue };
  }

  return { raw: trimmed, label: null, separator: null, body: trimmed, finalValue: null };
}
