// The scriptures lined up for a service, each in its place, some with a time (DR-2540).
//
// Darrell 2026-12-30: "be able to say, okay, this is at this time, so put the scriptures in spaces". Kept on this device only: which
// passages, in what order, and at what time. Nothing is told to anyone.
const KEY = 'poetech.word.lineup';
/** A time that went by longer ago than this is not put up late by itself; it waits to be tapped. */
export const LATE_MS = 2 * 60 * 1000;
export const MOST = 40;

const good = (x) => x && typeof x.book === 'string' && x.chapter > 0 && x.from > 0 && x.to >= x.from;
export const nameOf = (x) => `${x.book} ${x.chapter}:${x.from}${x.to > x.from ? `\u2013${x.to}` : ''}`;
export const clockOf = (at) => {
  const [h, m] = String(at).split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export function readLineup(store) {
  try {
    const list = JSON.parse((store || window.localStorage).getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter(good).slice(0, MOST) : [];
  } catch {
    return [];
  }
}
export function keepLineup(list, store) {
  try {
    (store || window.localStorage).setItem(KEY, JSON.stringify(list));
  } catch {
    /* a private window keeps it until it is closed */
  }
  return list;
}
/** Those with a time stand in the order of the day; the rest follow in the order they were added. */
export function lineUp(list, passage, at = '') {
  const id = 1 + Math.max(0, ...list.map((x) => x.id || 0));
  const all = [...list, { id, book: passage.book, chapter: passage.chapter, from: passage.from, to: passage.to, at }].slice(-MOST);
  return [...all.filter((x) => x.at).sort((a, b) => a.at.localeCompare(b.at)), ...all.filter((x) => !x.at)];
}
/** The one whose time is now, unless it already went up today. */
export function dueNow(list, now, went = {}) {
  const day = now.toDateString();
  return (
    list
      .filter((x) => {
        if (!x.at || went[x.id] === `${day} ${x.at}`) return false;
        const [h, m] = x.at.split(':').map(Number);
        const past = now - new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
        return past >= 0 && past < LATE_MS;
      })
      .at(-1) || null
  );
}
