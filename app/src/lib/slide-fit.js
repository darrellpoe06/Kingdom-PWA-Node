// What is on the slide always shows, whole (DR-2268, and every slide since DR-2660).
import { useLayoutEffect, useState } from 'react';

/**
 * As large as the operator asked, and never past the bottom of the wall: a long
 * verse (Esther 8:9 is the longest) is drawn smaller until all of it shows.
 * Only on a wall (an ancestor marked data-wall), never in a preview. `own`: also on the presenter's own screen. `clear`: the share of the
 * bottom of the wall left empty, because the speaker stands in front of it (Darrell 2027-01-01: "behind the back of the person").
 */
export function useFit(box, key, { clear = 0, own = false } = {}) {
  const [fit, setFit] = useState(1);
  const [tick, setTick] = useState(0);
  useLayoutEffect(() => setFit(1), [key, tick]);
  useLayoutEffect(() => {
    const el = box.current;
    const stage = el && el.closest('[data-stage-box]');
    const wall = el && (el.closest('[data-wall]') || (own && stage && stage.firstElementChild));
    if (!wall) return;
    const bottom = Math.min(window.innerHeight, wall.getBoundingClientRect().bottom);
    const floor = bottom - Math.max(24, parseFloat(getComputedStyle(wall).paddingBottom) || 0, stage ? 0 : bottom * clear);
    const at = el.getBoundingClientRect();
    if (at.height > 0 && at.bottom > floor && fit > 0.3) setFit(Math.max(0.3, fit * 0.94));
  }, [box, fit, key, tick, clear, own]);
  useLayoutEffect(() => {
    const again = () => setTick((t) => t + 1);
    window.addEventListener('resize', again);
    // The room it has changes when the controls go away or come back, with no word from the window.
    const stage = box.current?.closest('[data-stage-box]');
    const watch = stage && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(again) : null;
    if (watch) watch.observe(stage);
    return () => {
      window.removeEventListener('resize', again);
      watch?.disconnect();
    };
  }, [box]);
  return fit;
}
