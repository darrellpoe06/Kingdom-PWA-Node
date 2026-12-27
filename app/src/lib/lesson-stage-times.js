// When each step of a lesson's building happened, from its row's tags. On its own so the bell can read it at start
// without the lesson books behind lesson-pipeline.js (DR-2459).
export const validIso = (s) => (s && Number.isFinite(Date.parse(s)) ? s : null);

/** { stage: ISO time } from `build:<stage>@<time>` tags (the latest time per stage). */
export function buildStageTimes(tags) {
  const out = {};
  for (const t of Array.isArray(tags) ? tags : []) {
    const m = /^build:([a-z-]+)@(.+)$/.exec(String(t));
    if (!m || !validIso(m[2])) continue;
    if (!out[m[1]] || out[m[1]] < m[2]) out[m[1]] = m[2];
  }
  return out;
}
