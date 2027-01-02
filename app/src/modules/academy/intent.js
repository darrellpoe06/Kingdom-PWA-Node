// What somebody came to buy, kept while they make an account, confirm their email and come back (DR-2709).
// A convenience only: the price and the sale are decided by the server.
import { BOOKS, COMPLETE, courseById } from './catalog.js';

const KEY = 'academy.intent';
const DAYS = 7;

/** The thing an enroll address names: { title, price }, or null. */
export const itemFor = (id) => {
  const c = courseById(id);
  if (c) return { title: c.title, price: c.price };
  if (id === 'complete') return { title: COMPLETE.title, price: COMPLETE.price };
  const book = BOOKS.find((b) => b.id === id && !b.later);
  return book ? { title: book.name, price: book.price } : null;
};

const store = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export function keepIntent(id, now = Date.now()) {
  if (!itemFor(id)) return;
  try {
    store()?.setItem(KEY, JSON.stringify({ id, at: now }));
  } catch {
    /* a browser that keeps nothing just asks them to choose again */
  }
}

export function readIntent(now = Date.now()) {
  try {
    const kept = JSON.parse(store()?.getItem(KEY) || 'null');
    return kept && now - kept.at < DAYS * 86400000 && itemFor(kept.id) ? kept.id : null;
  } catch {
    return null;
  }
}

export function clearIntent() {
  try {
    store()?.removeItem(KEY);
  } catch {
    /* nothing kept, nothing to clear */
  }
}
