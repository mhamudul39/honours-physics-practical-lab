export type FetDeviceId = 'jfet-bfw10' | 'mosfet-2n7000';
export type FetSweepMode = 'drain' | 'transfer';
export type FetOperatingRegion = 'Power OFF' | 'Cut-off' | 'Ohmic' | 'Saturation';

export interface FetDeviceConfig {
  id: FetDeviceId;
  kind: 'jfet' | 'mosfet';
  shortName: string;
  safeLabel: string;
  revealedLabel: string;
  paramName: string;
  paramSymbol: string;
  iDssMa: number;
  kMosfetMaPerV2: number;
  vPinchOrThV: number;
  earlyVoltageV: number;
  vgsMinV: number;
  vgsMaxV: number;
  defaultVgsV: number;
  vgsPresets: readonly number[];
  vdsMinV: number;
  vdsMaxV: number;
  defaultVdsV: number;
  vdsPresets: readonly number[];
}

export const FET_DEVICES: Record<FetDeviceId, FetDeviceConfig> = {
  'jfet-bfw10': {
    id: 'jfet-bfw10',
    kind: 'jfet',
    shortName: 'N-Ch JFET',
    safeLabel: 'Device A — N-Channel JFET Module',
    revealedLabel: 'N-Channel JFET (I_DSS = 10.0 mA, V_P = −4.00 V, V_A = 100 V)',
    paramName: 'Pinch-off Voltage',
    paramSymbol: 'V_P',
    iDssMa: 10.0,
    kMosfetMaPerV2: 0,
    vPinchOrThV: -4.0,
    earlyVoltageV: 100.0,
    vgsMinV: -5.0,
    vgsMaxV: 0.0,
    defaultVgsV: -1.0,
    vgsPresets: [0.0, -1.0, -2.0, -3.0, -4.0],
    vdsMinV: 0.0,
    vdsMaxV: 15.0,
    defaultVdsV: 8.0,
    vdsPresets: [0.5, 2.0, 4.0, 6.0, 8.0, 10.0, 12.0],
  },
  'mosfet-2n7000': {
    id: 'mosfet-2n7000',
    kind: 'mosfet',
    shortName: 'N-Ch MOSFET',
    safeLabel: 'Device B — N-Channel Enhancement MOSFET Module',
    revealedLabel: 'N-Channel Enhancement MOSFET (V_th = +2.00 V, k_n = 1.60 mA/V², V_A = 80 V)',
    paramName: 'Threshold Voltage',
    paramSymbol: 'V_th',
    iDssMa: 0,
    kMosfetMaPerV2: 1.6,
    vPinchOrThV: 2.0,
    earlyVoltageV: 80.0,
    vgsMinV: 0.0,
    vgsMaxV: 5.0,
    defaultVgsV: 3.5,
    vgsPresets: [1.5, 2.5, 3.0, 3.5, 4.0, 4.5],
    vdsMinV: 0.0,
    vdsMaxV: 15.0,
    defaultVdsV: 8.0,
    vdsPresets: [0.5, 2.0, 4.0, 6.0, 8.0, 10.0, 12.0],
  },
};

export const FET_DEVICE_LIST: FetDeviceConfig[] = Object.values(FET_DEVICES);

export const FET_MIN_DRAIN_SAT = 3;
export const FET_MIN_TRANSFER_ACTIVE = 3;

export interface FetInput {
  powerOn: boolean;
  deviceId: FetDeviceId;
  mode: FetSweepMode;
  vgsV: number;
  vdsV: number;
}

export interface FetLiveState {
  powerOn: boolean;
  deviceId: FetDeviceId;
  mode: FetSweepMode;
  isValidInput: boolean;
  invalidReason: string | null;
  vgsV: number;
  vdsV: number;
  idMa: number;
  region: FetOperatingRegion;
  statusText: string;
}

export interface FetReading {
  id: string;
  deviceId: FetDeviceId;
  mode: FetSweepMode;
  vgsV: number;
  vdsV: number;
  idMa: number;
  region: FetOperatingRegion;
}

export interface FetValidation {
  ok: boolean;
  reason?: string;
}

export interface FetSummary {
  totalReadings: number;
  drainReadingsCount: number;
  transferReadingsCount: number;
  bestDrainSatCount: number;
  bestDrainVgsV: number | null;
  bestTransferActiveCount: number;
  bestTransferVdsV: number | null;
  recordedDeviceId: FetDeviceId | null;
  deviceMismatch: boolean;
  isUnlocked: boolean;
  unlockReason: string | null;
  measuredGmMs: number | null;
  theoreticalGmMs: number | null;
  gmErrorPct: number | null;
  measuredRdOhm: number | null;
  theoreticalRdOhm: number | null;
  rdErrorPct: number | null;
  measuredVpOrThV: number | null;
  theoreticalVpOrThV: number | null;
  vpErrorPct: number | null;
}

function roundTo(value: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(value * f) / f;
}

function fitLinearOls(points: { x: number; y: number }[]): { slope: number; intercept: number } | null {
  if (points.length < 2) return null;
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    num += (p.x - meanX) * (p.y - meanY);
    den += (p.x - meanX) * (p.x - meanX);
  }
  if (den < 1e-9) return null;
  const slope = num / den;
  return { slope, intercept: meanY - slope * meanX };
}

function deterministicRipple(deviceId: FetDeviceId, vgs: number, vds: number): number {
  const seed = (deviceId === 'jfet-bfw10' ? 11 : 29) + vgs * 7.3 + vds * 3.1;
  return Math.sin(seed) * 0.008;
}

export function computeIdealDrainCurrentMa(
  device: FetDeviceConfig,
  vgsV: number,
  vdsV: number
): { idMa: number; region: FetOperatingRegion } {
  if (vdsV <= 0) {
    return { idMa: 0, region: vgsV <= device.vPinchOrThV ? 'Cut-off' : 'Ohmic' };
  }

  if (device.kind === 'jfet') {
    if (vgsV <= device.vPinchOrThV) {
      return { idMa: 0, region: 'Cut-off' };
    }
    const vpAbs = Math.abs(device.vPinchOrThV);
    const vOv = vgsV - device.vPinchOrThV; // positive
    const ratio = 1 - vgsV / device.vPinchOrThV; // (0, 1]
    const clm = 1 + vdsV / device.earlyVoltageV;

    if (vdsV < vOv) {
      const u = vdsV / vpAbs;
      const idMa = device.iDssMa * (2 * ratio * u - u * u) * clm;
      return { idMa: Math.max(0, idMa), region: 'Ohmic' };
    }
    const idMa = device.iDssMa * ratio * ratio * clm;
    return { idMa: Math.max(0, idMa), region: 'Saturation' };
  }

  // Enhancement N-channel MOSFET
  if (vgsV <= device.vPinchOrThV) {
    return { idMa: 0, region: 'Cut-off' };
  }
  const vOv = vgsV - device.vPinchOrThV;
  const clm = 1 + vdsV / device.earlyVoltageV;

  if (vdsV < vOv) {
    const idMa = device.kMosfetMaPerV2 * (2 * vOv * vdsV - vdsV * vdsV) * clm;
    return { idMa: Math.max(0, idMa), region: 'Ohmic' };
  }
  const idMa = device.kMosfetMaPerV2 * vOv * vOv * clm;
  return { idMa: Math.max(0, idMa), region: 'Saturation' };
}

export function computeFetLiveState(input: FetInput): FetLiveState {
  const dev = FET_DEVICES[input.deviceId];

  if (!Number.isFinite(input.vgsV) || input.vgsV < dev.vgsMinV - 1e-6 || input.vgsV > dev.vgsMaxV + 1e-6) {
    return {
      powerOn: input.powerOn,
      deviceId: input.deviceId,
      mode: input.mode,
      isValidInput: false,
      invalidReason: `Gate-source voltage V_GS must be between ${dev.vgsMinV.toFixed(1)} V and ${dev.vgsMaxV.toFixed(1)} V.`,
      vgsV: Number.isFinite(input.vgsV) ? input.vgsV : 0,
      vdsV: Number.isFinite(input.vdsV) ? input.vdsV : 0,
      idMa: 0,
      region: 'Power OFF',
      statusText: 'Enter a valid gate-source voltage V_GS.',
    };
  }

  if (!Number.isFinite(input.vdsV) || input.vdsV < dev.vdsMinV - 1e-6 || input.vdsV > dev.vdsMaxV + 1e-6) {
    return {
      powerOn: input.powerOn,
      deviceId: input.deviceId,
      mode: input.mode,
      isValidInput: false,
      invalidReason: `Drain-source voltage V_DS must be between ${dev.vdsMinV.toFixed(1)} V and ${dev.vdsMaxV.toFixed(1)} V.`,
      vgsV: roundTo(input.vgsV, 2),
      vdsV: Number.isFinite(input.vdsV) ? input.vdsV : 0,
      idMa: 0,
      region: 'Power OFF',
      statusText: 'Enter a valid drain-source voltage V_DS.',
    };
  }

  const vgs = roundTo(input.vgsV, 2);
  const vds = roundTo(input.vdsV, 2);

  if (!input.powerOn) {
    return {
      powerOn: false,
      deviceId: input.deviceId,
      mode: input.mode,
      isValidInput: true,
      invalidReason: null,
      vgsV: vgs,
      vdsV: vds,
      idMa: 0,
      region: 'Power OFF',
      statusText: 'Gate (V_GG) and Drain (V_DD) supplies are OFF. Switch DC supplies ON to bias the transistor.',
    };
  }

  const { idMa: idealMa, region } = computeIdealDrainCurrentMa(dev, vgs, vds);
  const idMa =
    idealMa > 0.02
      ? roundTo(Math.max(0, idealMa + deterministicRipple(input.deviceId, vgs, vds)), 2)
      : roundTo(idealMa, 2);

  const statusText =
    region === 'Cut-off'
      ? `Channel pinched off / cut-off at V_GS = ${vgs.toFixed(2)} V (I_D = 0.00 mA).`
      : `${region} region: V_GS = ${vgs.toFixed(2)} V, V_DS = ${vds.toFixed(2)} V → I_D = ${idMa.toFixed(2)} mA.`;

  return {
    powerOn: true,
    deviceId: input.deviceId,
    mode: input.mode,
    isValidInput: true,
    invalidReason: null,
    vgsV: vgs,
    vdsV: vds,
    idMa,
    region,
    statusText,
  };
}

export function validateFetReading(live: FetLiveState, existing: FetReading[]): FetValidation {
  if (!live.powerOn) {
    return {
      ok: false,
      reason: 'Switch the DC bias supplies (V_GG & V_DD) ON before recording a reading.',
    };
  }
  if (!live.isValidInput) {
    return {
      ok: false,
      reason: live.invalidReason ?? 'Invalid bias voltage.',
    };
  }
  if (existing.length > 0 && existing[0].deviceId !== live.deviceId) {
    return {
      ok: false,
      reason:
        'Transistor device changed after recording readings. Restore the recorded device or clear the table first.',
    };
  }
  const duplicate = existing.some(
    (r) =>
      r.mode === live.mode &&
      Math.abs(r.vgsV - live.vgsV) < 0.02 &&
      Math.abs(r.vdsV - live.vdsV) < 0.05
  );
  if (duplicate) {
    return {
      ok: false,
      reason: `A ${live.mode} reading at V_GS = ${live.vgsV.toFixed(2)} V and V_DS = ${live.vdsV.toFixed(2)} V is already recorded. Adjust the sweep voltage first.`,
    };
  }
  return { ok: true };
}

export function createFetReading(live: FetLiveState): FetReading {
  return {
    id: `fet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    deviceId: live.deviceId,
    mode: live.mode,
    vgsV: live.vgsV,
    vdsV: live.vdsV,
    idMa: live.idMa,
    region: live.region,
  };
}

export function computeFetSummary(
  readings: FetReading[],
  activeDeviceId: FetDeviceId
): FetSummary {
  const totalReadings = readings.length;
  const drainReadings = readings.filter((r) => r.mode === 'drain');
  const transferReadings = readings.filter((r) => r.mode === 'transfer');

  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      drainReadingsCount: 0,
      transferReadingsCount: 0,
      bestDrainSatCount: 0,
      bestDrainVgsV: null,
      bestTransferActiveCount: 0,
      bestTransferVdsV: null,
      recordedDeviceId: null,
      deviceMismatch: false,
      isUnlocked: false,
      unlockReason: `Record ≥ ${FET_MIN_DRAIN_SAT} saturation Drain readings (fixed V_GS) and ≥ ${FET_MIN_TRANSFER_ACTIVE} active Transfer readings (fixed V_DS) to unlock results.`,
      measuredGmMs: null,
      theoreticalGmMs: null,
      gmErrorPct: null,
      measuredRdOhm: null,
      theoreticalRdOhm: null,
      rdErrorPct: null,
      measuredVpOrThV: null,
      theoreticalVpOrThV: null,
      vpErrorPct: null,
    };
  }

  const recordedDeviceId = readings[0].deviceId;
  const dev = FET_DEVICES[recordedDeviceId];
  const deviceMismatch = recordedDeviceId !== activeDeviceId;

  // Group drain saturation points by V_GS
  const drainByVgs = new Map<string, FetReading[]>();
  for (const r of drainReadings) {
    if (r.region === 'Saturation' && r.idMa > 0.05) {
      const key = r.vgsV.toFixed(2);
      const list = drainByVgs.get(key) ?? [];
      list.push(r);
      drainByVgs.set(key, list);
    }
  }
  let bestDrainGroup: FetReading[] = [];
  for (const list of drainByVgs.values()) {
    if (list.length > bestDrainGroup.length) {
      bestDrainGroup = list;
    }
  }
  const bestDrainVgsV = bestDrainGroup.length > 0 ? bestDrainGroup[0].vgsV : null;
  const bestDrainSatCount = bestDrainGroup.length;

  // Group transfer active saturation points by V_DS
  const transferByVds = new Map<string, FetReading[]>();
  for (const r of transferReadings) {
    if (r.idMa > 0.05 && r.region === 'Saturation') {
      const key = r.vdsV.toFixed(2);
      const list = transferByVds.get(key) ?? [];
      list.push(r);
      transferByVds.set(key, list);
    }
  }
  let bestTransferGroup: FetReading[] = [];
  for (const list of transferByVds.values()) {
    if (list.length > bestTransferGroup.length) {
      bestTransferGroup = list;
    }
  }
  const bestTransferVdsV = bestTransferGroup.length > 0 ? bestTransferGroup[0].vdsV : null;
  const bestTransferActiveCount = bestTransferGroup.length;

  if (deviceMismatch) {
    return {
      totalReadings,
      drainReadingsCount: drainReadings.length,
      transferReadingsCount: transferReadings.length,
      bestDrainSatCount,
      bestDrainVgsV,
      bestTransferActiveCount,
      bestTransferVdsV,
      recordedDeviceId,
      deviceMismatch: true,
      isUnlocked: false,
      unlockReason:
        'Device changed after recording readings. Restore the recorded transistor or clear the table to unlock results.',
      measuredGmMs: null,
      theoreticalGmMs: null,
      gmErrorPct: null,
      measuredRdOhm: null,
      theoreticalRdOhm: null,
      rdErrorPct: null,
      measuredVpOrThV: null,
      theoreticalVpOrThV: null,
      vpErrorPct: null,
    };
  }

  // Dynamic drain resistance r_d from saturation drain group
  let measuredRdOhm: number | null = null;
  let theoreticalRdOhm: number | null = null;
  let rdErrorPct: number | null = null;

  if (bestDrainSatCount >= FET_MIN_DRAIN_SAT && bestDrainVgsV !== null) {
    const drainFit = fitLinearOls(bestDrainGroup.map((r) => ({ x: r.vdsV, y: r.idMa })));
    if (drainFit && drainFit.slope > 1e-6) {
      measuredRdOhm = 1000 / drainFit.slope;
      const baseId0 =
        dev.kind === 'jfet'
          ? dev.iDssMa * Math.pow(1 - bestDrainVgsV / dev.vPinchOrThV, 2)
          : dev.kMosfetMaPerV2 * Math.pow(bestDrainVgsV - dev.vPinchOrThV, 2);
      if (baseId0 > 1e-6) {
        theoreticalRdOhm = (1000 * dev.earlyVoltageV) / baseId0;
        rdErrorPct = (Math.abs(measuredRdOhm - theoreticalRdOhm) / theoreticalRdOhm) * 100;
      }
    }
  }

  // Transconductance g_m (mS) and V_P / V_th from transfer group
  let measuredGmMs: number | null = null;
  let theoreticalGmMs: number | null = null;
  let gmErrorPct: number | null = null;
  let measuredVpOrThV: number | null = null;
  let theoreticalVpOrThV: number | null = null;
  let vpErrorPct: number | null = null;

  if (bestTransferActiveCount >= FET_MIN_TRANSFER_ACTIVE && bestTransferVdsV !== null) {
    const gmFit = fitLinearOls(bestTransferGroup.map((r) => ({ x: r.vgsV, y: r.idMa })));
    const sqrtFit = fitLinearOls(
      bestTransferGroup.map((r) => ({ x: r.vgsV, y: Math.sqrt(Math.max(0, r.idMa)) }))
    );

    if (gmFit && gmFit.slope > 1e-6) {
      measuredGmMs = gmFit.slope;
      const meanVgs =
        bestTransferGroup.reduce((s, r) => s + r.vgsV, 0) / bestTransferGroup.length;
      const clm = 1 + bestTransferVdsV / dev.earlyVoltageV;
      theoreticalGmMs =
        dev.kind === 'jfet'
          ? ((2 * dev.iDssMa) / Math.abs(dev.vPinchOrThV)) *
            (1 - meanVgs / dev.vPinchOrThV) *
            clm
          : 2 * dev.kMosfetMaPerV2 * (meanVgs - dev.vPinchOrThV) * clm;
      if (theoreticalGmMs > 1e-6) {
        gmErrorPct = (Math.abs(measuredGmMs - theoreticalGmMs) / theoreticalGmMs) * 100;
      }
    }

    if (sqrtFit && Math.abs(sqrtFit.slope) > 1e-6) {
      measuredVpOrThV = -sqrtFit.intercept / sqrtFit.slope;
      theoreticalVpOrThV = dev.vPinchOrThV;
      vpErrorPct =
        (Math.abs(measuredVpOrThV - theoreticalVpOrThV) / Math.abs(theoreticalVpOrThV)) * 100;
    }
  }

  const missingParts: string[] = [];
  if (measuredRdOhm === null) {
    const rem = Math.max(0, FET_MIN_DRAIN_SAT - bestDrainSatCount);
    missingParts.push(
      `${rem > 0 ? rem : FET_MIN_DRAIN_SAT} more saturation Drain reading(s) at one fixed V_GS`
    );
  }
  if (measuredGmMs === null || measuredVpOrThV === null) {
    const rem = Math.max(0, FET_MIN_TRANSFER_ACTIVE - bestTransferActiveCount);
    missingParts.push(
      `${rem > 0 ? rem : FET_MIN_TRANSFER_ACTIVE} more active Transfer reading(s) at one fixed V_DS`
    );
  }

  const isUnlocked =
    measuredRdOhm !== null && measuredGmMs !== null && measuredVpOrThV !== null;

  return {
    totalReadings,
    drainReadingsCount: drainReadings.length,
    transferReadingsCount: transferReadings.length,
    bestDrainSatCount,
    bestDrainVgsV,
    bestTransferActiveCount,
    bestTransferVdsV,
    recordedDeviceId,
    deviceMismatch: false,
    isUnlocked,
    unlockReason: isUnlocked
      ? null
      : `Record ${missingParts.join(' and ')} to unlock g_m, r_d, and ${dev.paramSymbol}.`,
    measuredGmMs,
    theoreticalGmMs,
    gmErrorPct,
    measuredRdOhm,
    theoreticalRdOhm,
    rdErrorPct,
    measuredVpOrThV,
    theoreticalVpOrThV,
    vpErrorPct,
  };
}
