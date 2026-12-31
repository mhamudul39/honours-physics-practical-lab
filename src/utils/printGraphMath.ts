

export interface PrintGraphPoint {
  x: number;
  y: number;
}

export interface PrintGraphSeries {
  name: string;
  points: PrintGraphPoint[];
  kind: 'line' | 'scatter' | 'dashed';
  color?: string;
}

export interface PrintGraphConfig {
  title: string;
  xLabel: string;
  yLabel: string;
  series: PrintGraphSeries[];
  xDomain?: [number, number];
  yDomain?: [number, number];
  emptyNote?: string;
}

export interface ComputedAxisBounds {
  min: number;
  max: number;
  ticks: number[];
}

import { buildAlignedAxis } from './graphAxis';

/**
 * Computes clean axis min/max bounds and evenly spaced tick values for a numeric array,
 * honoring explicit domain overrides when supplied.
 */
export function computeAxisBounds(
  values: number[],
  override?: [number, number],
  targetTicks: number = 5
): ComputedAxisBounds {
  const finite = values.filter((v) => Number.isFinite(v));

  let rawMin: number;
  let rawMax: number;

  if (override && Number.isFinite(override[0]) && Number.isFinite(override[1]) && override[1] > override[0]) {
    rawMin = override[0];
    rawMax = override[1];
  } else if (finite.length === 0) {
    rawMin = 0;
    rawMax = 10;
  } else {
    rawMin = Math.min(...finite);
    rawMax = Math.max(...finite);
    if (rawMin === rawMax) {
      const pad = rawMin === 0 ? 1 : Math.abs(rawMin) * 0.2;
      rawMin -= pad;
      rawMax += pad;
    } else {
      const span = rawMax - rawMin;
      rawMin -= span * 0.1;
      rawMax += span * 0.1;
    }
  }

  const aligned = buildAlignedAxis(rawMin, rawMax, targetTicks, {
    clampMinZero: !override && rawMin >= 0,
    maxTicks: 10,
  });

  return { min: aligned.min, max: aligned.max, ticks: aligned.ticks };
}

export function mapValueToCoord(
  value: number,
  min: number,
  max: number,
  pixelStart: number,
  pixelEnd: number
): number {
  if (max === min) return (pixelStart + pixelEnd) / 2;
  const ratio = (value - min) / (max - min);
  return pixelStart + ratio * (pixelEnd - pixelStart);
}

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
};

function toUnicodeSuperscript(exp: number): string {
  return String(exp)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

function formatSciUnicode(value: number, fractionDigits: number): string {
  if (!Number.isFinite(value)) return '';
  if (Math.abs(value) < 1e-15) return '0';
  const [mantissa, expStr] = value.toExponential(fractionDigits).split('e');
  const exp = Number(expStr);
  return `${mantissa}×10${toUnicodeSuperscript(exp)}`;
}

/**
 * Formats an entire axis tick array with enough decimal precision so every
 * distinct tick produces a unique, easy-to-read label (e.g. 0.0446, 0.0448, 0.0450
 * instead of 0.045, 0.045, 0.045), using clean ×10 superscripts instead of raw e-notation.
 */
export function formatAxisTickLabels(ticks: number[]): string[] {
  if (ticks.length === 0) return [];
  const finite = ticks.filter((v) => Number.isFinite(v));
  if (finite.length === 0) return ticks.map(() => '');

  const maxAbs = Math.max(...finite.map((v) => Math.abs(v)));
  const scaleEps = Math.max(1e-12, maxAbs * 1e-9);

  // Compute smallest non-zero spacing between distinct ticks
  const sorted = [...finite].sort((a, b) => a - b);
  let minStep = Infinity;
  let distinctCount = 1;
  for (let i = 1; i < sorted.length; i++) {
    const diff = sorted[i] - sorted[i - 1];
    if (diff > scaleEps) {
      distinctCount++;
      if (diff < minStep) minStep = diff;
    }
  }

  const useSci = maxAbs > 0 && (maxAbs >= 100000 || maxAbs < 0.0001);

  if (useSci) {
    for (let digits = 1; digits <= 5; digits++) {
      const labels = ticks.map((v) =>
        !Number.isFinite(v) ? '' : Math.abs(v) <= scaleEps ? '0' : formatSciUnicode(v, digits)
      );
      const uniqueNonEmpty = new Set(labels.filter(Boolean));
      if (uniqueNonEmpty.size >= distinctCount) return labels;
    }
    return ticks.map((v) =>
      !Number.isFinite(v) ? '' : Math.abs(v) <= scaleEps ? '0' : formatSciUnicode(v, 5)
    );
  }

  let decimals = 0;
  if (Number.isFinite(minStep) && minStep > 0) {
    if (minStep < 1) {
      decimals = Math.min(6, Math.max(0, Math.ceil(-Math.log10(minStep) - 1e-9)));
    } else {
      // Check if ticks themselves carry fractional digits (e.g. 1.5, 3.0)
      const hasFractional = finite.some((v) => Math.abs(v - Math.round(v)) > 1e-6);
      decimals = hasFractional ? 1 : 0;
    }
  } else if (maxAbs > 0 && maxAbs < 1) {
    decimals = Math.min(6, Math.max(1, Math.ceil(-Math.log10(maxAbs) + 1)));
  }

  // Ensure no two distinct ticks ever collapse to the same label
  while (decimals <= 7) {
    const labels = ticks.map((v) => {
      if (!Number.isFinite(v)) return '';
      if (Math.abs(v) <= scaleEps) return '0';
      return v.toFixed(decimals);
    });
    const uniqueNonEmpty = new Set(labels.filter(Boolean));
    if (uniqueNonEmpty.size >= distinctCount) {
      return labels;
    }
    decimals++;
  }

  return ticks.map((v) => (!Number.isFinite(v) ? '' : Math.abs(v) <= scaleEps ? '0' : v.toFixed(7)));
}

export function formatTickLabel(value: number, step?: number): string {
  if (!Number.isFinite(value)) return '';
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 100000 || abs < 0.0001) return formatSciUnicode(value, 1);
  if (step && Number.isFinite(step) && step > 0 && step < 1) {
    const decimals = Math.min(6, Math.max(0, Math.ceil(-Math.log10(step) - 1e-9)));
    return value.toFixed(decimals);
  }
  if (abs >= 100) return value.toFixed(0);
  if (abs >= 10) return Number(value.toFixed(1)).toString();
  return Number(value.toFixed(3)).toString();
}
