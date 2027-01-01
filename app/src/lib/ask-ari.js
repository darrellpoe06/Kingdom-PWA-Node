// ask-ari: Ari answers, in this order (DR-2447).
//
// Darrell 2026-12-27: the children ask Ari at the end of class and it does not work; source the lessons; and where no
// lesson answers, let the question start one. What was wrong: Ari was only the house's own language model, which refuses
// a phone without the family's key (every child who is not signed in) and is slow to wake for the rest.
//
//   1. a child who needs a grown-up now is told so, and nothing is kept
//   2. what children ask most, answered from the Word (first-questions.js)
//   3. the lessons themselves, on the phone, with the lesson named (ask-the-lessons.js)
//   4. the house's model, on a phone that holds the key, as before
//   5. the question is left for the teachers, with no name, to become a lesson
import { askTutor } from './class-tutor.js';
import { bridgeAuthHeaders } from './bridge-auth.js';
import { firstFound } from './first-questions.js';
import { askTheLessons, buildAskGently, needsAGrownUp, terms, GROWN_UP_NOW } from './ask-the-lessons.js';

const YOUNG = new Set(['little', 'child', 'youth', 'teen']);
const books = new Map(); // band -> Promise<index>

async function lessonsFor(band) {
  const [{ LIVING_LESSONS_MODULES }, { LITTLE_LEARNERS_MODULES }] = await Promise.all([
    import('./living-lessons-class.js'),
    import('./little-learners-class.js'),
  ]);
  const at = band === 'little' ? 'child' : band;
  const has = (m) => m && (at === 'adult' ? m.lesson : m.levels && m.levels[at]);
  const from = (list, courseKey) => list.filter(has).map((module) => ({ module, courseKey }));
  return buildAskGently([...from(LIVING_LESSONS_MODULES, 'living-lessons'), ...(YOUNG.has(band) ? from(LITTLE_LEARNERS_MODULES, 'little-learners') : [])], at);
}

/** The lessons of one age, made ready once and kept. */
export function lessonBook(band, load = lessonsFor) {
  if (!books.has(band)) {
    const p = load(band);
    p.catch(() => books.delete(band));
    books.set(band, p);
  }
  return books.get(band);
}

/** May these words be left for the teachers? Not a care matter, not somebody's name, number or address. */
export function mayBeLeft(question) {
  const q = String(question || '').trim();
  if (q.length < 6 || q.length > 200 || needsAGrownUp(q) || terms(q).length === 0) return false;
  return !/@|https?:|www\.|\d[\d\s().-]{5,}\d|\bmy (full |last |first )?name\b|\bi live\b|\bmy (address|phone|school is|number)\b/i.test(q);
}

async function liveLeave(args) {
  const { publicRpc } = await import('./public-rpc.js');
  const { data, error } = await publicRpc('leave_a_question', args);
  return !error && data === true;
}

const SAVED = 'I saved your question for the teachers, without your name, so they can make a lesson about it.';
const ASK_THEM = 'It is a good question. Ask your teacher.';

/**
 * Same call and same answer shape as askTutor, so every screen that asked the tutor can ask this: { ok, reply, source }.
 * `lesson` is there when a lesson answered or comes near. `saved` says the question reached the teachers.
 */
export async function askAri(module, messages = [], opts = {}) {
  const {
    band = 'adult',
    courseMeta = null,
    signal,
    tutor = askTutor,
    hasKey = () => !!bridgeAuthHeaders(true).Authorization,
    book = lessonBook,
    leave = liveLeave,
  } = opts;
  const mine = messages.filter((m) => m && m.role === 'user');
  const question = String((mine[mine.length - 1] || {}).content || '').trim();
  const young = YOUNG.has(band);
  if (needsAGrownUp(question)) return { ok: true, reply: GROWN_UP_NOW, source: 'care' };
  const first = young ? firstFound(question) : null;
  if (first) return { ok: true, reply: first.answer, source: 'word', ...(first.lesson ? { lesson: first.lesson } : {}) };

  let found = { ok: false };
  try {
    found = askTheLessons(await book(band), question, { here: module && module.id });
  } catch {
    /* the lessons could not be opened: the house, or the teachers, are asked below */
  }
  if (found.ok) return { ok: true, reply: found.reply, source: 'lesson', lesson: found.lesson };

  let house = null;
  if (hasKey()) {
    house = await tutor(module, messages, { courseMeta, signal });
    if (house && house.ok) return { ...house, lesson: found.near };
  }
  if (found.empty)
    return young
      ? { ok: true, reply: 'Ask me with a few more words, like this: Who was Daniel?', source: 'more' }
      : { ok: false, error: (house && house.error) || 'empty-question' };

  let saved = false;
  if (mayBeLeft(question)) {
    try {
      saved = await leave({ p_question: question, p_band: band, p_lesson: (module && module.id) || null });
    } catch {
      saved = false;
    }
  }
  const start = found.near ? 'We have a lesson about that. Open it, and look for the answer with me.' : 'We do not have a lesson that answers that yet.';
  return { ok: true, reply: `${start} ${saved ? SAVED : ASK_THEM}`, source: 'teachers', lesson: found.near, saved };
}
