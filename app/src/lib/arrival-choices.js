// =============================================================================
// arrival-choices — what rings for this person, and what waits quietly (DR-2387)
// =============================================================================
// Darrell 2026-12-25: "I don't want to kill people with notifications... the main one will
// only be for the sermons", then "I don't want them to necessarily even stop... let the
// users pick which notifications they want." So nothing is ever hidden: a kind that does
// not ring is still in the list. Ringing means the number, the phone, and the list opening
// by itself. Pure, but for the two calls that keep the choice.
// =============================================================================
import { isPeople } from './arrivals.js';

/** Every group a person can choose, in the order it is shown. `start` is a new person's own beginning. */
export const RING_GROUPS = Object.freeze([
  { key: 'sermons', start: true, says: 'Sunday sermons and Wednesday Bible studies', kinds: ['service-new'] },
  { key: 'church', start: true, says: 'A word from Bishop Gwin or the church office', kinds: ['church-word'] },
  { key: 'people', start: true, says: 'Someone writes to you or asks you for something', kinds: ['message', 'grace-help', 'job-new', 'church-new', 'shop-new', 'claim-new'] },
  { key: 'rentals', start: true, says: 'Applicants and tenants, for the people who run the homes', kinds: ['application-new', 'tenant-form-new', 'tenant-wrote'] },
  { key: 'other-videos', start: false, says: 'Other videos on the church channel', kinds: [] },
  { key: 'lessons', start: false, says: 'New lessons in Learn', kinds: ['lesson-new'] },
  {
    key: 'mine',
    start: false,
    says: 'Your own lessons: ready to review, and published',
    kinds: ['lesson-ready', 'lesson-review', 'lesson-published', 'review-queue'],
  },
  { key: 'answers', start: false, says: 'Answers to feedback you sent', kinds: ['feedback'] },
]);
export const DAYS = Object.freeze(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
export const START = Object.freeze({ rings: Object.freeze(Object.fromEntries(RING_GROUPS.map((g) => [g.key, g.start]))), quiet: Object.freeze([]) });

const WHEN = { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', hourCycle: 'h23' };
const at = (d) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', WHEN).formatToParts(new Date(d)).map((x) => [x.type, x.value]));
  return { day: DAYS.indexOf(p.weekday), hour: Number(p.hour) };
};
const NOT_A_SERVICE = /#?\bshorts?\b|\b(song|choir|praise team|music video|announcement|promo|trailer)\b/i;
const A_SERVICE = /\b(bishop|pastor|elder|evangelist|minister|deacon|gwin|sermon|bible study|worship service|sunday service|message)\b/i;

/**
 * Is this recording a Sunday sermon or a Wednesday Bible study? The title says who taught or
 * what it was; where it says neither, the day it went up does (a late upload runs past
 * midnight, so before six in the morning is still the night before).
 */
export function isSermon(item) {
  const title = String((item && item.title) || '').replace(/^New service to watch: /, '');
  if (A_SERVICE.test(title)) return true;
  if (NOT_A_SERVICE.test(title) || !Number.isFinite(Date.parse(item && item.at))) return false;
  const t = at(item.at);
  return [0, 3].includes(t.hour < 6 ? (t.day + 6) % 7 : t.day);
}

export function groupOf(item) {
  if (item && item.kind === 'service-new') return isSermon(item) ? 'sermons' : 'other-videos';
  const g = RING_GROUPS.find((x) => x.kinds.includes(item && item.kind));
  return g ? g.key : isPeople(item) ? 'people' : 'mine';
}

/** A saved choice over the start: a group added later begins as its own start says. */
export const choiceOf = (saved) => ({
  rings: { ...START.rings, ...((saved && saved.rings) || {}) },
  quiet: Array.isArray(saved && saved.quiet) ? saved.quiet : [],
});
export const ringsFor = (item, choice) => !!choiceOf(choice).rings[groupOf(item)];
/** Is today one of this person's quiet days? Nothing rings; everything is still counted and listed. */
export const isQuietDay = (choice, now = new Date()) => choiceOf(choice).quiet.includes(now.getDay());

const KEY = (uid) => `poetech:rings:${uid}`;
export function loadChoice(storage, uid) {
  try {
    return choiceOf(JSON.parse(storage.getItem(KEY(uid)) || 'null'));
  } catch {
    return choiceOf(null);
  }
}
export function keepChoice(storage, uid, choice) {
  try {
    storage.setItem(KEY(uid), JSON.stringify(choice));
  } catch {
    /* a private window: the server still has it */
  }
}
export const CHOICE_EVENT = 'poetech:rings-changed';
