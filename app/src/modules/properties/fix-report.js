// =============================================================================
// fix-report — who fixed what, how fast, and whether it stayed fixed (DR-2264)
// =============================================================================
// Darrell, 2026-12-22: "see who did the support, how quickly, how well, how
// long it stayed fixed."
//
// Pure. Every figure is counted off a job and the clock the database keeps on
// it (door_events, 0262): filed, sent to someone, marked fixed, opened again. A
// job with no such record is counted and not timed, and the count is said.
// =============================================================================
export const STAYED_FIXED_DAYS = 30;
export const NOBODY_NAMED = 'Nobody named';
const HOUR = 3600000;
const DAY = 24 * HOUR;

const ms = (iso) => {
  const t = Date.parse(iso || '');
  return Number.isFinite(t) ? t : null;
};
const plain = (s) =>
  String(s || '')
    .trim()
    .toLowerCase();
const middle = (list) => {
  const s = list.filter((n) => Number.isFinite(n) && n >= 0).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const doorOf = (r) => r.rental_id || r.tenancy_id || null;

/** "40 minutes", "5 hours", "3 days": the way a person says it. */
export function howLong(span) {
  if (span == null) return 'not timed';
  if (span < HOUR) {
    const n = Math.max(1, Math.round(span / 60000));
    return `${n} minute${n === 1 ? '' : 's'}`;
  }
  const hours = Math.round(span / HOUR);
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'}`;
  const days = Math.round(span / DAY);
  return `${days} days`;
}

/** One job's own times. */
function timed(request, events) {
  const at = (test) => events.filter(test).map((e) => ms(e.at));
  const filed = ms(request.created_at) ?? at((e) => e.event === 'filed')[0] ?? null;
  const sent = at((e) => (e.event === 'assigned' && e.to_value) || (e.event === 'status' && e.to_value === 'scheduled'))[0] ?? null;
  const fixes = at((e) => e.event === 'status' && e.to_value === 'resolved');
  const fixed = request.status === 'resolved' ? (fixes[fixes.length - 1] ?? null) : null;
  // Opened again after it was called fixed: the same job, not fixed the first time.
  const opened = at((e) => e.event === 'status' && e.from_value === 'resolved');
  const reopened = fixes.some((f) => opened.some((o) => o >= f && o - f <= STAYED_FIXED_DAYS * DAY));
  return { id: request.id, request, who: String(request.assigned_to_label || '').trim() || NOBODY_NAMED, door: doorOf(request), filed, sent, fixed, reopened };
}

/** The same trouble at the same home: the same area, or with none named, the same title. */
function sameTrouble(a, b) {
  if (!a.door || a.door !== b.door) return false;
  const [x, y] = [plain(a.request.area), plain(b.request.area)];
  return x || y ? x === y : plain(a.request.title) === plain(b.request.title) && plain(a.request.title) !== '';
}

/**
 * @returns {{people: object[], jobs: number, untimed: number}} busiest first
 */
export function fixReport({ requests = [], events = [] } = {}, now = Date.now()) {
  const byJob = new Map();
  for (const e of events || []) {
    if (!byJob.has(e.subject_id)) byJob.set(e.subject_id, []);
    byJob.get(e.subject_id).push(e);
  }
  const jobs = (requests || []).filter((r) => r && r.id && r.status !== 'cancelled' && r.status !== 'declined').map((r) => timed(r, byJob.get(r.id) || []));
  for (const j of jobs) {
    const again = j.fixed != null && jobs.some((o) => o.id !== j.id && o.filed > j.fixed && o.filed - j.fixed <= STAYED_FIXED_DAYS * DAY && sameTrouble(j, o));
    j.cameBack = j.reopened || again;
    j.judged = j.cameBack || (j.fixed != null && now - j.fixed >= STAYED_FIXED_DAYS * DAY);
  }
  const people = [...new Set(jobs.map((j) => j.who))].map((who) => {
    const mine = jobs.filter((j) => j.who === who);
    const done = mine.filter((j) => j.request.status === 'resolved');
    return {
      who,
      jobs: mine.length,
      fixed: done.length,
      open: mine.length - done.length,
      toSend: middle(mine.map((j) => (j.sent != null && j.filed != null ? j.sent - j.filed : NaN))),
      toFix: middle(done.map((j) => (j.fixed != null ? j.fixed - (j.sent ?? j.filed) : NaN))),
      cameBack: mine.filter((j) => j.cameBack).length,
      judged: mine.filter((j) => j.judged).length,
      list: mine.sort((a, b) => (b.filed || 0) - (a.filed || 0)),
    };
  });
  people.sort((a, b) => Number(a.who === NOBODY_NAMED) - Number(b.who === NOBODY_NAMED) || b.jobs - a.jobs || a.who.localeCompare(b.who));
  return { people, jobs: jobs.length, untimed: jobs.filter((j) => j.request.status === 'resolved' && j.fixed == null).length };
}

/** Whether it stayed fixed, in words that never call an unfinished 30 days a success. */
export function stayedFixed(p) {
  if (!p.fixed && !p.cameBack) return 'Nothing marked fixed yet';
  if (!p.judged) return `Too soon to say: ${STAYED_FIXED_DAYS} days have not passed`;
  const held = p.judged - p.cameBack;
  return `${held} of ${p.judged} stayed fixed ${STAYED_FIXED_DAYS} days${p.cameBack ? `, ${p.cameBack} came back` : ''}`;
}
