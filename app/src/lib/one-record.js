// =============================================================================
// one-record — one person's learning record, counted once, read by every page
// (DR-2269)
// =============================================================================
// Darrell, 2026-12-23, with three pages of one record open: "How can all of
// this be true?!! Collectively? ... How many total did I read?" and "Even this
// must sync!!" The strip said 282 lessons read, the panel under it 258, the
// Institute 277. Each was a true count of a different set:
//   • 282 = the account's rows AND readings this device had not filed yet;
//   • 258 = the account's rows alone;
//   • 277 = the rows, with 19 Kids Zone games counted as lessons.
// Every surface now takes its rows from here: the account's rows, plus what
// this device holds for the same reader, with games set apart and each lesson
// placed in the course the catalog holds it in. PURE.
// =============================================================================
import { placeFinishes } from './learn-resume.js';
import { lessonReadVersions } from './record-headline.js';
import { isActivityId } from './learner-records.js';

/** lessonId → { module, courseKey } over the mounted courses; the first course that holds it is its home. */
export function catalogIndex(courses = []) {
  const out = new Map();
  for (const c of Array.isArray(courses) ? courses : []) {
    const key = c?.key || c?.meta?.key || null;
    const rows = c?.schedule || (typeof c?.buildScheduleRows === 'function' ? c.buildScheduleRows() : null) || [];
    for (const m of rows) if (m?.id && !out.has(m.id)) out.set(m.id, { module: m, courseKey: key });
  }
  return out;
}

const later = (a, b) => (String(b || '') > String(a || '') ? b : a) || null;

/**
 * The rows every surface counts. Other learners' rows pass through (placed and
 * with their games set apart); the reader's own rows are joined by what this
 * device holds: marks, finished places, and exam scores the rows lack.
 * @returns {Array} rows in the learner-records shape; an activity row carries `activity: true`
 */
export function recordRows({ records = [], userId = null, places = [], progress = {}, quizState = {}, courses = [], index = null, ageBand = 'adult' } = {}) {
  const known = index || catalogIndex(courses);
  const own = new Map();
  const others = [];
  const put = (r) => {
    const at = known.get(r.lessonId);
    const row = { ...r, courseKey: at ? at.courseKey : r.courseKey || null, activity: !at && isActivityId(r.lessonId) };
    if (r.userId && r.userId !== userId) others.push(row);
    else own.set(r.lessonId, row);
  };
  for (const r of Array.isArray(records) ? records : []) if (r?.lessonId) put(r);
  const mine = (id) => {
    if (!own.has(id))
      own.set(id, {
        userId,
        lessonId: id,
        courseKey: known.get(id).courseKey,
        ageBand: null,
        completedAt: null,
        quizPct: null,
        quizPassed: null,
        quizAttempts: 0,
        quizAt: null,
        versionsRead: [],
        quizHistory: [],
        onDeviceOnly: true,
        activity: false,
      });
    return own.get(id);
  };
  for (const [id, at] of Object.entries(progress || {})) {
    if (!at || !known.has(id)) continue;
    const r = mine(id);
    if (!r.completedAt) r.completedAt = typeof at === 'string' ? at : new Date(0).toISOString();
  }
  const placeOf = new Map();
  for (const p of Array.isArray(places) ? places : []) {
    if (!p?.lessonId || !known.has(p.lessonId) || placeFinishes(p) <= 0) continue;
    placeOf.set(p.lessonId, p);
    const r = mine(p.lessonId);
    const at = new Date(p.lastFinishedAt || p.at || 0).toISOString();
    r.completedAt = r.completedAt ? later(r.completedAt, p.lastFinishedAt ? at : '') : at;
  }
  for (const [id, q] of Object.entries(quizState || {})) {
    if (!q || q.pct === null || q.pct === undefined || !known.has(id)) continue;
    const r = mine(id);
    if (r.quizPct !== null && r.quizPct !== undefined) continue;
    Object.assign(r, {
      quizPct: Number(q.pct) || 0,
      quizPassed: q.passed === true,
      quizAt: q.at || null,
      quizAttempts: q.attempts || 1,
      quizHistory: Array.isArray(q.history) ? q.history : [],
    });
  }
  const all = [...own.values(), ...others];
  for (const r of all) {
    if (!r.completedAt || !known.has(r.lessonId)) continue;
    const isOwn = own.get(r.lessonId) === r;
    r.versionsRead = lessonReadVersions(known.get(r.lessonId).module, { row: r, place: isOwn ? placeOf.get(r.lessonId) : null, ageBand });
  }
  return all;
}

/** Lessons read whose exam is still to pass: tried and not passed first, then never taken, newest reading first. */
export function examsWaiting(rows = [], userId = null, index = null) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && !r.activity && (!userId || r.userId === userId) && (r.completedAt || r.quizAt) && r.quizPassed !== true)
    .filter((r) => !index || index.has(r.lessonId))
    .map((r) => ({ lessonId: r.lessonId, courseKey: r.courseKey, readAt: r.completedAt, pct: r.quizPct ?? null }))
    .sort((a, b) => (b.pct !== null) - (a.pct !== null) || String(b.readAt || '').localeCompare(String(a.readAt || '')));
}

// WHOSE PLACES THESE ARE. Reading places live on the device and name no
// account, so on a shared tablet the next person to sign in would be credited
// with them. The device notes who is reading and since when; after a change of
// reader only what was finished since then is theirs.
const READER_KEY = 'poe-learn-places-reader';
const store = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};
export function placesOfReader(places = [], userId = null, { storage = store(), now = Date.now() } = {}) {
  if (!userId || !storage) return places;
  let who = null;
  try {
    who = JSON.parse(storage.getItem(READER_KEY) || 'null');
    if (!who || who.id !== userId) {
      who = { id: userId, since: who ? now : 0 };
      storage.setItem(READER_KEY, JSON.stringify(who));
    }
  } catch {
    return places;
  }
  return who.since ? places.filter((p) => (p?.lastFinishedAt || 0) >= who.since) : places;
}
