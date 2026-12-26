/**
 * Pure physics simulation, validation, linear regression, and summary logic
 * for the Doppler Effect with Ultrasonic Sound practical experiment.
 *
 * Setup:
 *   - Moving ultrasonic transmitter on a motorized low-friction track (speed v_s)
 *   - Stationary ultrasonic receiver connected to a high-resolution frequency counter
 *   - Track timing zone length d = 1.00 m (photogate / graduated metre scale + stopwatch)
 *
 * Physics:
 *   - Approaching source: f' = f0 * v / (v - v_s)  =>  1/f' = 1/f0 - (1/(f0*v)) * v_s
 *   - Receding source:    f' = f0 * v / (v + v_s)  =>  1/f' = 1/f0 + (1/(f0*v)) * v_s
 */

export type DopplerDirection = 'approaching' | 'receding';

export const DOPPLER_TRUE_SOUND_SPEED_MS = 343.0; // Room temperature (20 °C) reference in m/s
export const DOPPLER_DEFAULT_F0_HZ = 40000;
export const DOPPLER_MIN_F0_HZ = 20000;
export const DOPPLER_MAX_F0_HZ = 60000;

export const DOPPLER_TRACK_TIMING_DIST_M = 1.0; // 1.00 m timing zone (10 cm to 110 cm)
export const DOPPLER_MIN_SPEED_MS = 0;
export const DOPPLER_MAX_SPEED_MS = 3.0;
export const DOPPLER_DEFAULT_SPEED_MS = 0.8;
export const DOPPLER_SPEED_PRESETS_MS = [0.4, 0.8, 1.2, 1.6, 2.0, 2.4] as const;
export const DOPPLER_MIN_READINGS = 3;

export interface DopplerReading {
  id: string;
  direction: DopplerDirection;
  f0Hz: number;
  cartSpeedMs: number; // v_s in m/s (positive magnitude)
  travelTimeSec: number; // stopwatch time for 1.00 m timing zone
  observedFreqHz: number; // f' measured by frequency counter
}

export interface EvaluatedDopplerReading extends DopplerReading {
  seq: number;
  deltaFreqHz: number; // f' - f0
  invFreqUs: number; // 1/f' in microseconds (1e6 / f')
  singleSpeedSoundMs: number; // v from single reading formula
  signedVelocityMs: number; // -v_s for approaching, +v_s for receding (for unified 1/f' line)
}

export interface DopplerLiveMeasurement {
  direction: DopplerDirection;
  f0Hz: number;
  cartSpeedMs: number;
  travelTimeSec: number | null;
  observedFreqHz: number;
  deltaFreqHz: number;
  invFreqUs: number;
}

export interface DopplerBranchFit {
  direction: DopplerDirection;
  pointCount: number;
  slopeUsPerMs: number; // slope of (1/f' in µs) vs v_s (m/s)
  interceptUs: number;
  speedOfSoundMs: number;
}

export interface DopplerSummary {
  totalReadings: number;
  distinctReadings: number;
  minReadingsRequired: number;
  approachingCount: number;
  recedingCount: number;
  isUnlocked: boolean;
  unlockReason: string | null;
  evaluatedReadings: EvaluatedDopplerReading[];
  meanSoundSpeedMs: number | null;
  slopeSoundSpeedMs: number | null; // primary result from 1/f' vs signed v_s slope when available
  finalSoundSpeedMs: number | null;
  percentError: number | null;
  f0MismatchCount: number;
  approachingFit: DopplerBranchFit | null;
  recedingFit: DopplerBranchFit | null;
  combinedSlopeUsPerMs: number | null; // slope of (1/f' in µs) vs signed velocity s (+v_s receding, -v_s approaching)
}

/**
 * Computes the exact observed Doppler frequency f' (quantized to 0.1 Hz counter resolution)
 * for a moving ultrasonic transmitter and stationary receiver.
 */
export function computeObservedFrequencyHz(
  f0Hz: number,
  cartSpeedMs: number,
  direction: DopplerDirection,
  soundSpeedMs: number = DOPPLER_TRUE_SOUND_SPEED_MS
): number {
  const v = Math.max(100, soundSpeedMs);
  const vs = Math.max(0, Math.min(cartSpeedMs, v * 0.5));
  const denom = direction === 'approaching' ? v - vs : v + vs;
  const raw = (f0Hz * v) / denom;
  return Math.round(raw * 10) / 10;
}

/**
 * Computes the live counter reading and travel time for the current transmitter & cart settings.
 */
export function computeDopplerLiveMeasurement(params: {
  f0Hz: number;
  cartSpeedMs: number;
  direction: DopplerDirection;
  cartActive: boolean;
}): DopplerLiveMeasurement {
  const { f0Hz, cartSpeedMs, direction, cartActive } = params;
  const effectiveSpeed = cartActive ? cartSpeedMs : 0;
  const observedFreqHz = computeObservedFrequencyHz(f0Hz, effectiveSpeed, direction);
  const deltaFreqHz = Number((observedFreqHz - f0Hz).toFixed(1));
  const invFreqUs = observedFreqHz > 0 ? 1e6 / observedFreqHz : 0;
  const travelTimeSec =
    cartActive && cartSpeedMs > 0
      ? Number((DOPPLER_TRACK_TIMING_DIST_M / cartSpeedMs).toFixed(3))
      : null;

  return {
    direction,
    f0Hz,
    cartSpeedMs,
    travelTimeSec,
    observedFreqHz,
    deltaFreqHz,
    invFreqUs,
  };
}

/**
 * Inverts the Doppler equation for a single observation to obtain the speed of sound v.
 *   Approaching: v = v_s * f' / (f' - f0)
 *   Receding:    v = v_s * f' / (f0 - f')
 */
export function computeSingleReadingSoundSpeedMs(
  f0Hz: number,
  observedFreqHz: number,
  cartSpeedMs: number,
  direction: DopplerDirection
): number {
  const shift = direction === 'approaching' ? observedFreqHz - f0Hz : f0Hz - observedFreqHz;
  if (shift <= 0 || cartSpeedMs <= 0) return NaN;
  return (cartSpeedMs * observedFreqHz) / shift;
}

/**
 * Validates whether the current setup can be recorded into the observation table.
 */
export function validateDopplerReading(params: {
  powerOn: boolean;
  runCompleted: boolean;
  isRunning: boolean;
  f0Hz: number | null;
  cartSpeedMs: number;
  direction: DopplerDirection;
  existing: DopplerReading[];
}): { canRecord: boolean; reason: string | null } {
  const { powerOn, runCompleted, isRunning, f0Hz, cartSpeedMs, direction, existing } = params;

  if (!powerOn) {
    return {
      canRecord: false,
      reason: 'Switch ON the ultrasonic transmitter and frequency counter power first.',
    };
  }

  if (f0Hz === null || !Number.isFinite(f0Hz) || f0Hz < DOPPLER_MIN_F0_HZ || f0Hz > DOPPLER_MAX_F0_HZ) {
    return {
      canRecord: false,
      reason: `Enter a valid source frequency f₀ between ${DOPPLER_MIN_F0_HZ} Hz and ${DOPPLER_MAX_F0_HZ} Hz.`,
    };
  }

  if (cartSpeedMs <= 0) {
    return {
      canRecord: false,
      reason: 'Set a non-zero cart speed v_s (greater than 0 m/s) to measure a Doppler shift.',
    };
  }

  if (isRunning) {
    return {
      canRecord: false,
      reason: 'Wait for the motorized cart to finish crossing the 1.00 m timing zone.',
    };
  }

  if (!runCompleted) {
    return {
      canRecord: false,
      reason: 'Click "Run Cart Measurement" to move the transmitter and capture f\' and travel time.',
    };
  }

  const isDuplicate = existing.some(
    (r) =>
      r.direction === direction &&
      Math.abs(r.cartSpeedMs - cartSpeedMs) < 0.02 &&
      Math.abs(r.f0Hz - f0Hz) < 1
  );
  if (isDuplicate) {
    return {
      canRecord: false,
      reason: `A ${direction} reading at v_s = ${cartSpeedMs.toFixed(2)} m/s is already recorded. Choose a different speed or direction.`,
    };
  }

  return { canRecord: true, reason: null };
}

/**
 * Ordinary least-squares straight-line fit y = intercept + slope * x.
 */
function olsLine(points: Array<{ x: number; y: number }>): { slope: number; intercept: number } | null {
  if (points.length < 2) return null;
  const n = points.length;
  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }
  if (den <= 1e-12) return null;
  const slope = num / den;
  const intercept = meanY - slope * meanX;
  return { slope, intercept };
}

/**
 * Computes full evaluated table, linear branch fits (1/f' vs v_s), speed of sound v,
 * percentage error vs 343.0 m/s, and gating state.
 * Never hides readings if the known constant f0 is edited later.
 */
export function computeDopplerSummary(
  readings: DopplerReading[],
  currentF0Hz: number | null
): DopplerSummary {
  const evaluatedReadings: EvaluatedDopplerReading[] = readings.map((r, idx) => {
    const deltaFreqHz = Number((r.observedFreqHz - r.f0Hz).toFixed(1));
    const invFreqUs = 1e6 / r.observedFreqHz;
    const singleSpeedSoundMs = computeSingleReadingSoundSpeedMs(
      r.f0Hz,
      r.observedFreqHz,
      r.cartSpeedMs,
      r.direction
    );
    const signedVelocityMs = r.direction === 'approaching' ? -r.cartSpeedMs : r.cartSpeedMs;
    return {
      ...r,
      seq: idx + 1,
      deltaFreqHz,
      invFreqUs,
      singleSpeedSoundMs,
      signedVelocityMs,
    };
  });

  const distinctKeys = new Set(
    evaluatedReadings.map((r) => `${r.direction}:${r.cartSpeedMs.toFixed(2)}`)
  );
  const distinctReadings = distinctKeys.size;
  const approachingRows = evaluatedReadings.filter((r) => r.direction === 'approaching');
  const recedingRows = evaluatedReadings.filter((r) => r.direction === 'receding');

  const f0MismatchCount =
    currentF0Hz === null
      ? 0
      : evaluatedReadings.filter((r) => Math.abs(r.f0Hz - currentF0Hz) >= 1).length;

  // Individual branch fits on 1/f' (µs) vs v_s (m/s) when f0 is uniform within the branch
  const fitBranch = (
    rows: EvaluatedDopplerReading[],
    direction: DopplerDirection
  ): DopplerBranchFit | null => {
    if (rows.length < 2) return null;
    const fit = olsLine(rows.map((r) => ({ x: r.cartSpeedMs, y: r.invFreqUs })));
    if (!fit || Math.abs(fit.slope) < 1e-9) return null;
    const avgF0 = rows.reduce((s, r) => s + r.f0Hz, 0) / rows.length;
    // slope is in µs / (m/s) = 1e-6 s / (m/s), so |slope * 1e-6| = 1 / (f0 * v) => v = 1e6 / (f0 * |slope|)
    const speedOfSoundMs = 1e6 / (avgF0 * Math.abs(fit.slope));
    return {
      direction,
      pointCount: rows.length,
      slopeUsPerMs: fit.slope,
      interceptUs: fit.intercept,
      speedOfSoundMs,
    };
  };

  const approachingFit = fitBranch(approachingRows, 'approaching');
  const recedingFit = fitBranch(recedingRows, 'receding');

  // Unified linear fit: y = f0 / f' - 1 = s / v (works even if f0 varied across rows!),
  // and when all rows share the same f0 we also report combinedSlopeUsPerMs = d(1/f' µs)/ds
  let slopeSoundSpeedMs: number | null = null;
  let combinedSlopeUsPerMs: number | null = null;

  if (evaluatedReadings.length >= 2) {
    const dimlessFit = olsLine(
      evaluatedReadings.map((r) => ({
        x: r.signedVelocityMs,
        y: r.f0Hz / r.observedFreqHz,
      }))
    );
    if (dimlessFit && dimlessFit.slope > 1e-6) {
      slopeSoundSpeedMs = 1 / dimlessFit.slope;
      const avgF0 =
        evaluatedReadings.reduce((s, r) => s + r.f0Hz, 0) / evaluatedReadings.length;
      combinedSlopeUsPerMs = (dimlessFit.slope * 1e6) / avgF0;
    }
  }

  const validSingles = evaluatedReadings.filter((r) => Number.isFinite(r.singleSpeedSoundMs));
  const meanSoundSpeedMs =
    validSingles.length > 0
      ? validSingles.reduce((s, r) => s + r.singleSpeedSoundMs, 0) / validSingles.length
      : null;

  const isUnlocked = distinctReadings >= DOPPLER_MIN_READINGS && validSingles.length >= DOPPLER_MIN_READINGS;
  const unlockReason = isUnlocked
    ? null
    : `Record at least ${DOPPLER_MIN_READINGS} distinct cart-speed readings (${distinctReadings}/${DOPPLER_MIN_READINGS} recorded) to unlock the speed of sound result.`;

  const finalSoundSpeedMs = isUnlocked ? (slopeSoundSpeedMs ?? meanSoundSpeedMs) : null;
  const percentError =
    finalSoundSpeedMs !== null
      ? (Math.abs(finalSoundSpeedMs - DOPPLER_TRUE_SOUND_SPEED_MS) / DOPPLER_TRUE_SOUND_SPEED_MS) *
        100
      : null;

  return {
    totalReadings: evaluatedReadings.length,
    distinctReadings,
    minReadingsRequired: DOPPLER_MIN_READINGS,
    approachingCount: approachingRows.length,
    recedingCount: recedingRows.length,
    isUnlocked,
    unlockReason,
    evaluatedReadings,
    meanSoundSpeedMs,
    slopeSoundSpeedMs,
    finalSoundSpeedMs,
    percentError,
    f0MismatchCount,
    approachingFit,
    recedingFit,
    combinedSlopeUsPerMs,
  };
}
