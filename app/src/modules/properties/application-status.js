// =============================================================================
// application-status — where an application stands, for the one who sent it
// =============================================================================
// Darrell, 2026-12-23: "Do they see that it's being reviewed when we press that
// button?" The link carries the application's own id, made on the applicant's
// phone and kept there; whoever holds it reads one word and a date (0359).
// =============================================================================
import { CANONICAL_APP_ORIGIN } from '../../lib/app-share.js';
import { POE_PROPERTIES } from './config.js';
import { isRentedDoor } from '../../lib/door-occupancy.js';
import { THE_RULE, waitingText } from './waiting-list.js';

const KEPT = 'poe-properties:my-application';
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function statusUrl(id) {
  return `${CANONICAL_APP_ORIGIN}${POE_PROPERTIES.scope}?application=${id}`;
}

export function readStatusTarget(search = '') {
  const id = new URLSearchParams(String(search || '')).get('application');
  return ID.test(id || '') ? id.toLowerCase() : null;
}

const ALL = `${KEPT}s`;
/** Every application sent from this phone, newest first. One kept only the last, and lost the first (DR-2319). */
export function myKeptApplications() {
  try {
    const last = window.localStorage.getItem(KEPT);
    const all = JSON.parse(window.localStorage.getItem(ALL) || '[]').filter((k) => ID.test(k?.id || ''));
    return ID.test(last || '') && !all.some((k) => k.id === last) ? [{ id: last, place: '' }, ...all] : all;
  } catch {
    return [];
  }
}

export function keepMyApplication(id, place = '') {
  try {
    const all = [{ id, place }, ...myKeptApplications().filter((k) => k.id !== id)].slice(0, 20);
    window.localStorage.setItem(ALL, JSON.stringify(all));
    window.localStorage.setItem(KEPT, id);
  } catch {
    /* a private window: the link itself still works */
  }
}

/** A question asked before applying (DR-2582): its own link, and the ones this phone sent. */
export const questionUrl = (id) => `${CANONICAL_APP_ORIGIN}${POE_PROPERTIES.scope}?question=${id}`;
export function readQuestionTarget(search = '') {
  const id = new URLSearchParams(String(search || '')).get('question');
  return ID.test(id || '') ? id.toLowerCase() : null;
}
const ASKED = 'poe-properties:my-questions';
export function myKeptQuestions() {
  try {
    return JSON.parse(window.localStorage.getItem(ASKED) || '[]').filter((k) => ID.test(k?.id || ''));
  } catch {
    return [];
  }
}
export function keepMyQuestion(id, place = '') {
  try {
    window.localStorage.setItem(ASKED, JSON.stringify([{ id, place }, ...myKeptQuestions().filter((k) => k.id !== id)].slice(0, 20)));
  } catch {
    /* a private window: the link itself still works */
  }
}

const PROOFS = `${KEPT}-proof`;
/** The cell number or email they applied with, kept on their own phone so their messages open without asking again (DR-2578). */
export function myProof(id) {
  try {
    return String(JSON.parse(window.localStorage.getItem(PROOFS) || '{}')[id] || '');
  } catch {
    return '';
  }
}
export function keepMyProof(id, proof) {
  try {
    const all = JSON.parse(window.localStorage.getItem(PROOFS) || '{}');
    window.localStorage.setItem(PROOFS, JSON.stringify({ ...all, [id]: String(proof || '').trim() }));
  } catch {
    /* a private window: it is asked for again next time */
  }
}

export const myKeptApplication = () => myKeptApplications()[0]?.id || null;

/**
 * The whole answer to someone who was not chosen. Darrell, 2026-12-24: "we just
 * say another applicant was selected... that's it". No reason is given or
 * offered. "Another applicant was selected" is said once someone has been: a
 * home still empty after that sentence is how a true no is made to look false.
 */
export const NOT_SELECTED = 'We had to choose from everyone who applied, and your application was not selected.';
export const ANOTHER_SELECTED = 'We had to choose from everyone who applied, and another applicant was selected.';

/** Has somebody else been chosen for the home this person applied for? */
export function someoneElseChosen(app = {}, applications = [], rentals = []) {
  if (!app.rental_id) return false;
  if (applications.some((o) => o?.id !== app.id && o?.rental_id === app.rental_id && o?.status === 'approved' && !o.imported_from)) return true;
  const home = rentals.find((r) => r?.id === app.rental_id);
  return Boolean(home && !home.listed_at && isRentedDoor(home));
}

/** What each mark says to the applicant. A reason is never sent to this page. */
export const STANDS_AS = Object.freeze({
  submitted: { title: 'We have it', body: 'Your application is in, and it is safe with us. We read every one ourselves. When we start on yours, this page will say Being reviewed. You do not need to do anything else.' },
  reviewing: { title: 'Being reviewed', body: 'We are looking at your application now. We call your landlords and references, so please let them know to expect us. Then we call or text you.' },
  approved: { title: 'Approved', body: 'You are approved. We will call or text you about the lease and moving in, and send you the link that opens your home. That is when you make your login: your cell number and a PIN.' },
  waitlisted: {
    title: 'Approved, on the waiting list',
    body: `You are approved. ${THE_RULE} We go by the same rule with everyone. The day you have both, call or text us.`,
  },
  declined: { title: 'Not selected', body: `Thank you for applying. ${NOT_SELECTED} You are welcome to apply for another home.` },
  withdrawn: { title: 'Withdrawn', body: 'This application is closed. If that is not right, call us.' },
});

/** The home they were on the list for went to somebody else. */
export const HOME_GONE = 'That home has gone to another approved person. You are still approved, and we will call or text you about another home.';

/** Asking for what was left blank, with the link that opens those questions. */
export function finishText(app = {}) {
  const first = String(app.applicant_name || '')
    .trim()
    .split(/\s+/)[0];
  return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. Thank you for applying. Our form did not show you every question, and we need the rest before we can decide. Please open this link and fill them in: ${statusUrl(app.id)}`;
}

/** The words the landlord texts, with the link in them. */
export function statusText(app = {}, { chosen = false } = {}) {
  const first = String(app.applicant_name || '')
    .trim()
    .split(/\s+/)[0];
  if (app.status === 'waitlisted') return waitingText(app, { gone: chosen, link: statusUrl(app.id) });
  if (app.status === 'declined') {
    return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. Thank you for applying. ${chosen ? ANOTHER_SELECTED : NOT_SELECTED} You are welcome to apply for another home.`;
  }
  return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. You can see where your application stands here any time: ${statusUrl(app.id)}`;
}
