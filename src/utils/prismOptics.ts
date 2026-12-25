export type SpectralLineId = 'red' | 'yellow' | 'green' | 'blue' | 'violet';

export interface SpectralLineSpec {
  id: SpectralLineId;
  name: string;
  sourceName: string;
  wavelengthNm: number;
  hexColor: string;
  labelShort: string;
}

/** Shared equilateral Dense Flint Glass prism used in both Refractive Index and Dispersive Power labs. */
export const PRISM_GLASS_NAME = 'Dense Flint Glass (SF2)';
export const PRISM_TRUE_ANGLE_DEG = 60.0;
export const PRISM_CAUCHY_A = 1.615;
export const PRISM_CAUCHY_B_NM2 = 12900;

export const SPECTRAL_LINES: SpectralLineSpec[] = [
  {
    id: 'red',
    name: 'Red (C-line)',
    sourceName: 'Hydrogen / Cadmium Red',
    wavelengthNm: 656.3,
    hexColor: '#f87171',
    labelShort: 'Red 656 nm',
  },
  {
    id: 'yellow',
    name: 'Yellow (D-line)',
    sourceName: 'Sodium Lamp (D-line)',
    wavelengthNm: 589.3,
    hexColor: '#fbbf24',
    labelShort: 'Yellow 589 nm',
  },
  {
    id: 'green',
    name: 'Green (e-line)',
    sourceName: 'Mercury Lamp (Green)',
    wavelengthNm: 546.1,
    hexColor: '#34d399',
    labelShort: 'Green 546 nm',
  },
  {
    id: 'blue',
    name: 'Blue (F-line)',
    sourceName: 'Hydrogen Blue (F-line)',
    wavelengthNm: 486.1,
    hexColor: '#38bdf8',
    labelShort: 'Blue 486 nm',
  },
  {
    id: 'violet',
    name: 'Violet (g-line)',
    sourceName: 'Mercury Lamp (Violet)',
    wavelengthNm: 435.8,
    hexColor: '#a78bfa',
    labelShort: 'Violet 436 nm',
  },
];

export function getSpectralLine(id: SpectralLineId): SpectralLineSpec {
  return SPECTRAL_LINES.find((s) => s.id === id) ?? SPECTRAL_LINES[1];
}

/** Exact Cauchy refractive index mu(lambda) for the shared Dense Flint Glass prism. */
export function computeCauchyMu(wavelengthNm: number): number {
  return PRISM_CAUCHY_A + PRISM_CAUCHY_B_NM2 / (wavelengthNm * wavelengthNm);
}

/** Exact minimum deviation D_m (deg) for given refractive index mu and prism angle A (deg). */
export function computeMinimumDeviationDeg(
  mu: number,
  prismAngleDeg = PRISM_TRUE_ANGLE_DEG
): number {
  const halfARad = ((prismAngleDeg / 2) * Math.PI) / 180;
  const sinVal = Math.min(0.9999, mu * Math.sin(halfARad));
  const iMinDeg = (Math.asin(sinVal) * 180) / Math.PI;
  return 2 * iMinDeg - prismAngleDeg;
}

/** Exact angle of incidence i_m (deg) at minimum deviation: i_m = (A + D_m) / 2. */
export function computeMinDevIncidenceDeg(
  mu: number,
  prismAngleDeg = PRISM_TRUE_ANGLE_DEG
): number {
  return (prismAngleDeg + computeMinimumDeviationDeg(mu, prismAngleDeg)) / 2;
}

/** Exact Snell's law prism refraction: returns r1, r2, emergence angle e, and deviation delta. */
export function computePrismDeviation(
  incidenceDeg: number,
  mu: number,
  prismAngleDeg = PRISM_TRUE_ANGLE_DEG
): {
  valid: boolean;
  r1Deg: number;
  r2Deg: number;
  emergenceDeg: number;
  deviationDeg: number;
} {
  const iRad = (incidenceDeg * Math.PI) / 180;
  const r1Rad = Math.asin(Math.min(0.9999, Math.sin(iRad) / mu));
  const r1Deg = (r1Rad * 180) / Math.PI;
  const r2Deg = prismAngleDeg - r1Deg;
  const r2Rad = (r2Deg * Math.PI) / 180;
  const sinE = mu * Math.sin(r2Rad);
  if (sinE >= 0.9995 || sinE <= 0) {
    return { valid: false, r1Deg, r2Deg, emergenceDeg: 90, deviationDeg: 90 };
  }
  const emergenceDeg = (Math.asin(sinE) * 180) / Math.PI;
  const deviationDeg = incidenceDeg + emergenceDeg - prismAngleDeg;
  return {
    valid: true,
    r1Deg: Number(r1Deg.toFixed(2)),
    r2Deg: Number(r2Deg.toFixed(2)),
    emergenceDeg: Number(emergenceDeg.toFixed(2)),
    deviationDeg: Number(deviationDeg.toFixed(2)),
  };
}

/** Prism formula: mu = sin((A + D_m) / 2) / sin(A / 2). */
export function computeMuFromPrismFormula(
  prismAngleDeg: number,
  minDevDeg: number
): number {
  const num = Math.sin((((prismAngleDeg + minDevDeg) / 2) * Math.PI) / 180);
  const den = Math.sin(((prismAngleDeg / 2) * Math.PI) / 180);
  return num / Math.max(1e-6, den);
}

/** Standard dispersive power omega = (mu_v - mu_r) / (mu_y - 1) for the shared flint prism. */
export function computeStandardDispersivePower(): {
  muRed: number;
  muYellow: number;
  muViolet: number;
  omega: number;
} {
  const muRed = computeCauchyMu(getSpectralLine('red').wavelengthNm);
  const muYellow = computeCauchyMu(getSpectralLine('yellow').wavelengthNm);
  const muViolet = computeCauchyMu(getSpectralLine('violet').wavelengthNm);
  const omega = (muViolet - muRed) / (muYellow - 1);
  return {
    muRed: Number(muRed.toFixed(4)),
    muYellow: Number(muYellow.toFixed(4)),
    muViolet: Number(muViolet.toFixed(4)),
    omega: Number(omega.toFixed(4)),
  };
}

/* ========================= EXPERIMENT 3: REFRACTIVE INDEX ========================= */

export type PrismLabStep = 'prism-angle' | 'min-deviation';

export interface PrismAngleTrial {
  id: number;
  trialOffsetDeg: number;
  leftFaceDeg: number;
  rightFaceDeg: number;
  angle2ADeg: number;
  measuredADeg: number;
}

export interface DeviationReading {
  id: number;
  sourceId: SpectralLineId;
  sourceLabel: string;
  wavelengthNm: number;
  incidenceDeg: number;
  emergenceDeg: number;
  deviationDeg: number;
}

export interface PrismRefractiveSummary {
  angleTrialsCount: number;
  meanPrismAngleDeg: number | null;
  deviationCountForSource: number;
  distinctIncidenceCount: number;
  unlocked: boolean;
  minDeviationDeg: number | null;
  minDevIncidenceDeg: number | null;
  measuredMu: number | null;
  standardMu: number;
  percentErrorMu: number | null;
}

export const MIN_PRISM_DEVIATION_READINGS = 3;
export const PRISM_INCIDENCE_PRESETS_DEG = [42, 46, 50, 54, 56, 60, 66, 72] as const;
export const PRISM_REFLECTION_OFFSETS = [0, 10, 20] as const;

export function evaluateReflectionMethod(offsetDeg: number): {
  leftFaceDeg: number;
  rightFaceDeg: number;
  angle2ADeg: number;
  measuredADeg: number;
} {
  const leftFaceDeg = Number((60 + offsetDeg).toFixed(2));
  const rightFaceDeg = Number((180 + offsetDeg).toFixed(2));
  const angle2ADeg = Number((rightFaceDeg - leftFaceDeg).toFixed(2));
  return {
    leftFaceDeg,
    rightFaceDeg,
    angle2ADeg,
    measuredADeg: Number((angle2ADeg / 2).toFixed(2)),
  };
}

export function validatePrismAngleTrial(params: {
  lampOn: boolean;
  alignedLeft: boolean;
  alignedRight: boolean;
  offsetDeg: number;
  existingTrials: PrismAngleTrial[];
}): { allowed: boolean; reason?: string } {
  const { lampOn, alignedLeft, alignedRight, offsetDeg, existingTrials } = params;
  if (!lampOn) {
    return { allowed: false, reason: 'Switch the spectral lamp ON before measuring prism angle A.' };
  }
  if (!alignedLeft || !alignedRight) {
    return {
      allowed: false,
      reason: 'Align the telescope to BOTH the Left Face and Right Face reflected images before recording A.',
    };
  }
  if (existingTrials.some((t) => Math.abs(t.trialOffsetDeg - offsetDeg) < 0.5)) {
    return {
      allowed: false,
      reason: `Duplicate reading refused: Table position +${offsetDeg}° is already recorded. Choose another table position or proceed to Step 2.`,
    };
  }
  return { allowed: true };
}

export function validateDeviationReading(params: {
  lampOn: boolean;
  sourceId: SpectralLineId;
  incidenceDeg: number;
  validRay: boolean;
  existingReadings: DeviationReading[];
}): { allowed: boolean; reason?: string } {
  const { lampOn, sourceId, incidenceDeg, validRay, existingReadings } = params;
  if (!lampOn) {
    return { allowed: false, reason: 'Switch the spectral lamp ON before recording deviation readings.' };
  }
  if (!validRay) {
    return { allowed: false, reason: 'Total internal reflection at this angle — increase incidence angle i.' };
  }
  const dup = existingReadings.some(
    (r) => r.sourceId === sourceId && Math.abs(r.incidenceDeg - incidenceDeg) < 0.35
  );
  if (dup) {
    return {
      allowed: false,
      reason: `Duplicate reading refused: i = ${incidenceDeg.toFixed(1)}° is already recorded for this light source. Rotate the prism table to a different angle.`,
    };
  }
  return { allowed: true };
}

export function computePrismRefractiveSummary(
  angleTrials: PrismAngleTrial[],
  deviationReadings: DeviationReading[],
  activeSourceId: SpectralLineId
): PrismRefractiveSummary {
  const line = getSpectralLine(activeSourceId);
  const standardMu = Number(computeCauchyMu(line.wavelengthNm).toFixed(4));

  const meanPrismAngleDeg =
    angleTrials.length > 0
      ? Number(
          (
            angleTrials.reduce((acc, t) => acc + t.measuredADeg, 0) / angleTrials.length
          ).toFixed(3)
        )
      : null;

  const forSource = deviationReadings
    .filter((r) => r.sourceId === activeSourceId)
    .sort((a, b) => a.incidenceDeg - b.incidenceDeg);
  const distinctIncidenceCount = new Set(forSource.map((r) => Math.round(r.incidenceDeg * 2))).size;

  const unlocked =
    meanPrismAngleDeg !== null && distinctIncidenceCount >= MIN_PRISM_DEVIATION_READINGS;

  if (!unlocked || meanPrismAngleDeg === null) {
    return {
      angleTrialsCount: angleTrials.length,
      meanPrismAngleDeg,
      deviationCountForSource: forSource.length,
      distinctIncidenceCount,
      unlocked: false,
      minDeviationDeg: null,
      minDevIncidenceDeg: null,
      measuredMu: null,
      standardMu,
      percentErrorMu: null,
    };
  }

  // Fit Snell's law refractive index μ directly to recorded (i, δ) points using measured prism angle A
  // so that D_m = 2·arcsin(μ·sin(A/2)) − A and i_m = (A + D_m) / 2 are 100% consistent on graph & calculation.
  const sseForMu = (candidateMu: number): number => {
    let err = 0;
    for (const r of forSource) {
      const pred = computePrismDeviation(r.incidenceDeg, candidateMu, meanPrismAngleDeg);
      if (!pred.valid) return Number.POSITIVE_INFINITY;
      const diff = pred.deviationDeg - r.deviationDeg;
      err += diff * diff;
    }
    return err;
  };

  // Coarse grid scan over realistic optical glass range [1.15, 2.15]
  let bestMu = 1.6;
  let bestErr = Number.POSITIVE_INFINITY;
  for (let muTry = 1.15; muTry <= 2.15; muTry += 0.005) {
    const e = sseForMu(muTry);
    if (e < bestErr) {
      bestErr = e;
      bestMu = muTry;
    }
  }

  // Golden-section refinement around bestMu to 1e-6 precision
  let lo = Math.max(1.1, bestMu - 0.01);
  let hi = Math.min(2.2, bestMu + 0.01);
  const invPhi = (Math.sqrt(5) - 1) / 2;
  for (let iter = 0; iter < 36; iter++) {
    const c = hi - invPhi * (hi - lo);
    const d = lo + invPhi * (hi - lo);
    if (sseForMu(c) < sseForMu(d)) {
      hi = d;
    } else {
      lo = c;
    }
  }
  const fittedMu = Number.isFinite(bestErr) ? (lo + hi) / 2 : computeMuFromPrismFormula(meanPrismAngleDeg, Math.min(...forSource.map((r) => r.deviationDeg)));

  // Exact Snell minimum deviation D_m and symmetric incidence i_m = (A + D_m) / 2 from fitted μ & measured A
  const sinHalfA = Math.sin(((meanPrismAngleDeg / 2) * Math.PI) / 180);
  const sinHalfSum = Math.min(0.999999, Math.max(-0.999999, fittedMu * sinHalfA));
  const minDevIncDeg = (Math.asin(sinHalfSum) * 180) / Math.PI;
  const minDevDeg = 2 * minDevIncDeg - meanPrismAngleDeg;
  const measuredMu = computeMuFromPrismFormula(meanPrismAngleDeg, minDevDeg);
  const percentErrorMu = (Math.abs(measuredMu - standardMu) / standardMu) * 100;

  return {
    angleTrialsCount: angleTrials.length,
    meanPrismAngleDeg,
    deviationCountForSource: forSource.length,
    distinctIncidenceCount,
    unlocked: true,
    minDeviationDeg: Number(minDevDeg.toFixed(2)),
    minDevIncidenceDeg: Number(((meanPrismAngleDeg + Number(minDevDeg.toFixed(2))) / 2).toFixed(2)),
    measuredMu: Number(measuredMu.toFixed(4)),
    standardMu,
    percentErrorMu: Number(percentErrorMu.toFixed(2)),
  };
}

export function sampleDeviationCurve(
  mu: number,
  prismAngleDeg = PRISM_TRUE_ANGLE_DEG,
  minI = 40,
  maxI = 74,
  steps = 68
): Array<{ i: number; delta: number }> {
  const pts: Array<{ i: number; delta: number }> = [];
  for (let k = 0; k <= steps; k++) {
    const i = minI + ((maxI - minI) * k) / steps;
    const res = computePrismDeviation(i, mu, prismAngleDeg);
    if (res.valid) {
      pts.push({ i, delta: res.deviationDeg });
    }
  }
  return pts;
}

/* ========================= EXPERIMENT 4: DISPERSIVE POWER ========================= */

export interface DispersionReading {
  id: number;
  colourId: SpectralLineId;
  colourName: string;
  wavelengthNm: number;
  hexColor: string;
  prismAngleDeg: number;
  minDeviationDeg: number;
  measuredMu: number;
  standardMu: number;
}

export interface DispersionSummary {
  readingsCount: number;
  distinctColourCount: number;
  hasRed: boolean;
  hasYellow: boolean;
  hasViolet: boolean;
  unlocked: boolean;
  muRed: number | null;
  muYellow: number | null;
  muViolet: number | null;
  omegaMeasured: number | null;
  omegaStandard: number;
  percentErrorOmega: number | null;
}

export const MIN_DISPERSION_COLOURS = 3;

export function validateDispersionReading(params: {
  lampOn: boolean;
  colourId: SpectralLineId;
  incidenceDeg: number;
  atMinDeviation: boolean;
  existingReadings: DispersionReading[];
}): { allowed: boolean; reason?: string } {
  const { lampOn, colourId, atMinDeviation, existingReadings } = params;
  if (!lampOn) {
    return { allowed: false, reason: 'Switch the mercury/white spectral lamp ON before recording readings.' };
  }
  if (!atMinDeviation) {
    return {
      allowed: false,
      reason: 'Rotate the prism table until the selected spectral line reaches its Minimum Deviation turning point (green lock indicator).',
    };
  }
  const dup = existingReadings.some((r) => r.colourId === colourId);
  if (dup) {
    const line = getSpectralLine(colourId);
    return {
      allowed: false,
      reason: `Duplicate reading refused: ${line.name} is already recorded. Select another spectral colour.`,
    };
  }
  return { allowed: true };
}

export function computeDispersionSummary(
  readings: DispersionReading[]
): DispersionSummary {
  const std = computeStandardDispersivePower();
  const byColour = new Map<SpectralLineId, DispersionReading>();
  for (const r of readings) {
    byColour.set(r.colourId, r);
  }
  const distinctColourCount = byColour.size;
  const red = byColour.get('red');
  const yellow = byColour.get('yellow');
  const violet = byColour.get('violet');
  const hasRed = Boolean(red);
  const hasYellow = Boolean(yellow);
  const hasViolet = Boolean(violet);

  const unlocked = distinctColourCount >= MIN_DISPERSION_COLOURS && hasRed && hasYellow && hasViolet;
  if (!unlocked || !red || !yellow || !violet) {
    return {
      readingsCount: readings.length,
      distinctColourCount,
      hasRed,
      hasYellow,
      hasViolet,
      unlocked: false,
      muRed: red?.measuredMu ?? null,
      muYellow: yellow?.measuredMu ?? null,
      muViolet: violet?.measuredMu ?? null,
      omegaMeasured: null,
      omegaStandard: std.omega,
      percentErrorOmega: null,
    };
  }

  const omegaMeasured = (violet.measuredMu - red.measuredMu) / (yellow.measuredMu - 1);
  const percentErrorOmega = (Math.abs(omegaMeasured - std.omega) / std.omega) * 100;

  return {
    readingsCount: readings.length,
    distinctColourCount,
    hasRed,
    hasYellow,
    hasViolet,
    unlocked: true,
    muRed: red.measuredMu,
    muYellow: yellow.measuredMu,
    muViolet: violet.measuredMu,
    omegaMeasured: Number(omegaMeasured.toFixed(4)),
    omegaStandard: std.omega,
    percentErrorOmega: Number(percentErrorOmega.toFixed(2)),
  };
}

export function sampleCauchyCurve(
  minNm = 420,
  maxNm = 680,
  steps = 60
): Array<{ wavelengthNm: number; mu: number }> {
  const pts: Array<{ wavelengthNm: number; mu: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const wl = minNm + ((maxNm - minNm) * i) / steps;
    pts.push({ wavelengthNm: wl, mu: computeCauchyMu(wl) });
  }
  return pts;
}
