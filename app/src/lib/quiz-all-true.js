// Half the questions after a lesson have no false choice in them (DR-2659).
//
// Darrell 2027-01-01: "I like these kind of lessons where all the answers are really true, but one is the most true ... it actually
// reinforces all the truth in everything. You're not trying to get 'I gotcha' ... I think you need both." And: "I don't want to be
// confusing either." So every choice is a verse the lesson itself teaches, word for word, the page says plainly that all of them are true,
// and when it is answered the other verses are said again with what each of them does show. Nothing is written here: the point and its
// verse are the lesson's own pair, from what it says a person will learn.

/** Said above each of these, so nobody hunts for a false one. */
export const ALL_TRUE = 'All of these are true. Pick the one that answers this question.';
/** And above the ones that only ask where a verse is: the Word also writes down what its enemies said. */
export const ALL_THE_WORD = 'All of these are in the Word. Pick the one from this place.';
/** How many questions a grown-up is asked at one sitting, and how many of each level's are this kind: about half, and fewer for a child. */
export const ASKED = 10;
export const HOW_MANY = { little: 0, child: 2, youth: 3, teen: 4, senior: 4, adult: 5 };

const PAIR = /^(.{12,200}?)\s*(?:[:;,.(]|--|[—-])*\s*["“]([^"“”]{12,300})["”]\s*\(([1-3]? ?[A-Z][A-Za-z ]+\d+:\d+(?:-\d+)?)\)[.\s]*$/;
const VERSE = /["“]([^"“”]{24,260})["”]\s*\(([1-3]? ?[A-Z][A-Za-z ]+\d+:\d+(?:-\d+)?)\)/g;

// What a verse is set beside, and does not itself show: a cable, a price, what this lesson asks.
const WORLDLY =
  /\b(?:darrell|this lesson|the lesson|video|speaker|bishop|network|cable|computers?|phones?|software|code|data|apps?|AI|machines?|interest rate|percent|dollars?|stocks?|shares|mortgage|century|history|historical|study|studies|researchers?|scientists?|brain|documented|record(?:ed|s)?|law in|supreme court|america|american)\b/i;
/** "You learn what fulfils the law" is asked as "Which one shows what fulfils the law?" '' when it does not turn into a plain question. */
export function askedAs(point) {
  const p = point.trim().replace(/[\s:;,.–—-]+$/, '');
  if (WORLDLY.test(p) || /\d+:\d+|practice for the week|,? because$|["“”]/i.test(p)) return '';
  let m = /^You (?:learn|see),? (what|why|how|where|who|whose|whom|which|when) (.+)$/.exec(p);
  if (m) return `Which one shows ${m[1]} ${m[2]}?`;
  m = /^You learn that (.+)$/.exec(p);
  if (m) return `Which one tells us that ${m[1]}?`;
  m = /^You learn to (.+)$/.exec(p);
  if (m) return `Which one teaches us to ${m[1]}?`;
  m = /^You learn ((?:the|His|Yahweh[’']s|Jesus[’']) .+)$/.exec(p);
  if (m) return `Which one gives us ${m[1]}?`;
  m = /^You leave with ((?:a|an|the|His) .+)$/.exec(p);
  return m ? `Which one gives you ${m[1]}?` : '';
}

const place = (s, n) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % n;
const setDown = (q, right, others, explain, label = ALL_TRUE) => {
  const answer = place(q, others.length + 1);
  const options = [...others];
  options.splice(answer, 0, right);
  return { q, options, answer, explain, allTrue: label };
};
const near = (all, i) => [...all.slice(i + 1), ...all.slice(0, i)].slice(0, 2);

// What a liar said is written in the Word, and is never set down under "all of these are true".
const A_LIE =
  /surely die|hath god said|if thou be the son of god|all these (?:things|power) will i give|eat, drink, and be merry|our own arm|who is the lord, that/i;
const weighs = (s) =>
  [
    ...new Set(
      (
        String(s)
          .toLowerCase()
          .match(/[a-z]{4,}/g) || []
      ).map((w) => w.replace(/(?:eth|est|ing|ed|es|s)$/, ''))
    ),
  ].filter((w) => !/^(?:that|this|with|from|they|them|their|have|hath|what|when|were|shall|unto|into|your|his|will|which|who)$/.test(w));
const heard = (answer, verse) => {
  const a = weighs(answer);
  const v = new Set(weighs(verse));
  return a.length ? a.filter((w) => v.has(w)).length / a.length : 0;
};
/** A question written for the lesson whose explanation quotes its verse: asked again with the verses themselves to choose from. */
function fromExplained(usual, has) {
  const found = [];
  usual.forEach((q, at) => {
    const m = /["“]([^"“”]{24,240})["”]\s*\(([1-3]? ?[A-Z][A-Za-z ]+\d+:\d+(?:-\d+)?)\)/.exec(q.explain || '');
    if (!m || q.fromLevel || A_LIE.test(m[1]) || /\d:\d|\b(?:not|never|except|lie|false|claim|which of these|finish)\b/i.test(q.q) || !/\?$/.test(q.q.trim()))
      return;
    // The verse must say the answer itself, and not only stand near it.
    if (WORLDLY.test(q.q) || heard(q.options[q.answer], m[1]) < 0.4) return;
    if (!/^(?:what|why|how|where|who|whom|whose|when)\b/i.test(q.q) || !has(m[1], '') || found.some((f) => f.ref === m[2] || f.said === m[1])) return;
    found.push({ at, q: q.q, said: m[1], ref: m[2] });
  });
  return found;
}
/** The questions of this kind a lesson has in it. `has(verse, point)` says whether this level's own words hold it. Pure. */
export function trueQuestions(module, most, has = () => true, usual = []) {
  const pairs = [];
  for (const b of (module && module.benefits) || []) {
    const m = PAIR.exec(String(b));
    const q = m && askedAs(m[1]);
    if (q && !A_LIE.test(m[2]) && !pairs.some((p) => p.ref === m[3] || p.said === m[2])) pairs.push({ q, said: m[2], ref: m[3], point: m[1] });
  }
  const held = pairs.filter((p) => has(p.said, p.point));
  const out = [];
  if (held.length >= 3)
    held.forEach((p, i) => {
      const others = near(held, i);
      const also = others.map((o) => `${o.ref} answers “${o.q}”`).join(' ');
      out.push(
        setDown(
          p.q,
          `"${p.said}" (${p.ref})`,
          others.map((o) => `"${o.said}" (${o.ref})`),
          `"${p.said}" (${p.ref}). The others are just as true: ${also}`
        )
      );
    });
  // A lesson with too few of those: its own questions, answered by the verse itself.
  const told = fromExplained(usual, has).filter((f) => !held.some((p) => p.ref === f.ref));
  if (told.length >= 3)
    for (let i = told.length - 1; i >= 0 && out.length < most; i -= 1) {
      const f = told[i];
      const others = near(told, i);
      const also = others.map((o) => `${o.ref} answers “${o.q}”`).join(' ');
      out.push({
        ...setDown(
          `Which verse answers this? ${f.q}`,
          `"${f.said}" (${f.ref})`,
          others.map((o) => `"${o.said}" (${o.ref})`),
          `"${f.said}" (${f.ref}). The others are just as true: ${also}`
        ),
        from: f.at,
      });
    }
  // And then which of its verses is which, three at the most.
  const verses = [];
  for (const [, said, ref] of String((module && (module.text || module.lesson)) || '').matchAll(VERSE))
    if (!verses.some((v) => v.ref === ref || v.said === said) && has(said, '')) verses.push({ said, ref: ref.trim() });
  if (verses.length >= 3) {
    const step = Math.max(1, Math.floor(verses.length / most));
    for (let i = 0, n = 0; i < verses.length && n < 3 && out.length < most; i += step) {
      const v = verses[i];
      if (held.some((p) => p.ref === v.ref)) continue;
      n += 1;
      const others = near(verses, i);
      out.push(
        setDown(
          `Which one is ${v.ref}?`,
          v.said,
          others.map((o) => o.said),
          `"${v.said}" (${v.ref}). The others are just as true: ${others.map((o) => `"${o.said}" (${o.ref})`).join(' ')}`,
          ALL_THE_WORD
        )
      );
    }
  }
  return out.slice(0, most);
}

/** The usual kind and this kind, turn about, beginning with the usual. Pure. */
export function turnAbout(usual, allTrue) {
  const out = [];
  const gap = Math.max(1, Math.floor(usual.length / Math.max(1, allTrue.length)));
  let t = 0;
  usual.forEach((q, i) => {
    out.push(q);
    if ((i + 1) % gap === 0 && t < allTrue.length) out.push(allTrue[t++]);
  });
  return [...out, ...allTrue.slice(t)];
}

/** A grown-up's sittings: ten at a time, half of each kind. What does not fit the first is asked at the next, so none is lost. Pure. */
export function sittings(usual, allTrue) {
  const room = Math.max(1, ASKED - allTrue.length);
  const many = Math.max(1, Math.ceil(usual.length / room));
  return Array.from({ length: many }, (_, k) => {
    const part = usual.slice(k * room, (k + 1) * room);
    const full = part.length < room && many > 1 ? [...part, ...usual.slice(0, room - part.length)] : part;
    return turnAbout(full, allTrue);
  });
}
