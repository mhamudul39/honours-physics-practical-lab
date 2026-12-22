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
  options?: { subKey?: string }
): [T[], React.Dispatch<React.SetStateAction<T[]>>, () => void] {
  const subKey = options?.subKey;
  const memKey = makeMemoryKey(experimentSlug, subKey);

  const [readings, setReadingsState] = useState<T[]>(() => {
    const cached = memoryReadingsStore.get(memKey);
    if (Array.isArray(cached)) {
      return cached as T[];
    }
    const restored = loadStoredReadings<T>(experimentSlug, subKey);
    memoryReadingsStore.set(memKey, restored);
    return restored;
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
