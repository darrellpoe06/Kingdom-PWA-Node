// =============================================================================
// LearnDiscoverEntry — the one piece the shell mounts in place of Learn's front door
// =============================================================================
// Church Homepage -> The Word / Learning Zone -> THIS (discovery) -> the existing Learn, unchanged.
// The shell passes the existing Learn as `renderLearn`; this component never renders a second Learn, never edits one, and
// opens it through the same doors Learn already has (learn-open.js, learn-landing.js, Learn Studio's own controls).
// A link that already names a course or lesson (?course= / ?lesson=) goes straight to Learn, as it does today.
// Not mounted anywhere yet: see docs/design/learn-discover/INTEGRATION.md for the shell's few lines.
// =============================================================================
import React, { useCallback, useEffect, useState } from 'react';
import LearnDiscover from './LearnDiscover.jsx';
import { openLearnArea, openLearnCourse } from '../../lib/learn-discover-nav.js';
import { requestOpenLesson } from '../../lib/learn-open.js';
import { subscribeSurfaceHome, takePendingSurfaceHome } from '../../lib/surface-home.js';
import { hasHeldLessonLink } from '../../lib/lesson-links.js';

function hasDeepLink(search) {
  try {
    const q = new URLSearchParams(search || '');
    return !!(q.get('lesson') || q.get('course')) || hasHeldLessonLink();
  } catch {
    return false;
  }
}

export default function LearnDiscoverEntry({ renderLearn, search = typeof window !== 'undefined' ? window.location.search : '', ...rest }) {
  const [mode, setMode] = useState(() => (hasDeepLink(search) ? 'learn' : 'discover'));
  const toLearn = useCallback(() => setMode('learn'), []);
  // The Learn tab asks for its front page (DR-1717). Here the front page IS the
  // Learning Zone, so a tap comes back to it however deep the reader went. The
  // pending take covers a tap that arrives before this mounts.
  useEffect(() => {
    const home = () => setMode('discover');
    const off = subscribeSurfaceHome(home);
    if (takePendingSurfaceHome()) home();
    return off;
  }, []);
  if (mode === 'learn')
    return (
      <>
        <div className="ld-back-bar" style={{ padding: '6px 10px' }}>
          <button type="button" className="ld-link focus-visible:outline focus-visible:outline-2" onClick={() => setMode('discover')} data-testid="ld-back">
            ← Learning Zone home
          </button>
        </div>
        {renderLearn()}
      </>
    );
  return (
    <LearnDiscover
      {...rest}
      // "BROWSE ALL LESSONS" NOW GOES WHERE IT SAYS (DR-1741). It opened Learn
      // with no destination at all, so a button that names a place landed the
      // reader on Learn's ordinary first screen (Latest). Browse is the area
      // whose own name it carries -- area, then course, then lesson -- and it is
      // reached by the same handed-over road as every other link here.
      onBrowseAll={() => openLearnArea('browse', { openLearn: toLearn })}
      onOpenArea={(area) => openLearnArea(area, { openLearn: toLearn })}
      onOpenCourse={(key) => openLearnCourse(key, { openLearn: toLearn })}
      onOpenLesson={(courseKey, lessonId) => {
        requestOpenLesson({ lessonId, courseKey }); // Learn takes the request when it mounts
        toLearn();
      }}
    />
  );
}
