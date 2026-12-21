/**
 * Pure chart data builders and axis domain calculators for the
 * Meter Bridge interactive Recharts visualization.
 */
import {
  BridgeReading,
  MAX_RESISTANCE_OHM,
  TRUE_UNKNOWN_RESISTANCE_OHM,
  WIRE_LENGTH_CM,
  calculateBalancePoint,
  clamp,
  roundTo,
} from './meterBridge';

export interface CurveDataPoint {
  l: number;
  sTheory?: number;
  sFit?: number;
}

export interface ReadingScatterPoint {
  id: string;
  index: number;
  label: string;
  l: number;
  complementL: number;
  s: number;
  x: number;
  theoryS: number;
  deltaS: number;
  deltaFromMeanX: number | null;
}

export interface AxisDomain {
  min: number;
  max: number;
}

export interface ResistanceLengthDomains {
  xDomain: AxisDomain;
  yDomain: AxisDomain;
}

/**
 * Inverse Wheatstone Bridge formula:
 * S = X * (100 - l) / l
 */
export function calculateResistanceFromLength(
  unknownX: number,
  lengthL: number
): number {
  const safeX = Math.max(0.01, unknownX);
  const safeL = clamp(lengthL, 0.5, WIRE_LENGTH_CM - 0.5);
  return (safeX * (WIRE_LENGTH_CM - safeL)) / safeL;
}

/**
 * Generates smooth theoretical (and optional mean-fitted) S vs l curve points
 * over a given length domain, clipping extreme asymptotes cleanly.
 */
export function buildResistanceLengthCurve(
  trueX: number = TRUE_UNKNOWN_RESISTANCE_OHM,
  averageX: number | null = null,
  lMin: number = 18,
  lMax: number = 95,
  steps: number = 80,
  yCap: number = 60
): CurveDataPoint[] {
  const safeMin = clamp(lMin, 10, 95);
  const safeMax = clamp(Math.max(safeMin + 1, lMax), safeMin + 1, 98);
  const count = Math.max(2, steps);
  const points: CurveDataPoint[] = [];

  for (let i = 0; i <= count; i++) {
    const l = roundTo(safeMin + ((safeMax - safeMin) * i) / count, 2);
    const sTheoryRaw = calculateResistanceFromLength(trueX, l);
    const point: CurveDataPoint = { l };
    if (sTheoryRaw <= yCap) {
      point.sTheory = roundTo(sTheoryRaw, 2);
    }
    if (averageX !== null && averageX > 0) {
      const sFitRaw = calculateResistanceFromLength(averageX, l);
      if (sFitRaw <= yCap) {
        point.sFit = roundTo(sFitRaw, 2);
      }
    }
    points.push(point);
  }

  return points;
}

export interface MergedSLPoint {
  l: number;
  sTheory?: number;
  sFit?: number;
  sRecorded?: number;
  reading?: ReadingScatterPoint;
}

/**
 * Merges smooth resistance-vs-length curves with recorded data table rows
 * on a single numeric length axis (l) for Recharts ComposedChart tooltips.
 */
export function buildMergedSLData(
  curvePoints: CurveDataPoint[],
  readingPoints: ReadingScatterPoint[],
  trueX: number = TRUE_UNKNOWN_RESISTANCE_OHM,
  averageX: number | null = null,
  yCap: number = 60
): MergedSLPoint[] {
  const merged: MergedSLPoint[] = curvePoints.map((c) => ({
    l: c.l,
    sTheory: c.sTheory,
    sFit: c.sFit,
  }));

  for (const r of readingPoints) {
    const sTheoryRaw = calculateResistanceFromLength(trueX, r.l);
    const point: MergedSLPoint = {
      l: r.l,
      sRecorded: r.s,
      reading: r,
    };
    if (sTheoryRaw <= yCap) {
      point.sTheory = roundTo(sTheoryRaw, 2);
    }
    if (averageX !== null && averageX > 0) {
      const sFitRaw = calculateResistanceFromLength(averageX, r.l);
      if (sFitRaw <= yCap) {
        point.sFit = roundTo(sFitRaw, 2);
      }
    }
    merged.push(point);
  }

  return merged.sort((a, b) => a.l - b.l || (a.reading ? 1 : -1));
}

/**
 * Transforms recorded BridgeReading rows into chart-ready scatter & line series.
 */
export function buildReadingPoints(
  readings: BridgeReading[],
  trueX: number = TRUE_UNKNOWN_RESISTANCE_OHM,
  averageX: number | null = null
): {
  byIndex: ReadingScatterPoint[];
  byLength: ReadingScatterPoint[];
} {
  const byIndex: ReadingScatterPoint[] = readings.map((r) => {
    const theoryS = roundTo(calculateResistanceFromLength(trueX, r.balanceL), 2);
    return {
      id: r.id,
      index: r.index,
      label: `#${r.index}`,
      l: r.balanceL,
      complementL: r.complementL,
      s: r.knownS,
      x: r.calculatedX,
      theoryS,
      deltaS: roundTo(r.knownS - theoryS, 2),
      deltaFromMeanX:
        averageX !== null ? roundTo(r.calculatedX - averageX, 2) : null,
    };
  });

  const byLength = [...byIndex].sort((a, b) => a.l - b.l || a.index - b.index);
  return { byIndex, byLength };
}

/**
 * Computes zoomed or full axis domains for the Resistance (S) vs Length (l) curve.
 * Full mode displays the practical Meter Bridge span covering S in [1, 50] Ω.
 */
export function computeResistanceLengthDomains(
  readings: BridgeReading[],
  zoomed: boolean,
  trueX: number = TRUE_UNKNOWN_RESISTANCE_OHM
): ResistanceLengthDomains {
  const lAtMaxS = calculateBalancePoint(trueX, MAX_RESISTANCE_OHM); // ~20 cm
  const lAtMinS = calculateBalancePoint(trueX, 1); // ~92.6 cm

  if (!zoomed || readings.length === 0) {
    return {
      xDomain: {
        min: Math.max(0, Math.floor((lAtMaxS - 4) / 5) * 5),
        max: Math.min(100, Math.ceil((lAtMinS + 2) / 5) * 5),
      },
      yDomain: { min: 0, max: 52 },
    };
  }

  const lVals = readings.map((r) => r.balanceL);
  const sVals = readings.map((r) => r.knownS);
  const minL = Math.min(...lVals);
  const maxL = Math.max(...lVals);
  const minS = Math.min(...sVals);
  const maxS = Math.max(...sVals);

  const lSpread = Math.max(12, maxL - minL);
  const sSpread = Math.max(8, maxS - minS);

  const xMin = Math.max(5, Math.floor((minL - lSpread * 0.25) / 2) * 2);
  const xMax = Math.min(98, Math.ceil((maxL + lSpread * 0.25) / 2) * 2);
  const yMin = Math.max(0, Math.floor((minS - sSpread * 0.28) / 2) * 2);
  const yMax = Math.min(56, Math.ceil((maxS + sSpread * 0.28) / 2) * 2);

  return {
    xDomain: { min: xMin, max: Math.max(xMin + 10, xMax) },
    yDomain: { min: yMin, max: Math.max(yMin + 6, yMax) },
  };
}

/**
 * Computes a tightly zoomed Y-axis domain for calculated unknown resistance X (Ω)
 * so small reading variations caused by ±0.1–0.2 cm errors remain clearly visible.
 */
export function computeXAxisDomain(
  readings: BridgeReading[],
  trueX: number = TRUE_UNKNOWN_RESISTANCE_OHM,
  averageX: number | null = null,
  zoomed: boolean = true
): AxisDomain {
  if (!zoomed) {
    const vals = readings.map((r) => r.calculatedX);
    const maxVal = vals.length > 0 ? Math.max(...vals, trueX) : trueX;
    return { min: 0, max: Math.max(20, Math.ceil((maxVal + 4) / 5) * 5) };
  }

  const anchors = [trueX];
  if (averageX !== null) anchors.push(averageX);
  for (const r of readings) anchors.push(r.calculatedX);

  const minVal = Math.min(...anchors);
  const maxVal = Math.max(...anchors);
  const spread = Math.max(1.2, maxVal - minVal);
  const pad = spread * 0.45;

  return {
    min: roundTo(Math.max(0, minVal - pad), 1),
    max: roundTo(maxVal + pad, 1),
  };
}

/**
 * Computes the X-axis length domain for X vs l view.
 */
export function computeLengthDomainForX(
  readings: BridgeReading[],
  zoomed: boolean
): AxisDomain {
  if (!zoomed || readings.length === 0) {
    return { min: 0, max: 100 };
  }
  const lVals = readings.map((r) => r.balanceL);
  const minL = Math.min(...lVals);
  const maxL = Math.max(...lVals);
  const spread = Math.max(10, maxL - minL);
  const min = Math.max(0, Math.floor((minL - spread * 0.25) / 5) * 5);
  const max = Math.min(100, Math.ceil((maxL + spread * 0.25) / 5) * 5);
  return { min, max: Math.max(min + 10, max) };
}
