// =============================================================================
// slide-size — the ROOM's text size, set by whoever is presenting
// =============================================================================
// Darrell 2026-09-17, from the presenting view on his phone: "Need to be able
// to work the text sizes on the PowerPoint and the controls are taking over
// the screen real-estate."
//
// WHY THIS IS NOT lib/text-size.js. That one is the READER's own size for their
// own device, and it is the right answer for a page someone holds. A presented
// slide is a different problem with a different owner:
//
//   • The words are for a ROOM — people at the back of a hall, a TV across a
//     living room, elders in the third pew. The person choosing is not the
//     person reading.
//   • Every size on the slide was viewport math (clamp(px, vw, px)), so it
//     answered the projector's width and nothing else. The reader's own control
//     could not touch it, and the presenting view is a full-screen overlay, so
//     that control was not even on screen to try.
//   • Raising the reader's own size to make the room's words bigger would also
//     inflate the presenter's control panel — which is the other half of what
//     he reported. The room's type and the speaker's chrome must move
//     independently, or fixing one breaks the other.
//
// So: one multiplier, persisted per device, applied as `--slide-scale` on the
// presenting container and read by every font size on the slide. Default 1, so
// a surface that never sets it renders exactly as it did.
//
// Pure functions are exported and unit-tested; the hook is thin glue.
import { useCallback, useState } from 'react';

const STORAGE_KEY = 'poe-slide-size';

// Stepped, plain-language options in the language of a room, not of CSS. The
// top step is 2x because a slide already starts large (its clamp ceiling is
// ~96px for a title); doubling that is genuinely across-the-hall type, and
// going further would push a long lead paragraph off the slide rather than
// making it readable.
export const SLIDE_SIZE_STEPS = Object.freeze([
  // Darrell 2026-12-30, on the smallest there was, with a whole section up: "it still shows the size being large" (DR-2547).
  { key: 'least', scale: 0.3, label: '30%', name: 'Least', hint: 'A whole chapter at once' },
  { key: 'tiny', scale: 0.4, label: '40%', name: 'Tiny', hint: 'A long section at once' },
  { key: 'small', scale: 0.55, label: '55%', name: 'Small', hint: 'Many verses at once' },
  { key: 'trim', scale: 0.7, label: '70%', name: 'Trim', hint: 'A few verses at once' },
  { key: 'snug', scale: 0.85, label: 'A−', name: 'Snug', hint: 'Fits more on the slide' },
  { key: 'room', scale: 1, label: 'A', name: 'Room', hint: 'The normal projected size' },
  { key: 'big', scale: 1.25, label: 'A+', name: 'Big', hint: 'A larger hall, or a TV across the room' },
  { key: 'bigger', scale: 1.5, label: 'A++', name: 'Bigger', hint: 'The back row, or tired eyes' },
  { key: 'biggest', scale: 2, label: 'A+++', name: 'Biggest', hint: 'True large print for the room' },
]);

export const DEFAULT_SLIDE_SIZE = 'room';

/** Resolve a step by key, falling back to the normal projected size. */
export function slideStepFor(key) {
  return SLIDE_SIZE_STEPS.find((s) => s.key === key) || SLIDE_SIZE_STEPS.find((s) => s.key === DEFAULT_SLIDE_SIZE);
}

/** True when key names a real step. */
export function isValidSlideSize(key) {
  return SLIDE_SIZE_STEPS.some((s) => s.key === key);
}

/** The multiplier for a key — always a positive number, never NaN. */
export function slideScaleFor(key) {
  const s = slideStepFor(key);
  return typeof s.scale === 'number' && s.scale > 0 ? s.scale : 1;
}

/**
 * The style object a presenting container spreads to publish the choice.
 * Returns `{}` at the normal size so the DOM carries no needless property and
 * an unset surface is byte-identical to before this shipped.
 */
export function slideScaleStyle(key) {
  const scale = slideScaleFor(key);
  return scale === 1 ? {} : { '--slide-scale': String(scale) };
}

/** The next / previous step from a key, clamped at both ends. */
export function stepSlideSize(key, delta) {
  const i = SLIDE_SIZE_STEPS.findIndex((s) => s.key === slideStepFor(key).key);
  const n = Math.max(0, Math.min(SLIDE_SIZE_STEPS.length - 1, i + (Number(delta) || 0)));
  return SLIDE_SIZE_STEPS[n].key;
}

/** What the room is shown, as a share of the normal size. */
export const sizeSays = (scale) => `${Math.round(scale * 100)}%`;
/**
 * The size one press leads to, from what is SEEN. A long passage is already drawn smaller to fit (`fit` under 1), so a press
 * for smaller goes under that, or nothing would change in front of him; and bigger than fits cannot be seen. Pure.
 */
export function pressSize(scales, now, fit, dir) {
  const seen = now * (fit > 0 ? fit : 1);
  if (dir < 0) return scales.filter((x) => x < seen * 0.96).at(-1) ?? scales[0];
  return fit < 0.99 ? now : (scales.find((x) => x > now * 1.01) ?? scales.at(-1));
}
/** How much what is up was shrunk to fit, read off the screen. 1 when it was not. */
export const fitSeen = (box, name = '--fit') => Number(box?.querySelector?.(`[style*="${name}"]`)?.style.getPropertyValue(name)) || 1;

/** Read the saved choice. Unknown or unreadable -> the normal projected size. */
export function loadSlideSize(store = (typeof localStorage !== 'undefined' ? localStorage : undefined)) {
  try {
    const v = store && store.getItem(STORAGE_KEY);
    return isValidSlideSize(v) ? v : DEFAULT_SLIDE_SIZE;
  } catch { return DEFAULT_SLIDE_SIZE; }
}

/** Persist the choice. Quota or private mode never breaks a presentation. */
export function saveSlideSize(key, store = (typeof localStorage !== 'undefined' ? localStorage : undefined)) {
  try { if (store && isValidSlideSize(key)) store.setItem(STORAGE_KEY, key); } catch { /* ignore */ }
}

/**
 * useSlideSize — `{ size, step, scale, style, set, bump }` for a presenting
 * surface. `style` is spread onto the container; `bump(+1 / -1)` walks the
 * steps for a keyboard shortcut or a pair of buttons.
 */
export function useSlideSize() {
  const [size, setSize] = useState(() => loadSlideSize());
  const set = useCallback((key) => {
    if (!isValidSlideSize(key)) return;
    setSize(key);
    saveSlideSize(key);
  }, []);
  const bump = useCallback((delta, box = null) => {
    setSize((cur) => {
      const to = pressSize(SLIDE_SIZE_STEPS.map((x) => x.scale), slideScaleFor(cur), box ? Math.min(fitSeen(box), delta < 0 ? fitSeen(box, '--room-fit') : 1) : 1, delta);
      const next = SLIDE_SIZE_STEPS.find((x) => x.scale === to).key;
      saveSlideSize(next);
      return next;
    });
  }, []);
  return {
    size,
    step: slideStepFor(size),
    scale: slideScaleFor(size),
    style: slideScaleStyle(size),
    set,
    bump,
  };
}

// THE SMALLEST WORDS, BY THEMSELVES (DR-2660). Darrell 2027-01-01: "I want to enlarge those independently of the other ones."
// The points and the verses under them; never the title, the line under it, or the space around anything.
const SMALL_KEY = 'poe-slide-small-words';
export const SMALL_STEPS = Object.freeze([0.8, 1, 1.25, 1.5, 1.8, 2.2, 2.6]);
export const stepSmall = (now, dir) => (dir < 0 ? (SMALL_STEPS.filter((x) => x < now - 0.01).at(-1) ?? SMALL_STEPS[0]) : (SMALL_STEPS.find((x) => x > now + 0.01) ?? SMALL_STEPS.at(-1)));
export function useSmallWords(store = typeof localStorage !== 'undefined' ? localStorage : null) {
  const [small, setSmall] = useState(() => {
    try {
      const v = Number(store && store.getItem(SMALL_KEY));
      return SMALL_STEPS.includes(v) ? v : 1;
    } catch { return 1; }
  });
  const bumpSmall = useCallback((dir) => setSmall((now) => {
    const next = stepSmall(now, dir);
    try { if (store) store.setItem(SMALL_KEY, String(next)); } catch { /* ignore */ }
    return next;
  }), [store]);
  return [small, bumpSmall];
}
