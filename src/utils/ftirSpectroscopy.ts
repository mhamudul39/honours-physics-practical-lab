export type FtirSampleId = 'liquid-film' | 'kbr-pellet';

export type FtirGroupId =
  | 'oh-stretch'
  | 'ch-stretch'
  | 'co-double'
  | 'cc-aromatic'
  | 'ch-bend'
  | 'co-single';

export interface FtirGroupOption {
  id: FtirGroupId;
  label: string;
  shortLabel: string;
  rangeHint: string;
}

export const FTIR_GROUP_OPTIONS: readonly FtirGroupOption[] = [
  { id: 'oh-stretch', label: 'O–H Stretch', shortLabel: 'O–H', rangeHint: '3200–3550 cm⁻¹ (broad)' },
  { id: 'ch-stretch', label: 'C–H Stretch', shortLabel: 'C–H', rangeHint: '2850–3100 cm⁻¹' },
  { id: 'co-double', label: 'C=O Stretch', shortLabel: 'C=O', rangeHint: '1670–1750 cm⁻¹ (strong)' },
  { id: 'cc-aromatic', label: 'C=C Aromatic Stretch', shortLabel: 'C=C', rangeHint: '1550–1620 cm⁻¹' },
  { id: 'ch-bend', label: 'C–H Bend', shortLabel: 'C–H bend', rangeHint: '1370–1460 cm⁻¹' },
  { id: 'co-single', label: 'C–O Stretch', shortLabel: 'C–O', rangeHint: '1000–1310 cm⁻¹ (fingerprint)' },
];

export interface FtirBandDef {
  id: string;
  wavenumberCm1: number;
  minTransmittancePct: number;
  fwhmCm1: number;
  groupId: FtirGroupId;
  groupLabel: string;
  shortLabel: string;
  isForceConstantPeak?: boolean;
}

export interface FtirSampleSpec {
  id: FtirSampleId;
  name: string;
  shortName: string;
  prepMethod: string;
  bondLabel: string;
  atom1Symbol: string;
  atom1MassU: number;
  atom2Symbol: string;
  atom2MassU: number;
  acceptedWavenumberCm1: number;
  acceptedForceConstantNm: number;
  bands: readonly FtirBandDef[];
}

export const FTIR_MIN_CM1 = 400;
export const FTIR_MAX_CM1 = 4000;
export const FTIR_FINGERPRINT_BOUNDARY_CM1 = 1500;
export const FTIR_C_CM_S = 3.0e10; // Speed of light in cm/s
export const FTIR_AMU_KG = 1.66e-27; // 1 u in kg
export const FTIR_MIN_PEAKS = 4;
export const FTIR_DUPLICATE_TOLERANCE_CM1 = 40;

export const FTIR_SAMPLES: Record<FtirSampleId, FtirSampleSpec> = {
  'liquid-film': {
    id: 'liquid-film',
    name: 'Organic Acid Liquid Film (NaCl Salt Plates)',
    shortName: 'Liquid Film (NaCl)',
    prepMethod: 'Thin capillary liquid film pressed between dry NaCl salt plates',
    bondLabel: 'C=O Carbonyl Stretch',
    atom1Symbol: 'C',
    atom1MassU: 12,
    atom2Symbol: 'O',
    atom2MassU: 16,
    acceptedWavenumberCm1: 1715,
    acceptedForceConstantNm: 1190,
    bands: [
      {
        id: 'lf-oh',
        wavenumberCm1: 3400,
        minTransmittancePct: 26,
        fwhmCm1: 240,
        groupId: 'oh-stretch',
        groupLabel: 'O–H Stretch',
        shortLabel: 'O–H',
      },
      {
        id: 'lf-ch',
        wavenumberCm1: 2920,
        minTransmittancePct: 44,
        fwhmCm1: 95,
        groupId: 'ch-stretch',
        groupLabel: 'C–H Stretch',
        shortLabel: 'C–H',
      },
      {
        id: 'lf-co2',
        wavenumberCm1: 1715,
        minTransmittancePct: 14,
        fwhmCm1: 58,
        groupId: 'co-double',
        groupLabel: 'C=O Stretch',
        shortLabel: 'C=O',
        isForceConstantPeak: true,
      },
      {
        id: 'lf-chb',
        wavenumberCm1: 1410,
        minTransmittancePct: 56,
        fwhmCm1: 68,
        groupId: 'ch-bend',
        groupLabel: 'C–H Bend',
        shortLabel: 'C–H bend',
      },
      {
        id: 'lf-co1',
        wavenumberCm1: 1050,
        minTransmittancePct: 32,
        fwhmCm1: 75,
        groupId: 'co-single',
        groupLabel: 'C–O Stretch',
        shortLabel: 'C–O',
      },
    ],
  },
  'kbr-pellet': {
    id: 'kbr-pellet',
    name: 'Benzoic Acid Solid (Pressed KBr Pellet)',
    shortName: 'Benzoic Acid (KBr)',
    prepMethod: '1 mg solid ground with 100 mg dry IR-transparent KBr pressed into a clear pellet',
    bondLabel: 'C=O Conjugated Carbonyl Stretch',
    atom1Symbol: 'C',
    atom1MassU: 12,
    atom2Symbol: 'O',
    atom2MassU: 16,
    acceptedWavenumberCm1: 1685,
    acceptedForceConstantNm: 1148,
    bands: [
      {
        id: 'kb-oh',
        wavenumberCm1: 3320,
        minTransmittancePct: 30,
        fwhmCm1: 220,
        groupId: 'oh-stretch',
        groupLabel: 'O–H Stretch',
        shortLabel: 'O–H',
      },
      {
        id: 'kb-ch',
        wavenumberCm1: 3070,
        minTransmittancePct: 52,
        fwhmCm1: 80,
        groupId: 'ch-stretch',
        groupLabel: 'C–H Stretch',
        shortLabel: 'C–H',
      },
      {
        id: 'kb-co2',
        wavenumberCm1: 1685,
        minTransmittancePct: 15,
        fwhmCm1: 55,
        groupId: 'co-double',
        groupLabel: 'C=O Stretch',
        shortLabel: 'C=O',
        isForceConstantPeak: true,
      },
      {
        id: 'kb-cc',
        wavenumberCm1: 1580,
        minTransmittancePct: 45,
        fwhmCm1: 60,
        groupId: 'cc-aromatic',
        groupLabel: 'C=C Aromatic Stretch',
        shortLabel: 'C=C',
      },
      {
        id: 'kb-co1',
        wavenumberCm1: 1290,
        minTransmittancePct: 28,
        fwhmCm1: 70,
        groupId: 'co-single',
        groupLabel: 'C–O Stretch',
        shortLabel: 'C–O',
      },
    ],
  },
};

export const FTIR_SAMPLE_LIST: readonly FtirSampleSpec[] = [
  FTIR_SAMPLES['liquid-film'],
  FTIR_SAMPLES['kbr-pellet'],
];

export interface FtirLiveReading {
  wavenumberCm1: number;
  transmittancePct: number;
  matchedBand: FtirBandDef | null;
  regionLabel: 'Functional Group Region' | 'Fingerprint Region';
  isOnBand: boolean;
}

export interface FtirRecordedPeak {
  id: string;
  sampleId: FtirSampleId;
  wavenumberCm1: number;
  transmittancePct: number;
  assignedGroupId: FtirGroupId;
  assignedGroupLabel: string;
  expectedGroupId: FtirGroupId;
  expectedGroupLabel: string;
  shortLabel: string;
  isCorrectGroup: boolean;
  isForceConstantPeak: boolean;
}

export interface FtirSummary {
  ready: boolean;
  setupMismatch: boolean;
  recordedSampleId: FtirSampleId;
  peakCount: number;
  correctGroupCount: number;
  hasForcePeak: boolean;
  forcePeak: FtirRecordedPeak | null;
  vibrationalFreqHz: number;
  reducedMassU: number;
  reducedMassKg: number;
  measuredForceConstantNm: number;
  acceptedForceConstantNm: number;
  percentError: number;
  lockReason: string | null;
}

/** Reduced mass μ = m₁ m₂ / (m₁ + m₂) in atomic mass units u */
export function computeFtirReducedMassU(m1: number, m2: number): number {
  return (m1 * m2) / (m1 + m2);
}

/** Vibrational frequency ν = c × ν̃ (Hz), with c = 3.00 × 10¹⁰ cm/s and ν̃ in cm⁻¹ */
export function wavenumberToFreqHz(wavenumberCm1: number): number {
  return FTIR_C_CM_S * Math.max(0, wavenumberCm1);
}

/** Bond force constant k = 4 π² μ ν² in N/m */
export function computeFtirForceConstantNm(reducedMassKg: number, freqHz: number): number {
  return 4 * Math.PI * Math.PI * reducedMassKg * freqHz * freqHz;
}

export function evaluateFtirSpectrum(
  sampleId: FtirSampleId,
  wavenumberCm1: number,
  powerOn: boolean
): FtirLiveReading {
  const clamped = Math.max(FTIR_MIN_CM1, Math.min(FTIR_MAX_CM1, wavenumberCm1));
  const regionLabel =
    clamped >= FTIR_FINGERPRINT_BOUNDARY_CM1
      ? 'Functional Group Region'
      : 'Fingerprint Region';

  if (!powerOn) {
    return {
      wavenumberCm1: clamped,
      transmittancePct: 0,
      matchedBand: null,
      regionLabel,
      isOnBand: false,
    };
  }

  const spec = FTIR_SAMPLES[sampleId];
  let baseline = 94.5 + Math.sin(clamped * 0.013) * 0.8;
  let totalDip = 0;
  let matchedBand: FtirBandDef | null = null;
  let bestDist = Infinity;

  for (const band of spec.bands) {
    const dist = Math.abs(clamped - band.wavenumberCm1);
    const hwhm = band.fwhmCm1 / 2;
    const depth = 94.5 - band.minTransmittancePct;
    const lorentz = 1 / (1 + (dist / hwhm) ** 2);
    totalDip += depth * lorentz;
    if (dist < bestDist) {
      bestDist = dist;
      if (dist <= 30) matchedBand = band;
    }
  }

  const transmittancePct = Number(Math.max(8, Math.min(98, baseline - totalDip)).toFixed(1));

  return {
    wavenumberCm1: matchedBand ? matchedBand.wavenumberCm1 : clamped,
    transmittancePct,
    matchedBand,
    regionLabel,
    isOnBand: matchedBand !== null,
  };
}

export function generateFtirCurve(
  sampleId: FtirSampleId
): Array<{ wavenumberCm1: number; transmittancePct: number }> {
  const pts: Array<{ wavenumberCm1: number; transmittancePct: number }> = [];
  for (let wn = FTIR_MAX_CM1; wn >= FTIR_MIN_CM1; wn -= 15) {
    const m = evaluateFtirSpectrum(sampleId, wn, true);
    pts.push({ wavenumberCm1: wn, transmittancePct: m.transmittancePct });
  }
  return pts;
}

export function isDuplicateFtirPeak(
  readings: readonly FtirRecordedPeak[],
  wavenumberCm1: number
): boolean {
  return readings.some(
    (r) => Math.abs(r.wavenumberCm1 - wavenumberCm1) < FTIR_DUPLICATE_TOLERANCE_CM1
  );
}

export function createFtirReading(
  sampleId: FtirSampleId,
  m: FtirLiveReading,
  assignedGroupId: FtirGroupId,
  id: string
): FtirRecordedPeak | null {
  if (!m.isOnBand || !m.matchedBand) return null;
  const assignedOpt =
    FTIR_GROUP_OPTIONS.find((g) => g.id === assignedGroupId) ?? FTIR_GROUP_OPTIONS[0];
  return {
    id,
    sampleId,
    wavenumberCm1: m.matchedBand.wavenumberCm1,
    transmittancePct: m.transmittancePct,
    assignedGroupId,
    assignedGroupLabel: assignedOpt.label,
    expectedGroupId: m.matchedBand.groupId,
    expectedGroupLabel: m.matchedBand.groupLabel,
    shortLabel: m.matchedBand.shortLabel,
    isCorrectGroup: assignedGroupId === m.matchedBand.groupId,
    isForceConstantPeak: Boolean(m.matchedBand.isForceConstantPeak),
  };
}

export function summarizeFtirExperiment(
  readings: readonly FtirRecordedPeak[],
  currentSampleId: FtirSampleId
): FtirSummary {
  const recordedSampleId: FtirSampleId =
    readings.length > 0 ? readings[0].sampleId : currentSampleId;
  const setupMismatch = readings.length > 0 && recordedSampleId !== currentSampleId;
  const spec = FTIR_SAMPLES[recordedSampleId];

  const forcePeak = readings.find((r) => r.isForceConstantPeak) ?? null;
  const hasForcePeak = forcePeak !== null;
  const correctGroupCount = readings.filter((r) => r.isCorrectGroup).length;
  const allGroupsCorrect = readings.length > 0 && correctGroupCount === readings.length;

  const ready = readings.length >= FTIR_MIN_PEAKS && hasForcePeak && allGroupsCorrect;

  let lockReason: string | null = null;
  if (readings.length < FTIR_MIN_PEAKS) {
    lockReason = `Record at least ${FTIR_MIN_PEAKS} distinct FTIR absorption dips (including the strong C=O stretch peak with correct functional group assignments) to unlock Calculation and Result. Currently recorded: ${readings.length}/${FTIR_MIN_PEAKS}.`;
  } else if (!hasForcePeak) {
    lockReason = `You recorded ${readings.length} bands, but the C=O stretching band (near ${spec.acceptedWavenumberCm1} cm⁻¹) is missing. Record the C=O band to calculate its bond force constant k.`;
  } else if (!allGroupsCorrect) {
    lockReason = `One or more recorded peaks have an incorrect functional group label (${correctGroupCount}/${readings.length} correct). Delete and re-record any misassigned band to unlock the Result.`;
  }

  const reducedMassU = computeFtirReducedMassU(spec.atom1MassU, spec.atom2MassU);
  const reducedMassKg = reducedMassU * FTIR_AMU_KG;
  const vibrationalFreqHz = forcePeak ? wavenumberToFreqHz(forcePeak.wavenumberCm1) : 0;
  const measuredForceConstantNm = forcePeak
    ? computeFtirForceConstantNm(reducedMassKg, vibrationalFreqHz)
    : 0;
  const percentError =
    ready && spec.acceptedForceConstantNm > 0
      ? (Math.abs(measuredForceConstantNm - spec.acceptedForceConstantNm) /
          spec.acceptedForceConstantNm) *
        100
      : 0;

  return {
    ready,
    setupMismatch,
    recordedSampleId,
    peakCount: readings.length,
    correctGroupCount,
    hasForcePeak,
    forcePeak,
    vibrationalFreqHz,
    reducedMassU,
    reducedMassKg,
    measuredForceConstantNm,
    acceptedForceConstantNm: spec.acceptedForceConstantNm,
    percentError,
    lockReason,
  };
}
