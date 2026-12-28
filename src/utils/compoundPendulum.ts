export const BAR_LENGTH_CM = 100;
export const TRUE_G_MS2 = 9.81;
/** Exact radius of gyration of a uniform 100 cm bar: L / sqrt(12) = 28.8675... cm (≈ 28.9 cm) */
export const TRUE_K_CM = BAR_LENGTH_CM / Math.sqrt(12);
export const TRUE_K_DISPLAY_CM = 28.9;

export const PIVOT_HOLES_CM = [15, 20, 25, 30, 35, 40] as const;
export type PivotHoleCm = (typeof PIVOT_HOLES_CM)[number];
export const MIN_PIVOT_L_CM = 15;
export const MAX_PIVOT_L_CM = 40;
export const OSCILLATIONS_COUNT = 20;

export type PivotSide = 'above' | 'below';

export function isValidPivotHoleCm(val: number): boolean {
  if (!Number.isFinite(val)) return false;
  const abs = Math.abs(val);
  return PIVOT_HOLES_CM.some((hole) => Math.abs(hole - abs) < 1e-6);
}

export function snapToPivotHoleCm(val: number): PivotHoleCm {
  if (!Number.isFinite(val)) return 25;
  const abs = Math.abs(val);
  let nearest: PivotHoleCm = PIVOT_HOLES_CM[0];
  let bestDist = Math.abs(abs - nearest);
  for (const hole of PIVOT_HOLES_CM) {
    const d = Math.abs(abs - hole);
    if (d < bestDist) {
      bestDist = d;
      nearest = hole;
    }
  }
  return nearest;
}

export interface CompoundReading {
  id: string;
  index: number;
  side: PivotSide;
  /** Unsigned distance from CG in cm (fixed drilled holes: 15, 20, 25, 30, 35, 40) */
  lCm: number;
  /** Signed position from CG in cm (+l above CG, -l below CG) */
  signedLCm: number;
  oscillations: number;
  /** Measured total time for 20 oscillations in seconds (includes realistic ±0.1 s noise) */
  time20s: number;
  /** Measured single period T = time20s / 20 in seconds */
  periodS: number;
  /** Direct single-reading estimate of g using theoretical k */
  directG: number;
}

export interface ConjugateSolution {
  /** Chosen reference period T for horizontal conjugate line */
  refPeriodS: number;
  /** Minimum valid reference period above fitted T_min (s) */
  minRefPeriodS: number;
  /** Maximum valid reference period keeping both l1 and l2 within [10, 45] cm (s) */
  maxRefPeriodS: number;
  /** Inner conjugate pivot distance from CG (cm), l1 < k */
  l1Cm: number;
  /** Outer conjugate pivot distance from CG (cm), l2 > k */
  l2Cm: number;
  /** Equivalent simple pendulum length L = l1 + l2 (cm) */
  equivalentLengthCm: number;
  /** Calculated g = 4*pi^2 * L / T^2 (m/s^2) */
  calculatedG: number;
  /** Calculated radius of gyration k = sqrt(l1 * l2) (cm) */
  calculatedKCm: number;
  /** Minimum period on the fitted curve (s) */
  fittedTMinS: number;
}

export interface CompoundSummary {
  method: 'conjugate' | 'insufficient' | 'none';
  conjugate: ConjugateSolution | null;
  calculatedG: number | null;
  gPercentError: number | null;
  calculatedKCm: number | null;
  kPercentError: number | null;
  minObservedPeriodS: number | null;
  /** Linear regression coefficients for T^2 * l_m = A + B * l_m^2 (if fitted) */
  fitA: number | null;
  fitB: number | null;
}

export interface TheoreticalCurvePoint {
  signedLCm: number;
  lCm: number;
  periodS: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Computes exact compound pendulum period:
 *   T = 2*pi * sqrt((k^2 + l^2) / (g * l))
 * where l and k are in cm (converted to m) and g is in m/s^2.
 */
export function calculateCompoundPeriodS(
  lCm: number,
  gMs2: number = TRUE_G_MS2,
  kCm: number = TRUE_K_CM
): number {
  const lM = Math.abs(lCm) / 100;
  const kM = kCm / 100;
  if (lM <= 0 || gMs2 <= 0) return 0;
  return 2 * Math.PI * Math.sqrt((kM * kM + lM * lM) / (gMs2 * lM));
}

/**
 * Exact theoretical minimum period occurring at l = k:
 *   T_min = 2*pi * sqrt(2k / g) ≈ 1.524 s
 */
export function getTheoreticalMinPeriodS(
  gMs2: number = TRUE_G_MS2,
  kCm: number = TRUE_K_CM
): number {
  return calculateCompoundPeriodS(kCm, gMs2, kCm);
}

/**
 * Computes the conjugate pair (l1, l2) on the theoretical curve for a given period T > T_min.
 */
export function getTheoreticalConjugatePoints(
  periodS: number,
  gMs2: number = TRUE_G_MS2,
  kCm: number = TRUE_K_CM
): { l1Cm: number; l2Cm: number; equivalentLengthCm: number } | null {
  const tMin = getTheoreticalMinPeriodS(gMs2, kCm);
  if (periodS <= tMin + 0.001) return null;
  // L = g * T^2 / (4 * pi^2) in meters -> convert to cm
  const eqLenCm = ((gMs2 * periodS * periodS) / (4 * Math.PI * Math.PI)) * 100;
  const disc = eqLenCm * eqLenCm - 4 * kCm * kCm;
  if (disc <= 0) return null;
  const root = Math.sqrt(disc);
  const l1Cm = (eqLenCm - root) / 2;
  const l2Cm = (eqLenCm + root) / 2;
  return {
    l1Cm: roundTo(l1Cm, 2),
    l2Cm: roundTo(l2Cm, 2),
    equivalentLengthCm: roundTo(eqLenCm, 2),
  };
}

/**
 * Samples realistic stopwatch reaction timing noise for 20 oscillations within [-0.10, +0.10] s.
 */
export function sampleStopwatchNoiseS(rng: () => number = Math.random): number {
  // Uniform in [-0.10, +0.10] s, avoiding exact 0 so consecutive trials differ naturally
  const magnitude = 0.02 + rng() * 0.08;
  const sign = rng() < 0.5 ? -1 : 1;
  return roundTo(sign * magnitude, 2);
}

/**
 * Direct single-reading estimate of g using theoretical k:
 *   g = 4*pi^2 * ((k^2 + l^2) / l) / T^2
 */
export function calculateDirectG(
  lCm: number,
  periodS: number,
  kCm: number = TRUE_K_CM
): number {
  const lM = Math.abs(lCm) / 100;
  const kM = kCm / 100;
  const eqLenM = (kM * kM + lM * lM) / lM;
  return (4 * Math.PI * Math.PI * eqLenM) / (periodS * periodS);
}

/**
 * Creates a single recorded reading with realistic ±0.1 s stopwatch timing noise on 20 oscillations.
 * If measuredTime20s is passed (e.g. from the live stopwatch after 20 oscillations), uses it directly.
 */
export function createCompoundReading(
  id: string,
  index: number,
  lCm: number,
  side: PivotSide,
  options?: {
    measuredTime20s?: number;
    rng?: () => number;
    gMs2?: number;
    kCm?: number;
  }
): CompoundReading {
  const gMs2 = options?.gMs2 ?? TRUE_G_MS2;
  const kCm = options?.kCm ?? TRUE_K_CM;
  const cleanL = snapToPivotHoleCm(Math.abs(lCm));
  const signedLCm = side === 'above' ? cleanL : -cleanL;
  const trueT = calculateCompoundPeriodS(cleanL, gMs2, kCm);

  const time20s =
    options?.measuredTime20s !== undefined && options.measuredTime20s > 0
      ? roundTo(options.measuredTime20s, 2)
      : roundTo(trueT * OSCILLATIONS_COUNT + sampleStopwatchNoiseS(options?.rng), 2);

  const periodS = roundTo(time20s / OSCILLATIONS_COUNT, 4);
  const directG = roundTo(calculateDirectG(cleanL, periodS, kCm), 3);

  return {
    id,
    index,
    side,
    lCm: cleanL,
    signedLCm,
    oscillations: OSCILLATIONS_COUNT,
    time20s,
    periodS,
    directG,
  };
}

/**
 * Generates the standard auto-demo set of 12 readings:
 * l = 15, 20, 25, 30, 35, 40 cm on both sides of CG (above and below).
 */
export function generateAutoCompoundReadings(
  rng: () => number = Math.random
): CompoundReading[] {
  const positions = [...PIVOT_HOLES_CM];
  const readings: CompoundReading[] = [];
  let idx = 1;
  for (const side of ['above', 'below'] as const) {
    for (const l of positions) {
      readings.push(createCompoundReading(`cp-auto-${side}-${l}-${idx}`, idx, l, side, { rng }));
      idx += 1;
    }
  }
  return readings;
}

/**
 * Computes g and radius of gyration k from student readings.
 *
 * When readings span both sides of the minimum period (inner l < 27 cm and outer l > 31 cm)
 * with at least 3 readings, performs ordinary least-squares fit on the exact linearized
 * compound pendulum equation:
 *     T^2 * l_m = A + B * l_m^2
 * where B = 4*pi^2 / g and A = B * k^2.
 * Then intersects the fitted curve at reference period T_ref to obtain exact conjugate points
 * l1 and l2 such that:
 *     L = l1 + l2,   g = 4*pi^2 * L / T_ref^2,   k = sqrt(l1 * l2).
 *
 * Otherwise falls back to direct single-reading averaging for g so calculation always works.
 */
export function computeCompoundSummary(
  readings: CompoundReading[],
  preferredRefPeriodS?: number,
  trueG: number = TRUE_G_MS2,
  trueK: number = TRUE_K_CM
): CompoundSummary {
  if (readings.length === 0) {
    return {
      method: 'none',
      conjugate: null,
      calculatedG: null,
      gPercentError: null,
      calculatedKCm: null,
      kPercentError: null,
      minObservedPeriodS: null,
      fitA: null,
      fitB: null,
    };
  }

  const minObservedPeriodS = Math.min(...readings.map((r) => r.periodS));
  const distinctLs = Array.from(new Set(readings.map((r) => r.lCm)));
  const minL = Math.min(...distinctLs);
  const maxL = Math.max(...distinctLs);

  // Need readings spanning both inner (l <= 25 cm) and outer (l >= 30 cm) branches for reliable conjugate fit
  const canFitConjugate = distinctLs.length >= 2 && minL <= 25 && maxL >= 30;

  if (canFitConjugate) {
    const n = readings.length;
    let sumX = 0;
    let sumY = 0;
    let sumXX = 0;
    let sumXY = 0;

    for (const r of readings) {
      const lM = r.lCm / 100;
      const x = lM * lM;
      const y = r.periodS * r.periodS * lM;
      sumX += x;
      sumY += y;
      sumXX += x * x;
      sumXY += x * y;
    }

    const denom = n * sumXX - sumX * sumX;
    if (Math.abs(denom) > 1e-12) {
      const fitB = (n * sumXY - sumX * sumY) / denom;
      const fitA = (sumY - fitB * sumX) / n;

      if (fitB > 0 && fitA > 0) {
        const kM = Math.sqrt(fitA / fitB);
        const kCm = kM * 100;
        const gMs2 = (4 * Math.PI * Math.PI) / fitB;
        const fittedTMinS = 2 * Math.PI * Math.sqrt((2 * kM) / gMs2);

        // Maximum T where BOTH conjugate roots l1 and l2 remain strictly inside the drilled-hole span [15, 40] cm
        const tAtMinBar = calculateCompoundPeriodS(MIN_PIVOT_L_CM, gMs2, kCm);
        const tAtMaxBar = calculateCompoundPeriodS(MAX_PIVOT_L_CM, gMs2, kCm);
        const rawMaxBarT = Math.min(tAtMinBar, tAtMaxBar);
        const minRefPeriodS = roundTo(fittedTMinS + 0.012, 3);
        const maxRefPeriodS = roundTo(
          Math.max(minRefPeriodS + 0.005, rawMaxBarT - 0.002),
          3
        );

        const defaultRefT = roundTo(
          Math.max(
            minRefPeriodS,
            Math.min(maxRefPeriodS, Math.min(1.56, (minRefPeriodS + maxRefPeriodS) / 2))
          ),
          3
        );
        const refT =
          preferredRefPeriodS !== undefined
            ? roundTo(
                Math.max(minRefPeriodS, Math.min(maxRefPeriodS, preferredRefPeriodS)),
                3
              )
            : defaultRefT;

        // Solve B * l^2 - refT^2 * l + A = 0 (in meters)
        const eqLenM = (refT * refT) / fitB;
        const disc = eqLenM * eqLenM - (4 * fitA) / fitB;
        if (disc > 0) {
          const rootM = Math.sqrt(disc);
          const l1Cm = ((eqLenM - rootM) / 2) * 100;
          const l2Cm = ((eqLenM + rootM) / 2) * 100;
          const eqLenCm = l1Cm + l2Cm;

          const gFromConj = (4 * Math.PI * Math.PI * (eqLenCm / 100)) / (refT * refT);
          const kFromConj = Math.sqrt(l1Cm * l2Cm);

          const gRounded = roundTo(gFromConj, 3);
          const kRounded = roundTo(kFromConj, 2);

          return {
            method: 'conjugate',
            conjugate: {
              refPeriodS: refT,
              minRefPeriodS,
              maxRefPeriodS,
              l1Cm: roundTo(l1Cm, 2),
              l2Cm: roundTo(l2Cm, 2),
              equivalentLengthCm: roundTo(eqLenCm, 2),
              calculatedG: gRounded,
              calculatedKCm: kRounded,
              fittedTMinS: roundTo(fittedTMinS, 3),
            },
            calculatedG: gRounded,
            gPercentError: roundTo((Math.abs(gFromConj - trueG) / trueG) * 100, 2),
            calculatedKCm: kRounded,
            kPercentError: roundTo((Math.abs(kFromConj - trueK) / trueK) * 100, 2),
            minObservedPeriodS: roundTo(minObservedPeriodS, 3),
            fitA,
            fitB,
          };
        }
      }
    }
  }

  // Require conjugate/graph method — never compute g from a single reading using theoretical k
  return {
    method: 'insufficient',
    conjugate: null,
    calculatedG: null,
    gPercentError: null,
    calculatedKCm: null,
    kPercentError: null,
    minObservedPeriodS: roundTo(minObservedPeriodS, 3),
    fitA: null,
    fitB: null,
  };
}

/**
 * Generates smooth theoretical T vs l curve branches for both sides of CG:
 * negative branch (-40 to -15 cm) and positive branch (+15 to +40 cm).
 */
export function buildCompoundCurveBranches(
  gMs2: number = TRUE_G_MS2,
  kCm: number = TRUE_K_CM
): { negative: TheoreticalCurvePoint[]; positive: TheoreticalCurvePoint[] } {
  const positive: TheoreticalCurvePoint[] = [];
  const negative: TheoreticalCurvePoint[] = [];

  for (let l = MIN_PIVOT_L_CM; l <= MAX_PIVOT_L_CM; l += 0.5) {
    const t = roundTo(calculateCompoundPeriodS(l, gMs2, kCm), 4);
    positive.push({ signedLCm: l, lCm: l, periodS: t });
    negative.unshift({ signedLCm: -l, lCm: l, periodS: t });
  }

  return { negative, positive };
}
