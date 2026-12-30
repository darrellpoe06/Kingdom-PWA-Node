// One lesson the new look cannot open is one lesson, not the end of the new look (DR-2542).
//
// Darrell 2026-12-30: "I was in the reader in my previous lesson and I went out of it; when I opened my new lesson, it was weirdly in
// the reader already, and it was in the old reader." A lesson with no words of its own yet, or its full page, opens in the older reader.
// That switched the whole of Learn to the older look until the app was loaded again. Now the next lesson, or going back to the
// list, is the new look again. Somebody who chooses the older look by its own button keeps it.
import { useCallback, useEffect, useRef } from 'react';

export function useReturnToNewLook({ on, studio, setStudio, lessonFocus, opener, openOlder }) {
  const fell = useRef(null); // the lesson that went to the older reader by itself
  const asked = useRef(null); // the lesson to open once the new look is back
  const live = useRef({ on, studio, openOlder });
  live.current = { on, studio, openOlder };

  /** The new look could not open this one: it is read in the older reader. */
  const sendOlder = useCallback(
    (courseKey, lessonId) => {
      fell.current = lessonId;
      setStudio(false);
      live.current.openOlder(courseKey, lessonId);
    },
    [setStudio]
  );
  /** Open a lesson in the new look, bringing the look back first when it only stepped aside. False: the older road runs. */
  const open = useCallback(
    (courseKey, lessonId, opts) => {
      if (!courseKey || !lessonId) return false;
      if (opener.current) return !!opener.current(courseKey, lessonId, opts || {});
      if (!live.current.on || live.current.studio || !fell.current || fell.current === lessonId) return false;
      fell.current = null;
      asked.current = [courseKey, lessonId, opts || {}];
      setStudio(true);
      return true;
    },
    [opener, setStudio]
  );
  /** The new look is on the screen: open what was asked for while it was away. */
  const arrived = useCallback(() => {
    const a = asked.current;
    asked.current = null;
    if (a && opener.current && !opener.current(...a)) sendOlder(a[0], a[1]);
  }, [opener, sendOlder]);

  const was = useRef(lessonFocus);
  useEffect(() => {
    const left = was.current && !lessonFocus;
    was.current = lessonFocus;
    if (left && fell.current && !studio) {
      fell.current = null;
      setStudio(true);
    }
  }, [lessonFocus, studio, setStudio]);

  return { open, sendOlder, arrived };
}
