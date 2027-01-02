// =============================================================================
// comes-around — what the church did at this time in years past (DR-2634)
// =============================================================================
// Darrell 2027-01-01: "remember even historical things so that the community
// knows that something's coming up or expected." The calendar keeps what was. So
// under a month that is here or still to come it shows what was on in the same
// month of the last two years and is not on this year's calendar. It says
// what happened and when; it never says it is coming (DR-2698), and one a
// person called a one-off is left out (`once`).
// =============================================================================
const MOVED = /\b(\d+(st|nd|rd|th)|annual|part [ivx\d]+|[ivx]+)\b/gi;
/** The name without what changes from year to year: "45th Annual Shepherd's Day" and "44th Annual Shepherd's Day" are one. */
export const plainName = (title) =>
  String(title || '')
    .toLowerCase()
    .replace(/:.*$/, '')
    .replace(/,.*$/, '')
    .replace(MOVED, ' ')
    .replace(/[^a-z]+/g, ' ')
    .trim();
// A visit by a guest speaker or a closed office does not come around.
const NOT_YEARLY = /^(guest speaker|office closed)/;
/** Could a thing by this name come round again, or was it a visit or a closed office? */
export const comesRound = (title) => !NOT_YEARLY.test(plainName(title));

/** The same month, `back` years before: { from, to }. */
export function monthBefore(day, back) {
  const y = Number(day.slice(0, 4)) - back;
  const m = Number(day.slice(5, 7));
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, '0');
  return { from: `${y}-${mm}-01`, to: `${y}-${mm}-${String(last).padStart(2, '0')}` };
}

/** Pure. `past`: what was on then, newest year first; `now`: what is on this month. Each once, by its day of the month. */
export function comesAround(past, now) {
  const have = new Set(now.map((o) => plainName(o.title)));
  const seen = new Set();
  return past
    .filter((o) => {
      const name = plainName(o.title);
      if (!name || o.off || o.once || o.kind === 'movie' || NOT_YEARLY.test(name) || have.has(name) || seen.has(name)) return false;
      seen.add(name);
      return true;
    })
    .sort((a, b) => a.day.slice(5).localeCompare(b.day.slice(5)));
}
