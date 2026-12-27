export type UjtDeviceId = '2n2646-std' | '2n2646-high';
export type UjtMode = 'emitter' | 'oscillator';

export interface UjtDeviceSpec {
  id: UjtDeviceId;
  shortName: string;
  /** Label shown in selector BEFORE unlock — zero answer leakage */
  safeLabel: string;
  /** Label revealed ONLY after Result unlocks */
  revealedLabel: string;
  /** True intrinsic stand-off ratio η (hidden before unlock) */
  eta: number;
  /** Emitter-base1 silicon diode drop V_D (V) */
  vDiodeV: number;
  /** Interbase resistance R_BB (kΩ) */
  rbbKohm: number;
  /** Peak point current I_P (mA) */
  ipMa: number;
  /** Valley point voltage V_V (V) */
  vvV: number;
  /** Valley point current I_V (mA) */
  ivMa: number;
  /** Saturation dynamic resistance beyond valley (Ω) */
  rSatOhm: number;
  /** Slight realistic oscillator discharge + component offset factor */
  oscFactor: number;
}

export const UJT_DEVICES: Record<UjtDeviceId, UjtDeviceSpec> = {
  '2n2646-std': {
    id: '2n2646-std',
    shortName: '2N2646-A',
    safeLabel: 'UJT Module A (2N2646 Standard Silicon)',
    revealedLabel: '2N2646-A (Nominal η = 0.65, V_D = 0.70 V, V_V = 1.60 V)',
    eta: 0.65,
    vDiodeV: 0.7,
    rbbKohm: 6.5,
    ipMa: 0.2,
    vvV: 1.6,
    ivMa: 8.0,
    rSatOhm: 65,
    oscFactor: 1.012,
  },
  '2n2646-high': {
    id: '2n2646-high',
    shortName: '2N2646-B',
    safeLabel: 'UJT Module B (2N2646 High-Standoff)',
    revealedLabel: '2N2646-B (Nominal η = 0.72, V_D = 0.70 V, V_V = 1.80 V)',
    eta: 0.72,
    vDiodeV: 0.7,
    rbbKohm: 7.4,
    ipMa: 0.2,
    vvV: 1.8,
    ivMa: 9.0,
    rSatOhm: 70,
    oscFactor: 0.988,
  },
};

export const UJT_DEVICE_LIST: UjtDeviceSpec[] = [
  UJT_DEVICES['2n2646-std'],
  UJT_DEVICES['2n2646-high'],
];

export const UJT_VBB_OPTIONS = [8, 10, 12] as const;
export const UJT_IE_PRESETS = [0.0, 0.2, 0.8, 2.0, 4.0, 8.0, 12.0, 16.0, 20.0] as const;
export const UJT_RT_PRESETS_KOHM = [10, 15, 22, 33, 47] as const;
export const UJT_CT_PRESETS_UF = [0.047, 0.1, 0.22, 0.47] as const;

export const UJT_MIN_EMITTER_READINGS = 3;
export const UJT_MIN_OSC_READINGS = 3;
export const UJT_VD_NOMINAL = 0.7;

export type UjtRegion = 'Cutoff' | 'Peak Point' | 'Negative Resistance' | 'Valley Point' | 'Saturation';

export interface UjtLiveInput {
  powerOn: boolean;
  deviceId: UjtDeviceId;
  mode: UjtMode;
  vbbV: number;
  /** Emitter current setting I_E (mA) in emitter mode */
  ieMa: number;
  /** Timing resistor R (kΩ) in oscillator mode */
  rtKohm: number;
  /** Timing capacitor C (µF) in oscillator mode */
  ctUf: number;
}

export interface UjtLiveState {
  powerOn: boolean;
  deviceId: UjtDeviceId;
  mode: UjtMode;
  vbbV: number;
  ieMa: number;
  veV: number;
  region: UjtRegion;
  rtKohm: number;
  ctUf: number;
  /** 1 / (R C) in s^-1 */
  invRcPerS: number;
  /** Measured oscillator period T (ms) from oscilloscope */
  periodMs: number;
  /** Measured frequency f = 1000 / T (Hz) */
  freqHz: number;
  /** Live peak/valley amplitude of capacitor sawtooth (for SVG trace only — never displayed as text before unlock) */
  sawtoothLowV: number;
  sawtoothHighV: number;
  isValidInput: boolean;
  statusText: string;
}

export interface UjtReading {
  id: string;
  mode: UjtMode;
  deviceId: UjtDeviceId;
  vbbV: number;
  /** Emitter mode fields */
  ieMa?: number;
  veV?: number;
  region?: UjtRegion;
  /** Oscillator mode fields */
  rtKohm?: number;
  ctUf?: number;
  invRcPerS?: number;
  periodMs?: number;
  freqHz?: number;
}

export interface UjtValidation {
  ok: boolean;
  reason: string | null;
}

export interface UjtSummary {
  totalReadings: number;
  emitterReadings: UjtReading[];
  oscReadings: UjtReading[];
  recordedDeviceId: UjtDeviceId | null;
  recordedVbbV: number | null;
  setupMismatch: boolean;
  mismatchDetail: string | null;
  /** Peak point identified from recorded emitter rows */
  peakRow: UjtReading | null;
  /** Valley point identified from recorded emitter rows (at I_E > peak I_E) */
  valleyRow: UjtReading | null;
  /** Measured peak voltage V_P (V) from displayed table values */
  measuredVpV: number | null;
  /** Measured valley voltage V_V (V) from displayed table values */
  measuredVvV: number | null;
  /** Measured intrinsic stand-off ratio η = (V_P - 0.70) / V_BB */
  measuredEta: number | null;
  /** Theoretical η of recorded device */
  theoreticalEta: number | null;
  etaErrorPct: number | null;
  /** Theoretical V_P of recorded device */
  theoreticalVpV: number | null;
  vpErrorPct: number | null;
  /** OLS slope of f vs 1/(RC) in dimensionless units (theory = 1 / ln(1/(1-η))) */
  oscSlope: number | null;
  oscIntercept: number | null;
  /** Theoretical slope 1 / ln(1/(1-η_true)) */
  theoreticalOscSlope: number | null;
  /** Mean percentage error between measured f and theoretical f = 1/(RC ln(1/(1-η_true))) */
  meanOscFreqErrorPct: number | null;
  /** Per-row theoretical f and % error reproduced from displayed table values */
  oscRowMetrics: Array<{
    id: string;
    rtKohm: number;
    ctUf: number;
    invRcPerS: number;
    periodMs: number;
    measuredFreqHz: number;
    theoryFreqFromMeasuredEtaHz: number;
    errorPctFromMeasuredEta: number;
    theoryFreqTrueHz: number;
    errorPctTrue: number;
  }>;
  isUnlocked: boolean;
  unlockReason: string | null;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

/**
 * Deterministic single-valued UJT emitter voltage V_E(I_E) for a given device and V_BB.
 * Traces Cutoff -> Peak (I_P, V_P) -> Negative Resistance -> Valley (I_V, V_V) -> Saturation.
 */
export function computeUjtEmitterVoltage(
  device: UjtDeviceSpec,
  vbbV: number,
  ieMa: number
): { veV: number; region: UjtRegion } {
  const vpV = device.eta * vbbV + device.vDiodeV;
  const vvV = device.vvV;
  const ip = device.ipMa;
  const iv = device.ivMa;

  if (ieMa <= 0.001) {
    return { veV: 0, region: 'Cutoff' };
  }

  if (ieMa < ip - 0.01) {
    // Rapid rise toward peak point
    const frac = ieMa / ip;
    const ve = vpV * (0.25 + 0.75 * Math.pow(frac, 0.55));
    return { veV: roundTo(ve, 2), region: 'Cutoff' };
  }

  if (Math.abs(ieMa - ip) <= 0.05) {
    return { veV: roundTo(vpV, 2), region: 'Peak Point' };
  }

  if (ieMa < iv - 0.05) {
    // Smooth exponential-like drop across negative resistance region from V_P to V_V
    const u = (ieMa - ip) / (iv - ip); // 0 -> 1
    const decay = (Math.exp(-3.1 * u) - Math.exp(-3.1)) / (1 - Math.exp(-3.1));
    const ve = vvV + (vpV - vvV) * decay;
    return { veV: roundTo(ve, 2), region: 'Negative Resistance' };
  }

  if (Math.abs(ieMa - iv) <= 0.15) {
    return { veV: roundTo(vvV, 2), region: 'Valley Point' };
  }

  // Saturation region: gentle positive resistance slope above I_V
  const ve = vvV + (ieMa - iv) * (device.rSatOhm / 1000);
  return { veV: roundTo(ve, 2), region: 'Saturation' };
}

/**
 * Theoretical UJT relaxation oscillator frequency f = 1 / (R C ln(1/(1 - eta))).
 * R in kΩ, C in µF -> RC in ms (since 10^3 Ω * 10^-6 F = 10^-3 s = 1 ms).
 */
export function theoreticalUjtOscFreqHz(rtKohm: number, ctUf: number, eta: number): number {
  const rcSeconds = rtKohm * 1e3 * ctUf * 1e-6;
  const lnFactor = Math.log(1 / (1 - eta));
  return 1 / (rcSeconds * lnFactor);
}

export function computeUjtLiveState(input: UjtLiveInput): UjtLiveState {
  const device = UJT_DEVICES[input.deviceId];
  const isValidInput =
    Number.isFinite(input.vbbV) &&
    input.vbbV >= 4 &&
    input.vbbV <= 20 &&
    Number.isFinite(input.ieMa) &&
    input.ieMa >= 0 &&
    input.ieMa <= 25 &&
    Number.isFinite(input.rtKohm) &&
    input.rtKohm >= 5 &&
    input.rtKohm <= 100 &&
    Number.isFinite(input.ctUf) &&
    input.ctUf >= 0.01 &&
    input.ctUf <= 2;

  const vpV = device.eta * input.vbbV + device.vDiodeV;
  const invRcPerS = roundTo(1 / (input.rtKohm * 1e3 * input.ctUf * 1e-6), 2);

  if (!input.powerOn) {
    return {
      powerOn: false,
      deviceId: input.deviceId,
      mode: input.mode,
      vbbV: input.vbbV,
      ieMa: roundTo(input.ieMa, 2),
      veV: 0,
      region: 'Cutoff',
      rtKohm: input.rtKohm,
      ctUf: input.ctUf,
      invRcPerS,
      periodMs: 0,
      freqHz: 0,
      sawtoothLowV: device.vvV,
      sawtoothHighV: vpV,
      isValidInput,
      statusText: 'DC supply V_BB is OFF. Switch power ON to bias the UJT or run the oscillator.',
    };
  }

  if (!isValidInput) {
    return {
      powerOn: true,
      deviceId: input.deviceId,
      mode: input.mode,
      vbbV: input.vbbV,
      ieMa: 0,
      veV: 0,
      region: 'Cutoff',
      rtKohm: input.rtKohm,
      ctUf: input.ctUf,
      invRcPerS: 0,
      periodMs: 0,
      freqHz: 0,
      sawtoothLowV: device.vvV,
      sawtoothHighV: vpV,
      isValidInput: false,
      statusText: 'Out-of-range circuit parameter.',
    };
  }

  const { veV, region } = computeUjtEmitterVoltage(device, input.vbbV, input.ieMa);

  // RC in ms = rtKohm * ctUf; T_ms = RC_ms * ln(1/(1-eta)) * oscFactor
  const rawPeriodMs = input.rtKohm * input.ctUf * Math.log(1 / (1 - device.eta)) * device.oscFactor;
  const periodMs = roundTo(rawPeriodMs, 3);
  const freqHz = roundTo(1000 / periodMs, 2);

  const statusText =
    input.mode === 'emitter'
      ? `Emitter sweep active (${region}): I_E = ${input.ieMa.toFixed(2)} mA → V_E = ${veV.toFixed(2)} V.`
      : `Relaxation oscillator running: R = ${input.rtKohm} kΩ, C = ${input.ctUf} µF → T = ${periodMs.toFixed(3)} ms, f = ${freqHz.toFixed(2)} Hz.`;

  return {
    powerOn: true,
    deviceId: input.deviceId,
    mode: input.mode,
    vbbV: input.vbbV,
    ieMa: roundTo(input.ieMa, 2),
    veV,
    region,
    rtKohm: input.rtKohm,
    ctUf: input.ctUf,
    invRcPerS,
    periodMs,
    freqHz,
    sawtoothLowV: device.vvV,
    sawtoothHighV: vpV,
    isValidInput: true,
    statusText,
  };
}

export function validateUjtReading(live: UjtLiveState, existing: UjtReading[]): UjtValidation {
  if (!live.powerOn) {
    return { ok: false, reason: 'Switch DC interbase supply V_BB ON before recording a reading.' };
  }
  if (!live.isValidInput) {
    return { ok: false, reason: 'Circuit parameters are out of range.' };
  }
  if (existing.length > 0) {
    const first = existing[0];
    if (first.deviceId !== live.deviceId || Math.abs(first.vbbV - live.vbbV) > 0.05) {
      return {
        ok: false,
        reason:
          'UJT module or V_BB changed after recording readings. Restore the recorded setup or clear the table first.',
      };
    }
  }

  if (live.mode === 'emitter') {
    const dup = existing.some(
      (r) => r.mode === 'emitter' && r.ieMa !== undefined && Math.abs(r.ieMa - live.ieMa) < 0.04
    );
    if (dup) {
      return {
        ok: false,
        reason: `Duplicate Emitter reading at I_E = ${live.ieMa.toFixed(2)} mA. Choose a distinct emitter current.`,
      };
    }
    return { ok: true, reason: null };
  }

  // Oscillator mode duplicate check on (R, C) or identical 1/(RC)
  const dupOsc = existing.some(
    (r) =>
      r.mode === 'oscillator' &&
      r.rtKohm !== undefined &&
      r.ctUf !== undefined &&
      Math.abs(r.rtKohm - live.rtKohm) < 0.05 &&
      Math.abs(r.ctUf - live.ctUf) < 0.002
  );
  if (dupOsc) {
    return {
      ok: false,
      reason: `Duplicate Oscillator reading for R = ${live.rtKohm} kΩ, C = ${live.ctUf} µF. Change R or C first.`,
    };
  }
  return { ok: true, reason: null };
}

export function createUjtReading(live: UjtLiveState): UjtReading {
  const uid = `ujt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  if (live.mode === 'emitter') {
    return {
      id: uid,
      mode: 'emitter',
      deviceId: live.deviceId,
      vbbV: live.vbbV,
      ieMa: roundTo(live.ieMa, 2),
      veV: roundTo(live.veV, 2),
      region: live.region,
    };
  }
  const periodMs = roundTo(live.periodMs, 3);
  const invRcPerS = roundTo(1 / (live.rtKohm * 1e3 * live.ctUf * 1e-6), 2);
  const freqHz = roundTo(1000 / periodMs, 2);
  return {
    id: uid,
    mode: 'oscillator',
    deviceId: live.deviceId,
    vbbV: live.vbbV,
    rtKohm: live.rtKohm,
    ctUf: live.ctUf,
    invRcPerS,
    periodMs,
    freqHz,
  };
}

export function computeUjtSummary(
  readings: UjtReading[],
  activeDeviceId: UjtDeviceId,
  activeVbbV: number
): UjtSummary {
  const emitterReadings = readings
    .filter((r) => r.mode === 'emitter' && r.ieMa !== undefined && r.veV !== undefined)
    .sort((a, b) => (a.ieMa ?? 0) - (b.ieMa ?? 0));

  const oscReadings = readings
    .filter(
      (r) =>
        r.mode === 'oscillator' &&
        r.rtKohm !== undefined &&
        r.ctUf !== undefined &&
        r.periodMs !== undefined
    )
    .sort((a, b) => (a.invRcPerS ?? 0) - (b.invRcPerS ?? 0));

  const recordedDeviceId = readings.length > 0 ? readings[0].deviceId : null;
  const recordedVbbV = readings.length > 0 ? readings[0].vbbV : null;

  const deviceMismatch = recordedDeviceId !== null && recordedDeviceId !== activeDeviceId;
  const vbbMismatch = recordedVbbV !== null && Math.abs(recordedVbbV - activeVbbV) > 0.05;
  const setupMismatch = deviceMismatch || vbbMismatch;

  let mismatchDetail: string | null = null;
  if (deviceMismatch && vbbMismatch) {
    mismatchDetail = `Recorded setup used ${UJT_DEVICES[recordedDeviceId!].safeLabel} at V_BB = ${recordedVbbV!.toFixed(1)} V.`;
  } else if (deviceMismatch) {
    mismatchDetail = `Recorded setup used ${UJT_DEVICES[recordedDeviceId!].safeLabel}.`;
  } else if (vbbMismatch) {
    mismatchDetail = `Recorded setup used V_BB = ${recordedVbbV!.toFixed(1)} V.`;
  }

  const device = UJT_DEVICES[recordedDeviceId ?? activeDeviceId];
  const vbbUsed = recordedVbbV ?? activeVbbV;

  // Identify Peak and Valley strictly from displayed recorded emitter rows
  let peakRow: UjtReading | null = null;
  let valleyRow: UjtReading | null = null;

  if (emitterReadings.length > 0) {
    const activeEmitter = emitterReadings.filter((r) => (r.veV ?? 0) > 0.05);
    if (activeEmitter.length > 0) {
      peakRow = activeEmitter.reduce((best, r) => ((r.veV ?? 0) > (best.veV ?? 0) ? r : best), activeEmitter[0]);
      const afterPeak = activeEmitter.filter((r) => (r.ieMa ?? 0) > (peakRow!.ieMa ?? 0) + 0.05);
      if (afterPeak.length > 0) {
        valleyRow = afterPeak.reduce(
          (best, r) => ((r.veV ?? Infinity) < (best.veV ?? Infinity) ? r : best),
          afterPeak[0]
        );
      }
    }
  }

  const hasValidNegativeDrop =
    peakRow !== null &&
    valleyRow !== null &&
    (peakRow.veV ?? 0) - (valleyRow.veV ?? 0) >= 0.5;

  const measuredVpV =
    emitterReadings.length >= UJT_MIN_EMITTER_READINGS && peakRow !== null ? peakRow.veV! : null;
  const measuredVvV =
    emitterReadings.length >= UJT_MIN_EMITTER_READINGS && hasValidNegativeDrop && valleyRow !== null
      ? valleyRow.veV!
      : null;

  const measuredEta =
    measuredVpV !== null && vbbUsed > 0
      ? roundTo((measuredVpV - UJT_VD_NOMINAL) / vbbUsed, 4)
      : null;

  const theoreticalEta = device.eta;
  const theoreticalVpV = roundTo(device.eta * vbbUsed + device.vDiodeV, 2);

  const etaErrorPct =
    measuredEta !== null
      ? roundTo((Math.abs(measuredEta - theoreticalEta) / theoreticalEta) * 100, 2)
      : null;
  const vpErrorPct =
    measuredVpV !== null
      ? roundTo((Math.abs(measuredVpV - theoreticalVpV) / theoreticalVpV) * 100, 2)
      : null;

  // Oscillator analysis from displayed rounded periodMs and invRcPerS
  const oscRowMetrics = oscReadings.map((r) => {
    const rtKohm = r.rtKohm!;
    const ctUf = r.ctUf!;
    const periodMs = r.periodMs!;
    const invRcPerS = r.invRcPerS ?? roundTo(1 / (rtKohm * 1e3 * ctUf * 1e-6), 2);
    const measuredFreqHz = roundTo(1000 / periodMs, 2);

    const etaForCalc =
      measuredEta !== null && measuredEta > 0.05 && measuredEta < 0.98 ? measuredEta : theoreticalEta;
    const theoryFreqFromMeasuredEtaHz = roundTo(
      invRcPerS / Math.log(1 / (1 - etaForCalc)),
      2
    );
    const errorPctFromMeasuredEta = roundTo(
      (Math.abs(measuredFreqHz - theoryFreqFromMeasuredEtaHz) / theoryFreqFromMeasuredEtaHz) * 100,
      2
    );

    const theoryFreqTrueHz = roundTo(invRcPerS / Math.log(1 / (1 - theoreticalEta)), 2);
    const errorPctTrue = roundTo(
      (Math.abs(measuredFreqHz - theoryFreqTrueHz) / theoryFreqTrueHz) * 100,
      2
    );

    return {
      id: r.id,
      rtKohm,
      ctUf,
      invRcPerS,
      periodMs,
      measuredFreqHz,
      theoryFreqFromMeasuredEtaHz,
      errorPctFromMeasuredEta,
      theoryFreqTrueHz,
      errorPctTrue,
    };
  });

  // Distinct 1/(RC) count for OLS slope of f vs 1/(RC)
  const distinctInvRc = new Set(oscRowMetrics.map((m) => m.invRcPerS.toFixed(1))).size;

  let oscSlope: number | null = null;
  let oscIntercept: number | null = null;
  let meanOscFreqErrorPct: number | null = null;

  if (oscRowMetrics.length >= UJT_MIN_OSC_READINGS && distinctInvRc >= UJT_MIN_OSC_READINGS) {
    const n = oscRowMetrics.length;
    const meanX = oscRowMetrics.reduce((s, m) => s + m.invRcPerS, 0) / n;
    const meanY = oscRowMetrics.reduce((s, m) => s + m.measuredFreqHz, 0) / n;
    let num = 0;
    let den = 0;
    for (const m of oscRowMetrics) {
      num += (m.invRcPerS - meanX) * (m.measuredFreqHz - meanY);
      den += (m.invRcPerS - meanX) ** 2;
    }
    if (den > 1e-9) {
      oscSlope = roundTo(num / den, 4);
      oscIntercept = roundTo(meanY - oscSlope * meanX, 2);
    }
    meanOscFreqErrorPct = roundTo(
      oscRowMetrics.reduce((s, m) => s + m.errorPctFromMeasuredEta, 0) / n,
      2
    );
  }

  const theoreticalOscSlope = roundTo(1 / Math.log(1 / (1 - theoreticalEta)), 4);

  let unlockReason: string | null = null;
  if (setupMismatch) {
    unlockReason =
      'UJT module or V_BB changed after recording. Restore the recorded setup or clear the table to unlock results.';
  } else if (emitterReadings.length < UJT_MIN_EMITTER_READINGS) {
    unlockReason = `Record at least ${UJT_MIN_EMITTER_READINGS} distinct Emitter readings (including Peak & Valley points) to determine V_P and η.`;
  } else if (!hasValidNegativeDrop) {
    unlockReason =
      'Capture both the Peak point (near I_E = 0.2 mA) and a lower-voltage Negative Resistance / Valley point (e.g., I_E = 4–8 mA) to identify V_P and V_V.';
  } else if (oscReadings.length < UJT_MIN_OSC_READINGS || distinctInvRc < UJT_MIN_OSC_READINGS) {
    unlockReason = `Record at least ${UJT_MIN_OSC_READINGS} distinct Relaxation Oscillator (R, C) combinations to plot f vs 1/(RC) and verify oscillator frequency.`;
  }

  const isUnlocked =
    unlockReason === null &&
    measuredEta !== null &&
    measuredVpV !== null &&
    measuredVvV !== null &&
    meanOscFreqErrorPct !== null;

  return {
    totalReadings: readings.length,
    emitterReadings,
    oscReadings,
    recordedDeviceId,
    recordedVbbV,
    setupMismatch,
    mismatchDetail,
    peakRow,
    valleyRow,
    measuredVpV,
    measuredVvV,
    measuredEta,
    theoreticalEta,
    etaErrorPct,
    theoreticalVpV,
    vpErrorPct,
    oscSlope,
    oscIntercept,
    theoreticalOscSlope,
    meanOscFreqErrorPct,
    oscRowMetrics,
    isUnlocked,
    unlockReason,
  };
}
