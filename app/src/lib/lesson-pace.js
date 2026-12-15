// =============================================================================
// Lesson pace: how many lessons land, and how long one waits (DR-1880)
// =============================================================================
// Darrell asked how long each step of a lesson takes and how many land per day.
// The answer was not on any screen; it had to be worked out by hand from the
// pull request list. This is that sum, done by the app from the two reads the
// Ops board already makes (open pull requests, and the most recently closed
// ones), so it costs no new request against the GitHub budget.
//
// Truth rules (DR-0076): every number names its window; a list that came back
// full says it may be cut short; nothing measured renders as "not measured",
// never as zero.

export const LESSON_BRANCH = /^claude\/lesson-/;
export const OPEN_PAGE = 50; // fetchOps asks for 50 open pull requests
export const DAYS_SHOWN = 7;

export function isLessonBranch(branch) {
  return LESSON_BRANCH.test(String(branch || ''));
}

// The calendar day of a moment on the reader's own clock, as YYYY-MM-DD.
export function localDay(value, zone) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const opts = { year: 'numeric', month: '2-digit', day: '2-digit' };
  if (zone) opts.timeZone = zone;
  return new Intl.DateTimeFormat('en-CA', opts).format(d);
}

function median(nums) {
  if (!nums.length) return null;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

const HOUR = 60 * 60 * 1000;

export function lessonPace({ open, merges, now = Date.now(), zone } = {}) {
  const openKnown = Array.isArray(open);
  const mergesKnown = Array.isArray(merges);
  const openLessons = openKnown ? open.filter((p) => isLessonBranch(p.branch)) : [];
  const merged = mergesKnown ? merges.filter((p) => isLessonBranch(p.branch) && p.mergedAt && p.createdAt) : [];

  const waits = merged.map((p) => (new Date(p.mergedAt) - new Date(p.createdAt)) / HOUR).filter((h) => Number.isFinite(h) && h >= 0);
  const byDay = new Map();
  for (const p of merged) {
    const day = localDay(p.mergedAt, zone);
    if (day) byDay.set(day, (byDay.get(day) || 0) + 1);
  }
  const days = [...byDay.entries()]
    .map(([day, count]) => ({ day, count }))
    .sort((a, b) => (a.day < b.day ? 1 : -1))
    .slice(0, DAYS_SHOWN);
  const openAges = openLessons.map((p) => (p.createdAt ? (now - new Date(p.createdAt)) / HOUR : NaN)).filter((h) => Number.isFinite(h) && h >= 0);
  // The closed read is "the 100 most recently updated", so its true window is
  // the oldest merge of ANY kind in it, not the oldest lesson merge.
  const windowStart =
    mergesKnown && merges.length
      ? merges
          .map((p) => p.mergedAt)
          .filter(Boolean)
          .sort()[0] || null
      : null;

  return {
    openKnown,
    mergesKnown,
    openNow: openKnown ? openLessons.length : null,
    openMayBeCut: openKnown && open.length >= OPEN_PAGE,
    oldestOpenHours: openAges.length ? Math.max(...openAges) : null,
    mergedInWindow: mergesKnown ? merged.length : null,
    mergedLast24h: mergesKnown ? merged.filter((p) => now - new Date(p.mergedAt) <= 24 * HOUR).length : null,
    typicalHoursToMerge: median(waits),
    longestHoursToMerge: waits.length ? Math.max(...waits) : null,
    days,
    windowStart,
  };
}

// "6.9 hours", "3.2 days", "40 minutes": one unit, sized to the wait.
export function plainHours(h) {
  if (h == null || !Number.isFinite(h)) return 'not measured';
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} minutes`;
  if (h < 48) return `${Math.round(h * 10) / 10} hours`;
  return `${Math.round((h / 24) * 10) / 10} days`;
}
