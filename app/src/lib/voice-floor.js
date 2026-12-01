// =============================================================================
// voice-floor -- only ONE voice reads at a time, whoever owns it (DR-1729)
// =============================================================================
// Darrell 2026-11-30, on the lesson screen with the READ panel open over it:
// "make sure we can read everything and our readers don't conflict."
//
// MEASURED in the code: the lesson screen (learn-studio/LessonExperience.jsx)
// drives its own narrator, and the app's reader (TTSControl over
// lib/use-read-aloud.js) is on every page, the lesson screen included. Neither
// knew the other existed. one-reader.js keeps two READ PANELS from drawing; it
// does nothing about two VOICES. With the device voice they share one speech
// queue, so the second to start cancelled the first and left its screen saying
// "playing"; with a cloned voice they are two audio clips, and both played.
//
// THE RULE. A reader takes the floor when it starts to speak, handing over the
// function that quiets it. Whoever held the floor before is quieted first.
// One holder, module state, no React -- the same shape as one-reader.js.
// =============================================================================

let holder = null; // { id, quiet } | null

/** `id` starts to speak. The previous holder (if another) is quieted first. */
export function takeFloor(id, quiet) {
  if (!id) return;
  const prev = holder;
  holder = { id: String(id), quiet: typeof quiet === 'function' ? quiet : null };
  if (prev && prev.id !== holder.id && prev.quiet) {
    try {
      prev.quiet();
    } catch {
      /* a reader that cannot be quieted never stops the next one from reading */
    }
  }
}

/** `id` is done (it stopped, or its screen closed). */
export function leaveFloor(id) {
  if (holder && holder.id === String(id)) holder = null;
}

/** Who holds the floor now, or null. */
export function floorHolder() {
  return holder ? holder.id : null;
}

/** Tests only. */
export function _resetFloorForTests() {
  holder = null;
}
