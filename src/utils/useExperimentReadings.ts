import { useCallback, useEffect, useState } from 'react';

const memoryStore = new Map<string, unknown[]>();
const STORAGE_PREFIX = 'physics_lab_readings_v1:';

function loadInitialReadings<T>(key: string): T[] {
  const cached = memoryStore.get(key);
  if (Array.isArray(cached)) {
    return cached as T[];
  }
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(STORAGE_PREFIX + key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          memoryStore.set(key, parsed);
          return parsed as T[];
        }
      }
    }
  } catch {
    // Ignore storage quota or private-mode errors and rely on in-memory store
  }
  return [];
}

function persistReadings<T>(key: string, items: T[]): void {
  memoryStore.set(key, items);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      if (items.length === 0) {
        window.sessionStorage.removeItem(STORAGE_PREFIX + key);
      } else {
        window.sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(items));
      }
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Persists experiment readings across in-site navigation (e.g. Home <-> Experiment)
 * using both an in-memory map and sessionStorage.
 */
export function useExperimentReadings<T>(
  experimentId: string
): [T[], React.Dispatch<React.SetStateAction<T[]>>, () => void] {
  const [readings, setReadings] = useState<T[]>(() => loadInitialReadings<T>(experimentId));

  useEffect(() => {
    persistReadings(experimentId, readings);
  }, [experimentId, readings]);

  const clearReadings = useCallback(() => {
    setReadings([]);
    persistReadings(experimentId, []);
  }, [experimentId]);

  return [readings, setReadings, clearReadings];
}
