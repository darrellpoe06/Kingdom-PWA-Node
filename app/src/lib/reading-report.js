// What somebody really did with each lesson: the time, how far, the test, and what that adds up to (DR-2654). Pure.
//
// Darrell 2027-01-01: "I can know if they actually thoroughly got through it, or if they were just skimming it, going to the
// answers... some sort of qualitative analysis of whether or not they're getting quality time in the lessons."
// Every word here rests on something recorded. Where nothing was recorded it says so, and never guesses.
import { isActivityId, rowToRecord } from './learner-records.js';
import { testIntegrityKpis } from './test-integrity.js';

/** Words a minute somebody of that age reads, eyes or aloud; a child is read to at 130. The adult figure is DR-1386's. */
export const PACE = Object.freeze({ child: 130, youth: 170, teen: 200, adult: 238, senior: 200 });
/** This share of the time the words need, and the lesson was given its time. A quick reader is not marked down. */
export const ENOUGH_TIME = 0.5;
/** A test this soon after the last lesson's test left no time to read: at the fastest pace we credit, 900 words need 90 seconds. */
export const NO_TIME_MS = 90000;
/** Two presses this close are one try. */
export const ONE_TRY_MS = 5000;
export const SITTING_GAP_MS = 30 * 60000;

export const VERDICTS = Object.freeze({
  read: { label: 'Read it through', good: true },
  part: { label: 'Read part of it', good: false },
  skim: { label: 'Skimmed it', good: false },
  answers: { label: 'Went to the answers', good: false },
  opened: { label: 'Opened it', good: false },
  unknown: { label: 'Reading not measured', good: null },
});

const ms = (v) => (v ? Date.parse(v) : NaN);
const chicago = (t, o) => new Date(t).toLocaleString('en-US', { timeZone: 'America/Chicago', ...o });
export const sayWhen = (t) => (t ? chicago(t, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
export const sayClock = (t) => chicago(t, { hour: 'numeric', minute: '2-digit' });
export function sayTime(seconds) {
  const s = Math.round(seconds);
  if (s < 60) return `${s} second${s === 1 ? '' : 's'}`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'}`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

/** The tries, with a button pressed again and again counted once (the last press of it stands). */
export function realTries(history = []) {
  const all = history.filter((h) => h && Number.isFinite(ms(h.at))).sort((a, b) => ms(a.at) - ms(b.at));
  const out = [];
  let end = NaN;
  for (const h of all) {
    if (ms(h.at) - end < ONE_TRY_MS)
      out[out.length - 1] = { ...h, pressed: out[out.length - 1].pressed + 1, at: out[out.length - 1].at, pct: h.pct, until: h.at };
    else out.push({ ...h, pressed: 1, until: h.at });
    end = ms(h.at);
  }
  return out;
}

/** What the record adds up to: { key, why }. */
export function verdictOf({ seconds = 0, listened = 0, need = 0, reached = 0, tries = [], rushedIn = false, evidence = false }) {
  if (seconds > 0) {
    const share = need > 0 ? seconds / need : null;
    const time = need > 0 ? `${sayTime(seconds)} of about ${sayTime(need)}` : sayTime(seconds);
    if (need > 0 && listened >= need * 0.7) return { key: 'read', why: `heard ${sayTime(listened)} of it read aloud` };
    if (reached >= 90) return share === null || share >= ENOUGH_TIME ? { key: 'read', why: time } : { key: 'skim', why: `reached the end in ${time}` };
    if (reached >= 25) return { key: 'part', why: `${reached}% of it, in ${time}` };
    return tries.length ? { key: 'answers', why: `took the test with ${reached}% read, in ${time}` } : { key: 'opened', why: `${reached}% read, in ${time}` };
  }
  const how = tries.map((t) => t.taken).filter((t) => t && Number.isFinite(t.readPct));
  const most = how.length ? Math.max(...how.map((t) => t.readPct)) : null;
  if (most !== null)
    return { key: most >= 90 ? 'read' : most >= 25 ? 'part' : 'answers', why: `${most}% read when the test was taken; the time was not kept then` };
  if (rushedIn) return { key: 'answers', why: 'the test came less than 90 seconds after the one before it' };
  if (evidence) return { key: 'read', why: 'read to the end; the time was not kept then' };
  return { key: 'unknown', why: 'nothing was kept about the reading' };
}

/** One row a lesson, and the figures over all of them. `days` null: the time could not be read. */
export function readingReport(rows = [], days = [], { userId = null, titleOf = () => null } = {}) {
  const records = rows
    .map((r) => (r && r.lessonId !== undefined ? r : rowToRecord(r || {})))
    .filter((r) => r && r.lessonId && !isActivityId(r.lessonId) && (!userId || r.userId === userId));
  const byLesson = new Map(records.map((r) => [r.lessonId, { record: r, days: [] }]));
  for (const d of days || []) {
    if (!byLesson.has(d.lesson_id))
      byLesson.set(d.lesson_id, { record: { lessonId: d.lesson_id, courseKey: d.course_key, ageBand: d.age_band, quizHistory: [] }, days: [] });
    byLesson.get(d.lesson_id).days.push(d);
  }
  const everyTry = records
    .flatMap((r) => realTries(r.quizHistory).map((t) => ({ lessonId: r.lessonId, at: ms(t.at), until: ms(t.until) })))
    .sort((a, b) => a.at - b.at);
  const lessons = [...byLesson.values()].map(({ record: r, days: mine }) => {
    const tries = realTries(r.quizHistory);
    const sum = (k) => mine.reduce((n, d) => n + (d[k] || 0), 0);
    const words = Math.max(0, ...mine.map((d) => d.words || 0));
    const need = words ? (words / (PACE[r.ageBand] || PACE.adult)) * 60 : 0;
    const before = (t) => everyTry.filter((e) => e.lessonId !== r.lessonId && e.until <= ms(t.at)).pop();
    // Every day it was tested, it was tested with no time to read since the lesson before.
    const rushedIn = tries.length > 0 && tries.every((t) => before(t) && ms(t.at) - before(t).until < NO_TIME_MS);
    const facts = { seconds: sum('seconds'), listened: sum('listened'), need, reached: Math.max(0, ...mine.map((d) => d.reached || 0)) };
    const verdict = verdictOf({ ...facts, tries, rushedIn, evidence: !!r.readEvidenceAt });
    const lastAt =
      [r.completedAt, tries.length ? tries[tries.length - 1].until : null, ...mine.map((d) => d.last_at)]
        .filter(Boolean)
        .sort((a, b) => ms(a) - ms(b))
        .pop() ||
      r.updatedAt ||
      null;
    const understood = verdict.key !== 'answers' && verdict.key !== 'skim' && testIntegrityKpis([r]).understood > 0;
    return {
      ...facts,
      lessonId: r.lessonId,
      courseKey: r.courseKey || 'unplaced',
      title: titleOf(r.lessonId, r.courseKey) || r.lessonId,
      level: r.ageBand || 'not said',
      finished: !!r.completedAt,
      tries: tries.length,
      presses: tries.reduce((n, t) => n + t.pressed, 0),
      first: tries.length ? tries[0].pct : null,
      best: r.quizPct ?? (tries.length ? Math.max(...tries.map((t) => t.pct || 0)) : null),
      test: !tries.length && r.quizPct == null ? 'none' : understood ? 'understood' : r.quizPassed || (r.quizPct || 0) >= 70 ? 'passed' : 'working',
      lastAt,
      verdict: verdict.key,
      why: verdict.why,
    };
  });
  const n = (f) => lessons.filter(f).length;
  const tested = lessons.filter((l) => l.test !== 'none');
  return {
    lessons,
    figures: {
      lessons: lessons.length,
      seconds: lessons.reduce((a, l) => a + l.seconds, 0),
      listened: lessons.reduce((a, l) => a + l.listened, 0),
      timed: n((l) => l.seconds > 0),
      read: n((l) => l.verdict === 'read'),
      look: n((l) => l.verdict === 'answers' || l.verdict === 'skim'),
      unknown: n((l) => l.verdict === 'unknown'),
      tested: tested.length,
      understood: n((l) => l.test === 'understood'),
      firstTry: tested.filter((l) => l.first === 100).length,
      finished: n((l) => l.finished),
    },
  };
}

export const SORTS = Object.freeze([
  { key: 'newest', label: 'Newest first', by: (a, b) => (ms(b.lastAt) || 0) - (ms(a.lastAt) || 0) },
  { key: 'oldest', label: 'Oldest first', by: (a, b) => (ms(a.lastAt) || 0) - (ms(b.lastAt) || 0) },
  { key: 'most', label: 'Most time', by: (a, b) => b.seconds - a.seconds },
  { key: 'least', label: 'Least time', by: (a, b) => a.seconds - b.seconds },
  { key: 'look', label: 'Needs a look first', by: (a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict) },
  { key: 'tries', label: 'Most tries', by: (a, b) => b.tries - a.tries },
  { key: 'low', label: 'Lowest score', by: (a, b) => (a.best ?? 101) - (b.best ?? 101) },
  { key: 'high', label: 'Highest score', by: (a, b) => (b.best ?? -1) - (a.best ?? -1) },
  { key: 'name', label: 'By name', by: (a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }) },
  { key: 'course', label: 'By course', by: (a, b) => a.courseKey.localeCompare(b.courseKey) || a.title.localeCompare(b.title, 'en', { numeric: true }) },
]);
const ORDER = ['answers', 'skim', 'opened', 'part', 'unknown', 'read'];
export const TESTS = Object.freeze({ understood: 'Understood', passed: 'Passed, not shown as understood', working: 'Still working', none: 'Not tested' });

/** The lessons under these picks, in this order. An empty pick is every one. */
export function pickLessons(lessons, { verdict = '', test = '', course = '', level = '', sort = 'newest' } = {}) {
  const s = SORTS.find((x) => x.key === sort) || SORTS[0];
  const keep = (l) => (!verdict || l.verdict === verdict) && (!test || l.test === test) && (!course || l.courseKey === course) && (!level || l.level === level);
  return lessons.filter(keep).sort((a, b) => s.by(a, b) || SORTS[0].by(a, b));
}

/**
 * What they did each time they came: one entry a sitting, newest first. A sitting ends after half an hour with nothing recorded.
 * It is as long as the first and last thing recorded in it, so it can only be longer than it says, never shorter.
 */
export function sittings(visits = [], rows = [], days = [], { titleOf = () => null, pageOf = (n) => n } = {}) {
  const records = rows.map((r) => (r && r.lessonId !== undefined ? r : rowToRecord(r || {})));
  const name = (id, c) => titleOf(id, c) || id;
  const events = [
    ...visits.map((v) => ({ at: ms(v.at), page: pageOf(v.name), door: v.door || null })),
    ...records.flatMap((r) =>
      realTries(r.quizHistory).map((t) => ({ at: ms(t.at), until: ms(t.until), test: { title: name(r.lessonId, r.courseKey), pct: t.pct } }))
    ),
    ...(days || []).map((d) => ({ at: ms(d.first_at), until: ms(d.last_at), read: { title: name(d.lesson_id, d.course_key), seconds: d.seconds } })),
  ]
    .filter((e) => Number.isFinite(e.at))
    .sort((a, b) => a.at - b.at);
  const out = [];
  for (const e of events) {
    let s = out[out.length - 1];
    if (!s || e.at - s.to > SITTING_GAP_MS) out.push((s = { from: e.at, to: e.at, pages: [], tests: [], reads: [], door: null }));
    s.to = Math.max(s.to, e.until || e.at);
    s.door = s.door || e.door || null;
    if (e.page && !s.pages.includes(e.page)) s.pages.push(e.page);
    if (e.test) s.tests.push(e.test);
    if (e.read) s.reads.push(e.read);
  }
  return out.reverse();
}
