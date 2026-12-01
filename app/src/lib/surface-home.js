// =============================================================================
// surface-home — ask the OPEN surface to show its own front page (DR-1717/DR-1710)
// =============================================================================
// Darrell, 2026-12-01, from the live app with the ALL menu open ON Learn:
// "Clicking the learn tab does not take a user to the same front page...!!!!!!!"
// He was inside a lesson, opened ALL, tapped the Learn tile -- which the menu
// itself marks as the current page (aria-current, lch-tile-on) -- and landed
// back in the same lesson.
//
// Then, seeing the first fix: "Records?!!!!!!! Fix it...." -- and he was right.
// The first pass asked only when `id === 'learn'`, which fixed the tab he had
// just reported and left the SAME dead tap on every other one, My Record
// included. The bail-out below is not about Learn; it is about tabs. So the
// request is now general: ANY tab tap asks the open surface for its front page,
// and the shared SectionTabs primitive (57 surfaces) takes it. Fixing the tab
// that was reported instead of the class was the defect, not the symptom.
//
// THE CAUSE, measured in the code. The tile calls go(id), which ends in
// `setChurchView(id)` (components/shell/LoveCornerHeader.jsx). Tapping the tab
// you are ALREADY on sets that state to the value it already holds, so React
// bails out of the render entirely: the Learn surface is never touched. The
// menu still closes, so the tap LOOKS like it did something. Nothing reset.
//
// Learn's own notion of "a visit" compounds it: useLearnLanding (learn-landing.js)
// decides where a visit opens ONCE per mount, and Learn Studio keeps its open
// lesson, shelf and course in component state. A tab tap is a new visit to the
// reader and no visit at all to the code.
//
// This is the ask, not a remount. Remounting Learn would also reset what the
// reader did not ask to lose -- read-aloud mid-sentence (TTSControl reads the
// place record), a half-finished quiz -- so the surfaces take the request and
// close what navigation owns: the open lesson, the shelf, the course, the
// search box. The saved place is untouched, so "Pick up where you left off"
// still offers the way back (learn-resume.js). Going home is not forgetting.
//
// Same shape as lib/church-home-section.js, the sibling this is patterned on:
// one small store, a request, a subscription. Nothing here reaches the DOM.
// =============================================================================

const listeners = new Set();
let pending = false;

/** Ask the open surface to show its front page. Only the surface the reader is
 *  on is mounted, so this reaches that one and no other. */
export function requestSurfaceHome() {
  pending = true;
  const live = [...listeners];
  for (const fn of live) {
    try {
      fn();
    } catch {
      /* a listener's error never blocks the rest */
    }
  }
  // A LIVE LISTENER *IS* THE CONSUMPTION (DR-1499, learned on the home-section
  // store). `pending` exists only for a Learn that mounts AFTER the tap; a
  // Learn already listening has handled it, and holding the flag would make it
  // a STALE request that replays on the next mount -- the reader taps Learn,
  // wanders to Scripture, opens a lesson from a link, and that lesson closes
  // itself because of a tap two screens ago.
  if (live.length) pending = false;
}

/** The request not yet consumed, so a Learn that mounts AFTER the tap honors it. */
export function takePendingSurfaceHome() {
  const p = pending;
  pending = false;
  return p;
}

export function subscribeSurfaceHome(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Test seam: forget every listener and any pending request. */
export function resetSurfaceHome() {
  listeners.clear();
  pending = false;
}
