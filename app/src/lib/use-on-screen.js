// A box that opens under a button stays on the screen, whichever side the button is on (DR-2498).
//
// The Install steps hung from the button's right edge; on a phone that button sits at the left, so a tenant
// saw the ends of the lines and no way to read the rest (2026-12-28).
import { useLayoutEffect, useState } from 'react';

export const EDGE = 8;
/** How far left or right of its button the box starts, so all of it shows. `right`: line the right edges up when that fits. */
export function keepOnScreen({ buttonLeft, buttonRight, width, screen, right = true, edge = EDGE }) {
  const want = right ? buttonRight - width : buttonLeft;
  const left = Math.max(edge, Math.min(want, screen - width - edge));
  return Math.round(left - buttonLeft);
}

/** `wrap` holds the button and is position: relative; `box` is the open box. Measured on opening and when the screen turns. */
export function useOnScreen(open, wrap, box, right = true) {
  const [left, setLeft] = useState(null);
  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      if (!wrap.current || !box.current) return;
      const w = wrap.current.getBoundingClientRect();
      const zoom = w.width && wrap.current.offsetWidth ? w.width / wrap.current.offsetWidth : 1; // the header is drawn larger at big text
      const at = keepOnScreen({
        buttonLeft: w.left,
        buttonRight: w.right,
        width: box.current.getBoundingClientRect().width,
        screen: document.documentElement.clientWidth,
        right,
      });
      setLeft(at / (zoom || 1));
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open, wrap, box, right]);
  return { left: left ?? 0, maxWidth: `calc(100vw - ${EDGE * 2}px)` };
}
