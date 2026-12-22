export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StoredExperimentEnvelope<
  T = unknown,
  S extends Record<string, unknown> = Record<string, unknown>
> {
  readings?: T[];
  subReadings?: Record<string, unknown[]>;
  settings?: S;
  updatedAt?: number;
}

export const STORAGE_KEY_PREFIX = 'physics_lab_v1:';
export const LEGACY_SESSION_PREFIX = 'physics_lab_readings_v1:';

export function getExperimentStorageKey(experimentSlug: string): string {
  return `${STORAGE_KEY_PREFIX}${experimentSlug}`;
}

function getDefaultLocalStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Private browsing or blocked storage
  }
  return null;
}

function getDefaultSessionStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function readExperimentEnvelope<
  T = unknown,
  S extends Record<string, unknown> = Record<string, unknown>
>(
  experimentSlug: string,
  storage: StorageLike | null = getDefaultLocalStorage()
): StoredExperimentEnvelope<T, S> | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(getExperimentStorageKey(experimentSlug));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as StoredExperimentEnvelope<T, S>;
    }
    if (Array.isArray(parsed)) {
      return { readings: parsed as T[] };
    }
  } catch {
    // Ignore corrupted JSON or storage read errors
  }
  return null;
}

function isEnvelopeEmpty(env: StoredExperimentEnvelope): boolean {
  const hasReadings = Array.isArray(env.readings) && env.readings.length > 0;
  const hasSubReadings =
    !!env.subReadings &&
    Object.values(env.subReadings).some((arr) => Array.isArray(arr) && arr.length > 0);
  const hasSettings =
    !!env.settings &&
    typeof env.settings === 'object' &&
    Object.keys(env.settings).length > 0;
  return !hasReadings && !hasSubReadings && !hasSettings;
}

function writeExperimentEnvelope(
  experimentSlug: string,
  envelope: StoredExperimentEnvelope,
  storage: StorageLike | null = getDefaultLocalStorage()
): void {
  if (!storage) return;
  const key = getExperimentStorageKey(experimentSlug);
  try {
    if (isEnvelopeEmpty(envelope)) {
      storage.removeItem(key);
    } else {
      storage.setItem(
        key,
        JSON.stringify({
          ...envelope,
          updatedAt: Date.now(),
        })
      );
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Loads persisted readings from localStorage (with transparent one-time migration
 * from legacy sessionStorage if present).
 */
export function loadStoredReadings<T>(
  experimentSlug: string,
  subKey?: string,
  storage: StorageLike | null = getDefaultLocalStorage(),
  legacySession: StorageLike | null = getDefaultSessionStorage()
): T[] {
  const env = readExperimentEnvelope<T>(experimentSlug, storage);
  if (env) {
    if (subKey) {
      const sub = env.subReadings?.[subKey];
      if (Array.isArray(sub)) return sub as T[];
    } else if (Array.isArray(env.readings)) {
      return env.readings;
    }
  }

  // Fallback migration from legacy sessionStorage key
  if (legacySession) {
    const legacyKey =
      subKey === 'torsion' && experimentSlug === 'searles-apparatus'
        ? `${LEGACY_SESSION_PREFIX}searles-torsion`
        : `${LEGACY_SESSION_PREFIX}${experimentSlug}`;
    try {
      const raw = legacySession.getItem(legacyKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          saveStoredReadings(experimentSlug, parsed as T[], subKey, storage);
          legacySession.removeItem(legacyKey);
          return parsed as T[];
        }
      }
    } catch {
      // Ignore legacy read errors
    }
  }

  return [];
}

/**
 * Saves experiment readings into localStorage under the experiment slug key.
 */
export function saveStoredReadings<T>(
  experimentSlug: string,
  items: T[],
  subKey?: string,
  storage: StorageLike | null = getDefaultLocalStorage()
): void {
  const current = readExperimentEnvelope(experimentSlug, storage) ?? {};
  if (subKey) {
    const nextSub: Record<string, unknown[]> = { ...(current.subReadings ?? {}) };
    if (items.length > 0) {
      nextSub[subKey] = items;
    } else {
      delete nextSub[subKey];
    }
    const nextEnv: StoredExperimentEnvelope = { ...current };
    if (Object.keys(nextSub).length > 0) {
      nextEnv.subReadings = nextSub;
    } else {
      delete nextEnv.subReadings;
    }
    writeExperimentEnvelope(experimentSlug, nextEnv, storage);
  } else {
    const nextEnv: StoredExperimentEnvelope = { ...current };
    if (items.length > 0) {
      nextEnv.readings = items;
    } else {
      delete nextEnv.readings;
    }
    writeExperimentEnvelope(experimentSlug, nextEnv, storage);
  }
}

/**
 * Loads persisted experiment settings merged safely over default values.
 */
export function loadStoredSettings<S extends Record<string, unknown>>(
  experimentSlug: string,
  defaults: S,
  storage: StorageLike | null = getDefaultLocalStorage()
): S {
  const env = readExperimentEnvelope<unknown, Partial<S>>(experimentSlug, storage);
  if (!env?.settings || typeof env.settings !== 'object' || Array.isArray(env.settings)) {
    return { ...defaults };
  }
  const merged: Record<string, unknown> = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const savedValue = (env.settings as Record<string, unknown>)[key];
    if (savedValue !== undefined) {
      merged[key] = savedValue;
    }
  }
  return merged as S;
}

/**
 * Saves relevant experiment settings into localStorage under the experiment slug key.
 */
export function saveStoredSettings<S extends Record<string, unknown>>(
  experimentSlug: string,
  settings: S,
  storage: StorageLike | null = getDefaultLocalStorage()
): void {
  const current = readExperimentEnvelope(experimentSlug, storage) ?? {};
  writeExperimentEnvelope(
    experimentSlug,
    {
      ...current,
      settings,
    },
    storage
  );
}

/**
 * Removes stored readings (and, when clearAll is true, the entire slug key including settings)
 * from localStorage and any legacy sessionStorage entry.
 */
export function clearStoredExperiment(
  experimentSlug: string,
  options: { subKey?: string; clearAll?: boolean } = {},
  storage: StorageLike | null = getDefaultLocalStorage(),
  legacySession: StorageLike | null = getDefaultSessionStorage()
): void {
  const { subKey, clearAll = !subKey } = options;
  if (clearAll) {
    try {
      storage?.removeItem(getExperimentStorageKey(experimentSlug));
    } catch {
      // Ignore
    }
    try {
      legacySession?.removeItem(`${LEGACY_SESSION_PREFIX}${experimentSlug}`);
      if (experimentSlug === 'searles-apparatus') {
        legacySession?.removeItem(`${LEGACY_SESSION_PREFIX}searles-torsion`);
      }
    } catch {
      // Ignore
    }
    return;
  }

  saveStoredReadings(experimentSlug, [], subKey, storage);
  if (subKey === 'torsion' && experimentSlug === 'searles-apparatus') {
    try {
      legacySession?.removeItem(`${LEGACY_SESSION_PREFIX}searles-torsion`);
    } catch {
      // Ignore
    }
  }
}

/**
 * Computes the next safe monotonic sequence number from restored readings
 * so adding new readings after a page reload never collides with existing React keys/IDs.
 */
export function getNextReadingSeq(
  items: ReadonlyArray<{ id?: string; index?: number }>
): number {
  let maxSeq = items.length;
  for (const item of items) {
    if (typeof item.index === 'number' && Number.isFinite(item.index)) {
      maxSeq = Math.max(maxSeq, item.index);
    }
    if (typeof item.id === 'string') {
      const m = item.id.match(/(\d+)$/);
      if (m) {
        const n = Number.parseInt(m[1], 10);
        if (Number.isFinite(n)) {
          maxSeq = Math.max(maxSeq, n);
        }
      }
    }
  }
  return maxSeq + 1;
}
