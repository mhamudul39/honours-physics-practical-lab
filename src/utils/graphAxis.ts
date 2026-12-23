/**
 * Shared uniform axis tick generator for all experiment graphs.
 * Guarantees equal step sizes covering the full [min, max] axis range
 * with zero skipped tick labels and clean decimal precision.
 */

export interface AlignedAxis {
  min: number;
  max: number;
  step: number;
  ticks: number[];
  decimals: number;
}

const NICE_MULTIPLIERS = [1, 2, 2.5, 5, 10] as const;

export function countStepDecimals(step: number): number {
  if (!Number.isFinite(step) || step <= 0) return 0;
  const rounded = Number(step.toPrecision(6));
  const str = rounded.toString();
  if (str.includes('e-')) {
    const [, exp] = str.split('e-');
    return Math.min(6, Number.parseInt(exp, 10) || 0);
  }
  const dot = str.indexOf('.');
  return dot === -1 ? 0 : Math.min(6, str.length - dot - 1);
}

/**
 * Picks a clean equal step size and aligns both axis endpoints [min, max]
 * to exact integer multiples of that step so every tick from min to max
 * is evenly spaced and no endpoint or intermediate value is ever skipped.
 */
export function buildAlignedAxis(
  rawMin: number,
  rawMax: number,
  targetSegments: number = 5,
  options: {
    clampMinZero?: boolean;
    fixedStep?: number;
    minSpan?: number;
    maxTicks?: number;
  } = {}
): AlignedAxis {
  const { clampMinZero = false, fixedStep, minSpan = 1e-6, maxTicks = 10 } = options;

  let lo = Number.isFinite(rawMin) ? rawMin : 0;
  let hi = Number.isFinite(rawMax) ? rawMax : 10;
  if (clampMinZero) {
    lo = Math.max(0, lo);
  }
  if (hi <= lo) {
    hi = lo + Math.max(minSpan, 1);
  }
  if (hi - lo < minSpan) {
    hi = lo + minSpan;
  }

  let step: number;
  if (fixedStep && Number.isFinite(fixedStep) && fixedStep > 0) {
    step = fixedStep;
  } else {
    const rough = (hi - lo) / Math.max(2, targetSegments);
    const mag = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1e-12))));
    const norm = rough / mag;
    let chosen = 10;
    for (const m of NICE_MULTIPLIERS) {
      if (norm <= m + 1e-9) {
        chosen = m;
        break;
      }
    }
    step = chosen * mag;
  }

  let alignedMin = Math.floor(lo / step + 1e-9) * step;
  if (clampMinZero && alignedMin < 0) {
    alignedMin = 0;
  }
  let alignedMax = Math.ceil(hi / step - 1e-9) * step;
  if (alignedMax <= alignedMin) {
    alignedMax = alignedMin + step;
  }

  // If aligning produced more ticks than maxTicks, step up cleanly once
  if (!fixedStep) {
    let safety = 0;
    while (Math.round((alignedMax - alignedMin) / step) + 1 > maxTicks && safety < 6) {
      safety += 1;
      const rough = (alignedMax - alignedMin) / Math.max(2, targetSegments - 1);
      const mag = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1e-12))));
      const norm = rough / mag;
      let nextStep = 10 * mag;
      for (const m of NICE_MULTIPLIERS) {
        if (m * mag > step * 1.0001 && norm <= m + 1e-9) {
          nextStep = m * mag;
          break;
        }
      }
      if (nextStep <= step * 1.0001) {
        nextStep = step * 2;
      }
      step = nextStep;
      alignedMin = Math.floor(lo / step + 1e-9) * step;
      if (clampMinZero && alignedMin < 0) alignedMin = 0;
      alignedMax = Math.ceil(hi / step - 1e-9) * step;
      if (alignedMax <= alignedMin) alignedMax = alignedMin + step;
    }
  }

  const decimals = countStepDecimals(step);
  const count = Math.max(1, Math.round((alignedMax - alignedMin) / step));
  const ticks: number[] = [];
  for (let i = 0; i <= count; i++) {
    const val = alignedMin + i * step;
    const cleaned = Math.abs(val) < step * 1e-9 ? 0 : Number(val.toFixed(decimals));
    ticks.push(cleaned);
  }

  const finalMin = ticks[0];
  const finalMax = ticks[ticks.length - 1];

  return {
    min: finalMin,
    max: finalMax,
    step: Number(step.toFixed(decimals)),
    ticks,
    decimals,
  };
}
