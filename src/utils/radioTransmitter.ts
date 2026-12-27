export type TransmitterBenchId = 'tx-mw' | 'tx-sw';

export interface TransmitterBenchConfig {
  id: TransmitterBenchId;
  safeLabel: string;
  revealedLabel: string;
  carrierFreqKhz: number;
  carrierAmpV: number;
  modSensitivityPerV: number;
}

export const TRANSMITTER_BENCHES: Record<TransmitterBenchId, TransmitterBenchConfig> = {
  'tx-mw': {
    id: 'tx-mw',
    safeLabel: 'Bench A — Medium-Wave AM Transmitter Module',
    revealedLabel: 'Medium-Wave AM Transmitter (f_c = 1000.0 kHz, k_m = 0.40 V⁻¹)',
    carrierFreqKhz: 1000.0,
    carrierAmpV: 5.0,
    modSensitivityPerV: 0.4,
  },
  'tx-sw': {
    id: 'tx-sw',
    safeLabel: 'Bench B — Upper-MW AM Transmitter Module',
    revealedLabel: 'Upper-MW AM Transmitter (f_c = 1500.0 kHz, k_m = 0.50 V⁻¹)',
    carrierFreqKhz: 1500.0,
    carrierAmpV: 4.0,
    modSensitivityPerV: 0.5,
  },
};

export const TRANSMITTER_BENCH_LIST: TransmitterBenchConfig[] = Object.values(TRANSMITTER_BENCHES);

export const TX_FM_MIN_KHZ = 0.5;
export const TX_FM_MAX_KHZ = 5.0;
export const TX_FM_PRESETS_KHZ = [0.5, 1.0, 2.0, 4.0] as const;

export const TX_VM_MIN_V = 0.2;
export const TX_VM_MAX_V = 2.4;
export const TX_VM_PRESETS_V = [0.5, 1.0, 1.5, 2.0, 2.4] as const;

export const TX_MIN_READINGS = 3;

export interface TransmitterInput {
  powerOn: boolean;
  benchId: TransmitterBenchId;
  modFreqKhz: number;
  modAmpV: number;
}

export interface TransmitterLiveState {
  powerOn: boolean;
  benchId: TransmitterBenchId;
  isValidInput: boolean;
  invalidReason: string | null;
  carrierFreqKhz: number;
  modFreqKhz: number;
  modAmpV: number;
  aMaxV: number;
  aMinV: number;
  modIndex: number;
  modDepthPct: number;
  lsbKhz: number;
  usbKhz: number;
  amBandwidthKhz: number;
  overModulated: boolean;
  statusText: string;
}

export interface TransmitterReading {
  id: string;
  benchId: TransmitterBenchId;
  carrierFreqKhz: number;
  modFreqKhz: number;
  modAmpV: number;
  aMaxV: number;
  aMinV: number;
  modIndex: number;
  lsbKhz: number;
  usbKhz: number;
}

export interface TransmitterValidation {
  ok: boolean;
  reason?: string;
}

export interface TransmitterSummary {
  totalReadings: number;
  distinctVmCount: number;
  minReadingsRequired: number;
  recordedBenchId: TransmitterBenchId | null;
  benchMismatch: boolean;
  isUnlocked: boolean;
  unlockReason: string | null;
  carrierFreqKhz: number | null;
  latestModFreqKhz: number | null;
  latestLsbKhz: number | null;
  latestUsbKhz: number | null;
  latestBandwidthKhz: number | null;
  latestModIndex: number | null;
  meanModIndex: number | null;
  olsSlopePerV: number | null;
  olsIntercept: number | null;
  fitMinVm: number | null;
  fitMaxVm: number | null;
  nominalSensitivityPerV: number | null;
  sensitivityErrorPct: number | null;
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function deterministicJitter(benchId: TransmitterBenchId, vm: number, fm: number): number {
  const seed = (benchId === 'tx-mw' ? 19 : 37) + vm * 43.1 + fm * 13.7;
  return Math.sin(seed) * 0.015;
}

export function computeModIndexFromEnvelope(aMaxV: number, aMinV: number): number {
  const denom = aMaxV + aMinV;
  if (denom <= 0) return 0;
  return (aMaxV - aMinV) / denom;
}

export function computeTransmitterLiveState(input: TransmitterInput): TransmitterLiveState {
  const bench = TRANSMITTER_BENCHES[input.benchId];

  if (!Number.isFinite(input.modFreqKhz) || input.modFreqKhz < TX_FM_MIN_KHZ || input.modFreqKhz > TX_FM_MAX_KHZ) {
    return {
      powerOn: input.powerOn,
      benchId: input.benchId,
      isValidInput: false,
      invalidReason: `Modulating frequency f_m must be between ${TX_FM_MIN_KHZ} and ${TX_FM_MAX_KHZ} kHz.`,
      carrierFreqKhz: 0,
      modFreqKhz: Number.isFinite(input.modFreqKhz) ? input.modFreqKhz : 0,
      modAmpV: Number.isFinite(input.modAmpV) ? input.modAmpV : 0,
      aMaxV: 0,
      aMinV: 0,
      modIndex: 0,
      modDepthPct: 0,
      lsbKhz: 0,
      usbKhz: 0,
      amBandwidthKhz: 0,
      overModulated: false,
      statusText: 'Enter valid audio modulating frequency f_m.',
    };
  }

  if (!Number.isFinite(input.modAmpV) || input.modAmpV < TX_VM_MIN_V || input.modAmpV > TX_VM_MAX_V) {
    return {
      powerOn: input.powerOn,
      benchId: input.benchId,
      isValidInput: false,
      invalidReason: `Modulating amplitude V_m must be between ${TX_VM_MIN_V.toFixed(2)} and ${TX_VM_MAX_V.toFixed(2)} V.`,
      carrierFreqKhz: 0,
      modFreqKhz: roundTo(input.modFreqKhz, 2),
      modAmpV: Number.isFinite(input.modAmpV) ? input.modAmpV : 0,
      aMaxV: 0,
      aMinV: 0,
      modIndex: 0,
      modDepthPct: 0,
      lsbKhz: 0,
      usbKhz: 0,
      amBandwidthKhz: 0,
      overModulated: false,
      statusText: 'Enter valid modulating amplitude V_m.',
    };
  }

  const fm = roundTo(input.modFreqKhz, 2);
  const vm = roundTo(input.modAmpV, 2);

  if (!input.powerOn) {
    return {
      powerOn: false,
      benchId: input.benchId,
      isValidInput: true,
      invalidReason: null,
      carrierFreqKhz: 0,
      modFreqKhz: fm,
      modAmpV: vm,
      aMaxV: 0,
      aMinV: 0,
      modIndex: 0,
      modDepthPct: 0,
      lsbKhz: 0,
      usbKhz: 0,
      amBandwidthKhz: 0,
      overModulated: false,
      statusText: 'Transmitter +12 V DC supply is OFF. Switch DC power ON to radiate AM carrier.',
    };
  }

  const rawM = bench.modSensitivityPerV * vm;
  const overModulated = rawM > 1.001;
  const jitter = deterministicJitter(input.benchId, vm, fm);

  const aMaxRaw = bench.carrierAmpV * (1 + rawM) + jitter;
  const aMinRaw = overModulated ? 0 : Math.max(0, bench.carrierAmpV * (1 - rawM) - jitter * 0.5);

  // Round displayed envelope values BEFORE computing m so table values reproduce m identically
  const aMaxV = roundTo(aMaxRaw, 2);
  const aMinV = roundTo(aMinRaw, 2);
  const modIndex = roundTo(computeModIndexFromEnvelope(aMaxV, aMinV), 4);
  const modDepthPct = roundTo(modIndex * 100, 1);

  const fc = bench.carrierFreqKhz;
  const lsbKhz = roundTo(fc - fm, 2);
  const usbKhz = roundTo(fc + fm, 2);
  const amBandwidthKhz = roundTo(2 * fm, 2);

  const statusText = overModulated
    ? `Over-modulation detected (m ≥ 1.00, trough clipped at 0 V). Reduce V_m for undistorted AM.`
    : `AM envelope steady: A_max = ${aMaxV.toFixed(2)} V, A_min = ${aMinV.toFixed(2)} V (m = ${modIndex.toFixed(3)}, ${modDepthPct.toFixed(1)}%).`;

  return {
    powerOn: true,
    benchId: input.benchId,
    isValidInput: true,
    invalidReason: null,
    carrierFreqKhz: fc,
    modFreqKhz: fm,
    modAmpV: vm,
    aMaxV,
    aMinV,
    modIndex,
    modDepthPct,
    lsbKhz,
    usbKhz,
    amBandwidthKhz,
    overModulated,
    statusText,
  };
}

export function validateTransmitterReading(
  live: TransmitterLiveState,
  existing: TransmitterReading[]
): TransmitterValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the +12 V DC transmitter supply ON before recording an AM envelope reading.',
    };
  }
  if (!live.isValidInput) {
    return {
      ok: false,
      reason: live.invalidReason ?? 'Invalid modulating input.',
    };
  }
  if (existing.length > 0 && existing[0].benchId !== live.benchId) {
    return {
      ok: false,
      reason:
        'Transmitter module changed after recording readings. Restore the recorded module or clear the table first.',
    };
  }
  const duplicate = existing.some(
    (r) => Math.abs(r.modAmpV - live.modAmpV) < 0.02 && Math.abs(r.modFreqKhz - live.modFreqKhz) < 0.05
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `A reading at V_m = ${live.modAmpV.toFixed(2)} V and f_m = ${live.modFreqKhz.toFixed(2)} kHz is already recorded. Adjust V_m or f_m first.`,
    };
  }
  return { ok: true };
}

export function createTransmitterReading(live: TransmitterLiveState): TransmitterReading {
  const m = roundTo(computeModIndexFromEnvelope(live.aMaxV, live.aMinV), 4);
  return {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    benchId: live.benchId,
    carrierFreqKhz: live.carrierFreqKhz,
    modFreqKhz: live.modFreqKhz,
    modAmpV: live.modAmpV,
    aMaxV: live.aMaxV,
    aMinV: live.aMinV,
    modIndex: m,
    lsbKhz: live.lsbKhz,
    usbKhz: live.usbKhz,
  };
}

export function computeTransmitterSummary(
  readings: TransmitterReading[],
  activeBenchId: TransmitterBenchId
): TransmitterSummary {
  const totalReadings = readings.length;
  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      distinctVmCount: 0,
      minReadingsRequired: TX_MIN_READINGS,
      recordedBenchId: null,
      benchMismatch: false,
      isUnlocked: false,
      unlockReason: `Record at least ${TX_MIN_READINGS} distinct modulating amplitudes V_m to unlock results.`,
      carrierFreqKhz: null,
      latestModFreqKhz: null,
      latestLsbKhz: null,
      latestUsbKhz: null,
      latestBandwidthKhz: null,
      latestModIndex: null,
      meanModIndex: null,
      olsSlopePerV: null,
      olsIntercept: null,
      fitMinVm: null,
      fitMaxVm: null,
      nominalSensitivityPerV: null,
      sensitivityErrorPct: null,
    };
  }

  const recordedBenchId = readings[0].benchId;
  const bench = TRANSMITTER_BENCHES[recordedBenchId];
  const benchMismatch = recordedBenchId !== activeBenchId;

  const distinctVmSet = new Set(readings.map((r) => r.modAmpV.toFixed(2)));
  const distinctVmCount = distinctVmSet.size;

  const latest = readings[readings.length - 1];
  const mValues = readings.map((r) => computeModIndexFromEnvelope(r.aMaxV, r.aMinV));
  const meanModIndex = mValues.reduce((s, v) => s + v, 0) / mValues.length;

  if (benchMismatch) {
    return {
      totalReadings,
      distinctVmCount,
      minReadingsRequired: TX_MIN_READINGS,
      recordedBenchId,
      benchMismatch: true,
      isUnlocked: false,
      unlockReason: 'Transmitter module mismatch. Restore the recorded module or clear the table to unlock results.',
      carrierFreqKhz: latest.carrierFreqKhz,
      latestModFreqKhz: latest.modFreqKhz,
      latestLsbKhz: latest.lsbKhz,
      latestUsbKhz: latest.usbKhz,
      latestBandwidthKhz: roundTo(2 * latest.modFreqKhz, 2),
      latestModIndex: computeModIndexFromEnvelope(latest.aMaxV, latest.aMinV),
      meanModIndex,
      olsSlopePerV: null,
      olsIntercept: null,
      fitMinVm: null,
      fitMaxVm: null,
      nominalSensitivityPerV: null,
      sensitivityErrorPct: null,
    };
  }

  if (distinctVmCount < TX_MIN_READINGS) {
    return {
      totalReadings,
      distinctVmCount,
      minReadingsRequired: TX_MIN_READINGS,
      recordedBenchId,
      benchMismatch: false,
      isUnlocked: false,
      unlockReason: `Record ${TX_MIN_READINGS - distinctVmCount} more distinct V_m reading(s) to compute modulation linearity and unlock final results.`,
      carrierFreqKhz: latest.carrierFreqKhz,
      latestModFreqKhz: latest.modFreqKhz,
      latestLsbKhz: latest.lsbKhz,
      latestUsbKhz: latest.usbKhz,
      latestBandwidthKhz: roundTo(2 * latest.modFreqKhz, 2),
      latestModIndex: computeModIndexFromEnvelope(latest.aMaxV, latest.aMinV),
      meanModIndex,
      olsSlopePerV: null,
      olsIntercept: null,
      fitMinVm: null,
      fitMaxVm: null,
      nominalSensitivityPerV: null,
      sensitivityErrorPct: null,
    };
  }

  // Fit OLS strictly across linear (non-clipped) points if >= 2 exist, else all points
  const fitPoints = readings.map((r) => ({
    x: r.modAmpV,
    y: computeModIndexFromEnvelope(r.aMaxV, r.aMinV),
  }));
  const linearPoints = fitPoints.filter((p) => p.y < 0.995);
  const pts = linearPoints.length >= 2 ? linearPoints : fitPoints;

  const n = pts.length;
  const meanX = pts.reduce((s, p) => s + p.x, 0) / n;
  const meanY = pts.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of pts) {
    num += (p.x - meanX) * (p.y - meanY);
    den += (p.x - meanX) * (p.x - meanX);
  }
  const olsSlopePerV = den > 1e-9 ? num / den : 0;
  const olsIntercept = meanY - olsSlopePerV * meanX;
  const fitMinVm = Math.min(...pts.map((p) => p.x));
  const fitMaxVm = Math.max(...pts.map((p) => p.x));
  const sensitivityErrorPct =
    (Math.abs(olsSlopePerV - bench.modSensitivityPerV) / bench.modSensitivityPerV) * 100;

  return {
    totalReadings,
    distinctVmCount,
    minReadingsRequired: TX_MIN_READINGS,
    recordedBenchId,
    benchMismatch: false,
    isUnlocked: true,
    unlockReason: null,
    carrierFreqKhz: latest.carrierFreqKhz,
    latestModFreqKhz: latest.modFreqKhz,
    latestLsbKhz: latest.lsbKhz,
    latestUsbKhz: latest.usbKhz,
    latestBandwidthKhz: roundTo(2 * latest.modFreqKhz, 2),
    latestModIndex: computeModIndexFromEnvelope(latest.aMaxV, latest.aMinV),
    meanModIndex,
    olsSlopePerV,
    olsIntercept,
    fitMinVm,
    fitMaxVm,
    nominalSensitivityPerV: bench.modSensitivityPerV,
    sensitivityErrorPct,
  };
}
