/**
 * Thin Film Thickness by UV-Visible Interference Spectra (Swanepoel Method)
 * Pure physics model, interference fringe calculation, and pairwise thickness analysis.
 *
 * For a transparent thin film of refractive index n and thickness d deposited on a
 * transparent glass substrate (n_s = 1.52 < n) at normal incidence:
 *   - Air -> film reflection has a pi phase shift; film -> glass reflection has 0 phase shift.
 *   - Transmittance maxima (constructive transmission): 2 n d = m lambda   (integer m)
 *   - Transmittance minima (destructive transmission):  2 n d = (m + 0.5) lambda
 *   - Between any two same-type extrema at wavelengths lambda1 > lambda2 separated by
 *     m interference orders:
 *         d = (m * lambda1 * lambda2) / (2 * n * (lambda1 - lambda2))
 */

export type ThinFilmSampleId = 'zno' | 'tio2';
export type FringeExtremumType = 'max' | 'min';

export interface ThinFilmSample {
  id: ThinFilmSampleId;
  name: string;
  shortName: string;
  formula: string;
  substrate: string;
  refractiveIndex: number;
  substrateIndex: number;
  acceptedThicknessNm: number;
  tMaxPercent: number;
  tMinPercent: number;
  /** Wavelengths where transmittance reaches a local maximum (2 n d = m lambda) */
  maximaNm: number[];
  /** Wavelengths where transmittance reaches a local minimum (2 n d = (m + 0.5) lambda) */
  minimaNm: number[];
}

export interface FringeQuickTarget {
  index: number;
  label: string;
  type: FringeExtremumType;
  wavelengthNm: number;
  orderValue: number;
}

export interface ThinFilmReading {
  id: string;
  sampleId: ThinFilmSampleId;
  wavelengthNm: number;
  transmittancePercent: number;
  extremumType: FringeExtremumType;
  /** Spectrum fringe order value (integer for max, half-integer for min) used only internally for order difference */
  orderIndex: number;
}

export interface ThinFilmPairResult {
  pairIndex: number;
  extremumType: FringeExtremumType;
  label1: string;
  label2: string;
  lambda1Nm: number;
  lambda2Nm: number;
  fringeCountM: number;
  thicknessNm: number;
  thicknessUm: number;
}

export interface ThinFilmAnalysis {
  pairs: ThinFilmPairResult[];
  wideSpanPair: ThinFilmPairResult | null;
  meanThicknessNm: number;
  meanThicknessUm: number;
  stdDevNm: number;
  acceptedThicknessNm: number;
  acceptedThicknessUm: number;
  percentError: number;
  wavelengthSpanNm: number;
  maximaCount: number;
  minimaCount: number;
}

export const TF_MIN_NM = 400;
export const TF_MAX_NM = 900;
export const TF_MIN_EXTREMA = 6;
export const TF_MIN_SPAN_NM = 150;
export const TF_DUPLICATE_TOLERANCE_NM = 8;
export const TF_EXTREMUM_WINDOW_NM = 11;

function buildExtremaList(n: number, dNm: number): { maximaNm: number[]; minimaNm: number[] } {
  const twoNd = 2 * n * dNm;
  const maximaNm: number[] = [];
  const minimaNm: number[] = [];

  for (let m = 1; m <= 25; m++) {
    const lamMax = twoNd / m;
    if (lamMax >= TF_MIN_NM + 10 && lamMax <= TF_MAX_NM - 4) {
      maximaNm.push(Number(lamMax.toFixed(1)));
    }
    const lamMin = twoNd / (m + 0.5);
    if (lamMin >= TF_MIN_NM + 10 && lamMin <= TF_MAX_NM - 4) {
      minimaNm.push(Number(lamMin.toFixed(1)));
    }
  }

  return { maximaNm, minimaNm };
}

const znoExtrema = buildExtremaList(2.0, 850);
const tio2Extrema = buildExtremaList(2.35, 760);

export const THIN_FILM_SAMPLES: Record<ThinFilmSampleId, ThinFilmSample> = {
  zno: {
    id: 'zno',
    name: 'ZnO Thin Film on Glass',
    shortName: 'ZnO Film (n = 2.00)',
    formula: 'ZnO',
    substrate: 'Soda-Lime Glass (n = 1.52)',
    refractiveIndex: 2.0,
    substrateIndex: 1.52,
    acceptedThicknessNm: 850,
    tMaxPercent: 91.4,
    tMinPercent: 69.2,
    maximaNm: znoExtrema.maximaNm,
    minimaNm: znoExtrema.minimaNm,
  },
  tio2: {
    id: 'tio2',
    name: 'TiO₂ Anatase Thin Film on Glass',
    shortName: 'TiO₂ Film (n = 2.35)',
    formula: 'TiO₂',
    substrate: 'Soda-Lime Glass (n = 1.52)',
    refractiveIndex: 2.35,
    substrateIndex: 1.52,
    acceptedThicknessNm: 760,
    tMaxPercent: 90.8,
    tMinPercent: 58.6,
    maximaNm: tio2Extrema.maximaNm,
    minimaNm: tio2Extrema.minimaNm,
  },
};

export const THIN_FILM_SAMPLE_LIST: ThinFilmSample[] = [
  THIN_FILM_SAMPLES.zno,
  THIN_FILM_SAMPLES.tio2,
];

/**
 * Deterministic ordered list of all observable interference extrema (maxima and minima)
 * in descending wavelength order (longest wavelength first).
 */
export function getSampleFringeTargets(sampleId: ThinFilmSampleId): FringeQuickTarget[] {
  const sample = THIN_FILM_SAMPLES[sampleId];
  const twoNd = 2 * sample.refractiveIndex * sample.acceptedThicknessNm;

  const combined: Array<{
    type: FringeExtremumType;
    wavelengthNm: number;
    orderValue: number;
  }> = [];

  for (const wl of sample.maximaNm) {
    combined.push({
      type: 'max',
      wavelengthNm: wl,
      orderValue: Math.round(twoNd / wl),
    });
  }
  for (const wl of sample.minimaNm) {
    combined.push({
      type: 'min',
      wavelengthNm: wl,
      orderValue: Math.round((twoNd / wl) * 2) / 2,
    });
  }

  combined.sort((a, b) => b.wavelengthNm - a.wavelengthNm);

  let maxIdx = 0;
  let minIdx = 0;
  return combined.map((item, idx) => {
    if (item.type === 'max') {
      maxIdx += 1;
      return {
        index: idx + 1,
        label: `Max ${maxIdx}`,
        type: 'max',
        wavelengthNm: item.wavelengthNm,
        orderValue: item.orderValue,
      };
    }
    minIdx += 1;
    return {
      index: idx + 1,
      label: `Min ${minIdx}`,
      type: 'min',
      wavelengthNm: item.wavelengthNm,
      orderValue: item.orderValue,
    };
  });
}

/**
 * Simulated UV-Visible transmittance %T at wavelength lambda (nm) for the selected thin film.
 * Incorporates smooth Fabry-Perot / Swanepoel cosine fringes plus slight short-wavelength
 * optical envelope attenuation typical of real oxide films near 400 nm.
 */
export function getTransmittancePercent(
  sampleId: ThinFilmSampleId,
  wavelengthNm: number
): number {
  const sample = THIN_FILM_SAMPLES[sampleId];
  const lam = Math.max(TF_MIN_NM, Math.min(TF_MAX_NM, wavelengthNm));

  // Slight realistic transparent-region envelope tilt toward UV edge (400 nm)
  const uvRollOff = 2.2 * Math.exp(-(lam - TF_MIN_NM) / 90);
  const tMax = sample.tMaxPercent - uvRollOff;
  const tMin = sample.tMinPercent - uvRollOff * 0.6;
  const tMid = (tMax + tMin) / 2;
  const tAmp = (tMax - tMin) / 2;

  const phase = (4 * Math.PI * sample.refractiveIndex * sample.acceptedThicknessNm) / lam;
  const transmittance = tMid + tAmp * Math.cos(phase);

  return Number(Math.max(10, Math.min(99.5, transmittance)).toFixed(2));
}

/**
 * Generates a smooth UV-Visible interference spectrum curve (400 to 900 nm) for plotting.
 */
export function generateTransmittanceSpectrum(
  sampleId: ThinFilmSampleId,
  stepNm = 2
): Array<{ wavelengthNm: number; transmittancePercent: number }> {
  const points: Array<{ wavelengthNm: number; transmittancePercent: number }> = [];
  for (let wl = TF_MIN_NM; wl <= TF_MAX_NM; wl += stepNm) {
    points.push({
      wavelengthNm: wl,
      transmittancePercent: getTransmittancePercent(sampleId, wl),
    });
  }
  return points;
}

/**
 * Detects whether the current spectrometer wavelength sits close enough to a local
 * interference maximum or minimum to be recorded as a valid fringe extremum.
 */
export function detectExtremumAtWavelength(
  sampleId: ThinFilmSampleId,
  wavelengthNm: number
): {
  isExtremum: boolean;
  extremumType: FringeExtremumType | null;
  orderIndex: number | null;
  nearestTargetNm: number | null;
  offsetNm: number;
} {
  const targets = getSampleFringeTargets(sampleId);
  let best = targets[0];
  let bestDist = Infinity;

  for (const t of targets) {
    const dist = Math.abs(wavelengthNm - t.wavelengthNm);
    if (dist < bestDist) {
      bestDist = dist;
      best = t;
    }
  }

  if (bestDist <= TF_EXTREMUM_WINDOW_NM) {
    return {
      isExtremum: true,
      extremumType: best.type,
      orderIndex: best.orderValue,
      nearestTargetNm: best.wavelengthNm,
      offsetNm: Number((wavelengthNm - best.wavelengthNm).toFixed(1)),
    };
  }

  return {
    isExtremum: false,
    extremumType: null,
    orderIndex: null,
    nearestTargetNm: best.wavelengthNm,
    offsetNm: Number((wavelengthNm - best.wavelengthNm).toFixed(1)),
  };
}

/**
 * Computes thin film thickness d (in nm) from a pair of extrema at wavelengths
 * lambda1Nm > lambda2Nm separated by fringeCountM full interference orders:
 *   d = (m * lambda1 * lambda2) / (2 * n * (lambda1 - lambda2))
 */
export function calculatePairThicknessNm(
  lambda1Nm: number,
  lambda2Nm: number,
  fringeCountM: number,
  refractiveIndex: number
): number {
  const high = Math.max(lambda1Nm, lambda2Nm);
  const low = Math.min(lambda1Nm, lambda2Nm);
  const diff = high - low;
  if (diff <= 0 || fringeCountM <= 0 || refractiveIndex <= 0) {
    return 0;
  }
  return (fringeCountM * high * low) / (2 * refractiveIndex * diff);
}

/**
 * Checks whether a new reading duplicates an already recorded wavelength for the same sample.
 */
export function isDuplicateThinFilmReading(
  readings: ThinFilmReading[],
  sampleId: ThinFilmSampleId,
  wavelengthNm: number
): boolean {
  return readings.some(
    (r) =>
      r.sampleId === sampleId &&
      Math.abs(r.wavelengthNm - wavelengthNm) < TF_DUPLICATE_TOLERANCE_NM
  );
}

/**
 * Checks whether the unlock criteria are met:
 *   - At least 6 fringe extrema recorded for the active sample
 *   - Wavelength span >= 150 nm
 *   - At least 4 valid same-type extrema pairs computable
 */
export function canUnlockThinFilmAnalysis(
  readings: ThinFilmReading[],
  sampleId: ThinFilmSampleId
): {
  unlocked: boolean;
  sampleReadingsCount: number;
  wavelengthSpanNm: number;
  pairCount: number;
  reasons: string[];
} {
  const filtered = readings.filter((r) => r.sampleId === sampleId);
  const count = filtered.length;
  const wavelengths = filtered.map((r) => r.wavelengthNm);
  const span =
    wavelengths.length >= 2 ? Math.max(...wavelengths) - Math.min(...wavelengths) : 0;

  const maxima = filtered.filter((r) => r.extremumType === 'max');
  const minima = filtered.filter((r) => r.extremumType === 'min');
  const sameTypePairs =
    Math.max(0, maxima.length - 1) + Math.max(0, minima.length - 1);

  const reasons: string[] = [];
  if (count < TF_MIN_EXTREMA) {
    reasons.push(`Record at least ${TF_MIN_EXTREMA} interference extrema (${count}/${TF_MIN_EXTREMA} recorded).`);
  }
  if (span < TF_MIN_SPAN_NM) {
    reasons.push(
      `Span at least ${TF_MIN_SPAN_NM} nm across the visible spectrum (current span: ${span.toFixed(0)} nm).`
    );
  }
  if (sameTypePairs < 4) {
    reasons.push(`Record enough maxima/minima to form at least 4 same-type fringe pairs (${sameTypePairs}/4).`);
  }

  return {
    unlocked: reasons.length === 0,
    sampleReadingsCount: count,
    wavelengthSpanNm: Number(span.toFixed(1)),
    pairCount: sameTypePairs,
    reasons,
  };
}

/**
 * Performs complete pairwise thin film thickness analysis from recorded extrema.
 * Pairs consecutive recorded maxima (max-max) and consecutive recorded minima (min-min),
 * counting exact integer fringe orders m between them, plus a widest-span cross-check pair.
 */
export function analyzeThinFilmReadings(
  readings: ThinFilmReading[],
  sampleId: ThinFilmSampleId
): ThinFilmAnalysis | null {
  const gate = canUnlockThinFilmAnalysis(readings, sampleId);
  if (!gate.unlocked) return null;

  const sample = THIN_FILM_SAMPLES[sampleId];
  const filtered = readings
    .filter((r) => r.sampleId === sampleId)
    .slice()
    .sort((a, b) => b.wavelengthNm - a.wavelengthNm);

  const maxima = filtered.filter((r) => r.extremumType === 'max');
  const minima = filtered.filter((r) => r.extremumType === 'min');

  const pairs: ThinFilmPairResult[] = [];
  let pairCounter = 0;

  for (let i = 0; i < maxima.length - 1; i++) {
    const r1 = maxima[i];
    const r2 = maxima[i + 1];
    const mCount = Math.max(1, Math.round(Math.abs(r2.orderIndex - r1.orderIndex)));
    const dNm = calculatePairThicknessNm(
      r1.wavelengthNm,
      r2.wavelengthNm,
      mCount,
      sample.refractiveIndex
    );
    pairCounter += 1;
    pairs.push({
      pairIndex: pairCounter,
      extremumType: 'max',
      label1: `Max ${i + 1}`,
      label2: `Max ${i + 2}`,
      lambda1Nm: r1.wavelengthNm,
      lambda2Nm: r2.wavelengthNm,
      fringeCountM: mCount,
      thicknessNm: Number(dNm.toFixed(1)),
      thicknessUm: Number((dNm / 1000).toFixed(4)),
    });
  }

  for (let i = 0; i < minima.length - 1; i++) {
    const r1 = minima[i];
    const r2 = minima[i + 1];
    const mCount = Math.max(1, Math.round(Math.abs(r2.orderIndex - r1.orderIndex)));
    const dNm = calculatePairThicknessNm(
      r1.wavelengthNm,
      r2.wavelengthNm,
      mCount,
      sample.refractiveIndex
    );
    pairCounter += 1;
    pairs.push({
      pairIndex: pairCounter,
      extremumType: 'min',
      label1: `Min ${i + 1}`,
      label2: `Min ${i + 2}`,
      lambda1Nm: r1.wavelengthNm,
      lambda2Nm: r2.wavelengthNm,
      fringeCountM: mCount,
      thicknessNm: Number(dNm.toFixed(1)),
      thicknessUm: Number((dNm / 1000).toFixed(4)),
    });
  }

  if (pairs.length === 0) return null;

  const meanThicknessNm =
    pairs.reduce((acc, p) => acc + p.thicknessNm, 0) / pairs.length;
  const variance =
    pairs.reduce((acc, p) => acc + (p.thicknessNm - meanThicknessNm) ** 2, 0) /
    pairs.length;
  const stdDevNm = Math.sqrt(variance);

  // Widest-span same-type pair for cross-check display in calculation
  let wideSpanPair: ThinFilmPairResult | null = null;
  const dominantGroup = maxima.length >= minima.length ? maxima : minima;
  if (dominantGroup.length >= 3) {
    const first = dominantGroup[0];
    const last = dominantGroup[dominantGroup.length - 1];
    const mWide = Math.max(1, Math.round(Math.abs(last.orderIndex - first.orderIndex)));
    const dWide = calculatePairThicknessNm(
      first.wavelengthNm,
      last.wavelengthNm,
      mWide,
      sample.refractiveIndex
    );
    const prefix = first.extremumType === 'max' ? 'Max' : 'Min';
    wideSpanPair = {
      pairIndex: pairs.length + 1,
      extremumType: first.extremumType,
      label1: `${prefix} 1`,
      label2: `${prefix} ${dominantGroup.length}`,
      lambda1Nm: first.wavelengthNm,
      lambda2Nm: last.wavelengthNm,
      fringeCountM: mWide,
      thicknessNm: Number(dWide.toFixed(1)),
      thicknessUm: Number((dWide / 1000).toFixed(4)),
    };
  }

  const percentError =
    (Math.abs(meanThicknessNm - sample.acceptedThicknessNm) /
      sample.acceptedThicknessNm) *
    100;

  return {
    pairs,
    wideSpanPair,
    meanThicknessNm: Number(meanThicknessNm.toFixed(1)),
    meanThicknessUm: Number((meanThicknessNm / 1000).toFixed(3)),
    stdDevNm: Number(stdDevNm.toFixed(1)),
    acceptedThicknessNm: sample.acceptedThicknessNm,
    acceptedThicknessUm: Number((sample.acceptedThicknessNm / 1000).toFixed(3)),
    percentError: Number(percentError.toFixed(2)),
    wavelengthSpanNm: gate.wavelengthSpanNm,
    maximaCount: maxima.length,
    minimaCount: minima.length,
  };
}
