// =============================================================================
// lesson-sources -- who made what a lesson was built from (DR-2096)
// =============================================================================
// Darrell, 2026-12-19: "I can't have my name on other people's narratives."
// A lesson built from a link he sent in for study is someone else's work. The
// record of that is living-lessons-sources.json: one entry per lesson built
// from a row, either his own words or the sources he sent in, each with the
// title and maker read from the source's own public card. This module only
// reads that record. Nothing here guesses a name: a source with no public
// card is shown as its link and nothing more.
// =============================================================================
import RECORD from './living-lessons-sources.json' with { type: 'json' };

/** The record key of a lesson id: 'll460-understanding-...' -> 'll460'. Pure. */
export const sourceKey = (lessonId) => (/^(ll\d+)-/.exec(String(lessonId || '')) || [])[1] || '';

/** The sources a lesson was built from: [] for his own words or a lesson off the record. Pure. */
export function sourcesOf(lessonId, record = RECORD) {
  const entry = record[sourceKey(lessonId)];
  if (!entry || entry.kind !== 'sent-in') return [];
  return (entry.sources || []).filter((s) => s && /^https:\/\//.test(s.link || ''));
}

/** What to call one source on screen: its title, else where it lives. Pure. */
export function sourceLabel(s) {
  if (s.title) return s.title;
  if (/instagram\.com/.test(s.link)) return 'a reel on Instagram';
  return 'the source';
}

/** A maker's name as it is said aloud: no notes in brackets, no signs. '' for a card that names nobody. Pure. */
export function makerName(maker) {
  const n = String(maker || '')
    .replace(/\s*\(.*$/, '')
    .split(/,| clipping /)[0]
    .replace(/[\u{10000}-\u{1FFFF}]/gu, '')
    .replace(/[^\p{L}\p{M}\p{N}\s.'’&:-]/gu, '')
    .trim();
  return !/\p{L}/u.test(n) ||
    /^(?:An?|Some) [a-z]|instagram|facebook|cable news|^youtube|^unknown|(?:recording|broadcast|creator|account|panel)$/iu.test(
      n.replace(/^A(?=n? [A-Z])/, 'X')
    )
    ? ''
    : n;
}
export const makersOf = (lessonId, record = RECORD) => [
  ...new Set(
    sourcesOf(lessonId, record)
      .map((s) => makerName(s.maker))
      .filter(Boolean)
  ),
];
const both = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

/**
 * Whoever said it is named before anything they said (DR-2596). Darrell 2026-12-31: "her name is only put at the end of the lesson. It
 * should start out and say her name. We give credit where credit is due. She said it. She put it online." It stands after the title, on
 * the screen and read aloud, and is left out where the lesson already opens with the name.
 */
export function withCredit(text, lesson, record = RECORD) {
  if (typeof text !== 'string') return text;
  const names = makersOf(lesson?.id, record);
  if (!names.length) return text;
  const paras = text.split(/\n\n+/);
  const opening = paras.slice(0, 2).join(' ').slice(0, 900);
  if (names.every((n) => opening.includes(n))) return text;
  // The title may run on into the teaching: then the credit goes before it.
  // An opening that answers the title's question (DR-1687) stays first, and the credit is next.
  const at =
    paras.length > 1 && /^THE QUESTION IN THE TITLE\./.test(paras[0])
      ? 1
      : paras.length > 1 && paras[0].length < 320 && /[.!?:]$/.test(paras[0].trim()) && !/["“]/.test(paras[0])
        ? 1
        : 0;
  paras.splice(at, 0, `WHO WE HEARD. This came from ${both(names)}, who put it online. This lesson weighs it by the Word.`);
  return paras.join('\n\n');
}
