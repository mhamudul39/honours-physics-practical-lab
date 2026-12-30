export type RamanSampleId = 'ccl4' | 'silicon';

export type RamanBranch = 'stokes' | 'anti-stokes' | 'rayleigh';

export const RAMAN_LASER_NM = 532.0; // Frequency-doubled Nd:YAG 532 nm green laser
export const RAMAN_C_CM_S = 3.0e10; // Speed of light in cm/s
export const RAMAN_AMU_KG = 1.66e-27; // Atomic mass unit in kg
export const RAMAN_MIN_PEAKS = 3;
export const RAMAN_DUPLICATE_TOLERANCE_CM1 = 12;
export const RAMAN_PEAK_LOCK_TOLERANCE_CM1 = 14;

export interface RamanPeakDefinition {
  id: string;
  shiftCm1: number; // Positive for Stokes, negative for Anti-Stokes, 0 for Rayleigh
  relativeIntensity: number; // 0–100%
  fwhmCm1: number;
  branch: RamanBranch;
  modeLabel: string;
  isMainForceMode?: boolean;
}

export interface RamanSampleSpec {
  id: RamanSampleId;
  name: string;
  shortName: string;
  containerNote: string;
  bondName: string;
  atom1Symbol: string;
  atom1MassU: number;
  atom2Symbol: string;
  atom2MassU: number;
  acceptedShiftCm1: number;
  acceptedForceConstantNm: number;
  scanMinCm1: number;
  scanMaxCm1: number;
  peaks: RamanPeakDefinition[];
}

export interface RamanSetupState {
  sampleId: RamanSampleId;
}

export interface RamanReading {
  id: string;
  sampleId: RamanSampleId;
  scatteredWavelengthNm: number;
  ramanShiftCm1: number;
  relativeIntensity: number;
  branch: 'stokes' | 'anti-stokes';
  modeLabel: string;
  isMainForceMode: boolean;
}

export interface RamanLiveMeasurement {
  shiftCm1: number;
  scatteredWavelengthNm: number;
  relativeIntensity: number;
  branch: RamanBranch;
  isOnRamanPeak: boolean;
  isOnRayleigh: boolean;
  matchedPeak: RamanPeakDefinition | null;
}

export interface RamanSummary {
  ready: boolean;
  peakCount: number;
  hasMainPeak: boolean;
  setupMismatch: boolean;
  recordedSetup: RamanSetupState;
  mainPeak: RamanReading | null;
  invLambdaIncidentCm1: number;
  invLambdaScatteredCm1: number;
  measuredShiftCm1: number;
  vibrationalFreqHz: number;
  reducedMassU: number;
  reducedMassKg: number;
  forceConstantNm: number;
  acceptedShiftCm1: number;
  acceptedForceConstantNm: number;
  shiftPercentError: number;
  forceConstantPercentError: number;
}

/** Convert Raman shift (cm⁻¹) to scattered wavelength (nm) for λᵢ = 532.00 nm */
export function shiftCm1ToScatteredNm(shiftCm1: number, laserNm: number = RAMAN_LASER_NM): number {
  const invIncidentCm1 = 1e7 / laserNm;
  const invScatteredCm1 = invIncidentCm1 - shiftCm1;
  return 1e7 / invScatteredCm1;
}

/** Compute Raman shift Δν̃ = (1/λᵢ − 1/λₛ) in cm⁻¹ from wavelengths in nm */
export function wavelengthsToShiftCm1(
  scatteredNm: number,
  laserNm: number = RAMAN_LASER_NM
): number {
  const lambdaIncidentCm = laserNm * 1e-7;
  const lambdaScatteredCm = scatteredNm * 1e-7;
  return 1 / lambdaIncidentCm - 1 / lambdaScatteredCm;
}

/** Reduced mass μ = (m₁ m₂) / (m₁ + m₂) in atomic mass units (u) */
export function computeReducedMassU(m1U: number, m2U: number): number {
  return (m1U * m2U) / (m1U + m2U);
}

/** Force constant k = 4 π² μ ν² (in N/m) from Raman shift Δν̃ (cm⁻¹) and reduced mass (u) */
export function computeForceConstantFromShift(
  shiftCm1: number,
  reducedMassU: number
): {
  vibrationalFreqHz: number;
  reducedMassKg: number;
  forceConstantNm: number;
} {
  const vibrationalFreqHz = RAMAN_C_CM_S * Math.abs(shiftCm1);
  const reducedMassKg = reducedMassU * RAMAN_AMU_KG;
  const forceConstantNm = 4 * Math.PI * Math.PI * reducedMassKg * vibrationalFreqHz * vibrationalFreqHz;
  return { vibrationalFreqHz, reducedMassKg, forceConstantNm };
}

export const RAMAN_SAMPLES: Record<RamanSampleId, RamanSampleSpec> = {
  ccl4: {
    id: 'ccl4',
    name: 'Carbon Tetrachloride (CCl₄) Liquid',
    shortName: 'CCl₄ Liquid',
    containerNote: 'Optical quartz cuvette (10 mm path)',
    bondName: 'C–Cl symmetric stretch',
    atom1Symbol: 'C',
    atom1MassU: 12.0,
    atom2Symbol: 'Cl',
    atom2MassU: 35.5,
    acceptedShiftCm1: 459.0,
    acceptedForceConstantNm: 111.4,
    scanMinCm1: -600,
    scanMaxCm1: 950,
    peaks: [
      {
        id: 'ccl4-as-459',
        shiftCm1: -459.0,
        relativeIntensity: 14.2,
        fwhmCm1: 12,
        branch: 'anti-stokes',
        modeLabel: 'Anti-Stokes A₁ (ν₁)',
      },
      {
        id: 'ccl4-as-314',
        shiftCm1: -314.0,
        relativeIntensity: 20.5,
        fwhmCm1: 13,
        branch: 'anti-stokes',
        modeLabel: 'Anti-Stokes T₂ (ν₄)',
      },
      {
        id: 'ccl4-as-218',
        shiftCm1: -218.0,
        relativeIntensity: 25.0,
        fwhmCm1: 12,
        branch: 'anti-stokes',
        modeLabel: 'Anti-Stokes E (ν₂)',
      },
      {
        id: 'ccl4-rayleigh',
        shiftCm1: 0.0,
        relativeIntensity: 18.0,
        fwhmCm1: 8,
        branch: 'rayleigh',
        modeLabel: 'Rayleigh Reference (Notch Filtered)',
      },
      {
        id: 'ccl4-s-218',
        shiftCm1: 218.0,
        relativeIntensity: 62.0,
        fwhmCm1: 12,
        branch: 'stokes',
        modeLabel: 'Stokes E bend (ν₂)',
      },
      {
        id: 'ccl4-s-314',
        shiftCm1: 314.0,
        relativeIntensity: 78.5,
        fwhmCm1: 13,
        branch: 'stokes',
        modeLabel: 'Stokes T₂ bend (ν₄)',
      },
      {
        id: 'ccl4-s-459',
        shiftCm1: 459.0,
        relativeIntensity: 100.0,
        fwhmCm1: 11,
        branch: 'stokes',
        modeLabel: 'Stokes A₁ C–Cl stretch (ν₁)',
        isMainForceMode: true,
      },
      {
        id: 'ccl4-s-762',
        shiftCm1: 762.0,
        relativeIntensity: 38.0,
        fwhmCm1: 16,
        branch: 'stokes',
        modeLabel: 'Stokes T₂ stretch (ν₃)',
      },
      {
        id: 'ccl4-s-790',
        shiftCm1: 790.0,
        relativeIntensity: 42.0,
        fwhmCm1: 16,
        branch: 'stokes',
        modeLabel: 'Stokes Fermi doublet (ν₁ + ν₄)',
      },
    ],
  },
  silicon: {
    id: 'silicon',
    name: 'Crystalline Silicon (Si) Wafer',
    shortName: 'Silicon Wafer',
    containerNote: 'Single-crystal Si(1 0 0) wafer on backscattering stage',
    bondName: 'Si–Si optical phonon',
    atom1Symbol: 'Si',
    atom1MassU: 28.09,
    atom2Symbol: 'Si',
    atom2MassU: 28.09,
    acceptedShiftCm1: 520.5,
    acceptedForceConstantNm: 224.4,
    scanMinCm1: -650,
    scanMaxCm1: 1100,
    peaks: [
      {
        id: 'si-as-520',
        shiftCm1: -520.5,
        relativeIntensity: 9.5,
        fwhmCm1: 9,
        branch: 'anti-stokes',
        modeLabel: 'Anti-Stokes Optical Phonon',
      },
      {
        id: 'si-rayleigh',
        shiftCm1: 0.0,
        relativeIntensity: 18.0,
        fwhmCm1: 8,
        branch: 'rayleigh',
        modeLabel: 'Rayleigh Reference (Notch Filtered)',
      },
      {
        id: 'si-s-302',
        shiftCm1: 302.0,
        relativeIntensity: 24.0,
        fwhmCm1: 22,
        branch: 'stokes',
        modeLabel: 'Stokes 2TA acoustic overtone',
      },
      {
        id: 'si-s-520',
        shiftCm1: 520.5,
        relativeIntensity: 100.0,
        fwhmCm1: 8,
        branch: 'stokes',
        modeLabel: 'Stokes Si–Si optical phonon',
        isMainForceMode: true,
      },
      {
        id: 'si-s-965',
        shiftCm1: 965.0,
        relativeIntensity: 18.5,
        fwhmCm1: 28,
        branch: 'stokes',
        modeLabel: 'Stokes 2TO optical overtone',
      },
    ],
  },
};

export const RAMAN_SAMPLE_LIST: RamanSampleSpec[] = [
  RAMAN_SAMPLES.ccl4,
  RAMAN_SAMPLES.silicon,
];

/** Evaluate synthetic Lorentzian-Gaussian CCD Raman intensity at a given Raman shift (cm⁻¹) */
export function evaluateRamanSpectrum(
  sampleId: RamanSampleId,
  shiftCm1: number,
  powerOn: boolean
): RamanLiveMeasurement {
  const spec = RAMAN_SAMPLES[sampleId];
  const scatteredWavelengthNm = shiftCm1ToScatteredNm(shiftCm1);
  const branch: RamanBranch =
    Math.abs(shiftCm1) < 10 ? 'rayleigh' : shiftCm1 > 0 ? 'stokes' : 'anti-stokes';

  if (!powerOn) {
    return {
      shiftCm1,
      scatteredWavelengthNm,
      relativeIntensity: 0,
      branch,
      isOnRamanPeak: false,
      isOnRayleigh: Math.abs(shiftCm1) < 10,
      matchedPeak: null,
    };
  }

  let intensity = 2.2;
  let bestPeak: RamanPeakDefinition | null = null;
  let bestDist = Infinity;

  for (const peak of spec.peaks) {
    const dx = shiftCm1 - peak.shiftCm1;
    const hw = peak.fwhmCm1 / 2;
    const lorentz = 1 / (1 + (dx / hw) ** 2);
    const gauss = Math.exp(-Math.LN2 * (dx / hw) ** 2);
    const shape = 0.65 * lorentz + 0.35 * gauss;
    intensity += Math.max(0, peak.relativeIntensity - 2.2) * shape;

    const dist = Math.abs(dx);
    if (dist < bestDist) {
      bestDist = dist;
      bestPeak = peak;
    }
  }

  const clampedIntensity = Math.min(100, Math.max(0, intensity));
  const isLocked = bestPeak !== null && bestDist <= RAMAN_PEAK_LOCK_TOLERANCE_CM1;
  const isOnRayleigh = isLocked && bestPeak?.branch === 'rayleigh';
  const isOnRamanPeak = isLocked && bestPeak?.branch !== 'rayleigh';

  return {
    shiftCm1,
    scatteredWavelengthNm,
    relativeIntensity: Number(clampedIntensity.toFixed(1)),
    branch,
    isOnRamanPeak,
    isOnRayleigh,
    matchedPeak: isLocked ? bestPeak : null,
  };
}

/** Check if a Raman shift reading duplicates an already recorded peak */
export function isDuplicateRamanPeak(
  readings: RamanReading[],
  candidateShiftCm1: number
): boolean {
  return readings.some(
    (r) => Math.abs(r.ramanShiftCm1 - candidateShiftCm1) < RAMAN_DUPLICATE_TOLERANCE_CM1
  );
}

/** Build a clean recorded RamanReading from a matched spectrometer peak */
export function createRamanReading(
  sampleId: RamanSampleId,
  shiftCm1: number,
  measurement: RamanLiveMeasurement,
  id: string
): RamanReading | null {
  if (!measurement.isOnRamanPeak || !measurement.matchedPeak) {
    return null;
  }
  const peak = measurement.matchedPeak;
  if (peak.branch === 'rayleigh') {
    return null;
  }
  const measuredShift = Number(shiftCm1.toFixed(1));
  const scatteredWavelengthNm = Number(shiftCm1ToScatteredNm(measuredShift).toFixed(2));
  return {
    id,
    sampleId,
    scatteredWavelengthNm,
    ramanShiftCm1: measuredShift,
    relativeIntensity: measurement.relativeIntensity,
    branch: peak.branch,
    modeLabel: peak.modeLabel,
    isMainForceMode: Boolean(peak.isMainForceMode),
  };
}

/** Summarize recorded Raman peaks, lock state, and force constant calculation */
export function summarizeRamanExperiment(
  readings: RamanReading[],
  activeSetup: RamanSetupState
): RamanSummary {
  const recordedSampleId: RamanSampleId =
    readings.length > 0 ? readings[0].sampleId : activeSetup.sampleId;
  const recordedSetup: RamanSetupState = { sampleId: recordedSampleId };
  const setupMismatch = readings.length > 0 && recordedSampleId !== activeSetup.sampleId;
  const spec = RAMAN_SAMPLES[recordedSampleId];

  const reducedMassU = computeReducedMassU(spec.atom1MassU, spec.atom2MassU);
  const reducedMassKg = reducedMassU * RAMAN_AMU_KG;
  const invLambdaIncidentCm1 = 1 / (RAMAN_LASER_NM * 1e-7);

  // Locate the main stretching / optical phonon Stokes peak
  const mainPeak =
    readings.find((r) => r.isMainForceMode && r.branch === 'stokes') ??
    readings.find(
      (r) =>
        r.branch === 'stokes' &&
        Math.abs(r.ramanShiftCm1 - spec.acceptedShiftCm1) <= 25
    ) ??
    null;

  const hasMainPeak = mainPeak !== null;
  const ready = readings.length >= RAMAN_MIN_PEAKS && hasMainPeak;

  if (!ready || !mainPeak) {
    return {
      ready: false,
      peakCount: readings.length,
      hasMainPeak,
      setupMismatch,
      recordedSetup,
      mainPeak,
      invLambdaIncidentCm1,
      invLambdaScatteredCm1: 0,
      measuredShiftCm1: 0,
      vibrationalFreqHz: 0,
      reducedMassU,
      reducedMassKg,
      forceConstantNm: 0,
      acceptedShiftCm1: spec.acceptedShiftCm1,
      acceptedForceConstantNm: spec.acceptedForceConstantNm,
      shiftPercentError: 0,
      forceConstantPercentError: 0,
    };
  }

  const invLambdaScatteredCm1 = 1 / (mainPeak.scatteredWavelengthNm * 1e-7);
  const measuredShiftCm1 = wavelengthsToShiftCm1(mainPeak.scatteredWavelengthNm);
  const { vibrationalFreqHz, forceConstantNm } = computeForceConstantFromShift(
    measuredShiftCm1,
    reducedMassU
  );

  const shiftPercentError =
    (Math.abs(measuredShiftCm1 - spec.acceptedShiftCm1) / spec.acceptedShiftCm1) * 100;
  const forceConstantPercentError =
    (Math.abs(forceConstantNm - spec.acceptedForceConstantNm) / spec.acceptedForceConstantNm) *
    100;

  return {
    ready: true,
    peakCount: readings.length,
    hasMainPeak: true,
    setupMismatch,
    recordedSetup,
    mainPeak,
    invLambdaIncidentCm1,
    invLambdaScatteredCm1,
    measuredShiftCm1,
    vibrationalFreqHz,
    reducedMassU,
    reducedMassKg,
    forceConstantNm,
    acceptedShiftCm1: spec.acceptedShiftCm1,
    acceptedForceConstantNm: spec.acceptedForceConstantNm,
    shiftPercentError,
    forceConstantPercentError,
  };
}
