// =============================================================================
// LessonRemote — the page's Read Aloud panel drives the lesson's own player (DR-1753)
// =============================================================================
// Darrell 2026-12-01, the panel open over a paused lesson in the new look:
// "Which reader?!!! Or do either one work and won't undermine each other...
// keeping all functions for both... integrated... make sense?"
//
// One voice reads a lesson: the lesson's player (LessonExperience, DR-1705's
// narrator). The panel is a second remote for it, not a second reader. While
// that player holds the lesson (playing or paused), the panel shows the same
// controls it shows for its own reading (pause / resume, stop, back a
// paragraph, next paragraph, top), each driving the player. With no lesson
// player holding the reading, the panel is its own reader, as before. The
// lesson's own buttons, its lock-screen card and the panel move ONE reading,
// so none of them can undermine another. Same pattern as the panel's own
// reading controls (UX-PATTERNS 2g: focus ring, 2.75em target, a word with
// every glyph).
// =============================================================================
import React from 'react';

/** The registered target is a lesson player holding a reading (playing or paused). Pure. */
export function lessonHolds(target, isReading) {
  if (isReading || !target) return false;
  return (target.status === 'playing' || target.status === 'paused') && typeof target.pause === 'function';
}

/** The panel's status line while the lesson's player holds the reading, or '' when it does not. Pure. */
export function lessonStatusWord(target) {
  if (!target) return '';
  if (target.status === 'paused') return `Paused — ${target.label} in its player`;
  if (target.status === 'playing' || target.playing) return `Reading ${target.label} in its player`;
  return '';
}

const BTN =
  'px-[0.5em] py-[0.625em] min-h-[2.75em] text-[0.6875em] uppercase tracking-wider focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]';
const call = (fn) => () => {
  try {
    if (typeof fn === 'function') fn();
  } catch {
    /* the player said no; its own screen says why */
  }
};

export default function LessonRemote({ target }) {
  const paused = target.status === 'paused';
  return (
    <>
      <button
        type="button"
        data-testid="lesson-remote-playpause"
        onClick={call(paused ? target.resume : target.pause)}
        className={`bg-[#1A1815] text-white font-semibold hover:bg-[#B85838] ${BTN}`}
      >
        {paused ? '▶ Resume' : '⏸ Pause'}
      </button>
      <button
        type="button"
        data-testid="lesson-remote-stop"
        onClick={call(target.stop)}
        className={`col-span-2 border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white ${BTN}`}
      >
        ⏹ Stop
      </button>
      <button
        type="button"
        data-testid="lesson-remote-prev"
        onClick={call(target.prevParagraph)}
        aria-label="Back a paragraph in the lesson"
        className={`border border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] ${BTN}`}
      >
        ↩¶ Back
      </button>
      <button
        type="button"
        data-testid="lesson-remote-next"
        onClick={call(target.nextParagraph)}
        aria-label="Next paragraph in the lesson"
        className={`border border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] ${BTN}`}
      >
        ↪¶ Next
      </button>
      <button
        type="button"
        data-testid="lesson-remote-top"
        onClick={call(target.top)}
        aria-label="Back to the top of the lesson"
        className={`border border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] ${BTN}`}
      >
        ⏮ Top
      </button>
    </>
  );
}
