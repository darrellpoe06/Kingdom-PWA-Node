// class-lesson: a class makes a lesson from what it asked and what it found (DR-2449).
//
// Darrell 2026-12-27: let a teacher and the class make a lesson out of their discussion the way he does, with the way
// explained, the Word first, and facts that say where they came from; ready the same class or by the next one. A teacher
// approves a lesson for their own class only. A lesson for anyone wider waits for Darrell (DR-0635).
//
// The words of a passage are never typed here. A teacher names it and the Bible the app carries supplies the words.
import { chapterVerses } from './bible-kjv.js';
import { parsePassage } from './project-word.js';
import { terms } from './ask-the-lessons.js';

/** The way a lesson is made, in order. */
export const STEPS = Object.freeze([
  { key: 'ask', title: 'Ask', way: 'Write the one question the class wants answered, in the class’s own words.' },
  { key: 'word', title: 'The Word first', way: 'Open what Yahweh says about it before anyone else speaks. Name the passage and its words come up.' },
  { key: 'found', title: 'Search it out', way: 'Write what is true about it, and who says so. If nobody can say who, leave it out.' },
  { key: 'talk', title: 'Talk', way: 'Talk about the Word and what you found. Write down what the class came to see together.' },
  { key: 'live', title: 'Live it', way: 'Choose one thing everyone can do this week.' },
  { key: 'teach', title: 'Teach it back', way: 'A child who can tell it has learned it. Write what they should be able to tell someone at home.' },
]);
export const TALK_FIRST = Object.freeze(['What does this show us about Yahweh?', 'What does He ask us to do?', 'Where have you seen this?']);
export const MOST = Object.freeze({ title: 120, question: 300, said: 2000, live: 600, line: 400, who: 160, word: 8, found: 12, talk: 12, teach: 8 });

const line = (s, n = MOST.line) =>
  String(s || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n);
const lines = (list, n) =>
  (list || [])
    .map((x) => line(x))
    .filter(Boolean)
    .slice(0, n);

export const blankLesson = (over = {}) => ({
  id: null,
  title: '',
  question: '',
  word: [],
  found: [{ says: '', who: '' }],
  talk: [...TALK_FIRST],
  said: '',
  live: '',
  teach: [''],
  questionId: null,
  state: 'working',
  ...over,
});

/** What the database keeps. Empty rows are left behind. */
export function toRow(d) {
  return {
    title: line(d.title, MOST.title) || line(d.question, MOST.title) || 'A lesson we are making',
    question: line(d.question, MOST.question),
    word: d.word.slice(0, MOST.word),
    found: d.found
      .map((f) => ({ says: line(f.says), who: line(f.who, MOST.who) }))
      .filter((f) => f.says)
      .slice(0, MOST.found),
    talk: lines(d.talk, MOST.talk),
    said: String(d.said || '')
      .trim()
      .slice(0, MOST.said),
    live_it: String(d.live || '')
      .trim()
      .slice(0, MOST.live),
    teach_back: lines(d.teach, MOST.teach),
    question_id: d.questionId || null,
  };
}
export const fromRow = (r) => ({
  id: r.id,
  title: r.title,
  question: r.question,
  word: r.word || [],
  found: r.found || [],
  talk: r.talk || [],
  said: r.said || '',
  live: r.live_it || '',
  teach: r.teach_back || [],
  questionId: r.question_id || null,
  state: r.state,
  changedAt: r.changed_at || '',
});

/** What is still missing before the class can use it. Empty means it is ready. */
export function stillNeeds(d) {
  const row = toRow(d);
  const out = [];
  if (!row.question) out.push({ step: 0, say: 'the question' });
  if (!row.word.length) out.push({ step: 1, say: 'a passage of the Word' });
  if (row.found.some((f) => !f.who)) out.push({ step: 2, say: 'who says so, for each thing you found' });
  if (!row.live_it) out.push({ step: 4, say: 'one thing to do this week' });
  if (!row.teach_back.length) out.push({ step: 5, say: 'one thing to teach back' });
  return out;
}

/** "john 3:16-18" → "John 3:16-18", the way it is kept. null when it is not a passage. */
export function passageName(text) {
  const p = parsePassage(text);
  if (!p) return null;
  if (p.to === null) return `${p.book} ${p.chapter}`;
  return `${p.book} ${p.chapter}:${p.from}${p.to > p.from ? `-${p.to}` : ''}`;
}

/** The words of a passage, from the Bible the app carries. { ok, name, verses } or { ok:false, reason }. */
export async function openPassage(text, chapter = chapterVerses) {
  const p = parsePassage(text);
  if (!p) return { ok: false, reason: 'That is not a passage I can find. Try John 3:16-18 or Psalm 23.' };
  let all = [];
  try {
    all = await chapter(p.book, p.chapter, 'kjv');
  } catch {
    /* said below */
  }
  if (!all.length) return { ok: false, reason: `${p.book} ${p.chapter} did not open. Check the connection and try again.` };
  const verses = all.filter((v) => v.v >= p.from && (p.to === null || v.v <= p.to));
  if (!verses.length || (p.to !== null && p.to > all.length)) return { ok: false, reason: `${p.book} ${p.chapter} has ${all.length} verses.` };
  return { ok: true, name: passageName(text), verses };
}

/** Names of children in the class that stand in these words. Daniel may be the prophet, so a teacher decides. */
export function namesIn(d, students = []) {
  const row = toRow(d);
  const all = [row.title, row.question, row.said, row.live_it, ...row.talk, ...row.teach_back, ...row.found.map((f) => f.says)].join(' ');
  const said = new Set(all.split(/[^\p{L}’'-]+/u).map((w) => w.replace(/[’']s$/, '')));
  return [...new Set(students.map((s) => String(s.name || '').split(' ')[0]).filter((n) => n.length > 1 && said.has(n)))];
}

const REF = /\(((?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)? \d+:\d+(?:-\d+)?)\)/g;

/**
 * What our own lessons hold on a question: the passages they open, and short things they say, each with its lesson named.
 * It offers. The teacher chooses. `index` is a lessonBook (ask-ari.js).
 */
export function lessonsOn(index, question, { passages = 6, things = 3 } = {}) {
  const asked = [...new Set(terms(question))];
  if (!asked.length) return { passages: [], things: [] };
  const all = asked.reduce((n, w) => n + index.idf(w), 0) || 1;
  const near = index.rows
    .filter((r) => r.kind === 'text')
    .map((row) => ({ row, s: asked.reduce((n, w) => n + (row.count.has(w) ? index.idf(w) : 0), 0) / all }))
    .filter((x) => x.s >= 0.6)
    .sort((a, b) => b.s - a.s || a.row.size - b.row.size)
    .slice(0, 40);
  const refs = new Map();
  const said = [];
  const from = new Set();
  for (const { row, s } of near) {
    for (const says of row.says) {
      const has = new Set(terms(says));
      const here = asked.filter((w) => has.has(w)).length;
      for (const m of says.matchAll(REF)) refs.set(m[1], (refs.get(m[1]) || 0) + s + here);
      if (here && !/["“”?]/.test(says) && says.length > 40 && says.length < 260 && !from.has(row.lessonId)) {
        said.push({ says, who: `Our lesson, ${row.title}`.slice(0, MOST.who), n: here / asked.length + s });
        from.add(row.lessonId);
      }
    }
  }
  return {
    passages: [...refs]
      .sort((a, b) => b[1] - a[1])
      .map(([r]) => r)
      .slice(0, passages),
    things: said
      .sort((a, b) => b.n - a.n)
      .slice(0, things)
      .map(({ says, who }) => ({ says, who })),
  };
}

/** The words sent to the lesson door for everyone. What the class said to each other is not in them. */
export function widerWords(d, band = '') {
  const r = toRow(d);
  return [
    `A class made this lesson${band ? ` (${band})` : ''} and its teacher asks for it to be a lesson for everyone.`,
    `Title: ${r.title}`,
    `The question: ${r.question}`,
    `The Word: ${r.word.join('; ')}`,
    r.found.length ? `What they found:\n${r.found.map((f) => `- ${f.says} (${f.who})`).join('\n')}` : '',
    r.talk.length ? `Talk:\n${r.talk.map((t) => `- ${t}`).join('\n')}` : '',
    `Live it: ${r.live_it}`,
    `Teach it back:\n${r.teach_back.map((t) => `- ${t}`).join('\n')}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** The draft on this phone, so a lesson half made is never lost to a dropped signal or a closed page. */
const at = (me, classId) => `poetech.class-lesson.v1:${me || 'here'}:${classId}`;
export function keepDraft(me, classId, d) {
  try {
    if (d) window.localStorage.setItem(at(me, classId), JSON.stringify(d));
    else window.localStorage.removeItem(at(me, classId));
    return true;
  } catch {
    return false;
  }
}
export function draftHere(me, classId) {
  try {
    const d = JSON.parse(window.localStorage.getItem(at(me, classId)) || 'null');
    return d && Array.isArray(d.word) && Array.isArray(d.found) ? blankLesson(d) : null;
  } catch {
    return null;
  }
}
/** Has anyone written anything in it yet? */
export const begun = (d) => !!(d && (d.id || d.question || d.word.length || d.said || d.live || d.found.some((f) => f.says) || d.teach.some(Boolean)));
