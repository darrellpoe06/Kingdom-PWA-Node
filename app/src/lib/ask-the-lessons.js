// ask-the-lessons: a question answered out of the lessons themselves (DR-NNNN).
//
// Darrell 2026-12-27: the children ask Ari at the end of class and it does not work; source the lessons, for they hold
// nearly every answer; and where they do not, let the questions start new lessons. So the answer is found here, on the
// phone, in the words already written and checked for that age. No key, no server, no waiting, and nothing made up:
// every sentence given is a sentence of a lesson, and the lesson is named. Pure: no React, no I/O.

const STOP = new Set(
  (
    'a an and are as at be been but by can could did do does for from get got had has have he her him his how i if in into is it its just let like me my no not of on one or ' +
    'our out she so some than that the their them then there these they this those to too up us very was we were what when where which who whom whose why will with would you your ' +
    'about tell say said says mean means know think want need please ari really thing things people person someone something anything everything also more most much many any all ' +
    'im dont doesnt isnt cant because should shall may might must being am ask asked question answer lesson bible explain talk happen happened go went come came make made'
  ).split(' ')
);
// Words a child uses, and the words the lessons use for the same thing.
const SAME = [
  ['god', 'yahweh', 'lord', 'father'],
  ['die', 'died', 'dead', 'death', 'dying'],
  ['mom', 'mother', 'mommy', 'mama', 'mum'],
  ['dad', 'daddy', 'papa'],
  ['kid', 'child', 'children', 'boy', 'girl'],
  ['scared', 'afraid', 'fear', 'scary', 'worry', 'worried'],
  ['mad', 'angry', 'anger', 'wrath'],
  ['sad', 'cry', 'crying', 'grief', 'weep', 'sorrow', 'mourn'],
  ['bully', 'bullying', 'bullied', 'unkind'],
  ['pray', 'prayer', 'praying', 'prayed'],
  ['forgive', 'forgiven', 'forgiveness', 'forgiving'],
  ['lie', 'lying', 'lied', 'liar', 'lies'],
  ['steal', 'stole', 'stealing', 'stolen', 'thief'],
  ['born', 'birth', 'birthday', 'christmas'],
  ['heaven', 'heavenly'],
  ['money', 'rich', 'wealth'],
  ['sin', 'sins', 'sinned', 'sinner', 'wrong', 'bad'],
  ['save', 'saved', 'saves', 'salvation', 'savior', 'saviour'],
  ['holy', 'holiness'],
  ['spirit', 'ghost'],
  ['create', 'created', 'creator', 'creation'],
  ['obey', 'obedience', 'obeyed', 'disobey'],
  ['love', 'loved', 'loves', 'loving'],
  ['king', 'kingdom'],
  ['friend', 'friends', 'friendship'],
  ['baptize', 'baptized', 'baptism'],
  ['resurrection', 'rose', 'risen', 'alive'],
];
const stem = (w) =>
  w
    .replace(/(ies)$/, 'y')
    .replace(/([^aeiou])(ing|ed)$/, '$1')
    .replace(/([^s])s$/, '$1');
const CANON = new Map(
  SAME.flatMap((g) =>
    g.flatMap((w) => [
      [w, g[0]],
      [stem(w), g[0]],
    ])
  )
);
const canon = (w) => CANON.get(w) || CANON.get(stem(w)) || stem(w);

/** The words that carry a question or a sentence, in one spelling. */
export function terms(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[’'](s|t|re|ll|ve|m|d)\b/g, (_, x) => (x === 's' ? '' : x))
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(canon);
}

const sentences = (p) => p.match(/[^.!?]+[.!?]+(?:["”’)]+)?(?:\s*\([1-3]? ?[A-Z][A-Za-z ]+\d+:\d+(?:-\d+)?\))?[.!?]?/g) || [p];
const HEAD = /^([A-Z][A-Z0-9 ,’'&;:?!-]{3,90}[.?!:])\s+/;

/** One lesson's text at one age, as passages that can answer: not its title, its opening questions, or its homework. */
export function passagesOf(module, band) {
  const text = (module.levels && module.levels[band]) || (band === 'adult' ? module.lesson : '');
  const out = [];
  String(text || '')
    .split(/\n\n+/)
    .forEach((p, i) => {
      const m = HEAD.exec(p);
      const head = m ? m[1] : '';
      const body = m ? p.slice(m[0].length) : p;
      if (/^(THE ISSUE|TALK ABOUT IT)/.test(p) || (i === 0 && p === p.toUpperCase()) || body.length < 40) return;
      out.push({ head, says: sentences(body).map((s) => s.trim()) });
    });
  return out;
}

/** Every passage and every quiz answer of these lessons at one age, ready to be asked. */
function starter(band) {
  const rows = [];
  const seen = new Map();
  const add = (row, words) => {
    row.count = new Map();
    for (const w of words) row.count.set(w, (row.count.get(w) || 0) + 1);
    row.size = words.length;
    for (const w of row.count.keys()) seen.set(w, (seen.get(w) || 0) + 1);
    rows.push(row);
  };
  const lesson = ({ module, courseKey }) => {
    const base = { lessonId: module.id, courseKey, title: module.title };
    for (const p of passagesOf(module, band)) add({ ...base, kind: 'text', ...p }, [...terms(p.head), ...terms(p.head), ...terms(p.says.join(' '))]);
    for (const q of (module.quiz && module.quiz.questions) || []) {
      if (!q.q || !q.options || q.answer == null) continue;
      add({ ...base, kind: 'quiz', q: q.q, says: [`${q.options[q.answer]}${/[.!?]$/.test(q.options[q.answer]) ? '' : '.'}`, String(q.explain || '')] }, [
        ...terms(q.q),
        ...terms(q.q),
        ...terms(q.options[q.answer]),
      ]);
    }
  };
  const done = () => ({ rows, idf: (w) => Math.log(1 + rows.length / (1 + (seen.get(w) || 0))) });
  return { lesson, done };
}

export function buildAsk(lessons, band) {
  const b = starter(band);
  lessons.forEach(b.lesson);
  return b.done();
}

/** The same, a few lessons at a time, so the phone stays quick to the touch while it reads them. */
export async function buildAskGently(lessons, band, { slice = 25, rest = () => new Promise((go) => setTimeout(go, 0)) } = {}) {
  const b = starter(band);
  for (let i = 0; i < lessons.length; i += slice) {
    lessons.slice(i, i + slice).forEach(b.lesson);
    await rest();
  }
  return b.done();
}

/** How much of what was asked must stand together in one short run of sentences before it is given as an answer. */
export const ENOUGH = 0.8;
/** How alike a lesson's own question must be to the one asked before its answer is given. */
export const ALIKE = 0.72;
const RUN = 3;

/** Words from a child that need a grown-up now, not a lesson. They are never kept. */
const HURT =
  /\b(kill(ing)?|hurt(s|ing)?|cut(ting)?) (my ?self|me)\b|\bwant(s|ed)? to die\b|\b(wish|wished) i (was|were) (dead|not alive)\b|\b(hits?|hitting|beats?|beating|chok(es?|ing)|touch(es|ed|ing)?) me\b|\bsuicid|\brun(ning)? away from home\b|\bno (food|one) at (my )?(home|house)\b/i;
export const GROWN_UP_NOW =
  'Thank you for telling me. You are not in trouble. Please tell a grown-up you trust right now, like your teacher, and keep telling until someone helps. If you are in danger, call 911.';
export const needsAGrownUp = (question) => HURT.test(String(question || '').replace(/[’']/g, ''));

const weigh = (index, words, has) => {
  let all = 0;
  let had = 0;
  for (const w of words) {
    const v = index.idf(w);
    all += v;
    if (has.has(w)) had += v;
  }
  return all ? had / all : 0;
};

/** A question asked in a lesson's own quiz, when it is the same question. */
function sameQuestion(index, row, asked) {
  if (!row.qset) row.qset = new Set(terms(row.q));
  const both = weigh(index, asked, row.qset);
  return Math.min(both, weigh(index, row.qset, new Set(asked)));
}

/** The short run of sentences that holds the most of what was asked. */
function run(index, row, asked) {
  if (!row.sets) row.sets = row.says.map((x) => new Set(terms(x)));
  let top = { cover: 0, near: 0, at: 0, to: 0 };
  for (let i = 0; i < row.says.length; i += 1) {
    const has = new Set(row.sets[i]);
    const first = weigh(index, asked, has);
    if (!first) continue;
    for (let j = i; j < Math.min(row.says.length, i + RUN); j += 1) {
      for (const w of row.sets[j]) has.add(w);
      const cover = weigh(index, asked, has);
      const near = cover + first * 0.3 - (j - i) * 0.05;
      if (near > top.near) top = { cover, near, at: i, to: j };
    }
  }
  return top;
}

// "What is a parable?" is answered by a sentence that says what a parable is, and by no other.
const defines = (word, says) => {
  const t = says.toLowerCase().replace(/[^a-z ]+/g, ' ');
  return new RegExp(
    `(^|^an? |^the |^to )${word}[a-z]{0,4} (is|are|was|were|means|meant) (?!not\\b|in\\b|at\\b|on\\b|here\\b|there\\b|this\\b|that\\b|why\\b|how\\b|what\\b|when\\b)`
  ).test(t.trim());
};

// The kind of answer a question wants: "why" wants a reason, and "who is" or "what is" wants to be told what it is.
const REASON = /\b(because|so that|that is why|in order|the reason|so (he|she|they|we|you|it))\b/i;
function fits(question, asked, says) {
  const q = String(question).toLowerCase().trim();
  if (/^why\b/.test(q)) return REASON.test(says.join(' '));
  if (/^(how (long|many|old|much)|when)\b/.test(q))
    return /\d(?!\d*:)|\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|thirty|forty|hundred|thousand)\b/i.test(
      says.join(' ').replace(/\([^)]*\d+:\d+[^)]*\)/g, '')
    );
  if (asked.length === 1 || /^(who|what) (is|are|was|were|does|do) (a |an |the )?\w+( \w+)?\W*$/.test(q))
    return asked.some((w) => says.some((x) => defines(w, x)));
  return true;
}

/**
 * Ask the lessons.
 *   { ok: true, reply, lesson }   the lesson says it
 *   { ok: false, near: lesson }   a lesson speaks of it, but not as an answer
 *   { ok: false }                 no lesson does: a question worth a lesson
 * `here` is the lesson the child is in, asked first.
 */
export function askTheLessons(index, question, { here = null } = {}) {
  const asked = [...new Set(terms(question))];
  if (!asked.length) return { ok: false, empty: true };
  const lesson = (row) => ({ lessonId: row.lessonId, courseKey: row.courseKey, title: row.title });
  let quiz = null;
  let text = null;
  let near = null;
  for (const row of index.rows) {
    const mine = row.lessonId === here ? 1.25 : 1;
    if (row.kind === 'quiz') {
      const s = sameQuestion(index, row, asked);
      if (s >= ALIKE && (!quiz || s * mine > quiz.s)) quiz = { row, s: s * mine };
      continue;
    }
    if (!asked.some((w) => row.count.has(w))) continue;
    const r = run(index, row, asked);
    const s = r.near * mine;
    if (r.cover >= ENOUGH && (!near || s > near.s)) near = { row, s };
    if (r.cover >= ENOUGH && fits(question, asked, row.says.slice(r.at, r.to + 1)) && (!text || s > text.s)) text = { row, s, r };
  }
  if (quiz) return { ok: true, reply: quiz.row.says.filter(Boolean).join(' '), lesson: lesson(quiz.row) };
  if (text)
    return {
      ok: true,
      reply: text.row.says.slice(text.r.at, Math.min(text.row.says.length, Math.max(text.r.to, text.r.at + 1) + 1)).join(' '),
      lesson: lesson(text.row),
    };
  return near ? { ok: false, near: lesson(near.row) } : { ok: false };
}
