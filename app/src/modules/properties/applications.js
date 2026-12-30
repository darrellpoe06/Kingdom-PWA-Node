// =============================================================================
// applications — what the landlord reads once somebody has applied
// =============================================================================
// Darrell, 2026-12-20, from the landlord's own screen: "Tenant application
// can't be found?!!!!!" and "Already submitted today... we need that data and
// workflows to be flawless".
//
// MEASURED: `rental_applications` has had exactly one reader in this app, and
// it is the INSERT in cloud.js `submitApplication`. Migration 0152 lets the
// family and an `application.review` manager read and decide every row; no
// screen ever asked. An application was saved and then seen by nobody.
//
// This file is the pure half (DR-2119): how the rows are ordered and named,
// how a stored answer is put back under the question that asked it, and what a
// decision must carry before it is written. No answer is dropped: a key the
// form no longer has is still shown, under its own stored name.
// =============================================================================
import { APPLICATION_SECTIONS, screenDecisionReason } from './intake.js';
import { doorLabel } from './showcase.js';

export const APPLICATION_STATUSES = Object.freeze(['submitted', 'reviewing', 'approved', 'waitlisted', 'declined', 'withdrawn']);

export const STATUS_LABEL = Object.freeze({
  submitted: 'New',
  reviewing: 'Being reviewed',
  approved: 'Approved',
  waitlisted: 'Approved, waiting list',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
});

/** Still waiting on the landlord. */
export const isWaiting = (app = {}) => app.status === 'reviewing' || (app.status === 'submitted' && !app.imported_from);

/** Brought in from the old form and not taken up again since (0359): history, not work. */
export const isPast = (app = {}) => Boolean(app.imported_from) && app.status === 'submitted';

/** Nothing left to do on it, so it sits under Past applications (Darrell 2026-12-25). */
export const isDone = (app = {}) => isPast(app) || app.status === 'declined' || app.status === 'withdrawn';

const time = (iso) => {
  const t = Date.parse(iso || '');
  return Number.isFinite(t) ? t : 0;
};

/**
 * The applications in the order they are worked: the ones waiting first,
 * newest at the top, then the decided ones, newest at the top. Each row is
 * given the name of the door it was for, or says plainly that the door is no
 * longer on the list (0152: `rental_id` is set null when a door is deleted).
 */
export function applicationBoard(applications = [], rentals = []) {
  const doors = new Map(rentals.filter((r) => r && r.id).map((r) => [r.id, r]));
  const rows = applications
    .filter((a) => a && a.id)
    .map((a) => {
      const rental = a.rental_id ? doors.get(a.rental_id) || null : null;
      return {
        ...a,
        door: rental ? doorLabel(rental) : a.rental_id ? 'A door that is not on your list' : 'No door named',
        statusLabel: isPast(a) ? 'From your old form' : STATUS_LABEL[a.status] || String(a.status || 'unknown'),
        past: isPast(a),
        done: isDone(a),
        waiting: isWaiting(a),
      };
    })
    .sort((a, b) => Number(b.waiting) - Number(a.waiting) || time(b.created_at) - time(a.created_at));
  const waiting = rows.filter((r) => r.waiting).length;
  const past = rows.filter((r) => r.past).length;
  const now = rows.length - past;
  return {
    rows,
    waiting,
    past,
    done: rows.filter((r) => r.done).length,
    decided: now - waiting,
    statement:
      now === 0
        ? `No application is waiting on you.${past ? '' : ' None has been submitted yet.'}`
        : `${now} application${now === 1 ? '' : 's'}: ${waiting} waiting on you, ${now - waiting} decided or withdrawn.`,
  };
}

const said = (v) => v !== undefined && v !== null && String(v).trim() !== '';

const show = (field, v) => {
  if (Array.isArray(v)) return v.map((x) => show(field, x)).join(', ');
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (v && typeof v === 'object') return JSON.stringify(v);
  if (field?.type === 'yesno' && /^(yes|no)$/i.test(String(v))) return /^y/i.test(String(v)) ? 'Yes' : 'No';
  const day = field?.type === 'date' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
  if (day) return new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 12).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const opt = (field?.options || []).find((o) => String(o.value) === String(v));
  return opt ? opt.label : String(v);
};

/**
 * An application's answers under the questions that asked them, in the form's
 * own order. A question left blank is not listed. An answer stored under a key
 * the form does not have today is listed last, under "Other answers", by its
 * stored key: the form changes, and what a person wrote must not vanish.
 */
export function answerSections(app = {}, sections = APPLICATION_SECTIONS) {
  const answers = app.answers && typeof app.answers === 'object' ? app.answers : {};
  const used = new Set(['other.leftBlank', 'signed.words', 'signed.device']); // said above the answers, in words (DR-2280)
  const out = [];
  for (const s of sections) {
    const rows = [];
    for (const f of s.fields) {
      const k = `${s.id}.${f.id}`;
      if (!said(answers[k])) continue;
      used.add(k);
      rows.push({ key: k, label: f.label, value: show(f, answers[k]) });
    }
    if (rows.length) out.push({ id: s.id, title: s.title, rows });
  }
  const other = Object.keys(answers)
    .filter((k) => !used.has(k) && said(answers[k]))
    .sort()
    .map((k) => ({ key: k, label: k, value: show(null, answers[k]) }));
  if (other.length) out.push({ id: 'other', title: 'Other answers', rows: other });
  return out;
}

/**
 * What a change of status must carry before it is written.
 *
 * Approve and decline need a reason of ten characters or more, and the reason
 * may not rest on a protected class (DR-0101; `screenDecisionReason`). The
 * database holds the same two rules (0152 `rental_applications_decision_has_reason`),
 * so this refusal is said here, in words, before the write is tried.
 */
export function planDecision(app = {}, { status, reason = '', moneyOn = '', moneyIn = '' } = {}, { at = null } = {}) {
  if (!app.id) throw new Error('Which application? A decision needs the row.');
  if (!APPLICATION_STATUSES.includes(status)) throw new Error(`"${status}" is not a status an application can hold.`);
  if (status === app.status) throw new Error(`This application is already marked ${STATUS_LABEL[status].toLowerCase()}.`);
  const clean = String(reason || '').trim();
  const decides = status === 'approved' || status === 'waitlisted' || status === 'declined';
  if (decides) {
    const check = screenDecisionReason(clean);
    if (!check.ok) throw new Error(check.message);
  }
  const patch = { status };
  if (decides) {
    patch.decision_reason = clean;
    patch.decided_at = at || new Date().toISOString();
    // The day they will have the first month's rent and the deposit, and the day it came (DR-2566).
    if (status === 'waitlisted') patch.money_on = moneyOn || null;
    if (status === 'waitlisted') patch.money_in_on = null;
    if (status === 'approved' && moneyIn) patch.money_in_on = moneyIn;
  } else if (clean) {
    patch.decision_reason = clean;
  }
  return {
    patch,
    decides,
    statement: `${app.applicant_name || 'This applicant'}: ${STATUS_LABEL[status].toLowerCase()}.`,
  };
}
