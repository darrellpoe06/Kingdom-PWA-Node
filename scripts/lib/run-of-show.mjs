// =============================================================================
// run-of-show — a lesson's facilitator run of show, read from the lesson itself
// =============================================================================
// WHY, MEASURED 2026-12-16. The library ratchet (DR-1266) lets the waiting
// count only fall. Every lesson the NAS home builder (DR-0669) writes carries
// talking points but no facilitator.howToRun, so each one lands "waiting for a
// run of show": main stood at exactly the frozen 376, and every open builder
// PR read 377 and failed shard 4 (#3183, #3184, #3186, 2026-12-16).
//
// WHAT IT WRITES. Nothing new is taught. The hour is laid out from what the
// lesson already holds: its anchor verses read aloud first, then its numbered
// movements in their own order, then the talking points and the quiz. The NAS
// builder computes the same shape in Python (run_of_show in
// infra/nas-lesson-builder/lesson_builder.py); this module serves the backfill
// of lessons the builder already landed (scripts/backfill-run-of-show.mjs).
// =============================================================================

const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into', 'nor', 'of', 'on', 'or', 'the', 'to', 'with']);

/** "STAND ON THE MIGHTY HAND OF YAHWEH" -> "Stand on the Mighty Hand of Yahweh". */
export function titleCase(heading) {
  return String(heading || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^([^a-z]*)([a-z])/, (_, p, c) => p + c.toUpperCase())))
    .join(' ');
}

/** The numbered movements of a lesson body: paragraphs that open "N. CAPITALS." in order. */
export function movementTitlesFromLesson(text) {
  const out = [];
  for (const para of String(text || '').split(/\n\s*\n/)) {
    const m = /^\s*(\d+)\.\s+([^.!?]+?)[.!?]\s/.exec(para + ' ');
    if (!m) continue;
    const heading = m[2].trim();
    if (/[a-z]/.test(heading) || !/[A-Z]/.test(heading)) continue; // a point list line, not a movement heading
    out.push(titleCase(heading));
  }
  return out;
}

/** "A; B; C" -> "A, B and C". */
export function readAloud(ref) {
  const refs = String(ref || '')
    .split(';')
    .map((r) => r.trim())
    .filter(Boolean);
  if (refs.length <= 1) return refs.join('');
  return `${refs.slice(0, -1).join(', ')} and ${refs[refs.length - 1]}`;
}

/** The hour: anchors 0-10, the movements across 10-50 in order, talk and quiz 50-60. */
export function runOfShow({ anchorRef, movementTitles }) {
  const titles = (movementTitles || []).filter(Boolean);
  const refs = readAloud(anchorRef);
  const parts = ['Sixty minutes.', refs ? `0-10: read ${refs} aloud.` : '0-10: read the anchor verses aloud.'];
  if (titles.length) {
    const n = titles.length;
    titles.forEach((t, i) => {
      const a = Math.round(10 + (40 * i) / n);
      const b = Math.round(10 + (40 * (i + 1)) / n);
      parts.push(`${a}-${b}: ${t}.`);
    });
  } else {
    parts.push('10-50: the lesson, read and talked through section by section.');
  }
  parts.push('50-60: the talking points, then the quiz.');
  return parts.join(' ');
}

export const BUILDER_MARK = 'Built on the NAS by the lesson builder';

/** The JS string literal for s, quoted as prettier quotes it: single, or double when s holds an apostrophe and no double quote. */
export function jsString(s) {
  const t = String(s).replace(/\\/g, '\\\\');
  if (t.includes("'") && !t.includes('"')) return `"${t}"`;
  return `'${t.replace(/'/g, "\\'")}'`;
}

/** The file text with howToRun added inside its facilitator object, or null when it cannot be placed. */
export function insertHowToRun(src, howToRun) {
  const start = src.indexOf('\n  facilitator: {');
  if (start < 0) return null;
  const end = src.indexOf('\n  },\n', start);
  if (end < 0) return null;
  return `${src.slice(0, end)}\n    howToRun:\n      ${jsString(howToRun)},${src.slice(end)}`;
}
