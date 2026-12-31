// Say it once (DR-2596). Darrell 2026-12-31: "it says the same sentence over and over again... Why are we doing that?"
// Works on sentences: one whose words were already said is left out. The Word is never cut: a sentence that quotes a verse stays, and a
// verse already quoted whole just before is not printed twice.

const SMALL = new Set(
  'the and that this with from they their them then than have has had was were are his her hers she him you your our ours who whom which what when where will would could should must also only one ones not but for all any its into out about being been does did there here more most very just can may might upon unto according emphasizes underscores explains describes highlights importance necessity need needs'.split(
    ' '
  )
);
const stem = (w) => w.replace(/(?:ments?|ations?|ances?|ings?|edly|ed|es|s|ly)$/, '');
const wordsOf = (t) =>
  new Set(
    String(t)
      .toLowerCase()
      .replace(/\([^)]*\d+:\d+[^)]*\)/g, ' ')
      .replace(/[’']s\b/g, '')
      .match(/[a-z]{3,}/g)
      ?.filter((w) => !SMALL.has(w))
      .map(stem) || []
  );
const VERSE_ENDS = /("[^"]*"\s*\([^)]*\d+:\d+[^)]*\)[.;,]?)\s+(?=[A-Z"“])/g;
/** Sentences, with a quotation and its reference kept whole. */
export const sentencesOf = (t) =>
  String(t || '')
    .replace(/\b([A-Z]|Mr|Mrs|Ms|Dr|St|Sr|Jr|vs|No)\.(?=[A-Z]| [A-Z\d])/g, '$1\uE002')
    .replace(VERSE_ENDS, '$1\uE001')
    .split('\uE001')
    .flatMap((run) => run.match(/(?:"[^"]*"|“[^”]*”|\([^)]*\)|[^.!?"“(]|["“(])+[.!?]*["”’)]*/g) || [])
    .map((x) => x.replace(/\uE002/g, '.').trim())
    .filter(Boolean);
const QUOTE = /"[^"]+"\s*\([^)]*\d+:\d+[^)]*\)/;
const AGAIN = 0.62;
/** Pure. Does `b` already say what `a` says? */
export const saysAgain = (a, b) => {
  const w = wordsOf(a);
  return w.size >= 3 && turns(a) === turns(b) && share(w, wordsOf(b)) >= AGAIN && factsOf(a).every((f) => String(b).includes(f));
};
// A number, or a name in the middle of a sentence. One that is not in the other sentence is news.
const factsOf = (x) => [...String(x).matchAll(/\d[\d,.]*\d|\d|(?<=[a-z,;] )[A-Z][\p{L}-]{2,}/gu)].map((m) => m[0]);
// "People care" and "people do not care" share their words and say opposite things.
const turns = (x) => /\b(?:but|not|no|never|nor|without|instead|however|yet|cannot|another|other)\b|n[’']t\b/i.test(x);
const share = (a, b) => [...a].filter((w) => b.has(w)).length / a.size;

/**
 * Pure. The same list of texts, each without the sentences that say again what came before it. `before` is what the reader has already
 * been told. A text with nothing new in it comes back as ''.
 */
export function sayOnce(texts, before = '') {
  const plain = (x) => !QUOTE.test(x);
  const told = sentencesOf(before).filter(plain);
  const verses = new Set();
  return texts.map((text) => {
    let mine = ''; // everything this one text has said in the paragraphs before
    return String(text || '')
      .split(/\n\n+/)
      .map((para) => {
        // Sentences are weighed against the paragraphs before, never against their own: how a paragraph builds is its writer's.
        const kept = sentencesOf(para).filter((x) => {
          const verse = x.match(QUOTE);
          if (!verse) return !told.some((t) => saysAgain(x, t)) && !(mine && saysAgain(x, mine) && wordsOf(x).size >= 4);
          if (verses.has(verse[0]) && x.replace(QUOTE, '').trim().length < 12) return false;
          verses.add(verse[0]);
          return true;
        });
        const said = sentencesOf(para).filter(plain);
        told.push(...said);
        mine = `${mine} ${said.join(' ')}`;
        return kept.join(' ');
      })
      .filter(Boolean)
      .join('\n\n');
  });
}
