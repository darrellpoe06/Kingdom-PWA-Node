// time-left: percent read, percent left and minutes left on a lesson card and a course heading (DR-2406).
// Darrell 2026-12-26: "And percent of the time in and left... We already do these things somewhere..."
// The words are the lesson reader's own (lib/reading-progress.js) and the times are said the way the
// covers say them (formatDuration); this only joins them for a card, which holds a length and a share.
import { readLabel, leftLabel, percentRead } from './reading-progress.js';
import { formatDuration } from './course-duration.js';

/** Minutes in a length as formatDuration writes it ("18 min", "1.5 hours"), or 0. */
export function minutesOf(duration) {
  const m = /^([\d.]+) (min|hours?)$/.exec(String(duration || ''));
  return m ? Number(m[1]) * (m[2] === 'min' ? 1 : 60) : 0;
}
const about = (minutes) => (minutes > 0 ? `about ${formatDuration(Math.max(1, minutes))} left` : '');

/** "about 11 min left", or '' when the length is not known or the lesson is done. */
export const timeLeft = (duration, fraction = 0) => (fraction >= 1 ? '' : about(minutesOf(duration) * (1 - Math.max(0, fraction))));

/** "40% read · 60% left · about 11 min left" for a lesson begun, or "all read". */
export const farAndLeft = (fraction, duration) =>
  fraction >= 1 ? leftLabel(1) : [readLabel(fraction), leftLabel(fraction), timeLeft(duration, fraction)].filter(Boolean).join(' · ');

/** A whole course, by its time, so a long lesson counts for more. Rows of { duration, fraction }. Null when no length is known. */
export function courseTime(rows) {
  let total = 0;
  let done = 0;
  for (const r of rows || []) {
    const m = minutesOf(r.duration);
    total += m;
    done += m * Math.max(0, Math.min(1, r.fraction || 0));
  }
  if (!total) return null;
  const fraction = total - done < 1e-9 ? 1 : done / total;
  return {
    fraction,
    percent: percentRead(fraction),
    words: fraction >= 1 ? leftLabel(1) : [readLabel(fraction), leftLabel(fraction), about(total - done)].join(' · '),
  };
}
