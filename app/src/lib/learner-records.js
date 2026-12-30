// =============================================================================
// learner-records — a learner's real record, and what it adds up to (DR-0754)
// =============================================================================
// Darrell 2026-10-05: "my son is reading the lessons testing the app and seeing
// how it flows for him... we want to keep analytics on what he's completion
// rates are and competency scores based on the exams in the lessons.. make
// sense?"
//
// WHAT WAS MEASURED BEFORE THIS. The shell's `data.classProgress` (module id →
// the moment it was marked read) and `data.classQuiz` (module id → {passed,
// pct, at}) live in the browser on one device and are in no synced table, so a
// son reading on his own phone left no record his father could look at. The
// Governor's only view was an engagement BAND by age. No completion rate, no
// competency score, no learner.
//
// THIS FILE IS PURE. It maps rows ↔ records and does the arithmetic; the
// network lives in learner-records-sync.js and the screen in ChurchLearn.
// Every number here comes from a real row. Nothing is painted (P15): a learner
// with no rows reads as an honest zero, never as a guess or a placeholder.
// Word-first: "Give an account of thy stewardship" (Luke 16:2).
// =============================================================================

// The competency bands the Governor reads at a glance. The pass line is the
// framework's own QUIZ_PASS_RATIO (0.7 → 70) so one number governs both the
// gate a learner feels and the band his father sees.
export const COMPETENCY_BANDS = [
  { key: 'mastered', label: 'Mastered', min: 90 },
  { key: 'strong', label: 'Strong', min: 80 },
  { key: 'passing', label: 'Passing', min: 70 },
  { key: 'working', label: 'Working at it', min: 1 },
  { key: 'not-yet', label: 'Not yet tested', min: 0 },
];

// A score → its band. `null`/undefined means no exam has been taken, which is
// NOT a zero score: it reads "Not yet tested" so an untested learner is never
// shown as a failing one.
export function competencyBand(pct) {
  if (pct === null || pct === undefined || Number.isNaN(Number(pct))) {
    return COMPETENCY_BANDS[COMPETENCY_BANDS.length - 1];
  }
  const n = Math.max(0, Math.min(100, Math.round(Number(pct))));
  if (n <= 0) return COMPETENCY_BANDS[COMPETENCY_BANDS.length - 1];
  return COMPETENCY_BANDS.find((b) => n >= b.min) || COMPETENCY_BANDS[COMPETENCY_BANDS.length - 1];
}

// Kids Zone activities are kept as rows beside the lessons (KidsZone, Storybook,
// StoryOrder). They are play and practice, and are never lessons (DR-2269).
const ACTIVITY = /^(storybook|order|memory|whoami|episode)-/;
export const isActivityId = (id) => ACTIVITY.test(String(id || ''));

// AN AVERAGE OF 100% MEANS EVERY EXAM WAS 100% (DR-2269). 191 perfect exams
// and one at 25% is 99.6%, which rounding printed as "100%" beside "191 passed
// of 192". Anything short of perfect now reads 99% at most.
export function averagePct(scores = []) {
  if (!scores.length) return null;
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const shown = Math.round(mean);
  return shown === 100 && scores.some((s) => s < 100) ? 99 : shown;
}

function iso(v) {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function intOrNull(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : null;
}

// WHICH VERSIONS WERE READ (DR-1255): the lesson's age versions this learner
// read to the end, by id, in the picker's order, each once. Unknown ids are
// dropped here and refused by the wall (0312), so a row never carries a word
// the app cannot show.
export const RECORD_VERSION_IDS = ['child', 'youth', 'teen', 'adult', 'senior'];
export function cleanVersionsRead(v) {
  const have = new Set(Array.isArray(v) ? v : []);
  return RECORD_VERSION_IDS.filter((id) => have.has(id));
}

// EVERY EXAM ATTEMPT (DR-1264): the wall keeps one entry per attempt in
// quiz_history (0313) — { at, pct, passed, band } — appended by its own
// trigger from the columns the row was written with. The client never sends
// it. Only well-formed entries reach the app; a malformed one is dropped, not
// guessed at.
// HOW AN ATTEMPT WAS TAKEN (DR-1386, kept on the record by 0316 / DR-1396).
// The same keys, types and ranges the wall keeps; anything else is dropped.
export function cleanTaken(t) {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return null;
  const num = (v, lo, hi, dp = 0) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
    const f = 10 ** dp;
    return Math.min(hi, Math.max(lo, Math.round(v * f) / f));
  };
  const out = {
    reading: ['after', 'partly', 'before'].includes(t.reading) ? t.reading : undefined,
    readPct: num(t.readPct, 0, 100),
    secsPerQuestion: num(t.secsPerQuestion, 0, 3600, 1),
    rushed: typeof t.rushed === 'boolean' ? t.rushed : undefined,
    firstTry: typeof t.firstTry === 'boolean' ? t.firstTry : undefined,
    eyesWpm: num(t.eyesWpm, 0, 5000),
    earsWpm: num(t.earsWpm, 0, 5000),
  };
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
  return Object.keys(out).length ? out : null;
}

export function cleanQuizHistory(v) {
  if (!Array.isArray(v)) return [];
  return v
    .filter((e) => e && typeof e === 'object' && e.at)
    .map((e) => ({
      at: iso(e.at),
      pct: intOrNull(e.pct),
      passed: e.passed === null || e.passed === undefined ? null : !!e.passed,
      band: e.band ? String(e.band) : null,
      ...(cleanTaken(e.taken) ? { taken: cleanTaken(e.taken) } : {}),
    }))
    .filter((e) => e.at);
}

// One database row → the shape the app reads. Unknown columns are dropped; a
// row with no lesson id is not a record and is discarded by the callers.
export function rowToRecord(row = {}) {
  return {
    userId: row.user_id || row.userId || null,
    lessonId: row.lesson_id || row.lessonId || null,
    courseKey: row.course_key || row.courseKey || null,
    learnerLabel: row.learner_label || row.learnerLabel || null,
    ageBand: row.age_band || row.ageBand || null,
    completedAt: iso(row.completed_at || row.completedAt),
    quizPct: intOrNull(row.quiz_pct ?? row.quizPct),
    quizPassed: row.quiz_passed === null || row.quiz_passed === undefined
      ? (row.quizPassed ?? null)
      : !!row.quiz_passed,
    quizAttempts: intOrNull(row.quiz_attempts ?? row.quizAttempts) || 0,
    quizAt: iso(row.quiz_at || row.quizAt),
    versionsRead: cleanVersionsRead(row.versions_read ?? row.versionsRead),
    quizHistory: cleanQuizHistory(row.quiz_history ?? row.quizHistory),
    // The reading on evidence, apart from Done (0316), and the latest attempt's how-taken.
    readEvidenceAt: iso(row.read_evidence_at || row.readEvidenceAt),
    quizTaken: cleanTaken(row.quiz_taken ?? row.quizTaken),
    updatedAt: iso(row.updated_at || row.updatedAt),
  };
}

// The record the app wants to keep → the row the database takes. `user_id` is
// deliberately absent: the column defaults to auth.uid() and the write wall
// refuses any other account, so the client never names the owner (DR-0060).
export function recordToRow(rec = {}) {
  const row = {
    lesson_id: rec.lessonId,
    course_key: rec.courseKey ?? null,
    learner_label: rec.learnerLabel ?? null,
    age_band: rec.ageBand ?? null,
    completed_at: iso(rec.completedAt),
    quiz_pct: intOrNull(rec.quizPct),
    quiz_passed: rec.quizPassed === null || rec.quizPassed === undefined ? null : !!rec.quizPassed,
    quiz_attempts: intOrNull(rec.quizAttempts) || 0,
    quiz_at: iso(rec.quizAt),
    updated_at: new Date().toISOString(),
  };
  // Only a record that names versions carries the column: the wall ratchets
  // the union (0312), and a row that says nothing leaves what is there.
  if (Array.isArray(rec.versionsRead)) row.versions_read = cleanVersionsRead(rec.versionsRead);
  // Only a record that names them carries the evidence columns (0316): the wall
  // ratchets the reading and copies how the attempt was taken into its ledger entry.
  if (rec.readEvidenceAt) row.read_evidence_at = iso(rec.readEvidenceAt);
  if (cleanTaken(rec.quizTaken)) row.quiz_taken = cleanTaken(rec.quizTaken);
  // quiz_history is never in the row the client writes: the wall appends each
  // attempt itself and ignores anything sent (0313), so there is nothing to
  // carry and nothing a device could rewrite.
  return row;
}

/**
 * Every exam attempt across these rows, newest first, each with its lesson
 * and course (DR-1264; Darrell: "How did I take 6 test and no know what
 * happened and when?"). A row whose ledger is empty but whose columns say an
 * exam was answered (a row written before 0313) yields that one attempt from
 * the columns, marked `fromColumns`, so the count never reads lower than the
 * record. `titleOf(lessonId, courseKey)` names the lesson when the build knows it.
 */
export function examAttempts(rows = [], { titleOf = () => null, userId = null } = {}) {
  const records = (Array.isArray(rows) ? rows : [])
    .map((r) => (r && r.lessonId !== undefined ? r : rowToRecord(r || {})))
    .filter((r) => r && r.lessonId && (!userId || r.userId === userId));
  const out = [];
  for (const r of records) {
    const history = Array.isArray(r.quizHistory) ? r.quizHistory : [];
    const base = {
      userId: r.userId || null, lessonId: r.lessonId, courseKey: r.courseKey || null,
      title: titleOf(r.lessonId, r.courseKey) || r.lessonId,
      bestPct: r.quizPct, bestPassed: r.quizPassed, attempts: r.quizAttempts || 0,
    };
    if (history.length) {
      history.forEach((e, i) => out.push({ ...base, n: i + 1, at: e.at, pct: e.pct, passed: e.passed, band: e.band, fromColumns: false }));
    } else if (r.quizAt) {
      out.push({ ...base, n: r.quizAttempts || 1, at: r.quizAt, pct: r.quizPct, passed: r.quizPassed, band: r.ageBand || null, fromColumns: true });
    }
  }
  return out.sort((a, b) => String(b.at).localeCompare(String(a.at)) || a.title.localeCompare(b.title));
}

/** The attempts grouped by lesson, newest lesson first, for a list a learner can act on. */
export function examAttemptsByLesson(rows = [], opts = {}) {
  const flat = examAttempts(rows, opts);
  const byLesson = new Map();
  for (const a of flat) {
    const key = `${a.courseKey || 'unplaced'}:${a.lessonId}`;
    if (!byLesson.has(key)) {
      byLesson.set(key, { lessonId: a.lessonId, courseKey: a.courseKey, title: a.title, bestPct: a.bestPct, bestPassed: a.bestPassed, attempts: a.attempts, lastAt: a.at, tries: [] });
    }
    byLesson.get(key).tries.push(a);
  }
  return [...byLesson.values()].sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)));
}

// Fold a set of rows into the shell's two device-local maps, so a record
// written on his phone shows up on the tablet he reads on next. The device
// copy WINS on a module it already knows, because it is what he is looking at
// right now; the rows fill in everything that device never saw.
export function mergeRecordsIntoState(records = [], { progress = {}, quizState = {} } = {}) {
  const nextProgress = { ...progress };
  const nextQuiz = { ...quizState };
  for (const rec of records) {
    if (!rec?.lessonId) continue;
    if (rec.completedAt && !nextProgress[rec.lessonId]) {
      nextProgress[rec.lessonId] = rec.completedAt;
    }
    if (rec.quizAt && !nextQuiz[rec.lessonId]) {
      nextQuiz[rec.lessonId] = {
        passed: !!rec.quizPassed,
        pct: rec.quizPct === null ? 0 : rec.quizPct,
        at: rec.quizAt,
        attempts: rec.quizAttempts || 0,
        history: Array.isArray(rec.quizHistory) ? rec.quizHistory.map((e) => ({ at: e.at, pct: e.pct, passed: e.passed })) : [],
      };
    }
  }
  return { progress: nextProgress, quizState: nextQuiz };
}

/**
 * The device's reading maps for ONE account (DR-1577): this account's own rows,
 * plus what this account itself did on this device that its rows do not hold
 * yet. Anything else the device was carrying (another household member's
 * reading that rode the old shared snapshot) is dropped. Pure.
 */
export function deviceStateForAccount({ records = [], userId = null, progress = {}, quizState = {}, madeHere = null } = {}) {
  const made = madeHere || {};
  const own = (records || []).filter((r) => r && userId && r.userId === userId);
  // The device's own copy is kept for a lesson this account did here, and for
  // a lesson this account's own rows already name (the device copy still wins
  // there: it is what the person is looking at). Nothing else is kept.
  const mine = new Set([...Object.keys(made).filter((id) => made[id]), ...own.map((r) => r.lessonId).filter(Boolean)]);
  const keepProgress = {};
  const keepQuiz = {};
  for (const id of mine) {
    if (progress && progress[id]) keepProgress[id] = progress[id];
    if (quizState && quizState[id]) keepQuiz[id] = quizState[id];
  }
  return mergeRecordsIntoState(own, { progress: keepProgress, quizState: keepQuiz });
}

// THE CATALOG DECIDES WHAT COUNTS (DR-1719). `known` is the set of lesson ids the
// mounted catalog carries. With it, a row for a lesson the catalog no longer has
// is left OUT of every figure -- the rule lib/record-headline.js:19-20 already
// states for the same learner ("a lesson the catalog does not carry is not
// counted"), and which this function did not honour. That divergence put two
// different records for one person on one screen: the strip read 204 lessons and
// 115 exams while this read 222 and 134 (Darrell, 2026-12-01: "Records?!!!!!!!").
// A figure shown as "of 1040" has to be counted over those 1040 or the
// percentage lies. The reads are NOT erased: `offCatalogRead` carries them, so
// the surface can say so instead of quietly dropping eighteen real readings.
// Without `known` every row counts, exactly as before.
function summarize(records, known = null) {
  const all = records;
  const off = known ? all.filter((r) => !known.has(r.lessonId)) : [];
  records = known ? all.filter((r) => known.has(r.lessonId)) : all;
  const activitiesDone = off.filter((r) => isActivityId(r.lessonId) && !!r.completedAt).length;
  const offCatalogRead = off.filter((r) => !isActivityId(r.lessonId) && !!r.completedAt).length;
  const offCatalogExams = off.filter((r) => r.quizPct !== null && r.quizPct !== undefined).length;
  const lessonsRead = records.filter((r) => !!r.completedAt).length;
  const tested = records.filter((r) => r.quizPct !== null && r.quizPct !== undefined);
  const scores = tested.map((r) => r.quizPct);
  const passed = tested.filter((r) => r.quizPassed === true).length;
  const attempts = records.reduce((sum, r) => sum + (r.quizAttempts || 0), 0);
  const avgQuizPct = averagePct(scores);
  const bestQuizPct = scores.length ? Math.max(...scores) : null;
  const lastActivityAt = records
    .map((r) => r.quizAt || r.completedAt || r.updatedAt)
    .filter(Boolean)
    .sort()
    .pop() || null;
  // WHICH VERSIONS (DR-1255 / DR-1261): every version this learner read to
  // the end across these rows, in the picker's order, each once.
  const seen = new Set();
  for (const r of records) for (const v of (Array.isArray(r.versionsRead) ? r.versionsRead : [])) seen.add(v);
  const versionsReadAll = RECORD_VERSION_IDS.filter((v) => seen.has(v));
  return {
    lessons: records.length,
    lessonsRead,
    // Real reading on lessons the catalog has since dropped: named, not erased.
    offCatalogRead,
    activitiesDone,
    offCatalogExams,
    versionsRead: versionsReadAll,
    examsTaken: tested.length,
    examsPassed: passed,
    quizAttempts: attempts,
    avgQuizPct,
    bestQuizPct,
    competency: competencyBand(avgQuizPct),
    lastActivityAt,
  };
}

// Completion is measured against the course the learner is actually in, when
// the caller knows how many lessons it holds. `courseTotals` is
// { [courseKey]: lessonCount }. Without it, completion stays null rather than
// being invented from the rows the learner happens to have (P15 — a painted
// number is worse than none on a surface whose value is trust).
function withCompletion(summary, courseTotals, courseKey) {
  const total = courseTotals && courseKey ? Number(courseTotals[courseKey]) : NaN;
  if (!Number.isFinite(total) || total <= 0) {
    return { ...summary, courseLessons: null, completionPct: null };
  }
  return {
    ...summary,
    courseLessons: total,
    completionPct: Math.min(100, Math.round((summary.lessonsRead / total) * 100)),
  };
}

// Every learner's record, rolled up per learner and per course. The Governor
// reads this; a learner reading his own record gets the same shape with one
// learner in it, because the read wall already decided what rows he sees.
export function aggregateLearnerRecords(rows = [], { courseTotals = null, knownLessonIds = null } = {}) {
  // The catalog's own lesson ids, when the caller knows them (DR-1719).
  const known = knownLessonIds ? (knownLessonIds instanceof Set ? knownLessonIds : new Set(knownLessonIds)) : null;
  const records = (Array.isArray(rows) ? rows : [])
    .map((r) => (r && r.lessonId !== undefined ? r : rowToRecord(r || {})))
    .filter((r) => r && r.lessonId);

  const byLearner = new Map();
  for (const rec of records) {
    const key = rec.userId || 'unknown';
    if (!byLearner.has(key)) byLearner.set(key, []);
    byLearner.get(key).push(rec);
  }

  const learners = [...byLearner.entries()].map(([userId, list]) => {
    const byCourse = new Map();
    for (const rec of list) {
      if (known && isActivityId(rec.lessonId)) continue;
      const ck = rec.courseKey || 'unplaced';
      if (!byCourse.has(ck)) byCourse.set(ck, []);
      byCourse.get(ck).push(rec);
    }
    const courses = [...byCourse.entries()]
      .map(([courseKey, cl]) => ({
        courseKey,
        ...withCompletion(summarize(cl, known), courseTotals, courseKey),
      }))
      .sort((a, b) => (b.lastActivityAt || '').localeCompare(a.lastActivityAt || ''));
    return {
      userId,
      // A label only if the learner's own record carries one; never invented.
      label: list.map((r) => r.learnerLabel).find(Boolean) || null,
      ageBand: list.map((r) => r.ageBand).find(Boolean) || null,
      ...summarize(list, known),
      courses,
    };
  }).sort((a, b) => (b.lastActivityAt || '').localeCompare(a.lastActivityAt || ''));

  return {
    learners,
    totals: {
      learners: learners.length,
      ...summarize(records, known),
    },
  };
}

// WHAT THIS DEVICE HOLDS THAT THE RECORD DOES NOT (DR-1450). Darrell
// 2026-11-12: the strip read 125 lessons and 62 exams; his record read 116 and
// 57. A finished reading or exam is filed once, when it happens, and a save
// that failed (a stalled road) was never tried again, because the device
// already held it and the filer skips what the device holds. This names, for
// ONE learner, each lesson the device marks read or has an exam score for that
// his record rows lack, so it can be filed until the record holds it. Pure.
// Only facts the record lacks are named: a score the record already has is
// never sent twice (the wall appends every sent attempt to the ledger).
export function deviceFactsMissingFromRecord({ records = [], userId = null, progress = {}, quizState = {}, courseOf = () => null, max = 25, madeHere = null } = {}) {
  // ONLY WHAT THIS ACCOUNT DID ON THIS DEVICE (DR-1577). `madeHere` is the
  // set of lesson ids this account itself marked read or answered here. A
  // fact the device holds from anyone else (another member of the household,
  // an older shared snapshot, the Governor's read of every learner) is never
  // filed under this account. Omitted = the old behaviour, for the pure tests.
  const allowed = madeHere ? new Set(Array.isArray(madeHere) ? madeHere : Object.keys(madeHere).filter((k) => madeHere[k])) : null;
  const mine = new Map();
  for (const r of records || []) {
    if (!r || !r.lessonId) continue;
    if (userId && r.userId && r.userId !== userId) continue;
    mine.set(r.lessonId, r);
  }
  const out = new Map();
  const entry = (lessonId) => {
    if (!out.has(lessonId)) out.set(lessonId, { lessonId, courseKey: courseOf(lessonId) || null });
    return out.get(lessonId);
  };
  for (const [lessonId, at] of Object.entries(progress || {})) {
    if (!lessonId || !at) continue;
    if (allowed && !allowed.has(lessonId)) continue;
    const r = mine.get(lessonId);
    if (r && r.completedAt) continue;
    entry(lessonId).completedAt = iso(at) || new Date().toISOString();
  }
  for (const [lessonId, q] of Object.entries(quizState || {})) {
    if (!lessonId || !q || !Number.isFinite(q.pct)) continue;
    if (allowed && !allowed.has(lessonId)) continue;
    const r = mine.get(lessonId);
    if (r && Number.isFinite(r.quizPct)) continue;
    entry(lessonId).quiz = { pct: q.pct, passed: !!q.passed, at: q.at || null, attempts: Number.isFinite(q.attempts) && q.attempts > 0 ? q.attempts : 1 };
  }
  return [...out.values()].slice(0, max);
}
