// read-time: how long a lesson takes to read with your own eyes, and how far down it you are (DR-2423).
// Darrell 2026-12-26: a lesson opened without pressing play showed no time and no bar.
// The adult pace is the one the app already cites (silent reading of non-fiction averages about 238
// words a minute, Brysbaert 2019; lib/test-integrity.js). Younger levels are set slower, and every
// time is said as "about".
import { countWords } from './reading-progress.js';

export const READ_WPM = Object.freeze({ child: 100, youth: 150, teen: 200, adult: 238, senior: 238 });

/** Minutes to read these paragraphs at this level, unrounded. */
export const readMinutes = (paragraphs, level = 'adult') => (paragraphs || []).reduce((n, p) => n + countWords(p), 0) / (READ_WPM[level] || READ_WPM.adult);

const about = (m) => (m < 1 ? 'under a minute' : `about ${Math.round(m)} min`);
export const readTimeWords = (minutes) => (minutes > 0 ? `${about(minutes)} to read` : '');

/** 0 with the first line at the top of the page, 1 once the last line is in view, and every step between. */
export function readFraction({ top, height, line, viewBottom }) {
  const travel = height - (viewBottom - line);
  if (!(height > 0)) return 0;
  if (travel <= 0) return top + height <= viewBottom ? 1 : 0;
  return Math.max(0, Math.min(1, (line - top) / travel));
}

/** What the bar says: the whole time before you begin, then how far and how long is left. */
export function readBarWords(fraction, minutes) {
  if (fraction >= 0.995) return 'You reached the end';
  if (fraction < 0.01) return readTimeWords(minutes);
  return `${Math.max(1, Math.floor(fraction * 100))}% · ${about(minutes * (1 - fraction))} left`;
}
