// =============================================================================
// research-to-lesson — every research artifact ends somewhere (DR-1708)
// =============================================================================
// Darrell, 2026-11-30: "Our research lanes should always produce a lesson if and
// when checked... do we?!!!!!!" Measured that day from main: no, not always. Of
// 48 research / leads / inventory notes in docs/99-session-notes, 44 were cited
// by nothing in app/src, and nothing told the infrastructure research (which
// correctly has no lesson) from the teachable research that was simply dropped.
//
// THE RULE. The ledger, docs/99-session-notes/research-to-lesson.json, holds one
// row per research artifact:
//   - every directory under docs/99-session-notes/sources/ (always lesson-bound:
//     a transcript is kept because it is meant to be taught from), and
//   - every docs/99-session-notes/*.md whose name says research, lead or
//     inventory.
// A row that is NOT lesson-bound carries its kind and a one-line why. A row that
// IS lesson-bound ends in exactly one state:
//   lesson        lesson ids, each of which resolves in the live Learn catalog;
//   hold          a reason and a re-review date that has not passed;
//   not-a-lesson  the reason.
// Pure: the caller hands in the listings, the catalog's ids and today's date.
// =============================================================================

export const LEDGER_PATH = 'docs/99-session-notes/research-to-lesson.json';
export const NOTES_DIR = 'docs/99-session-notes';
export const SOURCES_DIR = 'docs/99-session-notes/sources';

/** The names that make a session note a research artifact (the 2026-11-30 measurement). */
export const RESEARCH_NOTE_PATTERN = /research|lead|inventory/i;

export const STATES = ['lesson', 'hold', 'not-a-lesson'];
export const KINDS = ['infrastructure', 'network', 'vendor', 'business', 'product', 'process'];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const said = (s) => typeof s === 'string' && s.trim().length >= 10;

/** The artifacts the ledger must cover, from the two listings. */
export function researchArtifacts({ sourceDirs = [], notes = [] } = {}) {
  return [
    ...sourceDirs.map((d) => ({ path: `${SOURCES_DIR}/${d}`, source: true })),
    ...notes.filter((n) => n.endsWith('.md') && RESEARCH_NOTE_PATTERN.test(n)).map((n) => ({ path: `${NOTES_DIR}/${n}`, source: false })),
  ];
}

/** Every fault in the ledger, as readable lines. An empty list is a pass. */
export function ledgerFaults({ ledger, sourceDirs = [], notes = [], catalogIds = new Set(), today }) {
  const faults = [];
  if (!DATE.test(String(today))) return [`today is not a date: ${today}`];
  const rows = (ledger && Array.isArray(ledger.rows) && ledger.rows) || null;
  if (!rows) return ['the ledger has no rows array'];

  const artifacts = researchArtifacts({ sourceDirs, notes });
  const wanted = new Map(artifacts.map((a) => [a.path, a]));
  const seen = new Map();

  for (const r of rows) {
    const p = r && r.path;
    if (!p) {
      faults.push('a row with no path');
      continue;
    }
    if (seen.has(p)) faults.push(`${p}: two rows`);
    seen.set(p, r);
    const a = wanted.get(p);
    if (!a) {
      faults.push(`${p}: no such research artifact (stale row, or a name that is not research)`);
      continue;
    }
    if (a.source && r.lessonBound !== true) faults.push(`${p}: a sources/ directory is always lesson-bound`);

    if (r.lessonBound === false) {
      if (!KINDS.includes(r.kind)) faults.push(`${p}: not lesson-bound needs a kind (${KINDS.join(', ')})`);
      if (!said(r.why)) faults.push(`${p}: not lesson-bound needs a one-line why`);
      if (r.state) faults.push(`${p}: not lesson-bound carries no state`);
      continue;
    }
    if (r.lessonBound !== true) {
      faults.push(`${p}: lessonBound must be true or false`);
      continue;
    }
    if (!STATES.includes(r.state)) {
      faults.push(`${p}: a lesson-bound row ends in exactly one state (${STATES.join(', ')}), not ${r.state}`);
      continue;
    }
    if (r.state === 'lesson') {
      const ids = Array.isArray(r.lessons) ? r.lessons : [];
      if (!ids.length) faults.push(`${p}: state lesson names no lesson ids`);
      for (const id of ids) if (!catalogIds.has(id)) faults.push(`${p}: lesson ${id} does not resolve in the catalog`);
    }
    if (r.state === 'hold') {
      if (!said(r.reason)) faults.push(`${p}: a hold needs its reason`);
      if (!DATE.test(String(r.reReview))) faults.push(`${p}: a hold needs a reReview date (YYYY-MM-DD)`);
      else if (r.reReview < today) faults.push(`${p}: the hold is past its re-review date (${r.reReview}); look again, then close it or re-date it with a why`);
    }
    if (r.state === 'not-a-lesson' && !said(r.reason)) faults.push(`${p}: not-a-lesson needs its reason`);
    if (r.state !== 'lesson' && r.lessons) faults.push(`${p}: lesson ids on a ${r.state} row`);
  }

  for (const a of artifacts) if (!seen.has(a.path)) faults.push(`${a.path}: a research artifact with no row in the ledger`);
  faults.push(...queueFaults({ queue: ledger.builderQueue, catalogIds, today }));
  return faults;
}

/**
 * The builder queue: lessons the research lane filed that the NAS builder has
 * not finished, read from the NAS's own rows (DR-1360). Same end states.
 */
export function queueFaults({ queue, catalogIds = new Set(), today }) {
  if (queue == null) return [];
  if (!Array.isArray(queue.rows)) return ['builderQueue has no rows array'];
  const faults = [];
  const seen = new Set();
  for (const q of queue.rows) {
    const id = q && q.row;
    if (!id) {
      faults.push('builderQueue: a row with no row id');
      continue;
    }
    const at = `builderQueue ${id.slice(0, 8)}`;
    if (seen.has(id)) faults.push(`${at}: two rows`);
    seen.add(id);
    if (!STATES.includes(q.state)) {
      faults.push(`${at}: ends in exactly one state (${STATES.join(', ')}), not ${q.state}`);
      continue;
    }
    if (q.state === 'lesson') {
      const ids = Array.isArray(q.lessons) ? q.lessons : [];
      if (!ids.length) faults.push(`${at}: state lesson names no lesson ids`);
      for (const l of ids) if (!catalogIds.has(l)) faults.push(`${at}: lesson ${l} does not resolve in the catalog`);
    }
    if (q.state === 'hold') {
      if (!said(q.reason)) faults.push(`${at}: a hold needs its reason`);
      if (!DATE.test(String(q.reReview))) faults.push(`${at}: a hold needs a reReview date (YYYY-MM-DD)`);
      else if (q.reReview < today)
        faults.push(`${at}: the hold is past its re-review date (${q.reReview}); re-read the census, then close it or re-date it with a why`);
    }
    if (q.state === 'not-a-lesson' && !said(q.reason)) faults.push(`${at}: not-a-lesson needs its reason`);
  }
  return faults;
}

/** The measured counts the guard prints. */
export function ledgerCounts(ledger) {
  const rows = (ledger && ledger.rows) || [];
  const bound = rows.filter((r) => r.lessonBound === true);
  const by = (s) => bound.filter((r) => r.state === s).length;
  return {
    rows: rows.length,
    sources: rows.filter((r) => r.path.startsWith(`${SOURCES_DIR}/`)).length,
    notes: rows.filter((r) => !r.path.startsWith(`${SOURCES_DIR}/`)).length,
    lessonBound: bound.length,
    notLessonBound: rows.length - bound.length,
    lesson: by('lesson'),
    hold: by('hold'),
    notALesson: by('not-a-lesson'),
    queued: ((ledger && ledger.builderQueue && ledger.builderQueue.rows) || []).length,
    queuedBuilt: ((ledger && ledger.builderQueue && ledger.builderQueue.rows) || []).filter((q) => q.state === 'lesson').length,
  };
}
