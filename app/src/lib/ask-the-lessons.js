// ask-the-lessons: a question answered out of the lessons themselves (DR-2447).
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
    'im dont doesnt isnt cant because should shall may might must being am ask asked question answer lesson bible explain talk happen happened go went come came make made ' +
    'even look looks looking real really actually way ways always never still every again back big little old new good okay ok right first lot lots kind world today day time better best sure someone take give put use word words mr mrs'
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
  ['pain', 'hurt', 'hurts', 'hurting', 'painful', 'suffer', 'suffering', 'suffered', 'affliction', 'afflicted', 'ache'],
  ['brave', 'courage', 'courageous', 'bold', 'boldness'],
  ['jealous', 'jealousy', 'envy', 'envious'],
  ['wise', 'wisdom', 'wiser'],
  ['humble', 'humility', 'lowly', 'meek', 'meekness'],
  ['patience', 'patient', 'patiently', 'longsuffering'],
  ['race', 'racist', 'racism', 'races'],
  ['demon', 'demons', 'devils'],
  ['robot', 'robots', 'ai', 'computer', 'computers', 'machine', 'machines', 'chatbot'],
  ['sick', 'sickness', 'ill', 'illness', 'disease'],
  ['heal', 'healed', 'healing', 'heals'],
  ['truth', 'true', 'truthful', 'honest', 'honesty'],
  ['slave', 'slaves', 'slavery', 'enslaved'],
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

// A child is not given an answer that is only in the grown-up lesson (DR-2562).
const inText = (q, words) => {
  if (!words) return true;
  const all = [...new Set(terms(q.options[q.answer]))];
  return all.length > 0 && all.filter((w) => words.has(w)).length / all.length >= 0.7;
};

/** Every passage and every quiz answer of these lessons at one age, ready to be asked. */
function starter(band) {
  const rows = [];
  const seen = new Map();
  const about = new Map(); // lessonId -> what the lesson is about: each word, weighed by where it stands
  const held = new Map(); // word -> how many lessons speak of it
  const add = (row, words) => {
    row.count = new Map();
    for (const w of words) row.count.set(w, (row.count.get(w) || 0) + 1);
    row.size = words.length;
    for (const w of row.count.keys()) seen.set(w, (seen.get(w) || 0) + 1);
    rows.push(row);
  };
  const lesson = ({ module, courseKey }) => {
    const base = { lessonId: module.id, courseKey, title: module.title };
    const mine = new Map();
    const lean = (words, n) => words.forEach((w) => mine.set(w, (mine.get(w) || 0) + n));
    lean(terms(module.title), 5);
    for (const p of passagesOf(module, band)) {
      lean(terms(p.head), 3);
      lean(terms(p.says.join(' ')), 1);
      add({ ...base, kind: 'text', ...p }, [...terms(p.head), ...terms(p.head), ...terms(p.says.join(' '))]);
    }
    const words = band === 'adult' ? null : new Set(terms((module.levels && module.levels[band]) || ''));
    for (const q of (module.quiz && module.quiz.questions) || []) {
      if (!q.q || !q.options || q.answer == null || !inText(q, words)) continue;
      lean(terms(q.q), 1.5);
      add({ ...base, kind: 'quiz', q: q.q, says: [`${q.options[q.answer]}${/[.!?]$/.test(q.options[q.answer]) ? '' : '.'}`, String(q.explain || '')] }, [
        ...terms(q.q),
        ...terms(q.q),
        ...terms(q.options[q.answer]),
      ]);
    }
    about.set(module.id, mine);
    for (const w of mine.keys()) held.set(w, (held.get(w) || 0) + 1);
  };
  const done = () => ({
    rows,
    about,
    idf: (w) => Math.log(1 + rows.length / (1 + (seen.get(w) || 0))),
    rare: (w) => Math.log(1 + about.size / (1 + (held.get(w) || 0))),
    common: (w) => (held.get(w) || 0) > about.size * 0.3,
  });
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
export const SURE = 0.95;
/** How alike a lesson's own question must be to the one asked before its answer is given. */
export const ALIKE = 0.9;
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

const opening = (q) => (/^\s*(who|what|when|where|why|how)\b\W*(did|do|does|is|are|was|were|will|can)?/i.exec(String(q || '')) || [''])[0].toLowerCase().replace(/[^a-z]+/g, ' ').trim();

/** A question asked in a lesson's own quiz, when it is the same question. */
function sameQuestion(index, row, asked, question) {
  if (!row.qset) row.qset = new Set(terms(row.q));
  // One word in common, or a question that opens another way, is another question ("What did Jesus eat?" is not "What does eating Him mean?").
  const size = (q) => String(q || '').trim().split(/\s+/).length;
  if (asked.length < 2 || opening(question) !== opening(row.q) || Math.abs(size(question) - size(row.q)) > 3) return 0;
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
  if (asked.length === 1 && !/^(who|what|how|why) (is|are|was|were|does|do)\b(?!.*\blike\b)/.test(q)) return false;
  if (asked.length === 1 || /^(who|what) (is|are|was|were|does|do) (a |an |the )?\w+( \w+)?\W*$/.test(q))
    return asked.some((w) => defines(w, says[0]));
  // Anything else is answered by one plain sentence that holds all of what was asked, and not by words that only stand near.
  const has = new Set(terms(says[0]));
  return says[0].split(/\s+/).length <= 25 && asked.every((w) => has.has(w));
}

/** One plain sentence that holds all of what was asked, and says why when it was asked why. It answers wherever it stands. */
/** "What did Jesus eat?" is answered by a sentence where Jesus is the one who ate, and by no other. Any other shape of question passes. */
function sayItWasDone(question, sentence) {
  const m = /^\s*(?:what|where|when|how)\s+did\s+(?:\w+\s+)*?(\w+)\s+(\w{3,})\W*$/i.exec(question);
  if (!m) return true;
  return new RegExp(`\\b${m[1]}\\b(?:\\W+(?!sa(?:id|ys?)|told|taught)\\w+){0,2}\\W+${m[2].slice(0, 3)}`, 'i').test(sentence);
}

function plainly(row, question, asked) {
  if (asked.length < 2) return -1;
  const why = /^\s*why\b/i.test(question);
  if (!row.sets) row.sets = row.says.map((x) => new Set(terms(x)));
  return row.says.findIndex((x, i) => sayItWasDone(question, x) && asked.every((w) => row.sets[i].has(w)) && x.split(/\s+/).length <= 25 && (!why || REASON.test(x)));
}

/** How much a lesson is about a word: 0 when it never says it, near 1 when it is named for it. */
const holds = (index, row, w) => {
  const n = (index.about.get(row.lessonId) || new Map()).get(w) || 0;
  return n / (n + 6);
};
/** A lesson that says a word this much is a lesson about it, and not one that says it in passing. */
export const ABOUT_IT = 0.6;
/** The same, for a word most lessons speak of. */
export const NAMED_FOR_IT = 0.75;

/**
 * Ask the lessons. First, which lesson is about what was asked; then, where in it the words stand together (DR-2561).
 *   { ok: true, reply, lesson }              the lesson says it
 *   { ok: false, near: lesson }              a lesson is about it, but no few words of it answer
 *   { ok: false }                            no lesson is: a question worth a lesson
 * `here` is the lesson the child is in, asked first.
 */
export function askTheLessons(index, question, { here = null } = {}) {
  const asked = [...new Set(terms(question))];
  if (!asked.length) return { ok: false, empty: true };
  const lesson = (row) => ({ lessonId: row.lessonId, courseKey: row.courseKey, title: row.title });
  // The word the question turns on: the one the fewest lessons speak of. A question made only of words that most lessons
  // hold (Jesus, love, people) cannot be told apart by them, and a loose match there gave a child nonsense.
  const spoken = asked.filter((w) => index.rare(w) < Math.log(1 + index.about.size));
  const turn = [...spoken].sort((a, b) => index.rare(b) - index.rare(a))[0];
  let all = 0;
  for (const w of asked) all += index.rare(w);
  // One common word is a question about that word only when it asks who or what it is. "What does God look like?" asks something else.
  const plainAsk = /^\s*(who|what|when|where)('s| is| are| was| were| does| did)?\s+(a |an |the )?\S+(\s+mean)?\s*[?.!]*\s*$/i.test(String(question || ''));
  if (asked.length === 1 && index.common(asked[0]) && !plainAsk) return { ok: false };
  if (asked.every((w) => index.common(w)) && asked.length === 1 && !asked.some((w) => [...index.about.values()].some((m) => (m.get(w) || 0) / ((m.get(w) || 0) + 6) >= NAMED_FOR_IT))) return { ok: false };
  let quiz = null;
  let best = null;
  let plain = null;
  for (const row of index.rows) {
    const mine = row.lessonId === here ? 1.25 : 1;
    if (row.kind === 'quiz') {
      const s = sameQuestion(index, row, asked, question);
      if (s >= ALIKE && (!quiz || s * mine > quiz.s)) quiz = { row, s: s * mine };
      continue;
    }
    if (!turn || !row.count.has(turn)) continue;
    const at = asked.every((w) => index.common(w)) ? -1 : plainly(row, question, asked);
    const known = holds(index, row, turn) * mine;
    if (at >= 0 && (!plain || known > plain.known)) plain = { row, at, known };
    if (holds(index, row, turn) < (index.common(turn) ? NAMED_FOR_IT : ABOUT_IT)) continue;
    let topic = 0;
    let spot = 0;
    for (const w of asked) {
      const v = index.rare(w) / all;
      topic += v * holds(index, row, w);
      const n = row.count.get(w) || 0;
      spot += v * (n / (n + 1.5));
    }
    const r = run(index, row, asked);
    if (!r.cover) continue;
    const says = row.says.slice(r.at, r.to + 1);
    const good = fits(question, asked, says);
    const s = (topic + spot + r.cover * 0.8 + (good ? 0.5 : 0) + (r.at === 0 ? 0.05 : 0)) * mine;
    if (!best || s > best.s) best = { row, s, r, good, topic };
  }
  if (quiz) return { ok: true, reply: quiz.row.says.filter(Boolean).join(' '), lesson: lesson(quiz.row) };
  if (plain) return { ok: true, reply: plain.row.says.slice(plain.at, plain.at + 2).join(' '), lesson: lesson(plain.row) };
  if (!best) return { ok: false };
  const { row, r } = best;
  // A loose match is worse than none: the lesson is opened, and none of its words are handed over as the answer.
  if (best.topic < 0.35) return { ok: false };
  const oneOrOther = /^\s*(is|are|was|were|did|does|do|can)\b.*\bor\b/i.test(question); // it asks which, and a sentence near it does not say which
  if (r.cover < SURE || !best.good || oneOrOther || !sayItWasDone(question, row.says.slice(r.at, r.to + 1).join(' '))) return { ok: false, near: lesson(row) };
  const reply = row.says.slice(r.at, Math.min(row.says.length, Math.max(r.to, r.at + 1) + 1)).join(' ');
  return { ok: true, reply, lesson: lesson(row) };
}
