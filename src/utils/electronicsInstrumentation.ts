/**
 * Physics & Bench-Instrument Model for Basic Electronics Instrumentation.
 *
 * Covers the four foundational electronics lab instruments from zero:
 * 1. Digital Multimeter (DMM) — DC/AC Voltage, Resistance, Continuity, Current + safety rules
 * 2. Regulated DC Power Supply — 0–15 V variable DC output + current-limit check
 * 3. Function Generator — Sine, Square, Triangle waves; selectable f_set (100–2000 Hz) & V_p (1–10 V)
 * 4. Oscilloscope (CRO / DSO) — 10 × 8 graticule screen:
 *      Period T = N_h × (Time/div)
 *      Frequency f = 1 / T
 *      Peak voltage V_p = N_v × (Volts/div)
 *      Peak-to-peak V_pp = 2 × V_p
 */

export type WaveformType = 'sine' | 'square' | 'triangle';

export type MultimeterMode =
  | 'dc-volt'
  | 'ac-volt'
  | 'resistance'
  | 'current-series'
  | 'current-parallel-unsafe';

export interface MultimeterEvaluation {
  mode: MultimeterMode;
  safe: boolean;
  fuseTripped: boolean;
  displayValue: string;
  unit: string;
  rangeLabel: string;
  connectionHint: string;
  safetyAlert: string | null;
}

export const SCOPE_HORIZONTAL_DIVS = 10;
export const SCOPE_VERTICAL_DIVS = 8;
export const SCOPE_HALF_VERTICAL_DIVS = 4;

export const MIN_SETTINGS_FOR_RESULT = 3;

export const FREQ_MIN_HZ = 100;
export const FREQ_MAX_HZ = 2000;
export const FREQ_PRESETS_HZ = [100, 200, 250, 400, 500, 800, 1000, 1500, 2000] as const;

export const AMP_MIN_V = 1.0;
export const AMP_MAX_V = 10.0;

export const DC_MIN_V = 0.0;
export const DC_MAX_V = 15.0;
export const BENCH_LOAD_RESISTANCE_OHM = 1000; // 1.00 kΩ bench test resistor

export const TIME_PER_DIV_MS_OPTIONS = [0.1, 0.2, 0.5, 1.0, 2.0, 5.0] as const;
export type TimePerDivMs = (typeof TIME_PER_DIV_MS_OPTIONS)[number];

export const VOLTS_PER_DIV_OPTIONS = [0.5, 1.0, 2.0, 5.0] as const;
export type VoltsPerDiv = (typeof VOLTS_PER_DIV_OPTIONS)[number];

export const WAVEFORM_LABELS: Record<WaveformType, string> = {
  sine: 'Sine Wave',
  square: 'Square Wave',
  triangle: 'Triangle Wave',
};

export interface ScopeState {
  waveform: WaveformType;
  generatorOn: boolean;
  setFrequencyHz: number;
  setPeakVoltageV: number;
  timePerDivMs: TimePerDivMs;
  voltsPerDiv: VoltsPerDiv;
  /** True period in milliseconds (1000 / f_set) */
  truePeriodMs: number;
  /** True horizontal divisions for one full cycle on the 10-div screen */
  trueHorizontalDivs: number;
  /** Number of full cycles visible across the 10-div screen */
  visibleCycles: number;
  /** True vertical divisions from center line to positive peak */
  trueVerticalPeakDivs: number;
  /** True if waveform peak exceeds the ±4 vertical graticule divisions */
  isClippingVertically: boolean;
  /** True if less than 1 full period fits across the 10 horizontal divisions */
  isPeriodTooWide: boolean;
  /** True if cycles are too tightly packed (< 1.25 div per cycle) to measure cleanly */
  isPeriodTooCrowded: boolean;
  /** True if the waveform is cleanly readable on the graticule */
  isReadableOnScreen: boolean;
  /** Theoretical AC RMS voltage for the chosen waveform */
  acRmsVoltageV: number;
}

export interface ScopeDivisionMeasurement {
  waveform: WaveformType;
  setFrequencyHz: number;
  setPeakVoltageV: number;
  timePerDivMs: TimePerDivMs;
  voltsPerDiv: VoltsPerDiv;
  /** Horizontal divisions N_h read from the oscilloscope graticule for 1 full cycle */
  horizontalDivs: number;
  /** Vertical divisions N_v read from center line to peak on the graticule */
  verticalPeakDivs: number;
  /** Measured period T = N_h × (Time/div) in ms */
  measuredPeriodMs: number;
  /** Measured frequency f = 1 / T in Hz */
  measuredFrequencyHz: number;
  /** Measured peak voltage V_p = N_v × (Volts/div) in V */
  measuredPeakVoltageV: number;
  /** Measured peak-to-peak voltage V_pp = 2 × V_p in V */
  measuredVppV: number;
}

export interface InstrumentationReading {
  id: string;
  index: number;
  waveform: WaveformType;
  setFrequencyHz: number;
  setPeakVoltageV: number;
  timePerDivMs: TimePerDivMs;
  voltsPerDiv: VoltsPerDiv;
  horizontalDivs: number;
  verticalPeakDivs: number;
  measuredPeriodMs: number;
  measuredFrequencyHz: number;
  measuredPeakVoltageV: number;
  measuredVppV: number;
  freqErrorPercent: number;
  voltageErrorPercent: number;
}

export interface InstrumentationValidation {
  allowed: boolean;
  warning: string | null;
}

export interface InstrumentationSummary {
  distinctCount: number;
  /** OLS slope of f_meas vs f_set (ideal = 1.000) */
  calibrationSlope: number | null;
  /** OLS intercept in Hz */
  calibrationInterceptHz: number | null;
  /** Mean absolute percentage error of measured f vs set f */
  meanFreqErrorPercent: number | null;
  /** Mean absolute percentage error of measured V_p vs set V_p */
  meanVoltageErrorPercent: number | null;
  /** R² linearity coefficient */
  rSquared: number | null;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

/**
 * Computes theoretical AC RMS voltage from peak voltage V_p for Sine, Square, or Triangle waves.
 */
export function computeWaveformRmsV(
  waveform: WaveformType,
  peakVoltageV: number
): number {
  if (waveform === 'square') return peakVoltageV;
  if (waveform === 'triangle') return peakVoltageV / Math.sqrt(3);
  return peakVoltageV / Math.SQRT2;
}

/**
 * Evaluates normalized instantaneous waveform value in [-1, +1] at phase in [0, 1).
 */
export function evaluateNormalizedWave(
  waveform: WaveformType,
  phaseCycles: number
): number {
  const frac = ((phaseCycles % 1) + 1) % 1;
  if (waveform === 'sine') {
    return Math.sin(2 * Math.PI * frac);
  }
  if (waveform === 'square') {
    return frac < 0.5 ? 1 : -1;
  }
  // Triangle wave starting at 0, rising to +1 at 0.25, falling to -1 at 0.75, returning to 0 at 1
  if (frac < 0.25) return 4 * frac;
  if (frac < 0.75) return 2 - 4 * frac;
  return 4 * frac - 4;
}

/**
 * Picks optimal bench oscilloscope Time/div and Volts/div settings so that:
 * - 1.25 to 5.0 horizontal divisions span one full cycle (2 to 8 cycles, ideally 2–4 cycles)
 * - 1.5 to 3.5 vertical divisions span 0-to-peak without clipping
 */
export function recommendScopeScales(
  setFrequencyHz: number,
  setPeakVoltageV: number
): { timePerDivMs: TimePerDivMs; voltsPerDiv: VoltsPerDiv } {
  const periodMs = 1000 / Math.max(1, setFrequencyHz);

  // Ideal horizontal divs per cycle is ~2.5 to 4.0 div (2.5 to 4 cycles on 10-div screen)
  let bestTime: TimePerDivMs = TIME_PER_DIV_MS_OPTIONS[0];
  let bestTimeScore = Number.POSITIVE_INFINITY;
  for (const tDiv of TIME_PER_DIV_MS_OPTIONS) {
    const divs = periodMs / tDiv;
    const valid = divs >= 1.5 && divs <= 8.0;
    const target = 3.2;
    const score = (valid ? 0 : 100) + Math.abs(divs - target);
    if (score < bestTimeScore) {
      bestTimeScore = score;
      bestTime = tDiv;
    }
  }

  // Ideal vertical peak divs is ~2.0 to 3.2 div (never exceeding 3.8 div)
  let bestVolts: VoltsPerDiv = VOLTS_PER_DIV_OPTIONS[VOLTS_PER_DIV_OPTIONS.length - 1];
  let bestVoltScore = Number.POSITIVE_INFINITY;
  for (const vDiv of VOLTS_PER_DIV_OPTIONS) {
    const peakDivs = setPeakVoltageV / vDiv;
    const valid = peakDivs >= 0.8 && peakDivs <= 3.6;
    const target = 2.5;
    const score = (valid ? 0 : 100) + Math.abs(peakDivs - target);
    if (score < bestVoltScore) {
      bestVoltScore = score;
      bestVolts = vDiv;
    }
  }

  return { timePerDivMs: bestTime, voltsPerDiv: bestVolts };
}

/**
 * Evaluates live oscilloscope screen geometry & readability from generator + scope settings.
 */
export function evaluateScopeState(
  waveform: WaveformType,
  generatorOn: boolean,
  setFrequencyHz: number,
  setPeakVoltageV: number,
  timePerDivMs: TimePerDivMs,
  voltsPerDiv: VoltsPerDiv
): ScopeState {
  const safeF = clamp(setFrequencyHz, FREQ_MIN_HZ, FREQ_MAX_HZ);
  const safeVp = clamp(setPeakVoltageV, AMP_MIN_V, AMP_MAX_V);

  const truePeriodMs = 1000 / safeF;
  const trueHorizontalDivs = truePeriodMs / timePerDivMs;
  const visibleCycles = SCOPE_HORIZONTAL_DIVS / trueHorizontalDivs;
  const trueVerticalPeakDivs = safeVp / voltsPerDiv;

  const isClippingVertically = generatorOn && trueVerticalPeakDivs > 3.95;
  const isPeriodTooWide = generatorOn && trueHorizontalDivs > 9.5;
  const isPeriodTooCrowded = generatorOn && trueHorizontalDivs < 1.25;
  const isReadableOnScreen =
    generatorOn && !isClippingVertically && !isPeriodTooWide && !isPeriodTooCrowded;

  const acRmsVoltageV = generatorOn ? computeWaveformRmsV(waveform, safeVp) : 0;

  return {
    waveform,
    generatorOn,
    setFrequencyHz: safeF,
    setPeakVoltageV: safeVp,
    timePerDivMs,
    voltsPerDiv,
    truePeriodMs,
    trueHorizontalDivs,
    visibleCycles,
    trueVerticalPeakDivs,
    isClippingVertically,
    isPeriodTooWide,
    isPeriodTooCrowded,
    isReadableOnScreen,
    acRmsVoltageV,
  };
}

/**
 * Deterministic tiny graticule reading offset (within ±0.03 div, realistic eye/cursor resolution)
 * so measured f = 1/T has natural ~0.3%–1.2% lab scatter rather than artificial 0.00% perfection.
 */
function deterministicGraticuleJitter(
  seedA: number,
  seedB: number,
  maxDeltaDiv: number
): number {
  const raw = Math.sin(seedA * 0.0371 + seedB * 2.193) * 0.65 + Math.cos(seedA * 0.0193 - seedB * 1.41) * 0.35;
  const signed = raw >= 0 ? Math.max(0.22, raw) : Math.min(-0.22, raw);
  return signed * maxDeltaDiv;
}

/**
 * Simulates reading horizontal period divisions N_h and vertical peak divisions N_v
 * from the calibrated oscilloscope graticule (0.02 div resolution).
 */
export function measureScopeDivisions(state: ScopeState): ScopeDivisionMeasurement {
  const hJitter = deterministicGraticuleJitter(
    state.setFrequencyHz + state.timePerDivMs * 100,
    state.setPeakVoltageV,
    0.032
  );
  const vJitter = deterministicGraticuleJitter(
    state.setPeakVoltageV * 50 + state.voltsPerDiv * 17,
    state.setFrequencyHz * 0.01,
    0.03
  );

  const horizontalDivs = roundTo(
    clamp(state.trueHorizontalDivs + hJitter, 0.2, SCOPE_HORIZONTAL_DIVS),
    2
  );
  const verticalPeakDivs = roundTo(
    clamp(state.trueVerticalPeakDivs + vJitter, 0.2, SCOPE_HALF_VERTICAL_DIVS),
    2
  );

  const measuredPeriodMs = roundTo(horizontalDivs * state.timePerDivMs, 4);
  const measuredFrequencyHz = roundTo(1000 / measuredPeriodMs, 2);
  const measuredPeakVoltageV = roundTo(verticalPeakDivs * state.voltsPerDiv, 3);
  const measuredVppV = roundTo(measuredPeakVoltageV * 2, 3);

  return {
    waveform: state.waveform,
    setFrequencyHz: state.setFrequencyHz,
    setPeakVoltageV: state.setPeakVoltageV,
    timePerDivMs: state.timePerDivMs,
    voltsPerDiv: state.voltsPerDiv,
    horizontalDivs,
    verticalPeakDivs,
    measuredPeriodMs,
    measuredFrequencyHz,
    measuredPeakVoltageV,
    measuredVppV,
  };
}

/**
 * Evaluates the Digital Multimeter (DMM) + DC Power Supply bench practice panel,
 * enforcing real lab safety rules (select highest range first; never measure current in parallel).
 */
export function evaluateMultimeterBench(
  mode: MultimeterMode,
  dcSupplyOn: boolean,
  dcVoltageV: number,
  scopeState: ScopeState
): MultimeterEvaluation {
  const safeDc = dcSupplyOn ? clamp(dcVoltageV, DC_MIN_V, DC_MAX_V) : 0;

  if (mode === 'dc-volt') {
    const rangeLabel = safeDc > 2 ? '20 V DC Range (Safe)' : '20 V DC → 2 V DC Range';
    return {
      mode,
      safe: true,
      fuseTripped: false,
      displayValue: safeDc.toFixed(2),
      unit: 'V DC',
      rangeLabel,
      connectionHint: 'Parallel across DC Power Supply (+ red, − black COM)',
      safetyAlert: null,
    };
  }

  if (mode === 'ac-volt') {
    const vRms = scopeState.generatorOn ? scopeState.acRmsVoltageV : 0;
    return {
      mode,
      safe: true,
      fuseTripped: false,
      displayValue: vRms.toFixed(2),
      unit: 'V AC (rms)',
      rangeLabel: '20 V AC Range (Highest safe first)',
      connectionHint: 'Parallel across Function Generator BNC output',
      safetyAlert: null,
    };
  }

  if (mode === 'resistance') {
    if (dcSupplyOn) {
      return {
        mode,
        safe: false,
        fuseTripped: false,
        displayValue: 'ERR',
        unit: 'Ω',
        rangeLabel: '2 kΩ Range — Power MUST be OFF',
        connectionHint: 'Switch DC Supply OFF before measuring resistance!',
        safetyAlert:
          'Safety rule: Never measure resistance (Ω) on an energized circuit. Switch the DC Power Supply OFF first to avoid wrong readings or damaging the ohmmeter.',
      };
    }
    return {
      mode,
      safe: true,
      fuseTripped: false,
      displayValue: (BENCH_LOAD_RESISTANCE_OHM / 1000).toFixed(3),
      unit: 'kΩ',
      rangeLabel: '2 kΩ Range (Power OFF)',
      connectionHint: 'Across isolated 1.00 kΩ bench test resistor with power OFF',
      safetyAlert: null,
    };
  }

  if (mode === 'current-series') {
    const currentMa = (safeDc / BENCH_LOAD_RESISTANCE_OHM) * 1000;
    return {
      mode,
      safe: true,
      fuseTripped: false,
      displayValue: currentMa.toFixed(2),
      unit: 'mA DC',
      rangeLabel: '200 mA DC Range (Start high, then step down)',
      connectionHint: 'In SERIES with the 1.00 kΩ load resistor (breaks loop safely)',
      safetyAlert: null,
    };
  }

  // current-parallel-unsafe
  return {
    mode,
    safe: false,
    fuseTripped: true,
    displayValue: 'FUSE!',
    unit: 'SHORT',
    rangeLabel: 'DANGER — Ammeter connected in PARALLEL',
    connectionHint: 'NEVER connect an ammeter in parallel across a voltage source!',
    safetyAlert:
      'SAFETY WARNING: Never measure current in parallel! An ammeter has near-zero internal resistance — placing it directly across the DC power supply creates a dead short circuit and blows the multimeter fuse immediately. Always break the circuit and connect the ammeter strictly in SERIES.',
  };
}

/**
 * Checks whether a graticule division measurement matches the current live generator & scope knobs.
 */
export function isMeasurementFreshForState(
  measurement: ScopeDivisionMeasurement | null,
  state: ScopeState
): boolean {
  if (!measurement) return false;
  return (
    measurement.waveform === state.waveform &&
    Math.abs(measurement.setFrequencyHz - state.setFrequencyHz) < 0.01 &&
    Math.abs(measurement.setPeakVoltageV - state.setPeakVoltageV) < 0.01 &&
    measurement.timePerDivMs === state.timePerDivMs &&
    measurement.voltsPerDiv === state.voltsPerDiv
  );
}

/**
 * Validates whether the current oscilloscope observation can be added to the data table.
 * Never allows silent failures or duplicate set frequencies.
 */
export function validateInstrumentationReading(
  state: ScopeState,
  measurement: ScopeDivisionMeasurement | null,
  existingReadings: InstrumentationReading[]
): InstrumentationValidation {
  if (!state.generatorOn) {
    return {
      allowed: false,
      warning:
        'Function Generator output is OFF. Switch Generator Output ON to display a waveform on the oscilloscope.',
    };
  }

  if (state.isClippingVertically) {
    return {
      allowed: false,
      warning:
        'Waveform clips past the ±4 vertical divisions on screen. Increase Volts/div (or click Auto-Scale Scope) so the peaks stay inside the grid.',
    };
  }

  if (state.isPeriodTooWide) {
    return {
      allowed: false,
      warning:
        'Less than one full cycle fits across the 10-division screen. Increase Time/div (or click Auto-Scale Scope) so at least 1–3 cycles are visible.',
    };
  }

  if (state.isPeriodTooCrowded) {
    return {
      allowed: false,
      warning:
        'Cycles are packed too tightly (< 1.25 div/cycle) to read period T accurately. Decrease Time/div (or click Auto-Scale Scope).',
    };
  }

  if (!isMeasurementFreshForState(measurement, state)) {
    return {
      allowed: false,
      warning:
        'Read the oscilloscope screen divisions first: click "Read Screen Divisions (N_h, N_v)" to measure period T and peak voltage V_p for this setting.',
    };
  }

  const duplicate = existingReadings.find(
    (r) => Math.abs(r.setFrequencyHz - state.setFrequencyHz) < 1
  );
  if (duplicate) {
    return {
      allowed: false,
      warning: `Duplicate frequency refused: a reading for set frequency f_set = ${state.setFrequencyHz.toFixed(0)} Hz is already recorded (Row #${duplicate.index}). Choose a different set frequency to add a distinct setting.`,
    };
  }

  return { allowed: true, warning: null };
}

/**
 * Creates a complete observation row from a validated oscilloscope division measurement.
 */
export function createInstrumentationReading(
  id: string,
  index: number,
  measurement: ScopeDivisionMeasurement
): InstrumentationReading {
  const freqErrorPercent = roundTo(
    (Math.abs(measurement.measuredFrequencyHz - measurement.setFrequencyHz) /
      measurement.setFrequencyHz) *
      100,
    2
  );
  const voltageErrorPercent = roundTo(
    (Math.abs(measurement.measuredPeakVoltageV - measurement.setPeakVoltageV) /
      measurement.setPeakVoltageV) *
      100,
    2
  );

  return {
    id,
    index,
    waveform: measurement.waveform,
    setFrequencyHz: measurement.setFrequencyHz,
    setPeakVoltageV: measurement.setPeakVoltageV,
    timePerDivMs: measurement.timePerDivMs,
    voltsPerDiv: measurement.voltsPerDiv,
    horizontalDivs: measurement.horizontalDivs,
    verticalPeakDivs: measurement.verticalPeakDivs,
    measuredPeriodMs: measurement.measuredPeriodMs,
    measuredFrequencyHz: measurement.measuredFrequencyHz,
    measuredPeakVoltageV: measurement.measuredPeakVoltageV,
    measuredVppV: measurement.measuredVppV,
    freqErrorPercent,
    voltageErrorPercent,
  };
}

/**
 * Computes calibration summary from recorded readings (OLS slope of f_meas vs f_set, mean % errors).
 * Distinct frequencies count uses rounded integer Hz keys.
 */
export function computeInstrumentationSummary(
  readings: InstrumentationReading[]
): InstrumentationSummary {
  const distinctFreqs = new Set(readings.map((r) => Math.round(r.setFrequencyHz)));
  const distinctCount = distinctFreqs.size;

  if (distinctCount < MIN_SETTINGS_FOR_RESULT) {
    return {
      distinctCount,
      calibrationSlope: null,
      calibrationInterceptHz: null,
      meanFreqErrorPercent: null,
      meanVoltageErrorPercent: null,
      rSquared: null,
    };
  }

  const n = readings.length;
  const meanX = readings.reduce((acc, r) => acc + r.setFrequencyHz, 0) / n;
  const meanY = readings.reduce((acc, r) => acc + r.measuredFrequencyHz, 0) / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const r of readings) {
    const dx = r.setFrequencyHz - meanX;
    const dy = r.measuredFrequencyHz - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slope = sxx > 1e-9 ? sxy / sxx : 1;
  const intercept = meanY - slope * meanX;
  const rSquared = sxx > 1e-9 && syy > 1e-9 ? (sxy * sxy) / (sxx * syy) : 1;

  const meanFreqErrorPercent =
    readings.reduce((acc, r) => acc + r.freqErrorPercent, 0) / n;
  const meanVoltageErrorPercent =
    readings.reduce((acc, r) => acc + r.voltageErrorPercent, 0) / n;

  return {
    distinctCount,
    calibrationSlope: roundTo(slope, 4),
    calibrationInterceptHz: roundTo(intercept, 2),
    meanFreqErrorPercent: roundTo(meanFreqErrorPercent, 2),
    meanVoltageErrorPercent: roundTo(meanVoltageErrorPercent, 2),
    rSquared: roundTo(rSquared, 5),
  };
}

export function isInstrumentationResultUnlocked(
  summary: InstrumentationSummary
): boolean {
  return (
    summary.distinctCount >= MIN_SETTINGS_FOR_RESULT &&
    summary.calibrationSlope !== null &&
    summary.meanFreqErrorPercent !== null
  );
}
