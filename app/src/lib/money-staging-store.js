// =============================================================================
// money-staging-store — where a staged workbook package is kept on THIS device
// (DR-1868). One package, one IndexedDB database of its own.
// =============================================================================
// Deliberately apart from the books: not `data`, not the table sync, not the
// family_snapshots push. A staged package is a dry run; it never reaches the
// ledger, the cloud or another device. `memoryStore()` serves tests.
// =============================================================================

export const STAGING_DB = 'poe-money-staging';
const STORE = 'packages';
const KEY = 'latest';

export function memoryStagingStore() {
  let held = null;
  return {
    kind: 'memory',
    async save(pkg) {
      held = JSON.parse(JSON.stringify(pkg));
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

export function idbStagingStore(idb = typeof indexedDB !== 'undefined' ? indexedDB : null) {
  if (!idb) return memoryStagingStore();
  const open = () =>
    new Promise((resolve, reject) => {
      const req = idb.open(STAGING_DB, 1);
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
    save: (pkg) => run('readwrite', (s) => s.put(pkg, KEY)).then(() => true),
    load: () => run('readonly', (s) => s.get(KEY)).then((v) => v || null),
    clear: () => run('readwrite', (s) => s.delete(KEY)).then(() => true),
  };
}
