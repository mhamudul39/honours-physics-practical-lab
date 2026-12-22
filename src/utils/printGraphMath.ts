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

function niceStep(range: number, targetTicks: number): number {
  if (!Number.isFinite(range) || range <= 0) return 1;
  const rough = range / Math.max(2, targetTicks);
  const exponent = Math.floor(Math.log10(rough));
  const fraction = rough / Math.pow(10, exponent);
  let niceFraction: number;
  if (fraction <= 1.2) niceFraction = 1;
  else if (fraction <= 2.5) niceFraction = 2;
  else if (fraction <= 5.5) niceFraction = 5;
  else niceFraction = 10;
  return niceFraction * Math.pow(10, exponent);
}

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

  const step = niceStep(rawMax - rawMin, targetTicks);
  const min = override ? rawMin : Math.floor(rawMin / step) * step;
  const max = override ? rawMax : Math.ceil(rawMax / step) * step;

  const ticks: number[] = [];
  if (override) {
    const firstTick = Math.ceil(min / step) * step;
    for (let v = firstTick; v <= max + step * 1e-6; v += step) {
      const rounded = Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(6));
      if (rounded >= min - step * 1e-6 && rounded <= max + step * 1e-6) {
        ticks.push(rounded);
      }
      if (ticks.length > 12) break;
    }
    if (ticks.length < 2) {
      return { min, max, ticks: [min, (min + max) / 2, max] };
    }
  } else {
    for (let v = min; v <= max + step * 1e-6; v += step) {
      const rounded = Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(6));
      ticks.push(rounded);
      if (ticks.length > 12) break;
    }
  }

  return { min, max, ticks };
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

export function formatTickLabel(value: number): string {
  if (!Number.isFinite(value)) return '';
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 10000 || abs < 0.001) return value.toExponential(1);
  if (abs >= 100) return value.toFixed(0);
  if (abs >= 10) return Number(value.toFixed(1)).toString();
  return Number(value.toFixed(3)).toString();
}
