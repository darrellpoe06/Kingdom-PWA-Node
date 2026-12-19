// =============================================================================
// lesson-repetition — does a lesson say the same thing over and over?
// =============================================================================
// Darrell 2026-12-19, reading L459 on his phone: "Also are we still repeating
// the same thing or phrase or points multiple times inside the same lessons?!"
//
// Measured that day on main: 56 of the 59 Living Lessons written on the NAS by
// the house's own model repeated themselves (L453 quoted one verse 16 times in
// one field; L459 leaned on Isaiah 45:17 nineteen times), while 1 of the 127
// lessons built through the lesson train did. No gate looked inside a single
// band for repetition, so nothing could say no. This is that measure (DR-2084).
//
// Two plain rules, per field (the adult lesson and each age band, read alone):
//   1. one verse is quoted at most QUOTE_CEILING times (the outline names it,
//      the teaching works it; a third quotation is the same point again);
//   2. no sentence of SENTENCE_MIN_WORDS or more words, outside quotation
//      marks, appears twice.
// Quoted Scripture is compared as written, so the rule counts the verse, not
// the words around it.
export const QUOTE_CEILING = 2;
export const SENTENCE_MIN_WORDS = 8;
export const FIELDS = ['lesson', 'child', 'youth', 'teen', 'senior'];

const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Measure one text: the most-quoted verse and every repeated sentence. */
export function measureRepetition(text) {
  const src = String(text || '');
  const quotes = new Map();
  for (const m of src.matchAll(/"([^"]{25,})"/g)) {
    const k = norm(m[1]);
    quotes.set(k, (quotes.get(k) || 0) + 1);
  }
  let verseMax = 0;
  let verse = '';
  for (const [k, n] of quotes) if (n > verseMax) [verseMax, verse] = [n, k];
  const seen = new Map();
  for (const s of src.replace(/"[^"]*"/g, ' ').split(/(?<=[.!?])\s+|\n+/)) {
    const k = norm(s);
    if (k.split(' ').length >= SENTENCE_MIN_WORDS) seen.set(k, (seen.get(k) || 0) + 1);
  }
  const repeated = [...seen].filter(([, n]) => n > 1);
  const sentenceRepeats = repeated.reduce((a, [, n]) => a + n - 1, 0);
  return { verseMax, verse, sentenceRepeats, repeated: repeated.map(([k]) => k) };
}

/** Measure a whole lesson: the worst field on each rule. */
export function measureLessonRepetition(lesson) {
  const out = { verseMax: 0, sentenceRepeats: 0, where: {} };
  for (const f of FIELDS) {
    const text = f === 'lesson' ? lesson?.lesson : lesson?.levels?.[f];
    if (!text) continue;
    const m = measureRepetition(text);
    if (m.verseMax > out.verseMax) [out.verseMax, out.where.verse] = [m.verseMax, `${f}: ${m.verse.slice(0, 80)}`];
    if (m.sentenceRepeats > out.sentenceRepeats)
      [out.sentenceRepeats, out.where.sentence] = [m.sentenceRepeats, `${f}: ${m.repeated[0].slice(0, 80)}`];
  }
  return out;
}

export const isOverCeiling = (m) => m.verseMax > QUOTE_CEILING || m.sentenceRepeats > 0;
