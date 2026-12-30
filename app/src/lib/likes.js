// The likes store on a screen (DR-2379): the store itself is lib/likes-store.js.
import { useEffect, useSyncExternalStore } from 'react';
import { storeOf, loadLikes, likesOf, likesDb } from './likes-store.js';

export * from './likes-store.js';
likesDb.open = async () => (await import('./supabase.js')).supabase;

/** One thing's own row. Only it draws again when it changes, not every heart on the page. */
export function useLike(kind, id) {
  const s = storeOf(kind);
  const row = useSyncExternalStore(
    (f) => {
      s.hearers.add(f);
      return () => s.hearers.delete(f);
    },
    () => likesOf(kind, id),
    () => likesOf(kind, id)
  );
  useEffect(() => {
    loadLikes(kind);
  }, [kind]);
  return row;
}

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
