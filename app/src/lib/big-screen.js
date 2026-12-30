// The church app on a screen as big as the church's wall (DR-2535).
//
// Darrell 2026-12-29, with a photograph of it: "The app doesn't look great on the big video wall... when we present the app
// to the church on the video wall, people can see it and maybe it looks vivid."
//
// The wall is 2560 by 1440 and is read from the back of the room. At that size the words were as small as on a desk.
// Everything in rem grows by one number, and the size a person picked under Aa is multiplied by it, never replaced.
// Only The Love Corner app, and only a screen both that wide and that tall: no phone, tablet, laptop or other app moves.
import { isChurchDoorContext } from './church-own-door.js';

export const BIG_WIDTH = 2200;
export const BIG_HEIGHT = 1100;
export const BIG_SCALE = 1.5;

/** Pure: how much bigger everything is on this screen. */
export function bigScreenScale({ width = 0, height = 0, church = false } = {}) {
  return church && width >= BIG_WIDTH && height >= BIG_HEIGHT ? BIG_SCALE : 1;
}

/** This screen's number. 1 wherever there is no window to measure. */
export function screenScaleHere(win = typeof window === 'undefined' ? null : window) {
  if (!win || !win.location) return 1;
  return bigScreenScale({
    width: win.innerWidth,
    height: win.innerHeight,
    church: isChurchDoorContext(win.location.search || '', { pathname: String(win.location.pathname || '') }),
  });
}
