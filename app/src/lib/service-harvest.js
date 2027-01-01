// =============================================================================
// service-harvest — everything one service gave, and the second it was said
// =============================================================================
// Darrell 2027-01-01: "We have all of the videos, we have everything... create
// some workflow that has nothing to do with anybody else... inside of our own
// space."
//
// The words of each service are already in our own database, with the second each
// line was said (DR-1045). This reads them once, by plain rules, on our own
// machine: no AI, nothing outside. Every moment is words that were really said,
// so each can be heard where it was said. What a service did not have is said to
// be not there, never left as owed.
//
// Pure. The same file runs on the house server (infra/nas-harvest) and in tests.
// =============================================================================
import { STRONG_CUES } from './call-to-give.js';
import { extractSermonPoints, sayPoint } from './sermon-points.js';
import { saidScriptures } from './said-scripture.js';
import { extractDiscernment, extractLessons, extractTestimony, extractTrivia, WORLD_ISSUE_TOPICS } from './transcript-harvest.js';

/** When the rules below get better, this goes up and every service is read again by itself. */
export const RULES = 1;

const tidy = (s) =>
  String(s || '')
    .replace(/&gt;|>>/g, ' ')
    .replace(/(\d):es\b/gi, '$1 verses') // a caption writes "chapter four verses" as "4:es"
    .replace(/\s+/g, ' ')
    .trim();
const bare = (s) =>
  tidy(s)
    .replace(/[[(][^\])]*[\])]/g, ' ')
    .replace(/[♪♫]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** The service as one run of words, and the second any place in it was said (null where the captions kept no times). */
export function oneRun({ segments, text }) {
  const lines = (Array.isArray(segments) ? segments : []).filter((s) => Array.isArray(s) && Number.isFinite(Number(s[0])));
  if (!lines.length) return { words: bare(text), at: () => null, lines: [] };
  const starts = [];
  let words = '';
  for (const [sec, line] of lines) {
    const w = bare(line);
    if (!w) continue;
    if (words) words += ' ';
    starts.push([words.length, Number(sec)]);
    words += w;
  }
  const at = (i) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid][0] <= i) lo = mid;
      else hi = mid - 1;
    }
    return starts.length ? Math.floor(starts[lo][1]) : null;
  };
  return { words, at, lines: lines.map(([s, w]) => [Number(s), tidy(w)]) };
}

/** Singing and music: stretches the captions mark as music, told apart from a tag in the middle of a sentence. */
export function musicIn(lines) {
  const marked = lines.filter(([, w]) => /\[\s*(music|singing|song|choir)[^\]]*\]|[♪♫]/i.test(w)).map(([s]) => s);
  const out = [];
  for (const s of marked) {
    const on = out.at(-1);
    if (on && s - on.to <= 45) {
      on.to = s;
      on.n += 1;
    } else out.push({ from: s, to: s, n: 1 });
  }
  return out.filter((x) => x.to - x.from >= 60 && x.n >= 4);
}

const refWords = (p) => `${p.book} ${p.chapter}${p.whole ? '' : `:${p.from}${p.to > p.from ? `-${p.to}` : ''}`}`;
// A whole chapter named by a word people also say every day is not taken for Scripture: "mark 10", "acts 2", "songs 3".
const EVERYDAY = /^(Mark|Acts|Numbers|Judges|Job|Psalms|James|John)$/;
function scripturesIn({ words, lines }) {
  const found = [];
  const add = (p, sec, said) => {
    if (p.whole && EVERYDAY.test(p.book) && !/chapter|book of/i.test(said)) return;
    const ref = refWords(p);
    const before = found.findLast((f) => f.ref === ref || (f.book === p.book && f.chapter === p.chapter && (p.whole || f.whole)));
    // "verse one, and we'll read through verse three": one reading, not two.
    const open = found.at(-1);
    if (
      open &&
      open.book === p.book &&
      open.chapter === p.chapter &&
      !open.whole &&
      !p.whole &&
      p.from > open.to &&
      /\b(?:through|thru|to|until)(?: \w+)? verses?\b/i.test(said) &&
      (sec === null || sec - open.at <= 20)
    ) {
      open.to = p.to;
      open.ref = refWords(open);
      return;
    }
    const inside = found.some(
      (f) => f.book === p.book && f.chapter === p.chapter && !f.whole && !p.whole && f.from <= p.from && f.to >= p.to && (sec === null || sec - f.at <= 900)
    );
    if (inside) return;
    if (before && (sec === null || sec - before.at <= 240)) {
      if (before.whole && !p.whole) Object.assign(before, p, { ref }); // "Luke 5", then the verse
      return;
    }
    if (found.some((f) => f.ref === ref) && sec === null) return;
    found.push({ ...p, ref, at: sec });
  };
  let last = null;
  if (!lines.length) {
    for (const said of words.match(/(?:\S+\s*){1,60}/g) || []) for (const p of saidScriptures(said, last)) add((last = p), null, said);
    return found;
  }
  // Six lines at a time, three further each time, so one said across two lines is heard; then the very line it begins on.
  const text = (from, to) =>
    bare(
      lines
        .slice(from, to)
        .map((l) => l[1])
        .join(' ')
    );
  for (let i = 0; i < lines.length; i += 3) {
    const said = text(i, i + 6);
    for (const p of saidScriptures(said, last)) {
      last = p;
      let from = i;
      while (from < i + 5 && saidScriptures(text(from + 1, i + 6)).some((x) => refWords(x) === refWords(p))) from += 1;
      add(p, Math.floor((lines[from] || lines[i])[0]), said);
    }
  }
  return found;
}

// Kept worth reading: a whole thought, and not the housekeeping of a live service.
const long = (n) => (w) => w.split(' ').length >= n;
const HOUSEKEEPING =
  /\b(you know what i mean|what i'?m saying|see what|is (?:that|the|this) mi(?:c|ke)|hear me|ready for this|hand clap|right\?$|okay\?$|huh\?$|stand(?: up)? with me|turn to your neighbor|you know what\?)/i;
const STUMBLE = /\b(\w+ \w+) \1\b|\b(\w+) \2 \2\b/i; // "if I don't know you if I don't know you"
const worth = (n) => (w) => long(n)(w) && !HOUSEKEEPING.test(w) && !STUMBLE.test(w);
const UNFINISHED = /(?:^|\s)(?:but|and|or|to|of|in|the|a|is|said in|with|for)[,.]?$/i; // a point cut off in the middle
const clip = (s, n = 260) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n))}…`);

/** Everything this service gave. `moments`: [{ k, at, w, ref?, to? }] in the order it happened. Empty words give nothing. */
export function harvestService({ segments = null, text = '' } = {}) {
  const run = oneRun({ segments, text });
  const { words, at, lines } = run;
  if (words.length < 200) return { rules: RULES, moments: [], points: [], timed: false };
  const moments = [];
  let from = 0;
  const where = (w) => {
    const i = words.indexOf(w, 0);
    return i < 0 ? null : at(i);
  };
  const say = (k, list) => list.forEach((w) => moments.push({ k, at: where(w), w: clip(w) }));
  const heard = extractSermonPoints(words).filter((p) => !UNFINISHED.test(p.text.trim()));
  const points = (heard.length > 1 ? heard : []).map((p, n) => {
    const i = words.toLowerCase().indexOf(p.text.toLowerCase().slice(0, 40), from);
    if (i >= 0) from = i;
    return { n: n + 1, text: sayPoint(p.text), scriptures: p.scriptures, at: i >= 0 ? at(i) : null };
  });
  points.forEach((p) => moments.push({ k: 'point', at: p.at, w: p.text, n: p.n }));
  for (const s of scripturesIn(run)) moments.push({ k: 'scripture', at: s.at, w: s.ref, ref: s.ref });
  say(
    'lesson',
    extractLessons(words, 40)
      .filter((w) => worth(9)(w) && !saidScriptures(w).some((p) => !p.whole))
      .slice(0, 20)
  );
  say('story', extractTestimony(words, 40).filter(worth(10)).slice(0, 20));
  say('question', extractTrivia(words, 60).filter(worth(7)).slice(0, 20));
  for (const t of extractDiscernment(words)) {
    const first = new RegExp(WORLD_ISSUE_TOPICS.find((x) => x.key === t.key).re.source, 'i').exec(words);
    moments.push({ k: 'topic', at: first ? at(first.index) : null, w: t.label, n: t.count });
  }
  for (const m of musicIn(lines)) moments.push({ k: 'song', at: Math.floor(m.from), to: Math.floor(m.to), w: 'Music' });
  const low = words.toLowerCase();
  const gives = STRONG_CUES.map((c) => low.indexOf(c)).filter((i) => i >= 0);
  if (gives.length) {
    const i = Math.min(...gives);
    moments.push({ k: 'give', at: at(i), w: clip(words.slice(Math.max(0, words.lastIndexOf('. ', i) + 1), i + 200).trim(), 200) });
  }
  moments.sort((a, b) => (a.at ?? 1e9) - (b.at ?? 1e9));
  return { rules: RULES, moments, points, timed: lines.length > 0 };
}

const TYPE_OF = Object.freeze({ scripture: 'scripture', song: 'songs', lesson: 'lessons', topic: 'discernment', story: 'testimony', question: 'trivia' });
/** Pure. What the ledger keeps for this service. A kind it did not have is settled as not there; a song with no name yet is still to be named. */
export function ledgerOf(found, { songs = 0, at = new Date().toISOString() } = {}) {
  const count = (k) => found.moments.filter((m) => m.k === k).length;
  const done = (n, more = {}) => ({
    status: n ? 'complete' : 'na',
    count: n,
    harvested_at: at,
    evidenced: true,
    rules: found.rules,
    ...(n ? {} : { note: 'None in this service.' }),
    ...more,
  });
  const out = { transcript: done(1), sermon: done(1), events: done(1) };
  for (const [k, type] of Object.entries(TYPE_OF)) out[type] = done(count(k));
  if (found.points.length) out.lessons = done(count('lesson') + found.points.length, { points: found.points });
  if (count('song') || songs)
    out.songs = { ...done(songs || count('song')), status: songs ? 'complete' : 'partial', ...(songs ? {} : { note: 'Heard, and not named yet.' }) };
  return out;
}
