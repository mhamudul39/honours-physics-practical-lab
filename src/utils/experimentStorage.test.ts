import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEGACY_SESSION_PREFIX,
  StorageLike,
  clearStoredExperiment,
  getExperimentStorageKey,
  getNextReadingSeq,
  loadStoredReadings,
  loadStoredSettings,
  saveStoredReadings,
  saveStoredSettings,
} from './experimentStorage';

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };
}

test('readings and settings save to localStorage keyed by experiment slug and restore accurately', () => {
  const ls = createMemoryStorage();
  const sampleReadings = [
    { id: 'r-1', index: 1, knownS: 10, balanceL: 54.5, unknownX: 11.98 },
  ];

  saveStoredReadings('meter-bridge', sampleReadings, undefined, ls);
  saveStoredSettings('meter-bridge', { knownS: 15, jockeyL: 44.4, keyClosed: true }, ls);

  const key = getExperimentStorageKey('meter-bridge');
  assert.equal(key, 'physics_lab_v1:meter-bridge');
  assert.ok(ls.getItem(key) !== null);

  assert.deepEqual(loadStoredReadings('meter-bridge', undefined, ls, null), sampleReadings);
  assert.deepEqual(
    loadStoredSettings('meter-bridge', { knownS: 10, jockeyL: 35, keyClosed: true }, ls),
    { knownS: 15, jockeyL: 44.4, keyClosed: true }
  );
});

test('clearStoredExperiment removes slug entry completely from localStorage', () => {
  const ls = createMemoryStorage();
  saveStoredReadings('flywheel', [{ id: 'fw-1', index: 1, massKg: 1.5 }], undefined, ls);
  saveStoredSettings('flywheel', { massKg: 1.5 }, ls);
  assert.ok(ls.getItem(getExperimentStorageKey('flywheel')) !== null);

  clearStoredExperiment('flywheel', { clearAll: true }, ls, null);
  assert.equal(ls.getItem(getExperimentStorageKey('flywheel')), null);
  assert.deepEqual(loadStoredReadings('flywheel', undefined, ls, null), []);
  assert.deepEqual(loadStoredSettings('flywheel', { massKg: 1 }, ls), { massKg: 1 });
});

test('subReadings (e.g. Searle torsion) persist under the same experiment slug and clear independently', () => {
  const ls = createMemoryStorage();
  saveStoredReadings('searles-apparatus', [{ id: 'sr-1', index: 1 }], undefined, ls);
  saveStoredReadings('searles-apparatus', [{ id: 'tr-1', index: 1 }], 'torsion', ls);

  assert.equal(loadStoredReadings('searles-apparatus', undefined, ls, null).length, 1);
  assert.equal(loadStoredReadings('searles-apparatus', 'torsion', ls, null).length, 1);

  clearStoredExperiment('searles-apparatus', { subKey: 'torsion' }, ls, null);
  assert.equal(loadStoredReadings('searles-apparatus', 'torsion', ls, null).length, 0);
  assert.equal(loadStoredReadings('searles-apparatus', undefined, ls, null).length, 1);
});

test('legacy sessionStorage readings transparently migrate to localStorage on first load', () => {
  const ls = createMemoryStorage();
  const ss = createMemoryStorage();
  ss.setItem(
    `${LEGACY_SESSION_PREFIX}katers-pendulum`,
    JSON.stringify([{ id: 'kp-1', index: 1, massPosCm: 35.3 }])
  );

  const restored = loadStoredReadings<{ id: string }>('katers-pendulum', undefined, ls, ss);
  assert.equal(restored.length, 1);
  assert.equal(restored[0].id, 'kp-1');
  assert.ok(ls.getItem(getExperimentStorageKey('katers-pendulum')) !== null);
  assert.equal(ss.getItem(`${LEGACY_SESSION_PREFIX}katers-pendulum`), null);
});

test('getNextReadingSeq prevents ID collisions after reloading persisted readings', () => {
  assert.equal(getNextReadingSeq([]), 1);
  assert.equal(getNextReadingSeq([{ id: 'r-1', index: 1 }, { id: 'r-4', index: 2 }]), 5);
  assert.equal(getNextReadingSeq([{ id: 'cp-12', index: 3 }]), 13);
});
