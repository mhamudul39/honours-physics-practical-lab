import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearStoredExperiment,
  loadStoredReadings,
  loadStoredSettings,
  saveStoredReadings,
  saveStoredSettings,
} from './experimentStorage';

const memoryReadingsStore = new Map<string, unknown[]>();
const memorySettingsStore = new Map<string, Record<string, unknown>>();

function makeMemoryKey(slug: string, subKey?: string): string {
  return subKey ? `${slug}::${subKey}` : slug;
}

/**
 * Loads initial persisted settings for an experiment slug (memory cache first,
 * then localStorage), safely merged with defaults.
 */
export function loadInitialSettings<S extends Record<string, unknown>>(
  experimentSlug: string,
  defaults: S
): S {
  const cached = memorySettingsStore.get(experimentSlug);
  if (cached) {
    return { ...defaults, ...(cached as Partial<S>) };
  }
  const restored = loadStoredSettings<S>(experimentSlug, defaults);
  return restored;
}

/**
 * Persists relevant experiment settings into localStorage under the experiment slug
 * whenever any setting value changes after initial mount.
 */
export function usePersistExperimentSettings<S extends Record<string, unknown>>(
  experimentSlug: string,
  settings: S,
  skipNextSaveRef?: React.MutableRefObject<boolean>
): void {
  const isFirstRender = useRef(true);
  const serialized = JSON.stringify(settings);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (skipNextSaveRef?.current) {
      skipNextSaveRef.current = false;
      return;
    }
    memorySettingsStore.set(experimentSlug, settings);
    saveStoredSettings(experimentSlug, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experimentSlug, serialized]);
}

/**
 * Persists experiment readings in browser localStorage (keyed by experiment slug)
 * so readings survive browser restarts as well as in-site navigation.
 */
export function useExperimentReadings<T>(
  experimentSlug: string,
  options?: {
    subKey?: string;
    /** Optional key extractor to automatically drop legacy saved duplicate settings on load. */
    dedupeKey?: (item: T) => string;
    /** Optional normalizer applied to loaded readings (e.g. reindexing or fixing legacy constants). */
    normalize?: (items: T[]) => T[];
  }
): [T[], React.Dispatch<React.SetStateAction<T[]>>, () => void] {
  const subKey = options?.subKey;
  const dedupeKey = options?.dedupeKey;
  const normalize = options?.normalize;
  const memKey = makeMemoryKey(experimentSlug, subKey);

  const [readings, setReadingsState] = useState<T[]>(() => {
    const cleanLoaded = (raw: T[]): { cleaned: T[]; changed: boolean } => {
      let list = raw;
      let changed = false;
      if (dedupeKey && list.length > 1) {
        const seen = new Set<string>();
        const deduped: T[] = [];
        for (const item of list) {
          const key = dedupeKey(item);
          if (!seen.has(key)) {
            seen.add(key);
            deduped.push(item);
          } else {
            changed = true;
          }
        }
        list = deduped;
      }
      if (normalize) {
        const normalized = normalize(list);
        if (JSON.stringify(normalized) !== JSON.stringify(list)) {
          changed = true;
        }
        list = normalized;
      }
      return { cleaned: list, changed };
    };

    const cached = memoryReadingsStore.get(memKey);
    if (Array.isArray(cached)) {
      const { cleaned, changed } = cleanLoaded(cached as T[]);
      if (changed) {
        memoryReadingsStore.set(memKey, cleaned);
        saveStoredReadings(experimentSlug, cleaned, subKey);
      }
      return cleaned;
    }
    const restored = loadStoredReadings<T>(experimentSlug, subKey);
    const { cleaned, changed } = cleanLoaded(restored);
    memoryReadingsStore.set(memKey, cleaned);
    if (changed) {
      saveStoredReadings(experimentSlug, cleaned, subKey);
    }
    return cleaned;
  });

  const setReadings: React.Dispatch<React.SetStateAction<T[]>> = useCallback(
    (action) => {
      setReadingsState((prev) => {
        const next =
          typeof action === 'function'
            ? (action as (prevState: T[]) => T[])(prev)
            : action;
        memoryReadingsStore.set(memKey, next);
        saveStoredReadings(experimentSlug, next, subKey);
        return next;
      });
    },
    [experimentSlug, subKey, memKey]
  );

  const clearReadings = useCallback(() => {
    setReadingsState([]);
    memoryReadingsStore.set(memKey, []);
    if (!subKey) {
      memorySettingsStore.delete(experimentSlug);
    }
    clearStoredExperiment(experimentSlug, { subKey, clearAll: !subKey });
  }, [experimentSlug, subKey, memKey]);

  return [readings, setReadings, clearReadings];
}
