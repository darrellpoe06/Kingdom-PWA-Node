// =============================================================================
// money-undo-store — the money records as they stood just before a restore
// =============================================================================
// DR-1883. One copy, one IndexedDB database of its own, on THIS device only. It
// exists so a restore can be undone. It never reaches the cloud or another
// device. `memoryUndoStore()` serves tests and a browser with no IndexedDB.
// =============================================================================

export const UNDO_DB = 'poe-money-undo';
const STORE = 'before-restore';
const KEY = 'latest';

export function memoryUndoStore() {
  let held = null;
  return {
    kind: 'memory',
    async save(v) {
      held = JSON.parse(JSON.stringify(v));
      return true;
    },
    async load() {
      return held ? JSON.parse(JSON.stringify(held)) : null;
    },
    async clear() {
      held = null;
      return true;
    },
  };
}

export function idbUndoStore(idb = typeof indexedDB !== 'undefined' ? indexedDB : null) {
  if (!idb) return memoryUndoStore();
  const open = () =>
    new Promise((resolve, reject) => {
      const req = idb.open(UNDO_DB, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  const run = async (mode, fn) => {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req && 'result' in req ? req.result : true);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  };
  return {
    kind: 'idb',
    save: (v) => run('readwrite', (s) => s.put(v, KEY)).then(() => true),
    load: () => run('readonly', (s) => s.get(KEY)).then((v) => v || null),
    clear: () => run('readwrite', (s) => s.delete(KEY)).then(() => true),
  };
}
