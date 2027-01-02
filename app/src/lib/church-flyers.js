// =============================================================================
// church-flyers — which of the office's flyers are still to come (DR-2267)
// =============================================================================
// Darrell, 2026-12-23, over a flyer for December 13 under "Current events": "we
// have an older flyer... why..."
//
// A flyer is a picture; its day is not written anywhere a program can read. It
// is learned from the church calendar, by name, or from a date in the file's
// own name. The office's slideshow runs newest first, so a flyer nobody can date
// is an earlier one, except the very newest, which is shown as the latest and
// never called current. Pure.
// =============================================================================
const COMMON = new Set(
  'the of and in a at church day days sunday service services flyer month week annual our present presents worship event 2025 2026 2027'.split(' ')
);

const telling = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !COMMON.has(w) && !/^\d{1,2}(st|nd|rd|th)?$/.test(w));

/** "men-s-fellowship-06272026.jpg" -> "2026-06-27" */
function dayInName(path) {
  const m = /(?:^|[-_])(\d{2})(\d{2})(20\d{2})(?=[-_.]|$)/.exec(
    String(path || '')
      .split('/')
      .pop()
  );
  return m && Number(m[1]) <= 12 && Number(m[2]) <= 31 ? `${m[3]}-${m[1]}-${m[2]}` : '';
}

/** The last day of the event a flyer is for, as YYYY-MM-DD, or '' when nobody has said. */
export function flyerDay(flyer = {}, events = []) {
  // The calendar holds this very picture on a day: nobody has to work it out from a name (DR-2715).
  const held = (events || []).filter((e) => e?.picture && (e.picture === flyer.src || e.picture === flyer.path));
  if (held.length)
    return held
      .map((e) => e.endDate || e.date)
      .sort()
      .at(-1);
  const named = dayInName(flyer.path);
  if (named) return named;
  const mine = telling(flyer.name);
  if (!mine.length) return '';
  const days = (events || [])
    .filter((e) => {
      const theirs = telling(e?.name);
      if (!theirs.length) return false;
      const [few, many] = mine.length <= theirs.length ? [mine, theirs] : [theirs, mine];
      return few.every((w) => many.includes(w));
    })
    .map((e) => e.endDate || e.date)
    .filter(Boolean)
    .sort();
  return days[days.length - 1] || '';
}

/**
 * @returns {{current: object[], latest: object|null, earlier: object[]}} in the
 * office's order. `current` are known to be still to come. `latest` is the
 * newest flyer when nobody has said its day: the newest, and no more than that.
 */
export function currentFlyers(flyers = [], events = [], todayKey = '') {
  const days = flyers.map((f) => flyerDay(f, events));
  const coming = (e) => todayKey && (e.endDate || e.date) >= todayKey;
  // A flyer the calendar has for a day to come is shown, on the website's page or not, soonest first and with its day (DR-2715).
  const held = [];
  for (const e of [...(events || [])].sort((a, b) => String(a.date).localeCompare(String(b.date))))
    if (e.picture && coming(e) && !held.some((h) => h.src === e.picture))
      held.push({ path: `${e.picture}:${e.date}`, src: e.picture, name: e.name, day: e.date });
  const site = flyers.filter((f, i) => todayKey && days[i] && days[i] >= todayKey && !held.some((h) => h.src === f.src || h.src === f.path));
  const current = [...held, ...site];
  const latest = flyers.length && !days[0] && !held.some((h) => h.src === flyers[0].src) ? flyers[0] : null;
  return { current, latest, earlier: flyers.filter((f) => f !== latest && !site.includes(f) && !held.some((h) => h.src === f.src || h.src === f.path)) };
}
