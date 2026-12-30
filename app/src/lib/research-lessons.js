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
  if (/reached its budget|passed its wall-clock/i.test(text)) return 'The tower ran out of time before it finished writing.';
  if (/placement /i.test(text)) return 'It belongs in another course than the one the tower writes for.';
  if (/no version passed every gate/i.test(text)) return 'A draft was written and did not pass the checks.';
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

const DAY = 86400000;
/**
 * HOW LONG THE LINE TAKES, from what really happened in the last seven days (Darrell, 2026-12-24:
 * "earliest and latest... timelines"). The page used to promise a second writer, two an hour, that
 * had been off for ten days (DR-2343). `clears` is 0 when more come in than go out.
 */
export function paceOf({ waiting, built, filed }, now = Date.now()) {
  const net = (built - filed) / 7;
  const at = waiting > 0 && net > 0 ? now + (waiting / net) * DAY : 0;
  return { built, filed, clears: at, allOut: waiting > 0 && built > 0 ? now + (waiting / (built / 7)) * DAY : 0 };
}
/** The pace, in words. */
export function paceWords(p, waiting) {
  if (!waiting) return '';
  const day = (t) => new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' });
  const done = `In the last seven days ${p.filed} came in and ${p.built} ${p.built === 1 ? 'was' : 'were'} built.`;
  if (!p.built) return `${done} The line is not moving.`;
  if (p.clears) return `${done} At that pace the line is clear about ${day(p.clears)}.`;
  return `${done} More come in than go out, so the line does not clear at that pace. The ones waiting today would be done about ${day(p.allOut)}.`;
}

const RANK = { waiting: 0, building: 1, built: 2 };

/** The rows → the counts the page prints. Rows not filed from research are ignored. */
export function researchLessonSummary(rows, now = Date.now()) {
  const filed = (Array.isArray(rows) ? rows : []).filter((r) => tagsOf(r).includes('lesson') && tagsOf(r).includes(FROM_RESEARCH_TAG));
  // ONE TEACHING IS COUNTED ONCE. A link sent twice files two rows; it is one lesson to build
  // (Darrell, 2026-12-24: "We don't want to inflate numbers. We want to make sure that they're right.")
  const teachings = new Map();
  for (const r of filed) {
    const key = after(tagsOf(r), 'research-source:')[0] || r.id;
    const s = lessonRowState(r, now);
    const was = teachings.get(key);
    if (!was || RANK[s.state] > RANK[was.state]) teachings.set(key, { state: s.state });
  }
  const many = (state) => [...teachings.values()].filter((t) => t.state === state).length;
  const out = { rows: filed.length, filed: teachings.size, built: many('built'), building: many('building'), waiting: many('waiting'), oldestWaitingDays: 0, reasons: [], builtLessons: [], bySource: {} };
  const why = new Map();
  const said = new Set();
  for (const r of filed) {
    const s = lessonRowState(r, now);
    if (s.state === 'waiting' && teachings.get(after(tagsOf(r), 'research-source:')[0] || r.id).state !== 'waiting') continue; // its other copy is built
    if (s.state === 'built' && s.lessonId) out.builtLessons.push({ lessonId: s.lessonId, published: s.published });
    if (s.state === 'waiting') {
      const key = after(tagsOf(r), 'research-source:')[0] || r.id;
      if (!said.has(key)) why.set(s.why, (why.get(s.why) || 0) + 1);
      said.add(key);
      const at = Date.parse(r.created_at || '');
      if (Number.isFinite(at)) out.oldestWaitingDays = Math.max(out.oldestWaitingDays, Math.floor((now - at) / 86400000));
    }
    for (const src of after(tagsOf(r), 'research-source:')) out.bySource[src] = s;
  }
  const lately = (t) => Number.isFinite(t) && now - t < 7 * DAY && t <= now;
  const finished = (r) => Math.max(0, ...tagsOf(r).map((t) => Date.parse((/^build:(?:published|captured)@(.+)$/.exec(t) || [])[1] || '')).filter(Number.isFinite));
  out.pace = paceOf({ waiting: out.waiting, built: filed.filter((r) => lessonRowState(r, now).state === 'built' && lately(finished(r))).length, filed: filed.filter((r) => lately(Date.parse(r.created_at || ''))).length }, now);
  out.lessons = new Set(out.builtLessons.map((b) => b.lessonId)).size;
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
