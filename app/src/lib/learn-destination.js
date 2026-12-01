// =============================================================================
// learn-destination — a link HANDS OVER where it goes (DR-1736)
// =============================================================================
// Darrell, 2026-12-01, from the Family Operating Systems door with the Learning
// Zone open: "Clicking on one of these takes you to nowhere specific?!!!!!!!!!!!!
// Fix it!!!!!", then "All links should go to it's preidentified space!!!!!!" and
// "Fix all links!!!!!!!!!!!!!!!!!!!!!!!! Obviously!!!!!!!!!!!!"
//
// HOW THE LINKS WORKED BEFORE. learn-discover-nav.js did not navigate. It
// opened the Learn tab and then POLLED THE DOM for Learn Studio's own card --
// `[data-testid="ls-course-<key>"]` -- up to 60 times, 100ms apart, and
// synthetically CLICKED it. If that element never appeared in six seconds, the
// poll expired and said nothing: the reader is left on Learn's landing, which
// is exactly "nowhere specific". A link whose destination is a selector it hunts
// for is a link that fails silently, and its own test planted the card in a fake
// document, so the hunt always succeeded under test and only ever failed live
// (DR-0076 section 3: a check that cannot fail is not a check).
//
// WHAT THIS IS. The destination is HANDED OVER, not hunted. Learn Studio already
// honours a `courseRequest` prop -- it had simply never been wired from the
// discovery page, only from the preview wrapper. This is the one small store
// that carries it, patterned exactly on lib/learn-open.js (which already does
// this correctly for lessons) and lib/church-home-section.js:
//
//   requestLearnDestination({ courseKey })   -> that course's own page
//   requestLearnDestination({ shelf })       -> that shelf (Relationships, ...)
//   requestLearnDestination({ area })        -> a Learn area: Browse, Record, Downloads, ...
//
// Learn Studio takes it on mount, or at once if it is already on screen. No DOM
// read, no timer, no silent expiry: if the destination cannot be applied the
// caller can see it returned false rather than watching a reader land nowhere.
//
// AN AREA IS THE SAME CLASS, FINISHED (DR-1741). The first pass left the Browse
// / Record / Downloads chips on the DOM hunt, named in DR-1736 section 5 rather
// than implied: those chips belong to the dashboard's CALLER (ChurchLearn's
// `onTool`), so they had no prop to receive a destination, and the hunt had a
// second silent failure of its own -- a Learn that is ALREADY MOUNTED never
// re-runs `takeLearnAreaHint`, which is read once in a useState initializer, so
// the classic hint road is dead on exactly the journey the reader takes (Learn
// open behind the discovery page). ChurchLearn now subscribes here and runs its
// own `onTool` body, which is what a tap on the chip itself does.
// =============================================================================
import { DEEP_LINK_AREAS } from './learn-landing.js';

/** A request older than this has lost its reader; Learn ignores it. */
export const DESTINATION_MAX_AGE_MS = 15000;

let pending = null;
const subscribers = new Set();
let seq = 0;

function nowMs() {
  try {
    return Date.now();
  } catch {
    return 0;
  }
}

/**
 * Ask Learn to open a named place. Returns false, posting nothing, when the
 * request names no place -- so a caller can tell a dead link from a live one
 * instead of discovering it by the reader arriving nowhere.
 */
export function requestLearnDestination({ courseKey = null, shelf = null, area = null } = {}, opts = {}) {
  const key = typeof courseKey === 'string' && courseKey ? courseKey : null;
  const sh = typeof shelf === 'string' && shelf ? shelf : null;
  // An area outside the allow-list names no place, so it is a dead link too and
  // is refused here rather than posted and silently dropped downstream.
  const ar = typeof area === 'string' && DEEP_LINK_AREAS.includes(area) ? area : null;
  if (!key && !sh && !ar) return false;
  seq += 1;
  pending = { courseKey: key, shelf: sh, area: ar, nonce: seq, at: typeof opts.now === 'number' ? opts.now : nowMs() };
  for (const fn of subscribers) {
    try {
      fn(pending);
    } catch {
      /* a listener's error never blocks the rest */
    }
  }
  return true;
}

/**
 * Take the waiting destination if it is still fresh; consumed either way.
 *
 * TWO TAKERS, ONE STORE (DR-1741). Learn Studio answers a place (a course page,
 * a shelf); ChurchLearn answers an area (Browse / Record / Downloads). React
 * runs a CHILD'S mount effect before its parent's, so an unfiltered take by the
 * studio would swallow the parent's area before ChurchLearn ever looked -- the
 * same silent nowhere this record exists to end. `want` keeps each taker to its
 * own kind and leaves the other's alone. Every caller names ONE kind.
 * @param opts.want 'place' (courseKey | shelf) or 'area'; null takes either.
 */
export function takeLearnDestination(now = nowMs(), { want = null } = {}) {
  const p = pending;
  if (!p) return null;
  if (want === 'area' && !p.area) return null;
  if (want === 'place' && !p.courseKey && !p.shelf) return null;
  pending = null;
  if (now - p.at > DESTINATION_MAX_AGE_MS) return null;
  return p;
}

/** Hear destinations as they are asked for. Returns the unsubscribe. */
export function subscribeLearnDestination(fn) {
  if (typeof fn !== 'function') return () => {};
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/** Test seam: forget every listener and any pending destination. */
export function resetLearnDestination() {
  subscribers.clear();
  pending = null;
  seq = 0;
}
