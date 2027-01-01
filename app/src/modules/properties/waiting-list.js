// =============================================================================
// waiting-list — approved, and the home is not promised yet (DR-2566)
// =============================================================================
// Darrell, 2026-12-30: an applicant is good, and will not have the first month's
// rent and the deposit until the 8th. "We want to be able to say approved.
// However, if someone comes in before that time and has the first month rent and
// deposit and has a good record... they would obviously get the place."
//
// One rule, the same for everybody and told to everybody: the home goes to the
// first approved person who brings both. Nothing here takes money or counts it;
// it keeps the day they said, and the day it came. Pure.
// =============================================================================
import { isRentedDoor } from '../../lib/door-occupancy.js';
import { doorLabel } from './showcase.js';
import { isOwnHome } from './homes.js';

export const THE_RULE = 'The home goes to the first approved person who brings the first month’s rent and the deposit.';
/** What anybody looking is told about a home with somebody on its list (DR-2620). Never who, how many, or what day. */
export const PENDING_LINE = `Someone is approved for this home and is getting the money together. ${THE_RULE} You can still apply.`;
export const WAIT_REASON = 'Meets our standard for this home. Waiting on the first month’s rent and the deposit.';
export const PAID_REASON = 'Meets our standard for this home, and was the first approved person with the first month’s rent and the deposit.';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Today in Champaign, as a day. */
export const today = (at = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(at);
export const dayWords = (d) =>
  DAY.test(d || '') ? new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '';

/** The day to start from: the one on the list, or the one they wrote on the application. */
export const moneyDay = (app = {}) => [app.money_on, app.answers?.['unit.moneyOn']].find((d) => DAY.test(d || '')) || '';

/** Who has this home: approved for it and not history. Never the person asked about. */
export function whoHasIt(app = {}, applications = []) {
  if (!app.rental_id) return null;
  const since = Date.parse(app.created_at || '') - 30 * 86400000;
  return (
    applications.find(
      (o) => o?.id !== app.id && o?.rental_id === app.rental_id && o.status === 'approved' && !o.imported_from && !(Date.parse(o.decided_at || '') <= since)
    ) || null
  );
}

/** The day has come, or gone by, and the home is still open: somebody should call. */
export const dayIsHere = (app = {}, now = today()) => app.status === 'waitlisted' && DAY.test(app.money_on || '') && app.money_on <= now;

/**
 * Every home with somebody on its list: [{ key, place, rental, has, rows }]. The
 * soonest day is first, then whoever was approved first; no day given is last.
 */
export function waitingLists(applications = [], rentals = [], now = today()) {
  const homes = new Map();
  for (const app of applications) {
    if (app?.status !== 'waitlisted') continue;
    const key = app.rental_id || 'none';
    if (!homes.has(key)) homes.set(key, []);
    homes.get(key).push(app);
  }
  return [...homes].map(([key, apps]) => {
    const rental = rentals.find((r) => r?.id === key) || null;
    return {
      key,
      rental,
      place: rental ? doorLabel(rental) : 'No home named',
      has: whoHasIt(apps[0], applications),
      rows: apps
        .sort(
          (a, b) =>
            String(a.money_on || '9999').localeCompare(String(b.money_on || '9999')) || String(a.decided_at || '').localeCompare(String(b.decided_at || ''))
        )
        .map((app) => ({ app, here: dayIsHere(app, now), line: dayLine(app, now) })),
    };
  });
}

export function dayLine(app = {}, now = today()) {
  const d = app.money_on;
  const theirs = app.money_said_at ? ' They set this day themselves.' : '';
  if (!DAY.test(d || '')) return 'No day given yet. Ask when they will have it.';
  if (d === now) return `Today is the day they said. Call them.${theirs}`;
  if (d < now) return `They said ${dayWords(d)}, and that day has gone by. Call them.${theirs}`;
  return `Will have it ${dayWords(d)}.${theirs}`;
}

/** Homes to offer somebody whose home has gone: empty, ours to rent, and not the one they are on. */
export const homesToOffer = (app = {}, rentals = []) => rentals.filter((r) => r?.id && r.id !== app.rental_id && !isOwnHome(r) && !isRentedDoor(r));

/** What is written when a day changes, or somebody is offered another home. */
export function planDay(app = {}, day, now = today()) {
  if (app.status !== 'waitlisted') throw new Error('Only somebody on the waiting list has a day.');
  if (!DAY.test(day || '')) throw new Error('Choose the day they will have it.');
  if (day < now) throw new Error('That day has gone by. Choose today or a day after it.');
  return { money_on: day, money_said_at: null };
}
export function planOffer(app = {}, rental = null, from = '') {
  if (!rental?.id) throw new Error('Choose the home to offer.');
  return { rental_id: rental.id, decision_reason: `Still approved. Moved from ${from || 'the home they applied for'} to ${doorLabel(rental)}.` };
}

const first = (app) =>
  String(app.applicant_name || '')
    .trim()
    .split(/\s+/)[0];
/** The words texted to somebody on the list. The same rule, in the same words, to everybody. */
export function waitingText(app = {}, { gone = false, link = '' } = {}) {
  const hi = `Hi${first(app) ? ` ${first(app)}` : ''}, this is Poe Properties.`;
  if (gone)
    return `${hi} The home you applied for has gone to another approved person. You are still approved, and we will reach out about another home. Your page: ${link}`;
  const d = dayWords(app.money_on);
  return `${hi} You are approved, and you are on the waiting list for the home. ${THE_RULE} ${d ? `You told us ${d}.` : 'Tell us the day you will have both.'} If you have it sooner, or the day changes, tell us here: ${link}`;
}
