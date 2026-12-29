export type Pulse555Mode = 'astable' | 'monostable';

export interface Pulse555Setup {
  mode: Pulse555Mode;
}

export interface Pulse555ModeSpec {
  id: Pulse555Mode;
  title: string;
  shortLabel: string;
  formulaLabel: string;
  description: string;
  defaultRA: number; // kΩ
  defaultRB: number; // kΩ (unused in monostable)
  defaultC: number; // µF
}

export const VCC_555 = 5.0; // Standard +5 V TTL supply
export const V_OUT_HIGH = 4.6; // Typical bipolar NE555 V_OH at Vcc = 5 V
export const V_THRESH_LOW = VCC_555 / 3; // 1.667 V (1/3 Vcc)
export const V_THRESH_HIGH = (2 * VCC_555) / 3; // 3.333 V (2/3 Vcc)
export const PULSE_555_MIN_READINGS = 3;

export const PULSE_555_MODES: Record<Pulse555Mode, Pulse555ModeSpec> = {
  astable: {
    id: 'astable',
    title: 'IC 555 Astable Multivibrator',
    shortLabel: 'Astable (Free-Running)',
    formulaLabel: 'f = 1.44 / ((R_A + 2R_B)·C)  |  D = (R_A + R_B) / (R_A + 2R_B) × 100%',
    description: 'Continuous rectangular/square-wave oscillator with Pin 2 tied to Pin 6.',
    defaultRA: 10, // 10 kΩ
    defaultRB: 20, // 20 kΩ
    defaultC: 0.1, // 0.1 µF -> T = 3.472 ms, f = 288 Hz, D = 60%
  },
  monostable: {
    id: 'monostable',
    title: 'IC 555 Monostable Multivibrator',
    shortLabel: 'Monostable (One-Shot)',
    formulaLabel: 'T_W = 1.1 · R_A · C  (Triggered on Pin 2 falling edge)',
    description: 'Generates a single calibrated pulse of width T_W = 1.1 RC per trigger.',
    defaultRA: 10, // 10 kΩ
    defaultRB: 0,
    defaultC: 0.1, // 0.1 µF -> T_W = 1.100 ms
  },
};

export interface Pulse555Preset {
  label: string;
  description: string;
  raKOhm: number;
  rbKOhm: number;
  cMicroF: number;
}

export const PULSE_555_PRESETS: Record<Pulse555Mode, Pulse555Preset[]> = {
  astable: [
    {
      label: '288 Hz · 60% Duty',
      description: 'R_A=10 kΩ, R_B=20 kΩ, C=0.1 µF',
      raKOhm: 10,
      rbKOhm: 20,
      cMicroF: 0.1,
    },
    {
      label: '480 Hz · 66.7% Duty',
      description: 'R_A=10 kΩ, R_B=10 kΩ, C=0.1 µF',
      raKOhm: 10,
      rbKOhm: 10,
      cMicroF: 0.1,
    },
    {
      label: '131 Hz · 54.5% Duty',
      description: 'R_A=10 kΩ, R_B=50 kΩ, C=0.1 µF',
      raKOhm: 10,
      rbKOhm: 50,
      cMicroF: 0.1,
    },
    {
      label: '720 Hz · 52.4% Duty',
      description: 'R_A=2 kΩ, R_B=19 kΩ, C=0.05 µF',
      raKOhm: 2,
      rbKOhm: 19,
      cMicroF: 0.05,
    },
  ],
  monostable: [
    {
      label: '1.10 ms Pulse',
      description: 'R=10 kΩ, C=0.1 µF',
      raKOhm: 10,
      rbKOhm: 0,
      cMicroF: 0.1,
    },
    {
      label: '2.20 ms Pulse',
      description: 'R=20 kΩ, C=0.1 µF',
      raKOhm: 20,
      rbKOhm: 0,
      cMicroF: 0.1,
    },
    {
      label: '5.50 ms Pulse',
      description: 'R=25 kΩ, C=0.2 µF',
      raKOhm: 25,
      rbKOhm: 0,
      cMicroF: 0.2,
    },
    {
      label: '11.00 ms Pulse',
      description: 'R=50 kΩ, C=0.2 µF',
      raKOhm: 50,
      rbKOhm: 0,
      cMicroF: 0.2,
    },
  ],
};

export interface Pulse555Measurement {
  mode: Pulse555Mode;
  raKOhm: number;
  rbKOhm: number;
  cMicroF: number;
  // Astable quantities (null-safe numeric values; in monostable duty/freq reflect pulse metrics)
  theoreticalPeriodMs: number; // T = ((RA + 2RB)*C)/1.44 in astable; T_W = 1.1*RA*C in monostable
  measuredPeriodMs: number;
  theoreticalFreqHz: number; // f = 1440 / ((RA+2RB)*C) in astable; 0 in monostable
  measuredFreqHz: number;
  theoreticalDutyPct: number; // (RA+RB)/(RA+2RB)*100 in astable; 100 (single pulse) in monostable
  measuredDutyPct: number;
  theoreticalPulseWidthMs: number; // t_HIGH in astable; T_W = 1.1*RA*C in monostable
  measuredPulseWidthMs: number;
  tLowMs: number; // t_LOW in astable; 0 in monostable
  percentError: number; // % error of measured vs theoretical (freq in astable, T_W in monostable)
}

export interface Pulse555Reading extends Pulse555Measurement {
  id: string;
}

export interface Pulse555Summary {
  count: number;
  unlocked: boolean;
  recordedSetup: Pulse555Setup;
  meanPercentError: number;
  minPrimary: number;
  maxPrimary: number;
  meanDutyPct: number;
  verdict: string;
}

export interface PulseTimingSample {
  timeMs: number;
  vout: number;
  vcap: number;
  vtrig: number;
}

export function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function clampParam(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

/**
 * Deterministic tiny component / CRO cursor tolerance (±0.35% to ±1.25%),
 * strictly repeatable across reloads and unit tests.
 */
function deterministicTolerance(mode: Pulse555Mode, ra: number, rb: number, c: number): number {
  const seed = Math.sin(ra * 0.67 + rb * 0.31 + c * 17.3 + (mode === 'monostable' ? 1.7 : 0.3));
  const delta = seed >= 0 ? 0.0035 + seed * 0.009 : -0.0035 + seed * 0.009;
  return 1 + delta;
}

/**
 * Evaluate IC 555 Astable or Monostable timing parameters.
 * Returns null if Power is OFF or (in Monostable mode) if Trigger has not been fired yet.
 */
export function evaluatePulse555(params: {
  powerOn: boolean;
  mode: Pulse555Mode;
  triggered: boolean;
  raKOhm: number;
  rbKOhm: number;
  cMicroF: number;
}): Pulse555Measurement | null {
  if (!params.powerOn) return null;
  if (params.mode === 'monostable' && !params.triggered) return null;

  const raKOhm = roundTo(clampParam(params.raKOhm, 1, 100), 2);
  const rbKOhm = params.mode === 'astable' ? roundTo(clampParam(params.rbKOhm, 1, 100), 2) : 0;
  const cMicroF = roundTo(clampParam(params.cMicroF, 0.01, 10), 3);

  const tol = deterministicTolerance(params.mode, raKOhm, rbKOhm, cMicroF);

  if (params.mode === 'astable') {
    // Textbook formula: f = 1.44 / ((RA + 2*RB) * C)
    // With RA, RB in kΩ (10^3 Ω) and C in µF (10^-6 F), (RA+2RB)*C is in ms (10^-3 s)
    // So f (Hz) = 1440 / ((RA + 2*RB) * C)
    const denomMs = (raKOhm + 2 * rbKOhm) * cMicroF;
    const fThRaw = 1440 / denomMs;
    const tThMsRaw = 1000 / fThRaw;
    const dutyThRaw = ((raKOhm + rbKOhm) / (raKOhm + 2 * rbKOhm)) * 100;
    const tHighThRaw = tThMsRaw * (dutyThRaw / 100);

    const theoreticalFreqHz = roundTo(fThRaw, 2);
    const measuredFreqHz = roundTo(fThRaw * tol, 2);
    const theoreticalPeriodMs = roundTo(tThMsRaw, 3);
    const measuredPeriodMs = roundTo(1000 / measuredFreqHz, 3);
    const theoreticalDutyPct = roundTo(dutyThRaw, 2);
    const measuredDutyPct = roundTo(
      clampParam(dutyThRaw * (1 + (tol - 1) * 0.35), 50.5, 98.5),
      2
    );
    const theoreticalPulseWidthMs = roundTo(tHighThRaw, 3);
    const measuredPulseWidthMs = roundTo(measuredPeriodMs * (measuredDutyPct / 100), 3);
    const tLowMs = roundTo(Math.max(0.001, measuredPeriodMs - measuredPulseWidthMs), 3);

    const percentError =
      theoreticalFreqHz > 0
        ? roundTo((Math.abs(measuredFreqHz - theoreticalFreqHz) / theoreticalFreqHz) * 100, 2)
        : 0;

    return {
      mode: 'astable',
      raKOhm,
      rbKOhm,
      cMicroF,
      theoreticalPeriodMs,
      measuredPeriodMs,
      theoreticalFreqHz,
      measuredFreqHz,
      theoreticalDutyPct,
      measuredDutyPct,
      theoreticalPulseWidthMs,
      measuredPulseWidthMs,
      tLowMs,
      percentError,
    };
  }

  // Monostable: T_W = 1.1 * R_A * C (in ms since kΩ * µF = ms)
  const twThRaw = 1.1 * raKOhm * cMicroF;
  const theoreticalPulseWidthMs = roundTo(twThRaw, 3);
  const measuredPulseWidthMs = roundTo(twThRaw * tol, 3);
  const percentError =
    theoreticalPulseWidthMs > 0
      ? roundTo(
          (Math.abs(measuredPulseWidthMs - theoreticalPulseWidthMs) / theoreticalPulseWidthMs) *
            100,
          2
        )
      : 0;

  return {
    mode: 'monostable',
    raKOhm,
    rbKOhm: 0,
    cMicroF,
    theoreticalPeriodMs: theoreticalPulseWidthMs,
    measuredPeriodMs: measuredPulseWidthMs,
    theoreticalFreqHz: 0,
    measuredFreqHz: 0,
    theoreticalDutyPct: 100,
    measuredDutyPct: 100,
    theoreticalPulseWidthMs,
    measuredPulseWidthMs,
    tLowMs: 0,
    percentError,
  };
}

/**
 * Sample IC 555 Output V_out(t), Capacitor V_C(t), and Trigger V_trig(t) waveforms.
 * Strictly bounded within [0, 2T] (astable) or [0, 2*T_W] (monostable), zero extrapolation.
 */
export function samplePulse555Waveforms(
  m: Pick<
    Pulse555Measurement,
    'mode' | 'measuredPeriodMs' | 'measuredPulseWidthMs' | 'tLowMs' | 'raKOhm' | 'rbKOhm' | 'cMicroF'
  >,
  samplesPerSegment = 48
): { totalTimeMs: number; samples: PulseTimingSample[] } {
  const samples: PulseTimingSample[] = [];

  if (m.mode === 'astable') {
    const T = Math.max(0.01, m.measuredPeriodMs);
    const tHigh = Math.max(0.002, Math.min(T * 0.98, m.measuredPulseWidthMs));
    const tLow = Math.max(0.002, T - tHigh);
    const totalTimeMs = 2 * T;
    const tauCharge = tHigh / Math.LN2;
    const tauDischarge = tLow / Math.LN2;

    for (let cycle = 0; cycle < 2; cycle++) {
      const t0 = cycle * T;
      // HIGH segment: C charges from 1/3 Vcc to 2/3 Vcc
      for (let i = 0; i <= samplesPerSegment; i++) {
        const u = (i / samplesPerSegment) * tHigh;
        const vcap = VCC_555 - (VCC_555 - V_THRESH_LOW) * Math.exp(-u / tauCharge);
        samples.push({
          timeMs: t0 + u,
          vout: V_OUT_HIGH,
          vcap: Math.min(V_THRESH_HIGH, vcap),
          vtrig: V_THRESH_HIGH,
        });
      }
      // LOW segment: C discharges from 2/3 Vcc down to 1/3 Vcc
      for (let i = 0; i <= samplesPerSegment; i++) {
        const u = (i / samplesPerSegment) * tLow;
        const vcap = V_THRESH_HIGH * Math.exp(-u / tauDischarge);
        samples.push({
          timeMs: t0 + tHigh + u,
          vout: 0,
          vcap: Math.max(V_THRESH_LOW, vcap),
          vtrig: V_THRESH_HIGH,
        });
      }
    }
    return { totalTimeMs, samples };
  }

  // Monostable: total window [0, 2 * T_W], trigger fires at t = 0.25 * T_W
  const tw = Math.max(0.02, m.measuredPulseWidthMs);
  const totalTimeMs = 2 * tw;
  const tTrigStart = 0.25 * tw;
  const tTrigEnd = 0.35 * tw;
  const tPulseEnd = tTrigStart + tw; // 1.25 * tw
  const tauRC = tw / Math.log(3); // ln(3) ≈ 1.0986 ≈ 1.1

  const totalSteps = samplesPerSegment * 4;
  for (let i = 0; i <= totalSteps; i++) {
    const t = (i / totalSteps) * totalTimeMs;
    const isTrigLow = t >= tTrigStart && t <= tTrigEnd;
    const vtrig = isTrigLow ? 0.5 : VCC_555;

    if (t < tTrigStart) {
      samples.push({ timeMs: t, vout: 0, vcap: 0, vtrig });
    } else if (t <= tPulseEnd) {
      const u = t - tTrigStart;
      const vcap = VCC_555 * (1 - Math.exp(-u / tauRC));
      samples.push({
        timeMs: t,
        vout: V_OUT_HIGH,
        vcap: Math.min(V_THRESH_HIGH, vcap),
        vtrig,
      });
    } else {
      samples.push({ timeMs: t, vout: 0, vcap: 0, vtrig });
    }
  }
  return { totalTimeMs, samples };
}

export function isDuplicatePulse555Reading(
  existing: Pulse555Reading[],
  candidate: Pulse555Measurement
): boolean {
  return existing.some(
    (r) =>
      r.mode === candidate.mode &&
      Math.abs(r.raKOhm - candidate.raKOhm) < 0.01 &&
      Math.abs(r.rbKOhm - candidate.rbKOhm) < 0.01 &&
      Math.abs(r.cMicroF - candidate.cMicroF) < 0.0005
  );
}

export function summarizePulse555Readings(
  readings: Pulse555Reading[],
  fallbackSetup: Pulse555Setup
): Pulse555Summary {
  const count = readings.length;
  const recordedSetup: Pulse555Setup = count > 0 ? { mode: readings[0].mode } : fallbackSetup;

  if (count === 0) {
    return {
      count: 0,
      unlocked: false,
      recordedSetup,
      meanPercentError: 0,
      minPrimary: 0,
      maxPrimary: 0,
      meanDutyPct: 0,
      verdict: 'Record at least 3 distinct IC 555 timing configurations to unlock verification.',
    };
  }

  const unlocked = count >= PULSE_555_MIN_READINGS;
  const meanPercentError = roundTo(
    readings.reduce((acc, r) => acc + r.percentError, 0) / count,
    2
  );
  const meanDutyPct = roundTo(
    readings.reduce((acc, r) => acc + r.measuredDutyPct, 0) / count,
    2
  );

  const primaries =
    recordedSetup.mode === 'astable'
      ? readings.map((r) => r.measuredFreqHz)
      : readings.map((r) => r.measuredPulseWidthMs);
  const minPrimary = Math.min(...primaries);
  const maxPrimary = Math.max(...primaries);

  const verdict =
    recordedSetup.mode === 'astable'
      ? `Astable IC 555 oscillation verified across ${count} RC sets (${minPrimary.toFixed(1)}–${maxPrimary.toFixed(1)} Hz, mean duty ${meanDutyPct.toFixed(1)}%) with ${meanPercentError.toFixed(2)}% mean error vs f = 1.44 / ((R_A + 2R_B)C).`
      : `Monostable IC 555 one-shot pulse verified across ${count} RC sets (${minPrimary.toFixed(2)}–${maxPrimary.toFixed(2)} ms) with ${meanPercentError.toFixed(2)}% mean error vs T_W = 1.1 RC.`;

  return {
    count,
    unlocked,
    recordedSetup,
    meanPercentError,
    minPrimary,
    maxPrimary,
    meanDutyPct,
    verdict,
  };
}
