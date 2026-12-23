export const MIN_READINGS_FOR_RESULT = 3;

export const MORE_READINGS_MESSAGE =
  'Take more readings — at least 3 readings are needed for the final result.';

export const DUPLICATE_SETTING_WARNING =
  'Duplicate reading refused — a reading already exists at this exact setting. Change the setting before adding another reading.';

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function hasEnoughReadings(count: number, min = MIN_READINGS_FOR_RESULT): boolean {
  return count >= min;
}

export function hasDuplicateSetting<T>(items: T[], isSameSetting: (item: T) => boolean): boolean {
  return items.some(isSameSetting);
}

/**
 * Meter Bridge: requires Plug Key ON and galvanometer near null point (|G| <= 0.8).
 */
export function validateMeterBridgeReading(params: {
  plugKeyClosed: boolean;
  deflection: number;
}): ValidationResult {
  if (!params.plugKeyClosed) {
    return {
      ok: false,
      error: 'Close the Plug Key (ON) first. You cannot take a reading with an open circuit.',
    };
  }
  if (Math.abs(params.deflection) > 0.8) {
    return {
      ok: false,
      error:
        'The galvanometer is not near zero yet. Slide the jockey until |G| <= 0.8.',
    };
  }
  return { ok: true };
}

/**
 * Sonometer: requires wire to be tightly at resonance (amplitude >= 0.90, i.e., |n - n_fork| <= 1.5%) before recording.
 */
export function validateSonometerReading(params: {
  resonanceAmplitude: number;
}): ValidationResult {
  if (params.resonanceAmplitude < 0.9) {
    return {
      ok: false,
      error:
        'Resonance is not reached yet. Move the bridge until |n - n_fork| <= 1.5% (amplitude >= 90%) and the paper rider falls.',
    };
  }
  return { ok: true };
}

/**
 * Lee's Disc: requires steady state reached (or active cooling phase) before taking cooling readings.
 */
export function validateLeesDiscReading(params: {
  phase: 'idle' | 'heating' | 'steady' | 'cooling';
}): ValidationResult {
  if (params.phase === 'idle' || params.phase === 'heating') {
    return {
      ok: false,
      error:
        'Reach steady state first and start the cooling phase before recording cooling readings.',
    };
  }
  return { ok: true };
}

/**
 * Flywheel: requires a complete drop + spin-down run before recording.
 */
export function validateFlywheelReading(params: {
  runCompleted: boolean;
}): ValidationResult {
  if (!params.runCompleted) {
    return {
      ok: false,
      error:
        'Release the mass and wait for the flywheel to stop completely (n1 and n2 counted) before recording.',
    };
  }
  return { ok: true };
}
