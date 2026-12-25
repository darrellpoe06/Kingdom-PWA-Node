// The likes store on a screen (DR-2379): the store itself is lib/likes-store.js.
import { useEffect, useSyncExternalStore } from 'react';
import { storeOf, loadLikes } from './likes-store.js';

export * from './likes-store.js';

/** The counts of one kind, on the screen and kept current. */
export function useLikes(kind) {
  const s = storeOf(kind);
  const rows = useSyncExternalStore(
    (f) => {
      s.hearers.add(f);
      return () => s.hearers.delete(f);
    },
    () => s.rows,
    () => s.rows
  );
  useEffect(() => {
    loadLikes(kind);
  }, [kind]);
  return rows;
}
