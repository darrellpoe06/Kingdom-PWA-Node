// church-class: what a teacher, a parent and the office can know of a class (DR-2424).
//
// Darrell 2026-12-26: a place for teachers' and students' records and an understanding of the
// flock; credit where credit is due; 80% is 80%, not a failure; a child measured against their own
// earlier work; the class measured together. "let every man prove his own work" (Galatians 6:4).
// So nothing here ever puts one child's number beside another's. Pure: no React, no I/O.

export const BANDS = Object.freeze([
  { key: 'little', label: 'Little Ones, 3–6' },
  { key: 'child', label: 'Kids, 6–10' },
  { key: 'youth', label: 'Youth, 11–14' },
  { key: 'teen', label: 'Teens, 15–17' },
]);
export const COMES_BY = Object.freeze([
  { key: 'van', label: 'On the van or bus' },
  { key: 'family', label: 'With family' },
  { key: 'other', label: 'Another way' },
]);
export const PARENT_YES = Object.freeze([
  { key: 'sent', label: 'Yes, they send the child to us' },
  { key: 'told-us', label: 'Yes, they told us' },
  { key: 'not-yet', label: 'Not asked yet' },
]);
/** Days without being seen before a child is somebody to call. */
export const MISSED_DAYS = 21;
export const PERFECT = 100;
const LESSON_MARKS = [50, 25, 10, 5];

/** Today where the church is, as YYYY-MM-DD. */
export const churchDay = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
const byDay = (a, b) => (a.readOn < b.readOn ? -1 : a.readOn > b.readOn ? 1 : String(a.at || '') < String(b.at || '') ? -1 : 1);
const mean = (xs) => (xs.length ? Math.round(xs.reduce((n, x) => n + x, 0) / xs.length) : null);
const hasScore = (r) => Number.isFinite(r.score);

/** The kind and true words for one score. No score is ever called a failure. */
export function scoreWords(score) {
  if (!Number.isFinite(score)) return 'Read';
  if (score >= PERFECT) return '100%, every one right';
  return `${score}%`;
}

/** The best score a child has on each lesson, one entry per lesson read. */
function bestByLesson(reads) {
  const out = new Map();
  for (const r of reads) {
    const was = out.get(r.lessonId);
    if (!was) out.set(r.lessonId, { lessonId: r.lessonId, title: r.title, best: hasScore(r) ? r.score : null });
    else {
      if (hasScore(r) && (was.best === null || r.score > was.best)) was.best = r.score;
      if (!was.title && r.title) was.title = r.title;
    }
  }
  return [...out.values()];
}

/** One child against their own earlier work: lessons read, the average, and how far they have come. */
export function childGrowth(reads = []) {
  const rows = [...reads].sort(byDay);
  const lessons = bestByLesson(rows);
  const raised = [];
  for (const l of lessons) {
    const scores = rows.filter((r) => r.lessonId === l.lessonId && hasScore(r)).map((r) => r.score);
    if (scores.length > 1 && l.best > scores[0]) raised.push({ ...l, from: scores[0], to: l.best });
  }
  return {
    lessons: lessons.length,
    perfect: lessons.filter((l) => l.best === PERFECT).length,
    average: mean(lessons.map((l) => l.best).filter((x) => x !== null)),
    raised,
    readAgain: lessons
      .filter((l) => l.best !== null && l.best < PERFECT)
      .sort((a, b) => a.best - b.best)
      .slice(0, 3),
  };
}

/** The sentence a child reads about themself. Only what is so. */
export function growthWords(g) {
  if (!g.lessons) return 'The first lesson is waiting.';
  const top = [...g.raised].sort((a, b) => b.to - b.from - (a.to - a.from))[0];
  if (top) return `Went from ${top.from}% to ${top.to}% on ${top.title || 'a lesson'}.`;
  if (g.perfect) return `${g.perfect} ${g.perfect === 1 ? 'lesson' : 'lessons'} with every one right.`;
  return `${g.lessons} ${g.lessons === 1 ? 'lesson' : 'lessons'} read.`;
}

/** Credit the record itself has earned, newest kind first, before anybody writes a word. */
export function earnedHonors(reads = []) {
  const g = childGrowth(reads);
  const out = [];
  if (g.perfect) out.push(g.perfect === 1 ? 'Scored 100% on a lesson' : `Scored 100% on ${g.perfect} lessons`);
  const mark = LESSON_MARKS.find((n) => g.lessons >= n);
  if (mark) out.push(`Read ${mark} lessons`);
  if (g.raised.length) out.push(g.raised.length === 1 ? 'Went back and did better' : `Went back and did better on ${g.raised.length} lessons`);
  return out;
}

/** What the class did as one. An average waits for three children, so it never points at one. */
export function classTogether({ students = [], reads = [] }, today = churchDay()) {
  const here = new Set(students.map((s) => s.id));
  const mine = reads.filter((r) => here.has(r.studentId));
  let lessons = 0;
  let perfect = 0;
  const bests = [];
  const scorers = new Set();
  for (const s of students) {
    for (const l of bestByLesson(mine.filter((r) => r.studentId === s.id))) {
      lessons += 1;
      if (l.best !== null) {
        bests.push(l.best);
        scorers.add(s.id);
      }
      if (l.best === PERFECT) perfect += 1;
    }
  }
  const month = today.slice(0, 7);
  return {
    children: students.length,
    lessons,
    perfect,
    average: scorers.size >= 3 ? mean(bests) : null,
    thisMonth: new Set(mine.filter((r) => r.readOn.slice(0, 7) === month).map((r) => `${r.studentId} ${r.lessonId}`)).size,
  };
}

/** The last day each child was seen, and who has not been seen while class went on. */
export function whoToCall({ students = [], marks = [] }, today = churchDay()) {
  const held = [...new Set(marks.filter((m) => m.present).map((m) => m.day))];
  return students
    .map((s) => {
      const seen =
        marks
          .filter((m) => m.studentId === s.id && m.present)
          .map((m) => m.day)
          .sort()
          .pop() || null;
      const since = seen || s.addedOn;
      return { ...s, lastSeen: seen, days: since ? daysBetween(since, today) : 0, missed: held.filter((d) => !since || d > since).length };
    })
    .filter((s) => s.days >= MISSED_DAYS && s.missed > 0)
    .sort((a, b) => b.days - a.days);
}

/** Lessons worth teaching again: two or more children tested and the class average under 80. */
export function teachAgain({ students = [], reads = [] }) {
  const lessons = new Map();
  for (const s of students) {
    for (const l of bestByLesson(reads.filter((r) => r.studentId === s.id))) {
      if (l.best === null) continue;
      const row = lessons.get(l.lessonId) || { lessonId: l.lessonId, title: l.title, scores: [] };
      row.scores.push(l.best);
      lessons.set(l.lessonId, row);
    }
  }
  return [...lessons.values()]
    .map((l) => ({ lessonId: l.lessonId, title: l.title, children: l.scores.length, average: mean(l.scores) }))
    .filter((l) => l.children >= 2 && l.average < 80)
    .sort((a, b) => a.average - b.average);
}

/** How many of the class were there on the last day it met. */
export function lastMet({ marks = [] }) {
  const day =
    marks
      .filter((m) => m.present)
      .map((m) => m.day)
      .sort()
      .pop() || null;
  return { day, present: day ? marks.filter((m) => m.day === day && m.present).length : 0 };
}

/** The whole flock, class by class, for the office. */
export function flockView(classes = [], today = churchDay()) {
  const rows = classes.map((c) => ({
    id: c.id,
    name: c.name,
    teachers: c.teachers.map((t) => t.name),
    together: classTogether(c, today),
    last: lastMet(c),
    call: whoToCall(c, today),
    again: teachAgain(c),
  }));
  return {
    rows,
    children: rows.reduce((n, r) => n + r.together.children, 0),
    lessons: rows.reduce((n, r) => n + r.together.lessons, 0),
    call: rows.flatMap((r) => r.call.map((s) => ({ ...s, className: r.name }))),
  };
}
