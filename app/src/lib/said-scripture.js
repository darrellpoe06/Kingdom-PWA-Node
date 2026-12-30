// The scripture somebody just said, out of plain speech (DR-2545).
//
// Darrell 2026-12-30: "have something listening, so if they say a scripture it'll automatically start populating what they believe the
// person's saying... turn that on and off as we see fit, and tune it." Rules, not a model: "first John chapter four verse eighteen",
// "Psalm one nineteen, verse one oh five", "turn with me to Matthew five seventeen through nineteen", "verse twenty".
// A verse the Bible does not have is never offered.
import { BIBLE_INDEX, bookMeta, chapterCount, verseCount } from './bible-kjv.js';

const UNITS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = { twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const NTH = { first: 1, second: 2, third: 3, '1st': 1, '2nd': 2, '3rd': 3, i: 1, ii: 2, iii: 3 };
/** How people say it, and how a machine mishears it. Add to this when one is missed: it is the whole of the tuning. */
export const HEARD_AS = Object.freeze({
  psalm: 'psalms',
  psalter: 'psalms',
  songs: 'psalms',
  proverb: 'proverbs',
  revelations: 'revelation',
  'song of songs': 'song of solomon',
  'songs of solomon': 'song of solomon',
  act: 'acts',
  roman: 'romans',
  hebrew: 'hebrews',
  galatian: 'galatians',
  ephesian: 'ephesians',
  philippian: 'philippians',
  philippines: 'philippians',
  colossian: 'colossians',
  corinthian: 'corinthians',
  thessalonian: 'thessalonians',
  mathew: 'matthew',
  matthews: 'matthew',
  marks: 'mark',
  lukes: 'luke',
  johns: 'john',
  jon: 'john',
  jobe: 'job',
  habakuk: 'habakkuk',
  malakai: 'malachi',
  'phil lemon': 'philemon',
  collisions: 'colossians',
  'a facian': 'ephesians',
  efficiens: 'ephesians',
});

/** Number words to numbers, "one nineteen" to 1 19, so that what follows can weigh them. Pure. */
export function numbersOf(words) {
  const out = [];
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    if (/^\d+$/.test(w)) out.push(Number(w));
    else if (/^\d+:\d+$/.test(w)) {
      const [c, v] = w.split(':').map(Number);
      out.push(c, ':', v);
    } else if (/^\d+:\d+-\d+$/.test(w)) {
      const [c, a, b] = w.split(/[:-]/).map(Number);
      out.push(c, a, 'to', b);
    } else if (/^\d+-\d+$/.test(w)) {
      const [a, b] = w.split('-').map(Number);
      out.push(a, 'to', b);
    } else if (TENS[w]) {
      const u = UNITS.indexOf(words[i + 1]);
      if (u > 0 && u < 10) {
        out.push(TENS[w] + u);
        i += 1;
      } else out.push(TENS[w]);
    } else if (w === 'oh' && UNITS.indexOf(words[i + 1]) > 0) out.push('oh');
    else if (UNITS.includes(w)) out.push(UNITS.indexOf(w));
    else if (w === 'hundred') out.push('hundred');
    else out.push(w);
  }
  // "one hundred (and) nineteen" and "one oh five"
  const done = [];
  for (let i = 0; i < out.length; i += 1) {
    const [a, b, c, d] = [out[i], out[i + 1], out[i + 2], out[i + 3]];
    if (typeof a === 'number' && a < 10 && b === 'hundred') {
      const rest = typeof c === 'number' && c < 100 ? [c, 2] : c === 'and' && typeof d === 'number' && d < 100 ? [d, 3] : [0, 1];
      done.push(a * 100 + rest[0]);
      i += rest[1];
    } else if (typeof a === 'number' && a < 10 && b === 'oh' && typeof c === 'number') {
      done.push(a * 100 + c);
      i += 2;
    } else done.push(a);
  }
  return done;
}

const NAMES = [...new Set([...BIBLE_INDEX.flatMap((b) => [b.name.toLowerCase(), b.name.toLowerCase().replace(/^\d /, '')]), ...Object.keys(HEARD_AS)])].sort(
  (a, b) => b.length - a.length
);
const clean = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/(\d)\s*:\s*(\d)/g, '$1:$2')
    .replace(/[^a-z0-9:\- ]+/g, ' ')
    .replace(/([a-z])-([a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();

/** Where a chapter and verse are named in what follows a book. Pure. */
function placeIn(book, tokens) {
  const max = chapterCount(book);
  let t = tokens.slice(0, 14).filter((x) => !['the', 'and', 'at', 'of', 'in', 'starting', 'beginning', 'reading', 'from', 'number', ':'].includes(x));
  const one = max === 1;
  if (t[0] === 'chapter') t = t.slice(1);
  let chapter = t[0];
  if (typeof chapter !== 'number') return one && /^verses?$/.test(t[0]) && typeof t[1] === 'number' ? verseIn(book, 1, t.slice(1)) : null;
  t = t.slice(1);
  if (one && !(typeof t[0] === 'number' || /^verses?$/.test(t[0]))) return verseIn(book, 1, [chapter, ...t]); // "Jude six"
  // "Psalm one nineteen": a chapter said in two pieces.
  if (chapter < 10 && typeof t[0] === 'number' && t[0] >= 10 && chapter * 100 + t[0] <= max && (/^verses?$/.test(t[1]) || typeof t[1] === 'number')) {
    chapter = chapter * 100 + t[0];
    t = t.slice(1);
  }
  if (!(chapter >= 1 && chapter <= max)) return null;
  if (/^verses?$/.test(t[0])) t = t.slice(1);
  if (typeof t[0] !== 'number') return { book, chapter, from: 1, to: verseCount(book, chapter), whole: true };
  return verseIn(book, chapter, t);
}
function verseIn(book, chapter, t) {
  const last = verseCount(book, chapter);
  const from = t[0];
  if (!(from >= 1 && from <= last)) return null;
  // "verses eight and nine": the word "and" is already gone, and the next verse is the next verse.
  if (t[1] === from + 1 && from < last) return { book, chapter, from, to: t[1] };
  const more = ['to', 'through', 'thru', 'till', 'until', '-'].includes(t[1]) ? (/^verses?$/.test(t[2]) ? t[3] : t[2]) : null;
  return { book, chapter, from, to: typeof more === 'number' && more > from && more <= last ? more : from };
}

/** Every scripture said, in order. `last` is the one before, so "verse twenty" means that chapter. Pure. */
export function saidScriptures(speech, last = null) {
  const words = clean(speech).split(' ').filter(Boolean);
  const found = [];
  let now = last;
  for (let i = 0; i < words.length; i += 1) {
    const nth =
      NTH[words[i]] ||
      (/^[123]$/.test(words[i]) ? Number(words[i]) : UNITS.indexOf(words[i]) >= 1 && UNITS.indexOf(words[i]) <= 3 ? UNITS.indexOf(words[i]) : 0);
    const at = nth && words[i + 1] ? i + 1 : i;
    const rest = words.slice(at).join(' ');
    const name = NAMES.find((n) => rest === n || rest.startsWith(`${n} `));
    if (name) {
      const plain = HEARD_AS[name] || name;
      const numbered = bookMeta(`${nth || 1} ${plain}`);
      const book = nth ? numbered : bookMeta(plain) || null;
      const size = name.split(' ').length;
      const place = book && placeIn(book.name, numbersOf(words.slice(at + size, at + size + 16)));
      if (place) {
        found.push(place);
        now = place;
        i = at + size;
        continue;
      }
    }
    if (now && /^verses?$/.test(words[i])) {
      const place = verseIn(now.book, now.chapter, numbersOf(words.slice(i + 1, i + 8)));
      if (place && !(found.at(-1)?.book === place.book && found.at(-1)?.from === place.from)) {
        found.push(place);
        now = place;
      }
    }
  }
  return found;
}
