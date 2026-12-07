// =============================================================================
// LearnDoor — the shell's single, safe entry to the discovery page
// =============================================================================
// ChurchLearnWithDoor (the Learn surface in surfaces.js) hands its existing Learn element here. This returns that SAME element untouched whenever the
// discovery page should not (or cannot) show: a link that names a course or lesson, a device that turned it off
// (localStorage poe-learn-discover = '0', or ?discover=0), or if the discovery chunk fails to load or crashes. Learn
// is therefore always one render away; the discovery page can never take it down. The page loads lazily, so the app's
// first paint does not carry its index.
// =============================================================================
import React, { Suspense, useState } from 'react';
import { hasHeldLessonLink } from '../../lib/lesson-links.js';

const Entry = React.lazy(() => import('./LearnDiscoverEntry.jsx'));

export const DISCOVER_OFF_KEY = 'poe-learn-discover';

export function discoveryWanted(search = typeof window !== 'undefined' ? window.location.search : '', store = null) {
  try {
    const q = new URLSearchParams(search || '');
    if (q.get('lesson') || q.get('course')) return false; // a link to an exact place goes straight to Learn, as it always did
    if (hasHeldLessonLink()) return false; // the same link, already taken out of the address by Learn (DR-1773)
    if (q.get('discover') === '0') return false;
  } catch {
    return false;
  }
  try {
    const s = store || (typeof window !== 'undefined' ? window.localStorage : null);
    if (s && s.getItem(DISCOVER_OFF_KEY) === '0') return false;
  } catch {
    /* no storage: the page shows */
  }
  return true;
}

class Guard extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error('Learning Zone discovery failed; showing Learn.', error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function LearnDoor({ learn, search, store = null }) {
  // Decided once, when the door opens (DR-1773). Learn takes a lesson link out of the address once it has read it, so
  // re-reading the address on a later render would swap the lesson the link opened for the Learning Zone.
  const [wanted] = useState(() => discoveryWanted(search, store));
  if (!wanted) return learn;
  return (
    <Guard fallback={learn}>
      <Suspense
        fallback={
          <div role="status" aria-live="polite" className="py-16 text-center text-sm opacity-60">
            Loading...
          </div>
        }
      >
        <Entry renderLearn={() => learn} />
      </Suspense>
    </Guard>
  );
}
