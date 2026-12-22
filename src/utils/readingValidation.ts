export const MIN_READINGS_FOR_RESULT = 3;

export const MORE_READINGS_MESSAGE =
  'আরও রিডিং নিন — চূড়ান্ত ফলাফলের জন্য কমপক্ষে ৩টি রিডিং প্রয়োজন।';

export const DUPLICATE_SETTING_WARNING =
  'একই সেটিংসে আগেই রিডিং নেওয়া হয়েছে — ভিন্ন মান নির্বাচন করে নতুন রিডিং নাও।';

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
      error: 'প্লাগ চাবি বন্ধ (ON) করো — খোলা অবস্থায় রিডিং নেওয়া যাবে না।',
    };
  }
  if (Math.abs(params.deflection) > 0.8) {
    return {
      ok: false,
      error:
        'গ্যালভানোমিটারের কাঁটা এখনো শূন্যের (নিষ্পন্দ বিন্দু) কাছে নয় — জকি সরিয়ে |G| ≤ 0.8 করো।',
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
        'অনুনাদ (Resonance) এখনো হয়নি — সেতু সরিয়ে |n − n_fork| ≤ 1.5% (কম্পন মাত্রা ≥ 90%) এনে কাগজের রাইডার পড়ে যাওয়ার বিন্দুতে রিডিং নাও।',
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
        'আগে স্থির অবস্থা (Steady State) পূর্ণ করে শীতলীকরণ (Cooling) পর্ব শুরু করো — তারপর রিডিং নাও।',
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
        'আগে ওজন ছেড়ে ফ্লাইহুইল সম্পূর্ণ থামা (n₁ ও n₂ গণনা শেষ হওয়া) পর্যন্ত অপেক্ষা করো।',
    };
  }
  return { ok: true };
}
