// The buttons and boxes the wall's controls share (DR-2529).
export const RING = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
export const BTN = `min-h-[44px] px-4 text-sm font-semibold border border-[#1A1815] bg-white text-[#1A1815] disabled:opacity-50 ${RING}`;
/** The one that is chosen. */
export const ON = `min-h-[44px] px-4 text-sm font-semibold border border-[#1A1815] bg-[#1A1815] text-white ${RING}`;
export const MAIN = `min-h-[52px] px-5 text-base font-bold border-2 border-[#1A1815] bg-[#1A1815] text-white disabled:opacity-50 ${RING}`;
export const FIELD = `w-full min-h-[44px] px-3 border border-[#5A5751] bg-white text-[#1A1815] text-base ${RING}`;
export const CARD = 'bg-white border border-[#1A1815] p-4';
export const cover = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/** How the last verse stood on the wall: its size, and the top half or the whole. Kept on this device (DR-2547). */
const LOOK_KEY = 'poetech.wall.word';
export function keepWordLook(scene) {
  if (scene?.kind !== 'word') return;
  try {
    window.localStorage.setItem(LOOK_KEY, JSON.stringify({ size: scene.size || 1, whole: !!scene.whole, ...(scene.past === undefined ? {} : { past: scene.past }) }));
  } catch {
    /* the next verse is the normal size */
  }
}
/** What a slide from the scripture picker is on the wall. */
export function sceneOfSlide(slide) {
  if (slide.big) return { kind: 'words', title: slide.title, body: '' };
  let look = {};
  try {
    look = JSON.parse(window.localStorage.getItem(LOOK_KEY) || '{}') || {};
  } catch {
    /* the normal size */
  }
  return { kind: 'word', slide, ...(look.size > 0 && look.size !== 1 ? { size: look.size } : {}), ...(look.whole ? { whole: true } : {}), ...(typeof look.past === 'boolean' ? { past: look.past } : {}) };
}
