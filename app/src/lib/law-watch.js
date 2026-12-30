// =============================================================================
// law-watch — what the weekly law reading found, for the Documents page (DR-2277)
// =============================================================================
// scripts/law-watch.mjs opens each law behind the rental papers every week and
// keeps the answer on one rolling issue. This reads it. A page that did not open
// is said as unread, and an old reading is said as old: neither is "unchanged".
// =============================================================================
import { GITHUB_SLUG, ghGetJson } from './github-ops.js';

const STALE_MS = 15 * 24 * 60 * 60 * 1000;
const NONE = Object.freeze({ at: null, stale: true, changed: [], unread: [], state: {} });

export function parseLawWatch(body, now = Date.now()) {
  let doc = null;
  try {
    doc = JSON.parse((/```json\s*\n([\s\S]*?)\n```/.exec(String(body || '')) || [])[1]);
  } catch {
    return NONE;
  }
  const at = Date.parse(doc?.checkedAt);
  if (!Array.isArray(doc?.rows) || !Number.isFinite(at)) return NONE;
  const of = (state) => doc.rows.filter((r) => r.state === state);
  return {
    at: doc.checkedAt,
    stale: now - at > STALE_MS,
    changed: of('changed'),
    unread: of('unread'),
    state: Object.fromEntries(doc.rows.map((r) => [r.id, r.state])),
  };
}

export async function fetchLawWatch(opts = {}) {
  try {
    const raw = await ghGetJson(
      `https://api.github.com/repos/${GITHUB_SLUG}/issues?labels=law-watch&state=all&sort=created&direction=desc&per_page=1`,
      opts.fetch
    );
    return parseLawWatch((Array.isArray(raw) ? raw.find((i) => i && !i.pull_request) : null)?.body, opts.now);
  } catch {
    return NONE;
  }
}

export function lawLine(w) {
  if (!w?.at) return 'The laws behind these papers are read again every week. The last reading could not be shown just now.';
  const day = new Date(w.at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  if (w.changed.length)
    return `The law has changed: ${w.changed.map((r) => `${r.name} (${r.why})`).join('; ')}. Have counsel look before you send a paper that rests on it.`;
  if (w.stale) return `The laws behind these papers were last read ${day}, which is too long ago to rely on.`;
  if (w.unread.length) return `Read ${day}. ${w.unread.length} of ${Object.keys(w.state).length} law pages did not open; the rest are unchanged.`;
  return `The laws behind these papers were read again ${day} and have not changed.`;
}
