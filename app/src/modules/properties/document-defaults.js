// =============================================================================
// document-defaults — a paper opens already finished from what we know (DR-2292)
// =============================================================================
// Darrell, 2026-12-24, over a lease that read "[leaseStart] and ends on
// [leaseEnd]": "why not the date we are in currently as a default unless it is
// from the past?" and "We have all this data that's useful that should be
// integrated." The tenant's own record, their application and the last answers
// given fill each blank; a date we do not hold is today's, and can be changed.
// Pure.
// =============================================================================
import { applicationsFor } from './past-applications.js';

const ISO = /^(\d{4})-(\d{2})-(\d{2})/;
const text = (v) => String(v ?? '').trim();

/** "2026-12-24" -> "December 24, 2026"; anything else as it was written. */
export function sayDate(v) {
  const m = ISO.exec(text(v));
  return m
    ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' })
    : text(v);
}

export function addDays(iso, n) {
  const m = ISO.exec(text(iso));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10) : '';
}

/** The last day of a one-year lease that starts on this day. */
export function yearFrom(iso) {
  const m = ISO.exec(text(iso));
  return m ? addDays(`${+m[1] + 1}-${m[2]}-${m[3]}`, -1) : '';
}

/**
 * The days a lease runs, and why. A lease still running prints its own dates.
 * One that has ended, or was never written down, starts today for a year: a
 * new lease is what is being written. What the past was is said beside it.
 */
export function leaseDates({ tenancy = null, details = {}, today = '' } = {}) {
  const start = text(tenancy?.lease_start).slice(0, 10);
  const end = text(tenancy?.lease_end).slice(0, 10);
  const since = details?.movedIn ? ` They moved in ${sayDate(details.movedIn)}.` : '';
  if (start && (end ? end >= today : yearFrom(start) >= today)) return { start, end: end || yearFrom(start), why: `From the record.${since}` };
  const fresh = { start: today, end: yearFrom(today) };
  if (end || start)
    return {
      ...fresh,
      why: `The lease on record ${end ? `ended ${sayDate(end)}` : `started ${sayDate(start)}`}, so this new one starts today for a year.${since} Change either day.`,
    };
  return { ...fresh, why: `No lease dates were on record, so this one starts today for a year.${since} Change either day.` };
}

/** The whole name, when the record holds the first one and their own application holds the rest. */
export function wholeName(name = '', tenant = {}, applications = []) {
  const have = text(name);
  if (!have || have.includes(' ')) return have;
  const theirs = applicationsFor({ id: tenant.rentalId, name: have, phone: tenant.phone }, applications).filter((l) => l.theirs);
  const full = [...new Set(theirs.map((l) => text(l.app.applicant_name).replace(/\s+/g, ' ')))].filter(
    (n) => n.toLowerCase().split(' ')[0] === have.toLowerCase()
  );
  return full.length === 1 ? full[0] : have;
}

/** "The most we can usually do is 2 months, even then it's a struggle" (Darrell, 2026-12-24; DR-2301). Ours to know, never printed. */
export const CARRY_MONTHS = 2;
const CARRY_DAYS = 60;
export function carryNote(rent) {
  const n = Number(rent);
  const cost = n > 0 ? `, about $${(n * CARRY_MONTHS).toLocaleString('en-US')} here` : '';
  return `Only you see this: the most we can usually carry is ${CARRY_MONTHS} months of rent${cost}. The mortgage on this home is still due each month.`;
}

/** Blanks that are days, picked on a calendar and printed in words. */
export const DAY_BLANKS = Object.freeze(['date', 'date of entry', 'date returned', 'day it is all caught up', 'day we talk again']);
/** The house's own choices: given once, offered again on the next lease. */
export const HOUSE_CHOICES = Object.freeze(['lateFee', 'rentersInsurance']);

export function defaultAnswers({ today = '', details = {}, house = {} } = {}) {
  const pets = text(details.pets);
  return Object.fromEntries(
    Object.entries({
      date: today,
      'date returned': today,
      'date of entry': addDays(today, 1),
      'day it is all caught up': addDays(today, CARRY_DAYS),
      'day we talk again': addDays(today, 14),
      'which month or months': sayDate(today).replace(/ \d+,/, ''),
      occupants: text(details.household),
      'name, kind, breed, color, age and weight': /^(no|none|n\/a)?$/i.test(pets) ? '' : pets,
      ...Object.fromEntries(HOUSE_CHOICES.map((k) => [k, house[k]])),
    }).filter(([, v]) => text(v))
  );
}
