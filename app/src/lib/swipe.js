// A swipe turns the page (DR-2698). Darrell 2027-01-02: "I don't want to have to only push that arrow... just swipe it and it goes."
// Left is later, right is earlier. Across more than down, far enough to be meant, one finger, and never on something that slides by itself.
import { useRef } from 'react';

export const FAR = 56;
/** 1 for later, -1 for earlier, 0 for not a swipe. Pure. */
export const swipeOf = (dx, dy) => (Math.abs(dx) < FAR || Math.abs(dx) < Math.abs(dy) * 1.6 ? 0 : dx < 0 ? 1 : -1);

/** Is the finger on something, inside `stop`, that moves sideways by itself? */
export function slidesItself(el, stop) {
  for (let e = el; e && e !== stop; e = e.parentElement) {
    if (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(window.getComputedStyle(e).overflowX)) return true;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) return true;
  }
  return false;
}

/** Spread on the thing that is swiped. */
export function useSwipe(onTurn) {
  const from = useRef(null);
  return {
    onTouchStart: (e) => {
      const t = e.touches[0];
      from.current = e.touches.length === 1 && !slidesItself(e.target, e.currentTarget) ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchEnd: (e) => {
      const at = from.current;
      from.current = null;
      const t = e.changedTouches[0];
      const dir = at && t ? swipeOf(t.clientX - at.x, t.clientY - at.y) : 0;
      if (dir) onTurn(dir);
    },
    onTouchCancel: () => {
      from.current = null;
    },
  };
}
