// Somebody is here (DR-2697). Darrell 2027-01-02, one question from the end of a test when an update restarted the app: "I've clicked on
// multiple questions and answered them... How is that not measured and known?"
//
// WHAT SAYS SOMEBODY IS HERE, strongest first: a test with an answer in it and not finished; a lesson open and touched, scrolled or read
// aloud in the last half hour; then the signs intake-guard.js already knows (recording, speaking, typing, a reading, a download, a touch).
// An update waits for all of them. A test waits with no end, as an unsent recording does (DR-0748).
//
// AND IT IS MEASURED. While somebody is in a lesson or a test a small note of it is kept for this tab. An app that starts and finds the
// note still fresh was taken away from them, whatever took it: that is the count that must be zero. Numbers only: never an answer's words.
import { useEffect, useRef } from 'react';
import { holdIntake } from './intake-guard.js';

export const LESSON_LEFT_MS = 30 * 60 * 1000;
export const FRESH_MS = 5 * 60 * 1000;
const TEST_KEPT_MS = 24 * 60 * 60 * 1000;
const NOTE = 'poetech:somebody-here';
const TEST = 'poetech:test-open:';
export const KPI_KEY = 'poe-somebody-here-kpi';
const KEPT = 50;
const SIGNS = ['pointerdown', 'scroll', 'keydown', 'touchstart', 'wheel'];

const get = (store, key) => {
  try {
    return JSON.parse(window[store].getItem(key) || 'null');
  } catch {
    return null;
  }
};
const put = (store, key, value) => {
  try {
    if (value === null) window[store].removeItem(key);
    else window[store].setItem(key, JSON.stringify(value));
  } catch {
    /* a full or closed store never stops a lesson */
  }
};

// ---- the count ----
export function noteKpi(row, now = Date.now()) {
  const list = get('localStorage', KPI_KEY);
  put('localStorage', KPI_KEY, [{ at: now, ...row }, ...(Array.isArray(list) ? list : [])].slice(0, KEPT));
}
export const readKpi = () => {
  const list = get('localStorage', KPI_KEY);
  return Array.isArray(list) ? list.filter((r) => r && r.what) : [];
};
/** In words for the board. Zero interruptions is the only good number. */
export function kpiSummary(rows, now = Date.now()) {
  const waited = rows.filter((r) => r.what === 'waited');
  const cut = rows.filter((r) => r.what === 'interrupted');
  const day = cut.filter((r) => now - r.at < 864e5).length;
  return { waited: waited.length, cut: cut.length, day, last: cut[0] || null, status: day ? 'problem' : cut.length ? 'attention' : 'good' };
}
export const whereWords = (r) => (r.in === 'test' ? `a test, ${r.answered} of ${r.of} answered` : 'a lesson');

// ---- the note, and what a start makes of it ----
const mark = (now = Date.now()) => {
  const on = [...open.values()];
  const best = on.find((o) => o.in === 'test') || on[0];
  put('sessionStorage', NOTE, best ? { ...best, at: now } : null);
};
const open = new Map();
let n = 0;

/** Our own restart is about to run: who decided it, so the next start can say so. */
export const restarting = (why) => {
  const note = get('sessionStorage', NOTE);
  if (note) put('sessionStorage', NOTE, { ...note, why });
};

/** Once, as the app starts: was it taken away from somebody? Returns what was found, or null. */
export function wasItTakenAway({ now = Date.now(), tell = () => {}, own = false } = {}) {
  const note = get('sessionStorage', NOTE);
  put('sessionStorage', NOTE, null);
  if (!note || !(now - note.at < FRESH_MS) || now < note.at) return null;
  // The person pressed the browser's own refresh: theirs, and not counted against the app.
  if (own && !note.why) return null;
  const row = { what: 'interrupted', in: note.in, id: note.id, answered: note.answered, of: note.of, why: note.why || 'the phone or browser closed it' };
  noteKpi(row, now);
  tell(note.in === 'test' ? 'Restarted during a test' : 'Restarted during a lesson');
  return row;
}

/** Hold the app still for something somebody is in. `leftMs` null: for as long as it is open. Returns the let-go. */
export function beHere(kind, facts, { leftMs = null, speaking = () => false } = {}) {
  const id = (n += 1);
  const key = { in: kind, ...facts };
  let release = null;
  let timer = null;
  let marked = 0;
  const still = () => {
    const now = Date.now();
    if (!release) release = holdIntake(kind);
    if (now - marked > 2000) {
      marked = now;
      open.set(id, key);
      mark(now);
    }
    if (leftMs === null) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (speaking()) {
        still();
        return;
      }
      release();
      release = null;
      open.delete(id);
      mark();
    }, leftMs);
  };
  still();
  for (const s of SIGNS) window.addEventListener(s, still, { passive: true, capture: true });
  return () => {
    for (const s of SIGNS) window.removeEventListener(s, still, { capture: true });
    clearTimeout(timer);
    if (release) release();
    open.delete(id);
    mark();
  };
}

/** React: a lesson is open. */
export function useLessonOpen(lessonId, speaking) {
  const says = useRef(speaking);
  says.current = speaking;
  useEffect(() => {
    if (!lessonId || typeof window === 'undefined') return undefined;
    return beHere('lesson', { id: lessonId }, { leftMs: LESSON_LEFT_MS, speaking: () => !!says.current?.() });
  }, [lessonId]);
}

// ---- the test ----
/** The same lesson asks other questions at another age, so the key knows which questions these are. */
export const testKey = (where, id, questions) => `${where}:${id}:${(questions || []).reduce((t, q) => t + String(q.q || q.prompt || q.id || '').length, 0)}`;
/** What was answered before a restart, for the same questions: { answers, sitting }, or null. */
export function testLeftOpen(id, now = Date.now()) {
  const v = id ? get('sessionStorage', TEST + id) : null;
  return v && v.answers && Object.keys(v.answers).length && now - v.at < TEST_KEPT_MS ? v : null;
}

/** React: a test with `of` questions. It is being taken from the first answer until `done`; its answers outlive a restart. */
export function useTestTaking(id, answers, of, { done = false, sitting = 0 } = {}) {
  const answered = Object.keys(answers || {}).length;
  const taking = !!id && answered > 0 && !done;
  const was = useRef(false);
  useEffect(() => {
    if (!id) return;
    if (taking) put('sessionStorage', TEST + id, { answers, sitting, at: Date.now() });
    else if (was.current || done) put('sessionStorage', TEST + id, null);
    was.current = taking;
  }, [id, taking, answers, sitting, done]);
  useEffect(() => (taking ? beHere('test', { id, answered, of }) : undefined), [id, taking, answered, of]);
}
