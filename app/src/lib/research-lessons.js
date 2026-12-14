// =============================================================================
// research-lessons — what became of the lessons filed from his links (DR-1814)
// =============================================================================
// Darrell, 2026-12-08, on the Research page that said every link becomes a
// lesson: where are these lessons, and why are they not created automatically.
// MEASURED that day: 47 lesson rows had been filed from research and NONE had
// become a lesson; the page had no place that could say so. This reads the real
// rows (agent_inbox, tagged `lesson` + `from-research`, his own) and says, in
// words, how many were built, how many wait, how long, and why.
//
// It reads tags only, never a body. Every state comes from a tag a builder
// wrote on the row; a row with no word from any builder says exactly that.
// =============================================================================

export const FROM_RESEARCH_TAG = 'from-research';
export const FALLBACK_HOURS = 6;

const tagsOf = (r) => (r && Array.isArray(r.tags) ? r.tags.map(String) : []);
const after = (tags, prefix) => tags.filter((t) => t.startsWith(prefix)).map((t) => t.slice(prefix.length));

/** Why a waiting row waits, in plain words, from the newest reason a builder wrote on it. */
export function whyWaiting(tags) {
  const list = Array.isArray(tags) ? tags.map(String) : [];
  const reasons = [...after(list, 'cloud-reason:'), ...after(list, 'build-reason:')];
  const text = reasons.join(' ');
  if (!text) return 'No writer has taken it yet.';
  if (/rate-limited|HTTP 429|weekly limit/i.test(text)) return 'The house writer was over its limit.';
  if (/OAuth|transient/i.test(text)) return 'The house writer could not sign in.';
  if (/gates failed|verse failed/i.test(text)) return 'A draft was written and did not pass the checks.';
  if (/RuntimeError|Traceback|exit \d/i.test(text)) return 'The builder stopped with an error.';
  return 'The builder said why in words this page does not know yet.';
}

/** One lesson row's state: built | building | waiting, with what a person needs to see. */
export function lessonRowState(row, now = Date.now()) {
  const tags = tagsOf(row);
  const lessonId = after(tags, 'lesson-id:')[0] || '';
  if (tags.includes('lesson-captured')) {
    return { state: 'built', lessonId, pr: after(tags, 'lesson-pr:')[0] || '', published: tags.includes('lesson-published'), why: '' };
  }
  // A claim is live only while its newest stage is recent: an old claim is a dead one.
  const stamps = tags
    .map((t) => /^(?:build:[a-z]+|cloud-claim)@(.+)$/.exec(t))
    .filter(Boolean)
    .map((m) => Date.parse(m[1]))
    .filter(Number.isFinite);
  const newest = stamps.length ? Math.max(...stamps) : 0;
  if (tags.includes('lesson-building') && newest && now - newest < FALLBACK_HOURS * 3600 * 1000) {
    return { state: 'building', lessonId: '', pr: '', published: false, why: '' };
  }
  return { state: 'waiting', lessonId: '', pr: '', published: false, why: whyWaiting(tags) };
}

/** The rows → the counts the page prints. Rows not filed from research are ignored. */
export function researchLessonSummary(rows, now = Date.now()) {
  const filed = (Array.isArray(rows) ? rows : []).filter((r) => tagsOf(r).includes('lesson') && tagsOf(r).includes(FROM_RESEARCH_TAG));
  const out = { filed: filed.length, built: 0, building: 0, waiting: 0, oldestWaitingDays: 0, reasons: [], builtLessons: [], bySource: {} };
  const why = new Map();
  for (const r of filed) {
    const s = lessonRowState(r, now);
    out[s.state] += 1;
    if (s.state === 'built' && s.lessonId) out.builtLessons.push({ lessonId: s.lessonId, published: s.published });
    if (s.state === 'waiting') {
      why.set(s.why, (why.get(s.why) || 0) + 1);
      const at = Date.parse(r.created_at || '');
      if (Number.isFinite(at)) out.oldestWaitingDays = Math.max(out.oldestWaitingDays, Math.floor((now - at) / 86400000));
    }
    for (const src of after(tagsOf(r), 'research-source:')) out.bySource[src] = s;
  }
  out.reasons = [...why.entries()].map(([text, n]) => ({ text, n })).sort((a, b) => b.n - a.n);
  return out;
}

/** His own lesson rows filed from research: tags and dates only. { ok, rows, reason }. */
export async function fetchMyResearchLessons({ supabase, limit = 500 } = {}) {
  try {
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess?.session?.user?.id || null;
    if (!uid) return { ok: false, rows: [], reason: 'signed-out' };
    const { data, error } = await supabase
      .from('agent_inbox')
      .select('id, tags, created_at, created_by')
      .or(`tags.cs.${JSON.stringify([FROM_RESEARCH_TAG])}`)
      .eq('created_by', uid)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) return { ok: false, rows: [], reason: error.message };
    return { ok: true, rows: data || [], reason: '' };
  } catch (e) {
    return { ok: false, rows: [], reason: e?.message || 'unknown' };
  }
}
