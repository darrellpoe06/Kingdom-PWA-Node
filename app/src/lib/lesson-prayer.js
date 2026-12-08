// =============================================================================
// lesson-prayer -- every lesson ends in prayer, in Jesus' Name
// =============================================================================
// Darrell 2026-12-07: "All lessons should have a prayer in the end... make
// sense? In Jesus Name", then "In context prayer based on the lessons... make
// sense?", then "Build the prayer at the end of every lesson".
//
// MEASURED before this: no lesson carried a prayer. The builder's shape has a
// closing (`lesson_close`) and no prayer field, and nothing on the lesson
// screen prayed. All 1,082 mounted lessons carry a title and an anchor
// reference (read from learnInventory the same day), so a prayer in the
// lesson's own context can be made for every one of them today.
//
// TWO SOURCES, ONE RULE.
//   1. A lesson that carries its own `prayer` (written with the lesson; the
//      NAS builder asks every writer for one from now on) prays that prayer.
//      It may be one string, or one per reading level.
//   2. A lesson without one prays the house's prayer, made from the lesson's
//      own title and its first anchor reference. It quotes no verse: it names
//      the reference the lesson already stands on and asks to keep it.
// Either way the prayer is addressed to Yahweh and closes in Jesus' Name. A
// written prayer that forgot its close is given it, never shown without it.
//
// PURE. No React, no network. The reading every mode shows and speaks
// (readingTextFor) ends with this, so it is on the screen and in the voice.
// =============================================================================

export const PRAYER_CLOSE = 'In Jesus’ Name, Amen.';
export const PRAYER_LEAD = 'Let us pray.';
const CLOSES = /in\s+(the\s+name\s+of\s+jesus|jesus[’']?s?\s+name)[^.!]*[.!]?\s*amen[.!]?\s*$/i;
const YOUNG = ['child', 'youth'];

const own = (v) => (typeof v === 'string' && v.trim() ? v.trim() : '');

/** The first reference a lesson's anchor names ("2 Samuel 11:14"), or ''. */
export function firstAnchorRef(lesson) {
  const ref = own(lesson && lesson.anchor && lesson.anchor.ref);
  if (!ref) return '';
  return ref.split(/\s*[;·]\s*/)[0].trim();
}

/** A written prayer for this level, when the lesson carries one. */
export function writtenPrayer(lesson, level = 'adult') {
  const p = lesson && lesson.prayer;
  if (typeof p === 'string') return own(p);
  if (p && typeof p === 'object') {
    return own(p[level]) || own(p.adult) || own(p.senior) || own(p.teen) || own(p.youth) || own(p.child);
  }
  return '';
}

/** A prayer always closes in Jesus' Name. */
export function withClose(text) {
  const t = own(text);
  if (!t) return '';
  if (CLOSES.test(t)) return t;
  return `${t.replace(/[\s,;:]+$/, '').replace(/([^.!?])$/, '$1.')} ${PRAYER_CLOSE}`;
}

/** The house's prayer, from the lesson's own title and anchor. */
export function housePrayer(lesson, level = 'adult') {
  const title = own(lesson && lesson.title).replace(/[.\s]+$/, '');
  const ref = firstAnchorRef(lesson);
  if (YOUNG.includes(level)) {
    const keep = ref ? `Help me remember ${ref} and do what it says.` : 'Help me remember what I learned and do it.';
    return `Father Yahweh, thank You for Your Word and for today’s lesson. ${keep} Help me love the people around me. ${PRAYER_CLOSE}`;
  }
  const named = title ? ` and for this lesson, “${title}.”` : '.';
  const write = ref ? `Write ${ref} on our hearts. ` : '';
  return (
    `Father Yahweh, thank You for Your Word${named} ${write}` +
    'Help us to do what we have read, not only to know it. ' +
    'Give us Wisdom to walk in it this week, and Love to share it with those around us. ' +
    PRAYER_CLOSE
  );
}

/**
 * The prayer a lesson ends with at this reading level: its own when it has
 * one, the house's otherwise. '' only when there is no lesson.
 */
export function lessonPrayer(lesson, level = 'adult') {
  if (!lesson || typeof lesson !== 'object') return '';
  return withClose(writtenPrayer(lesson, level)) || housePrayer(lesson, level);
}

/** The prayer as the reading's last paragraph: "Let us pray. Father Yahweh, ..." */
export function prayerParagraph(lesson, level = 'adult') {
  const p = lessonPrayer(lesson, level);
  return p ? `${PRAYER_LEAD} ${p}` : '';
}
