// where-left-off: which lesson of a course this reader goes on with (DR-2406).
//
// Darrell 2026-12-26: "some way to tell where a user left off so I can start there". Pure: the
// course's lessons in course order, a test for "read", and the reader's own saved places.
import { lessonProgress, isUnfinished } from './lesson-progress.js';

/**
 * @returns {null | { kind: 'continue'|'next'|'start'|'again', index: number, read: number, total: number, percent: number }}
 *   continue: the lesson last open was begun and not read to the end
 *   next:     the first unread lesson after the one last read (then the first unread of all)
 *   start:    nothing read or begun, so lesson one; again: every lesson is read
 */
export function whereLeftOff(lessons, { isRead = () => false, places = [], courseKey = '' } = {}) {
  const list = (Array.isArray(lessons) ? lessons : []).filter((l) => l && l.id);
  const total = list.length;
  if (!total) return null;
  const at = new Map(list.map((l, i) => [l.id, i]));
  const read = list.filter((l) => isRead(l)).length;
  const say = (kind, index, percent = 0) => ({ kind, index, read, total, percent });
  if (read === total) return say('again', 0);
  const mine = (Array.isArray(places) ? places : [])
    .filter((p) => p && at.has(p.lessonId) && (!p.courseKey || !courseKey || p.courseKey === courseKey) && lessonProgress(p))
    .sort((a, b) => (b.at || 0) - (a.at || 0));
  const last = mine[0];
  if (last && !isRead(list[at.get(last.lessonId)])) {
    const progress = lessonProgress(last);
    if (isUnfinished(progress)) return say('continue', at.get(last.lessonId), progress.percent);
  }
  if (!read && !last) return say('start', 0);
  // Read on another device there is no place here, only the record: go on from the furthest read.
  const from = last ? at.get(last.lessonId) : list.reduce((n, l, i) => (isRead(l) ? i : n), -1);
  const after = list.findIndex((l, i) => i > from && !isRead(l));
  return say('next', after >= 0 ? after : list.findIndex((l) => !isRead(l)));
}

export const LEFT_OFF_WORDS = Object.freeze({
  continue: { go: 'Continue', here: 'You left off here' },
  next: { go: 'Next for you', here: 'Next for you' },
  start: { go: 'Start with', here: 'Start here' },
  again: { go: 'Read again from', here: '' },
});
