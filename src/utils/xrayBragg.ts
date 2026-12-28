export type XrayCrystalId = 'nacl200' | 'kcl200' | 'si111' | 'calcite104';

export type XraySourceId = 'cuKa' | 'moKa' | 'coKa' | 'custom';

export interface XrayCrystalSample {
  id: XrayCrystalId;
  name: string;
  shortLabel: string;
  planeHkl: string;
  latticeConstantA: number | null;
  referenceDAngstrom: number;
  crystalSystem: string;
  peakBaseIntensity: number;
  fwhmDeg: number;
}

export interface XraySourcePreset {
  id: Exclude<XraySourceId, 'custom'>;
  label: string;
  target: string;
  wavelengthAngstrom: number;
}

export const XRAY_MIN_READINGS = 3;
export const XRAY_TWO_THETA_MIN = 10;
export const XRAY_TWO_THETA_MAX = 135;
export const XRAY_PEAK_THRESHOLD_CPS = 150;

export const XRAY_SOURCE_PRESETS: Record<Exclude<XraySourceId, 'custom'>, XraySourcePreset> = {
  cuKa: {
    id: 'cuKa',
    label: 'Cu Kα (1.5406 Å)',
    target: 'Copper (Cu Kα)',
    wavelengthAngstrom: 1.5406,
  },
  moKa: {
    id: 'moKa',
    label: 'Mo Kα (0.7107 Å)',
    target: 'Molybdenum (Mo Kα)',
    wavelengthAngstrom: 0.7107,
  },
  coKa: {
    id: 'coKa',
    label: 'Co Kα (1.7889 Å)',
    target: 'Cobalt (Co Kα)',
    wavelengthAngstrom: 1.7889,
  },
};

export const XRAY_SOURCE_LIST: XraySourcePreset[] = [
  XRAY_SOURCE_PRESETS.cuKa,
  XRAY_SOURCE_PRESETS.moKa,
  XRAY_SOURCE_PRESETS.coKa,
];

export const XRAY_CRYSTALS: Record<XrayCrystalId, XrayCrystalSample> = {
  nacl200: {
    id: 'nacl200',
    name: 'Rock Salt — NaCl (200) Cleavage',
    shortLabel: 'NaCl (200)',
    planeHkl: 'NaCl (200)',
    latticeConstantA: 5.64,
    referenceDAngstrom: 2.82,
    crystalSystem: 'Face-Centered Cubic (FCC)',
    peakBaseIntensity: 4200,
    fwhmDeg: 1.1,
  },
  kcl200: {
    id: 'kcl200',
    name: 'Sylvite — KCl (200) Cleavage',
    shortLabel: 'KCl (200)',
    planeHkl: 'KCl (200)',
    latticeConstantA: 6.292,
    referenceDAngstrom: 3.146,
    crystalSystem: 'Face-Centered Cubic (FCC)',
    peakBaseIntensity: 3900,
    fwhmDeg: 1.15,
  },
  si111: {
    id: 'si111',
    name: 'Silicon Single Crystal — Si (111)',
    shortLabel: 'Si (111)',
    planeHkl: 'Si (111)',
    latticeConstantA: 5.4309,
    referenceDAngstrom: 3.1355,
    crystalSystem: 'Diamond Cubic',
    peakBaseIntensity: 4600,
    fwhmDeg: 0.9,
  },
  calcite104: {
    id: 'calcite104',
    name: 'Calcite — CaCO₃ (104) Cleavage',
    shortLabel: 'Calcite (104)',
    planeHkl: 'CaCO₃ (104)',
    latticeConstantA: null,
    referenceDAngstrom: 3.035,
    crystalSystem: 'Trigonal (Rhombohedral)',
    peakBaseIntensity: 3750,
    fwhmDeg: 1.05,
  },
};

export const XRAY_CRYSTAL_LIST: XrayCrystalSample[] = [
  XRAY_CRYSTALS.nacl200,
  XRAY_CRYSTALS.kcl200,
  XRAY_CRYSTALS.si111,
  XRAY_CRYSTALS.calcite104,
];

interface PlaneCatalogEntry {
  crystalId?: XrayCrystalId;
  label: string;
  planeHkl: string;
  dAngstrom: number;
}

const CRYSTAL_PLANE_CATALOG: PlaneCatalogEntry[] = [
  { crystalId: 'nacl200', label: 'NaCl (200) — Rock Salt', planeHkl: '(200)', dAngstrom: 2.82 },
  { crystalId: 'kcl200', label: 'KCl (200) — Sylvite', planeHkl: '(200)', dAngstrom: 3.146 },
  { crystalId: 'si111', label: 'Si (111) — Silicon Wafer', planeHkl: '(111)', dAngstrom: 3.1355 },
  { crystalId: 'calcite104', label: 'CaCO₃ (104) — Calcite', planeHkl: '(104)', dAngstrom: 3.035 },
  { label: 'LiF (200) — Lithium Fluoride', planeHkl: '(200)', dAngstrom: 2.014 },
  { label: 'NaCl (220) — Rock Salt', planeHkl: '(220)', dAngstrom: 1.994 },
  { label: 'Cu (111) — Copper', planeHkl: '(111)', dAngstrom: 2.087 },
];

export function roundTo(value: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

export function makeXraySetupSignature(crystalId: XrayCrystalId, wavelengthAngstrom: number): string {
  return `${crystalId}|lam=${wavelengthAngstrom.toFixed(4)}`;
}

export interface TheoreticalBraggPeak {
  orderN: number;
  thetaDeg: number;
  twoThetaDeg: number;
  peakIntensityCps: number;
}

/**
 * Computes all physically observable Bragg diffraction orders n = 1..6 within [XRAY_TWO_THETA_MIN, XRAY_TWO_THETA_MAX].
 */
export function computeBraggPeaksForSetup(
  crystalId: XrayCrystalId,
  wavelengthAngstrom: number
): TheoreticalBraggPeak[] {
  const crystal = XRAY_CRYSTALS[crystalId];
  if (!crystal || !Number.isFinite(wavelengthAngstrom) || wavelengthAngstrom <= 0.1) {
    return [];
  }

  const peaks: TheoreticalBraggPeak[] = [];
  for (let n = 1; n <= 6; n++) {
    const sinTheta = (n * wavelengthAngstrom) / (2 * crystal.referenceDAngstrom);
    if (sinTheta >= 0.96) break;
    const thetaDeg = (Math.asin(sinTheta) * 180) / Math.PI;
    const twoThetaDeg = 2 * thetaDeg;
    if (twoThetaDeg >= XRAY_TWO_THETA_MIN && twoThetaDeg <= XRAY_TWO_THETA_MAX) {
      // Higher orders decrease naturally due to atomic form factor & Lorentz-polarization factor
      const decay = 1 / Math.pow(n, 1.25);
      const peakIntensityCps = Math.round(crystal.peakBaseIntensity * decay);
      peaks.push({
        orderN: n,
        thetaDeg: roundTo(thetaDeg, 3),
        twoThetaDeg: roundTo(twoThetaDeg, 2),
        peakIntensityCps,
      });
    }
  }
  return peaks;
}

/**
 * Deterministic X-ray counter intensity (counts per second) at detector angle 2θ.
 * Combines smooth Bremsstrahlung background with pseudo-Voigt Bragg peaks.
 */
export function computeDetectorIntensityCps(
  crystalId: XrayCrystalId,
  wavelengthAngstrom: number,
  twoThetaDeg: number
): number {
  const crystal = XRAY_CRYSTALS[crystalId];
  if (!crystal || !Number.isFinite(wavelengthAngstrom) || !Number.isFinite(twoThetaDeg)) {
    return 0;
  }

  // Smooth Bremsstrahlung + detector floor (~22-36 cps)
  const bg = 20 + 16 * Math.exp(-twoThetaDeg / 65) + 2.5 * Math.sin(twoThetaDeg * 0.37);
  const peaks = computeBraggPeaksForSetup(crystalId, wavelengthAngstrom);
  const halfWidth = crystal.fwhmDeg / 2;

  let signal = bg;
  for (const pk of peaks) {
    const delta = twoThetaDeg - pk.twoThetaDeg;
    const u = delta / halfWidth;
    const gauss = Math.exp(-Math.LN2 * u * u);
    const lorentz = 1 / (1 + u * u);
    const voigt = 0.65 * gauss + 0.35 * lorentz;
    signal += pk.peakIntensityCps * voigt;
  }

  return Math.max(10, Math.round(signal));
}

export interface XrayLiveInput {
  powerOn: boolean;
  crystalId: XrayCrystalId;
  wavelengthAngstrom: number;
  twoThetaDeg: number;
  selectedOrderN: number;
}

export interface XrayLiveState {
  powerOn: boolean;
  crystalId: XrayCrystalId;
  wavelengthAngstrom: number;
  validWavelength: boolean;
  setupSignature: string;
  twoThetaDeg: number;
  thetaDeg: number;
  selectedOrderN: number;
  intensityCps: number | null;
  onBraggPeak: boolean;
  liveSinTheta: number | null;
  liveDPreview: number | null;
  statusText: string;
}

export function computeXrayLiveState(input: XrayLiveInput): XrayLiveState {
  const { powerOn, crystalId, wavelengthAngstrom, twoThetaDeg, selectedOrderN } = input;
  const clamped2Theta = roundTo(
    Math.min(XRAY_TWO_THETA_MAX, Math.max(XRAY_TWO_THETA_MIN, twoThetaDeg)),
    2
  );
  const thetaDeg = roundTo(clamped2Theta / 2, 3);
  const validWavelength =
    Number.isFinite(wavelengthAngstrom) && wavelengthAngstrom >= 0.4 && wavelengthAngstrom <= 2.5;
  const cleanLambda = validWavelength ? roundTo(wavelengthAngstrom, 4) : 1.5406;
  const setupSignature = makeXraySetupSignature(crystalId, cleanLambda);

  if (!powerOn) {
    return {
      powerOn: false,
      crystalId,
      wavelengthAngstrom: cleanLambda,
      validWavelength,
      setupSignature,
      twoThetaDeg: clamped2Theta,
      thetaDeg,
      selectedOrderN,
      intensityCps: null,
      onBraggPeak: false,
      liveSinTheta: null,
      liveDPreview: null,
      statusText:
        'X-Ray Tube HV Power is OFF. Switch Power ON to energize the beam and sweep the 2θ detector.',
    };
  }

  if (!validWavelength) {
    return {
      powerOn: true,
      crystalId,
      wavelengthAngstrom,
      validWavelength: false,
      setupSignature,
      twoThetaDeg: clamped2Theta,
      thetaDeg,
      selectedOrderN,
      intensityCps: null,
      onBraggPeak: false,
      liveSinTheta: null,
      liveDPreview: null,
      statusText: 'Enter a valid X-ray wavelength λ between 0.40 Å and 2.50 Å.',
    };
  }

  const intensityCps = computeDetectorIntensityCps(crystalId, cleanLambda, clamped2Theta);
  const onBraggPeak = intensityCps >= XRAY_PEAK_THRESHOLD_CPS;
  const liveSinTheta = Math.sin((thetaDeg * Math.PI) / 180);
  const liveDPreview =
    onBraggPeak && liveSinTheta > 1e-6
      ? (selectedOrderN * cleanLambda) / (2 * liveSinTheta)
      : null;

  const statusText = onBraggPeak
    ? `Bragg peak detected at 2θ = ${clamped2Theta.toFixed(2)}° (θ = ${thetaDeg.toFixed(2)}°) · Counter = ${intensityCps} cps. Select order n = ${selectedOrderN} and record.`
    : `Scanning 2θ = ${clamped2Theta.toFixed(2)}° (θ = ${thetaDeg.toFixed(2)}°) · Background = ${intensityCps} cps. Rotate detector arm to locate a Bragg peak.`;

  return {
    powerOn: true,
    crystalId,
    wavelengthAngstrom: cleanLambda,
    validWavelength: true,
    setupSignature,
    twoThetaDeg: clamped2Theta,
    thetaDeg,
    selectedOrderN,
    intensityCps,
    onBraggPeak,
    liveSinTheta,
    liveDPreview,
    statusText,
  };
}

export interface XrayBraggReading {
  id: string;
  crystalId: XrayCrystalId;
  wavelengthAngstrom: number;
  setupSignature: string;
  orderN: number;
  twoThetaDeg: number;
  thetaDeg: number;
  sinTheta: number;
  intensityCps: number;
  dAngstrom: number;
}

export interface ValidationResult {
  ok: boolean;
  reason: string | null;
}

export function validateXrayReading(
  live: XrayLiveState,
  readings: XrayBraggReading[]
): ValidationResult {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch X-Ray Tube HV Power ON before recording diffraction peaks.',
    };
  }
  if (!live.validWavelength || live.intensityCps === null) {
    return {
      ok: false,
      reason: 'Enter a valid X-ray wavelength λ (0.40–2.50 Å) before recording.',
    };
  }
  if (readings.length > 0 && readings[0].setupSignature !== live.setupSignature) {
    return {
      ok: false,
      reason:
        'Crystal sample or X-ray wavelength changed after recording. Restore the recorded setup to add more peaks, or clear the table to start a fresh scan.',
    };
  }
  if (!live.onBraggPeak) {
    return {
      ok: false,
      reason: `Counter reads background only (${live.intensityCps} cps < ${XRAY_PEAK_THRESHOLD_CPS} cps). Sweep 2θ until intensity spikes at a Bragg peak.`,
    };
  }
  const isDuplicateAngle = readings.some(
    (r) =>
      r.setupSignature === live.setupSignature &&
      Math.abs(r.twoThetaDeg - live.twoThetaDeg) < 0.25
  );
  if (isDuplicateAngle) {
    return {
      ok: false,
      reason: `Duplicate peak near 2θ = ${live.twoThetaDeg.toFixed(2)}° already recorded. Sweep the detector to a different diffraction peak.`,
    };
  }
  const isDuplicateOrder = readings.some(
    (r) => r.setupSignature === live.setupSignature && r.orderN === live.selectedOrderN
  );
  if (isDuplicateOrder) {
    return {
      ok: false,
      reason: `Diffraction order n = ${live.selectedOrderN} is already recorded. Select the matching order n for this peak.`,
    };
  }
  return { ok: true, reason: null };
}

export function createXrayReading(live: XrayLiveState): XrayBraggReading {
  const twoThetaDeg = roundTo(live.twoThetaDeg, 2);
  const thetaDeg = roundTo(twoThetaDeg / 2, 3);
  const sinTheta = Math.sin((thetaDeg * Math.PI) / 180);
  const dAngstrom = (live.selectedOrderN * live.wavelengthAngstrom) / (2 * sinTheta);
  return {
    id: `xrd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    crystalId: live.crystalId,
    wavelengthAngstrom: live.wavelengthAngstrom,
    setupSignature: live.setupSignature,
    orderN: live.selectedOrderN,
    twoThetaDeg,
    thetaDeg,
    sinTheta,
    intensityCps: live.intensityCps ?? 0,
    dAngstrom,
  };
}

export function identifyCrystalPlane(
  measuredD: number,
  recordedCrystalId: XrayCrystalId
): { label: string; planeHkl: string; matchedRefD: number; diffAngstrom: number } {
  const sample = XRAY_CRYSTALS[recordedCrystalId];
  const sampleDiff = Math.abs(measuredD - sample.referenceDAngstrom);
  // If within 3% of the active crystal's cleavage plane, identify it directly
  if (sampleDiff / sample.referenceDAngstrom <= 0.03) {
    return {
      label: sample.name,
      planeHkl: sample.planeHkl,
      matchedRefD: sample.referenceDAngstrom,
      diffAngstrom: sampleDiff,
    };
  }
  let best = CRYSTAL_PLANE_CATALOG[0];
  let bestDiff = Math.abs(measuredD - best.dAngstrom);
  for (const item of CRYSTAL_PLANE_CATALOG) {
    const diff = Math.abs(measuredD - item.dAngstrom);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = item;
    }
  }
  return {
    label: best.label,
    planeHkl: best.planeHkl,
    matchedRefD: best.dAngstrom,
    diffAngstrom: bestDiff,
  };
}

export interface XraySummary {
  totalReadings: number;
  distinctReadingsCount: number;
  sortedReadings: XrayBraggReading[];
  recordedSetup: {
    crystalId: XrayCrystalId;
    wavelengthAngstrom: number;
    setupSignature: string;
  } | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  isUnlocked: boolean;
  unlockReason: string | null;
  meanDAngstrom: number | null;
  referenceDAngstrom: number | null;
  pctError: number | null;
  identifiedPlane: {
    label: string;
    planeHkl: string;
    matchedRefD: number;
    diffAngstrom: number;
  } | null;
}

export function computeXraySummary(
  readings: XrayBraggReading[],
  currentSetupSignature: string
): XraySummary {
  if (readings.length === 0) {
    return {
      totalReadings: 0,
      distinctReadingsCount: 0,
      sortedReadings: [],
      recordedSetup: null,
      setupMismatch: false,
      mismatchDetail: null,
      isUnlocked: false,
      unlockReason: `Record at least ${XRAY_MIN_READINGS} distinct Bragg diffraction peaks (e.g., orders n = 1, 2, 3) to determine lattice spacing d.`,
      meanDAngstrom: null,
      referenceDAngstrom: null,
      pctError: null,
      identifiedPlane: null,
    };
  }

  const first = readings[0];
  const recordedSetup = {
    crystalId: first.crystalId,
    wavelengthAngstrom: first.wavelengthAngstrom,
    setupSignature: first.setupSignature,
  };
  const activeRows = readings.filter((r) => r.setupSignature === first.setupSignature);
  const sortedReadings = [...activeRows].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg);
  const distinctKeys = new Set(sortedReadings.map((r) => r.twoThetaDeg.toFixed(1)));
  const distinctReadingsCount = distinctKeys.size;

  const setupMismatch = first.setupSignature !== currentSetupSignature;
  const mismatchDetail = setupMismatch
    ? `Recorded setup: ${XRAY_CRYSTALS[first.crystalId].shortLabel} · λ = ${first.wavelengthAngstrom.toFixed(4)} Å.`
    : null;

  const isUnlocked = distinctReadingsCount >= XRAY_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${XRAY_MIN_READINGS} distinct Bragg peaks (${distinctReadingsCount}/${XRAY_MIN_READINGS} recorded).`;

  if (!isUnlocked) {
    return {
      totalReadings: activeRows.length,
      distinctReadingsCount,
      sortedReadings,
      recordedSetup,
      setupMismatch,
      mismatchDetail,
      isUnlocked: false,
      unlockReason,
      meanDAngstrom: null,
      referenceDAngstrom: null,
      pctError: null,
      identifiedPlane: null,
    };
  }

  // Recompute d directly from exact displayed thetaDeg, orderN, wavelengthAngstrom
  const ds = sortedReadings.map(
    (r) => (r.orderN * r.wavelengthAngstrom) / (2 * Math.sin((r.thetaDeg * Math.PI) / 180))
  );
  const meanDAngstrom = ds.reduce((acc, v) => acc + v, 0) / ds.length;
  const referenceDAngstrom = XRAY_CRYSTALS[first.crystalId].referenceDAngstrom;
  const pctError = (Math.abs(meanDAngstrom - referenceDAngstrom) / referenceDAngstrom) * 100;
  const identifiedPlane = identifyCrystalPlane(meanDAngstrom, first.crystalId);

  return {
    totalReadings: activeRows.length,
    distinctReadingsCount,
    sortedReadings,
    recordedSetup,
    setupMismatch,
    mismatchDetail,
    isUnlocked: true,
    unlockReason: null,
    meanDAngstrom,
    referenceDAngstrom,
    pctError,
    identifiedPlane,
  };
}
