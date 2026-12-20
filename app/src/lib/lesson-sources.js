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
import RECORD from './living-lessons-sources.json';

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
