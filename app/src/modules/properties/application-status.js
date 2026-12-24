// =============================================================================
// application-status — where an application stands, for the one who sent it
// =============================================================================
// Darrell, 2026-12-23: "Do they see that it's being reviewed when we press that
// button?" The link carries the application's own id, made on the applicant's
// phone and kept there; whoever holds it reads one word and a date (0359).
// =============================================================================
import { CANONICAL_APP_ORIGIN } from '../../lib/app-share.js';
import { POE_PROPERTIES } from './config.js';

const KEPT = 'poe-properties:my-application';
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function statusUrl(id) {
  return `${CANONICAL_APP_ORIGIN}${POE_PROPERTIES.scope}?application=${id}`;
}

export function readStatusTarget(search = '') {
  const id = new URLSearchParams(String(search || '')).get('application');
  return ID.test(id || '') ? id.toLowerCase() : null;
}

export function keepMyApplication(id) {
  try {
    window.localStorage.setItem(KEPT, id);
  } catch {
    /* a private window: the link itself still works */
  }
}

export function myKeptApplication() {
  try {
    const id = window.localStorage.getItem(KEPT);
    return ID.test(id || '') ? id : null;
  } catch {
    return null;
  }
}

/** What each mark says to the applicant. A reason is never sent to this page. */
export const STANDS_AS = Object.freeze({
  submitted: { title: 'We have it', body: 'Your application is in. We have not started on it yet.' },
  reviewing: { title: 'Being reviewed', body: 'We are looking at your application now. Someone will call or text you about the next step.' },
  approved: { title: 'Approved', body: 'You are approved. Someone will call or text you about moving in.' },
  declined: { title: 'Not this time', body: 'We are not able to offer you this home. You may ask us why, and you are welcome to apply for another one.' },
  withdrawn: { title: 'Withdrawn', body: 'This application is closed. If that is not right, call us.' },
});

/** Asking for what was left blank, with the link that opens those questions. */
export function finishText(app = {}) {
  const first = String(app.applicant_name || '')
    .trim()
    .split(/\s+/)[0];
  return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. Thank you for applying. Our form did not show you every question, and we need the rest before we can decide. Please open this link and fill them in: ${statusUrl(app.id)}`;
}

/** The words the landlord texts, with the link in them. */
export function statusText(app = {}) {
  const first = String(app.applicant_name || '')
    .trim()
    .split(/\s+/)[0];
  return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. You can see where your application stands here any time: ${statusUrl(app.id)}`;
}
