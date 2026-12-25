// =============================================================================
// Lesson place -- the lesson screen keeps the SAME place as the classic page (DR-1677)
// =============================================================================
// Darrell 2026-11-26: "I just ended on chapter 6 and I can't go back to chapter
// 6 in that exact same lesson, even though while in the lesson it showed me that
// I ended at chapter 6 out of 12 chapters." The new lesson screen kept its own
// paragraph number on the device, beside the per-lesson place record every other
// Learn surface has read and written since DR-0631 (lib/learn-resume.js: one
// place per lesson, down to the sentence, matched by fingerprint so it survives
// re-pacing). Two records disagreed about the same reading.
//
// Now Read writes the sentence that opens the paragraph you are in to that same
// record, and opening Read lands on the paragraph holding the saved sentence --
// whichever view saved it. Nothing new is stored: keys and a sentence hash only,
// this device only, exactly DR-0631's bright line.
// =============================================================================
import { PART_ID } from '../../lib/lesson-people.js'; // a part's place is not the lesson's place
import { getPlaceFor, recordPlace, sentenceKeyOf, findSentence } from '../../lib/learn-resume.js';

/** The course this lesson's place lives under: the record's, or the lesson's own saved place. */
function courseFor(lessonId, courseKey) {
  if (courseKey) return courseKey;
  const own = getPlaceFor(null, lessonId);
  return own ? own.courseKey : '';
}

/**
 * The Read paragraph that holds the saved sentence, or -1 when there is no place,
 * the reading is finished, or the sentence is not in this rendering (never a guess).
 */
export function placeParagraph({ lessonId, courseKey, segments, segPara }) {
  if (!lessonId || !segments || !segments.length) return -1;
  const place = getPlaceFor(courseKey || null, lessonId) || (courseKey ? getPlaceFor(null, lessonId) : null);
  if (!place || place.done === true || !place.sentenceKey) return -1;
  const { index } = findSentence(segments, place);
  if (index < 0) return -1;
  const p = segPara[index];
  return Number.isFinite(p) ? p : -1;
}

/** Record the reader at sentence `sentence` (the one opening their paragraph) in the shared place. */
export function recordReadPlace({ lessonId, courseKey, segments, sentence }) {
  const course = courseFor(lessonId, courseKey);
  if (!lessonId || PART_ID.test(lessonId) || !course || !segments || !(sentence >= 0) || sentence >= segments.length) return;
  // A finished reading is not moved by a scroll: a move would start a new reading and clear
  // the finish just credited (DR-1386). The same guard as ChurchLearn's eye-scroll writer.
  const own = getPlaceFor(course, lessonId);
  if (own && own.done) return;
  recordPlace({ courseKey: course, lessonId, sentence, sentenceKey: sentenceKeyOf(segments[sentence]) });
}

/**
 * The sentence the shared place holds in THIS rendering, or -1 (no place, a finished
 * reading, or a sentence this version does not carry). The voice starts here (DR-1808).
 */
export function placeSentence({ lessonId, courseKey, segments }) {
  if (!lessonId || !segments || !segments.length) return -1;
  const place = getPlaceFor(courseKey || null, lessonId) || (courseKey ? getPlaceFor(null, lessonId) : null);
  if (!place || place.done === true || !place.sentenceKey) return -1;
  return findSentence(segments, place).index;
}

/** The version (child..senior) the reader last had open for this lesson, or ''. */
export function placeVersion(lessonId, courseKey) {
  const place = lessonId ? getPlaceFor(courseKey || null, lessonId) || (courseKey ? getPlaceFor(null, lessonId) : null) : null;
  return place && typeof place.version === 'string' ? place.version : '';
}
