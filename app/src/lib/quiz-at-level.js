// The questions after a lesson are answered by the lesson that was read (DR-2562).
//
// Darrell 2026-12-30: "The questions for the kids have to align with the lessons that they're receiving at the levels that they're
// receiving. And every level has to have questions that match... How could a kid answer that when it's not even in a lesson?"
//
// One set of questions was written for each lesson, from the grown-up text. Here a level keeps the ones its own text answers, and the
// rest come out of that same text: a word as the lesson explained it, and a verse to finish. Pure, and the same every time.
import { terms } from './ask-the-lessons.js';
import { HOW_MANY, sittings, trueQuestions, turnAbout } from './quiz-all-true.js';

/** How many questions a level is asked. */
export const ASKS = { little: 4, child: 5, youth: 7, teen: 8, senior: 8 };
const share = (words, has) => {
  const all = [...new Set(words)];
  return all.length ? all.filter((w) => has.has(w)).length / all.length : 0;
};
const VERSE = /\b(?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)? \d+:\d+/g;

/** Is this question answered by these words? The answer is in them, what it asks about is in them, and so is any verse it names. */
export function answeredBy(q, text, has = new Set(terms(text))) {
  if (!q || !Array.isArray(q.options) || q.options[q.answer] == null) return false;
  if ((q.q.match(VERSE) || []).some((ref) => !text.includes(ref))) return false;
  return share(terms(q.options[q.answer]), has) >= 0.7 && share(terms(q.q), has) >= 0.6;
}

const clean = (s) => s.replace(/[\s,;:.!?”"]+$/, '').trim();
/** Three choices, the right one in a place that does not change from one reading to the next. */
function ask(q, right, wrong, explain) {
  const others = [...new Set(wrong)].filter((w) => w && w.toLowerCase() !== right.toLowerCase()).slice(0, 2);
  if (others.length < 2) return null;
  const answer = [...q].reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
  const options = [...others];
  options.splice(answer, 0, right);
  return { q, options, answer, explain, fromLevel: true };
}

/** "To cease means to stop." asks what cease means. */
function wordsExplained(text) {
  const found = [];
  const re = /(?:^|[.!?”)"] )(?:To |A |An |The word )?([A-Za-z]{4,14}) (?:means|is a word for) ((?!(?:that|you|we|he|she|it|they)\b)[^.!?"“]{4,60})[.!]/gi;
  for (const m of text.matchAll(re))
    if (!/^(this|that|which|what|here|there|yahweh|jesus|they|word|name|verse)$/i.test(m[1]))
      found.push({ word: m[1].toLowerCase(), says: clean(m[2]), line: m[0].replace(/^[.!?”)"] /, '') });
  return found.map((f, i) => {
    const wrong = [...found.slice(i + 1), ...found.slice(0, i)].filter((x) => x.word !== f.word).map((x) => x.says);
    return ask(`In this lesson, what does the word ${f.word} mean?`, f.says, wrong, f.line);
  });
}

/** Every verse the lesson quotes: its words, where it is, and its last few words. */
function versesIn(text) {
  const out = [];
  const seen = new Set();
  for (const [, said, ref] of text.matchAll(/["“]([^"“”]{24,220})["”]\s*\(([1-3]? ?[A-Z][A-Za-z ]+\d+:\d+(?:-\d+)?)\)/g)) {
    const words = clean(said).split(/\s+/);
    if (seen.has(ref) || words.length < 7) continue;
    seen.add(ref);
    const n = words.length > 11 ? 4 : 3;
    out.push({ ref, said: clean(said), start: words.slice(0, -n).join(' '), end: words.slice(-n).join(' ') });
  }
  return out;
}
function versesToFinish(text) {
  const all = versesIn(text);
  return all.map((v, i) => {
    const wrong = [...all.slice(i + 1), ...all.slice(0, i)].map((x) => x.end);
    const start = v.start.split(' ').slice(-18).join(' ');
    return ask(`Finish the verse (${v.ref}): ${start} …`, v.end, wrong, `"${v.said}" (${v.ref})`);
  });
}
/** What the lesson itself said, for a lesson that tells its verses and does not quote them. */
function saysToFinish(text) {
  const bare = text.replace(/\s*\([^)]*\)/g, ''); // the notes in brackets are not what is asked
  const plain = (bare.match(/[^.!?\n]+[.!?]/g) || [])
    .map((x) => x.trim())
    .filter(
      (x) => /^[A-Z][A-Za-z]+[ ,]/.test(x) && !/["“”:;—…[\]]|\b[A-Z]{3,} [A-Z]{3,}\b/.test(x) && x.split(/\s+/).length >= 7 && x.split(/\s+/).length <= 24
    );
  // A lesson told in long, lively sentences is asked by the parts of them.
  if (plain.length < 6)
    // What stands in quotation marks may be a lie the lesson is answering, so it is never asked this way.
    for (const x of bare
      .replace(/["“][^"“”]*["”]/g, '; ')
      .split(/[.!?;:—\n]|--/)
      .map((y) => y.trim().replace(/^(and|but|so|because|or),? /i, ''))) {
      const n = x.split(/\s+/).length;
      if (n >= 6 && n <= 26 && !plain.some((p) => p.includes(x))) plain.push(x);
    }
  // A part whose last words had a note in brackets in the middle of them is not how the lesson says it.
  const flat = (t) =>
    t
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const said = flat(text);
  for (let i = plain.length - 1; i >= 0; i -= 1) if (!said.includes(flat(plain[i].split(/\s+/).slice(-5).join(' ')))) plain.splice(i, 1);
  const step = Math.max(1, Math.floor(plain.length / 8));
  const some = plain
    .filter((_, i) => i % step === 0)
    .map((x) => {
      const w = clean(x).split(/\s+/);
      return { whole: x, start: w.slice(0, -3).join(' '), end: w.slice(-3).join(' ') };
    });
  return some.map((v, i) =>
    ask(
      `Finish what the lesson said: ${v.start} …`,
      v.end,
      [...some.slice(i + 1), ...some.slice(0, i)].map((x) => x.end),
      v.whole
    )
  );
}
function whereItIs(text) {
  const all = versesIn(text);
  return all.map((v, i) =>
    ask(
      `Where in the Word is this? ${v.said}`,
      v.ref,
      [...all.slice(i + 1), ...all.slice(0, i)].map((x) => x.ref),
      `"${v.said}" (${v.ref})`
    )
  );
}

const plain = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const made = new WeakMap(); // module -> { band: quiz }

/** A grown-up's questions: the ones written for the lesson, and up to five where every choice is true (DR-2659). */
function grownUp(module, quiz) {
  const kept = made.get(module) || {};
  if (kept.adult) return kept.adult;
  // A Gospels or Algorithms pattern already asks with other patterns' own truths (DR-1404); now it says so.
  if (/^ea-/.test(module.id)) {
    kept.adult = { ...quiz, questions: quiz.questions.map((q) => ({ ...q, allTrue: true })) };
    made.set(module, kept);
    return kept.adult;
  }
  const all = quiz.questions.some((q) => q.allTrue) ? [] : trueQuestions(module, HOW_MANY.adult, undefined, quiz.questions);
  const sets = all.length
    ? sittings(
        quiz.questions.filter((_, i) => !all.some((q) => q.from === i)),
        all
      )
    : null;
  kept.adult = sets ? { ...quiz, questions: sets[0], sittings: sets } : quiz;
  made.set(module, kept);
  return kept.adult;
}

/** The questions for one level of a lesson. */
export function quizAtLevel(module, band) {
  const quiz = module && module.quiz;
  if (!quiz || !Array.isArray(quiz.questions)) return quiz;
  if ((!band || band === 'adult') && !module.readOptionsAloud && !(quiz.levels && quiz.levels.adult)) return grownUp(module, quiz);
  const at = band === 'little' ? 'child' : band;
  const text = module.levels && module.levels[at];
  if (!at || at === 'adult' || typeof text !== 'string' || !text || module.readOptionsAloud) return quiz;
  const own = quiz.levels && quiz.levels[at]; // written for this level: always first
  if (Array.isArray(own) && own.length) return { ...quiz, questions: own };
  const kept = made.get(module) || {};
  if (kept[band]) return kept[band];
  const has = new Set(terms(text));
  const want = ASKS[band] || ASKS.senior;
  const questions = quiz.questions.filter((q) => answeredBy(q, text, has)).slice(0, want);
  for (const make of [wordsExplained, versesToFinish, saysToFinish, whereItIs])
    for (const q of questions.length < want ? make(text) : []) if (q && questions.length < want) questions.push(q);
  // Some of them are the kind where every choice is true, when this level's own words hold the verses and the point (DR-2659).
  const said = plain(text);
  const allTrue = trueQuestions(
    { benefits: module.benefits, text },
    HOW_MANY[band] || 0,
    (verse, point) => said.includes(plain(verse)) && (!point || share(terms(point), has) >= 0.6)
  );
  const mixed = questions.length > allTrue.length ? turnAbout(questions.slice(0, want - allTrue.length), allTrue) : questions;
  // A level with no verse and nothing to ask is left without a check, and never given one it cannot pass.
  kept[band] = { ...quiz, questions: mixed };
  made.set(module, kept);
  return kept[band];
}
/** The lesson as this level is checked on it. */
export const withLevelQuiz = (module, band) => {
  const quiz = quizAtLevel(module, band);
  return !module || quiz === module.quiz ? module : { ...module, quiz };
};
