// Pure physics & regression utilities for Magnetoresistance experiment.
// Models transverse magnetoresistance of Bismuth, n-InSb, and n-Ge probes
// between electromagnet poles: R(B) = R(0) * (1 + a B^2) at low fields.

export type MagnetoresistanceSampleId = 'bismuth' | 'insb' | 'germanium';
export type FieldPolarity = 'forward' | 'reversed';

export const MR_MIN_READINGS = 6;
export const MR_MAX_FIELD_T = 0.6;
export const MR_FIELD_PER_AMP_T = 0.15; // 4.00 A -> 0.60 T
export const MR_CURRENT_PRESETS_MA = [5, 10, 20] as const;
export const MR_QUICK_FIELDS_T = [0.0, 0.12, 0.24, 0.36, 0.48, 0.6] as const;

export interface MagnetoresistanceSampleSpec {
  id: MagnetoresistanceSampleId;
  name: string;
  shortName: string;
  r0Ohm: number;
  statedCoeffA: number; // T^-2 (fractional MR / T^2)
  trueCoeffA: number; // T^-2 (simulated physical value)
  carrierNote: string;
}

export const MR_SAMPLES: Record<MagnetoresistanceSampleId, MagnetoresistanceSampleSpec> = {
  bismuth: {
    id: 'bismuth',
    name: 'Bismuth (Bi) Semimetal Probe',
    shortName: 'Bismuth (Bi)',
    r0Ohm: 12.5,
    statedCoeffA: 0.24,
    trueCoeffA: 0.242,
    carrierNote: 'High-mobility semimetal (electrons & holes)',
  },
  insb: {
    id: 'insb',
    name: 'n-Type InSb Semiconductor Probe',
    shortName: 'n-InSb Probe',
    r0Ohm: 18.4,
    statedCoeffA: 0.62,
    trueCoeffA: 0.626,
    carrierNote: 'Ultra-high electron mobility semiconductor',
  },
  germanium: {
    id: 'germanium',
    name: 'n-Type Germanium (Ge) Probe',
    shortName: 'n-Germanium',
    r0Ohm: 32.0,
    statedCoeffA: 0.085,
    trueCoeffA: 0.086,
    carrierNote: 'Classic indirect-gap semiconductor',
  },
};

export const MR_SAMPLE_LIST: MagnetoresistanceSampleSpec[] = [
  MR_SAMPLES.bismuth,
  MR_SAMPLES.insb,
  MR_SAMPLES.germanium,
];

export interface MagnetoresistanceSetup {
  sampleId: MagnetoresistanceSampleId;
  sampleCurrentMa: number;
}

export interface MagnetoresistanceMeasurement {
  signedFieldT: number;
  magnetCurrentA: number;
  polarity: FieldPolarity;
  sampleCurrentMa: number;
  voltageMv: number;
  resistanceOhm: number;
  fieldSquaredT2: number;
  previewMrPercent: number; // Relative to sample nominal R(0)
}

export interface MagnetoresistanceReading extends MagnetoresistanceMeasurement {
  id: string;
  setup: MagnetoresistanceSetup;
}

export interface SymmetryPairCheck {
  fieldMagnitudeT: number;
  mrPosPct: number;
  mrNegPct: number;
  diffPct: number;
}

export interface MagnetoresistanceSummary {
  count: number;
  ready: boolean;
  setupMismatch: boolean;
  recordedSetup: MagnetoresistanceSetup;
  hasZeroFieldReading: boolean;
  r0UsedOhm: number;
  measuredCoeffA: number; // T^-2 (fractional)
  measuredCoeffAPct: number; // % / T^2
  statedCoeffA: number; // T^-2
  percentError: number;
  rSquared: number;
  maxFieldT: number;
  mrAtMaxFieldPct: number;
  positiveCount: number;
  negativeCount: number;
  symmetryPairs: SymmetryPairCheck[];
  meanSymmetryDiffPct: number | null;
  sumB2Mr: number;
  sumB4: number;
}

/**
 * Simulates the steady millivoltmeter reading V (mV) and derived R(B) = V/I
 * across a magnetoresistance probe placed perpendicular to magnetic field B.
 */
export function simulateMagnetoresistance(
  fieldMagnitudeT: number,
  polarity: FieldPolarity,
  setup: MagnetoresistanceSetup
): MagnetoresistanceMeasurement {
  const spec = MR_SAMPLES[setup.sampleId];
  const clampedMag = Math.max(0, Math.min(MR_MAX_FIELD_T, fieldMagnitudeT));
  const signedFieldT =
    clampedMag < 1e-6 ? 0 : polarity === 'forward' ? clampedMag : -clampedMag;
  const magnetCurrentA = clampedMag / MR_FIELD_PER_AMP_T;
  const b2 = signedFieldT * signedFieldT;

  const idealR = spec.r0Ohm * (1 + spec.trueCoeffA * b2);
  // Subtle reproducible experimental jitter at non-zero field (±0.035% on V)
  const jitter =
    clampedMag < 1e-6
      ? 1
      : 1 + 0.00035 * Math.sin(clampedMag * 17.3 + (polarity === 'reversed' ? 0.9 : 0));

  const voltageMv = Number((idealR * setup.sampleCurrentMa * jitter).toFixed(3));
  const resistanceOhm = voltageMv / setup.sampleCurrentMa;
  const previewMrPercent = ((resistanceOhm - spec.r0Ohm) / spec.r0Ohm) * 100;

  return {
    signedFieldT: Number(signedFieldT.toFixed(3)),
    magnetCurrentA: Number(magnetCurrentA.toFixed(2)),
    polarity: clampedMag < 1e-6 ? 'forward' : polarity,
    sampleCurrentMa: setup.sampleCurrentMa,
    voltageMv,
    resistanceOhm,
    fieldSquaredT2: Number(b2.toFixed(5)),
    previewMrPercent,
  };
}

export function isSameMrSetup(a: MagnetoresistanceSetup, b: MagnetoresistanceSetup): boolean {
  return (
    a.sampleId === b.sampleId && Math.abs(a.sampleCurrentMa - b.sampleCurrentMa) < 1e-6
  );
}

/**
 * Refuses duplicate signed magnetic field readings within ±0.015 T so +B and -B
 * can both be recorded while preventing repeated identical entries.
 */
export function isDuplicateMrField(
  readings: MagnetoresistanceReading[],
  signedFieldT: number
): boolean {
  return readings.some((r) => Math.abs(r.signedFieldT - signedFieldT) < 0.015);
}

/**
 * Computes R(0), MR = [R(B) - R(0)] / R(0), through-origin linear regression MR = a B^2,
 * and positive/negative field symmetry from actual recorded readings.
 */
export function analyzeMagnetoresistance(
  readings: MagnetoresistanceReading[],
  activeSetup: MagnetoresistanceSetup
): MagnetoresistanceSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const spec = MR_SAMPLES[recordedSetup.sampleId];
  const setupMismatch = readings.length > 0 && !isSameMrSetup(recordedSetup, activeSetup);
  const count = readings.length;

  if (count === 0) {
    return {
      count: 0,
      ready: false,
      setupMismatch: false,
      recordedSetup: activeSetup,
      hasZeroFieldReading: false,
      r0UsedOhm: MR_SAMPLES[activeSetup.sampleId].r0Ohm,
      measuredCoeffA: 0,
      measuredCoeffAPct: 0,
      statedCoeffA: MR_SAMPLES[activeSetup.sampleId].statedCoeffA,
      percentError: 0,
      rSquared: 0,
      maxFieldT: 0,
      mrAtMaxFieldPct: 0,
      positiveCount: 0,
      negativeCount: 0,
      symmetryPairs: [],
      meanSymmetryDiffPct: null,
      sumB2Mr: 0,
      sumB4: 0,
    };
  }

  // Use actual recorded B = 0 reading for R(0) when available; otherwise extrapolate via linear R vs B^2 intercept
  const zeroRows = readings.filter((r) => Math.abs(r.signedFieldT) < 0.005);
  const hasZeroFieldReading = zeroRows.length > 0;
  let r0UsedOhm = spec.r0Ohm;

  if (hasZeroFieldReading) {
    r0UsedOhm =
      zeroRows.reduce((acc, r) => acc + r.resistanceOhm, 0) / zeroRows.length;
  } else if (count >= 2) {
    const meanX = readings.reduce((acc, r) => acc + r.fieldSquaredT2, 0) / count;
    const meanY = readings.reduce((acc, r) => acc + r.resistanceOhm, 0) / count;
    let sxx = 0;
    let sxy = 0;
    for (const r of readings) {
      const dx = r.fieldSquaredT2 - meanX;
      sxx += dx * dx;
      sxy += dx * (r.resistanceOhm - meanY);
    }
    if (sxx > 1e-10) {
      r0UsedOhm = meanY - (sxy / sxx) * meanX;
    } else {
      r0UsedOhm = Math.min(...readings.map((r) => r.resistanceOhm));
    }
  } else {
    r0UsedOhm = readings[0].resistanceOhm;
  }

  // Through-origin OLS fit: MR = a * B^2  =>  a = sum(B^2 * MR) / sum((B^2)^2)
  let sumB2Mr = 0;
  let sumB4 = 0;
  const mrValues = readings.map((r) => ({
    reading: r,
    mr: (r.resistanceOhm - r0UsedOhm) / r0UsedOhm,
  }));

  for (const item of mrValues) {
    const x = item.reading.fieldSquaredT2;
    sumB2Mr += x * item.mr;
    sumB4 += x * x;
  }

  const measuredCoeffA = sumB4 > 1e-12 ? sumB2Mr / sumB4 : 0;
  const measuredCoeffAPct = measuredCoeffA * 100;

  // R^2 around mean MR for the through-origin model
  const meanMr = mrValues.reduce((acc, m) => acc + m.mr, 0) / count;
  let ssTot = 0;
  let ssRes = 0;
  for (const item of mrValues) {
    const pred = measuredCoeffA * item.reading.fieldSquaredT2;
    ssTot += (item.mr - meanMr) ** 2;
    ssRes += (item.mr - pred) ** 2;
  }
  const rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  const percentError =
    measuredCoeffA > 0
      ? (Math.abs(measuredCoeffA - spec.statedCoeffA) / spec.statedCoeffA) * 100
      : 0;

  // Max |B| reading
  let maxItem = mrValues[0];
  for (const item of mrValues) {
    if (Math.abs(item.reading.signedFieldT) > Math.abs(maxItem.reading.signedFieldT)) {
      maxItem = item;
    }
  }
  const maxFieldT = Math.abs(maxItem.reading.signedFieldT);
  const mrAtMaxFieldPct = maxItem.mr * 100;

  // Positive vs negative symmetry check
  const positives = mrValues.filter((m) => m.reading.signedFieldT > 0.005);
  const negatives = mrValues.filter((m) => m.reading.signedFieldT < -0.005);
  const symmetryPairs: SymmetryPairCheck[] = [];

  for (const pos of positives) {
    const matchNeg = negatives.find(
      (neg) =>
        Math.abs(Math.abs(neg.reading.signedFieldT) - pos.reading.signedFieldT) < 0.015
    );
    if (matchNeg) {
      const mrPosPct = pos.mr * 100;
      const mrNegPct = matchNeg.mr * 100;
      symmetryPairs.push({
        fieldMagnitudeT: pos.reading.signedFieldT,
        mrPosPct,
        mrNegPct,
        diffPct: Math.abs(mrPosPct - mrNegPct),
      });
    }
  }

  const meanSymmetryDiffPct =
    symmetryPairs.length > 0
      ? symmetryPairs.reduce((acc, p) => acc + p.diffPct, 0) / symmetryPairs.length
      : null;

  const ready = count >= MR_MIN_READINGS && sumB4 > 1e-6 && measuredCoeffA > 0;

  return {
    count,
    ready,
    setupMismatch,
    recordedSetup,
    hasZeroFieldReading,
    r0UsedOhm,
    measuredCoeffA,
    measuredCoeffAPct,
    statedCoeffA: spec.statedCoeffA,
    percentError,
    rSquared,
    maxFieldT,
    mrAtMaxFieldPct,
    positiveCount: positives.length,
    negativeCount: negatives.length,
    symmetryPairs,
    meanSymmetryDiffPct,
    sumB2Mr,
    sumB4,
  };
}
