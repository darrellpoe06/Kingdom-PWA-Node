// =============================================================================
// keep-who-lives-here — what the app already knows about a tenant is kept (DR-2323)
// =============================================================================
// Darrell, 2026-12-24: "We already show who stays where. We just don't let the
// data stay. Fix it." The app matched a tenant to their own application on one
// page and waited for a press to write it down. It writes it down by itself now.
//
// Only gaps are filled, and only where the match is certain (fillPlan). An answer
// somebody took away stays away. A home with no tenancy yet is left to the button,
// since a list still loading would look the same as none.
// =============================================================================
import { isPast } from './applications.js';
import { loadApplications } from './applications-cloud.js';
import { fillFromApplication, loadRecordChanges, loadTenantForms } from './tenant-form-cloud.js';
import { APPLICATIONS_CHANGED, detailsFromApplication, fillPlan } from './past-applications.js';
import { homesBoard } from './tenant-form.js';

const CLOUD = { loadApplications, loadTenantForms, loadRecordChanges, fillFromApplication };

/** Answers that were on this record once and were emptied by a person. */
export const takenAway = (changes = [], answers = {}) =>
  new Set((changes || []).flatMap((c) => Object.keys(c.changes || {}).filter((k) => String(c.changes[k]?.was || '').trim() && !answers[k])));

/** True when a home still has something to gain, beyond what a person took away. */
export function stillGains({ row, app, adds }, gone = new Set()) {
  const missing = Object.keys(detailsFromApplication(app)).filter((k) => !row.answers[k]);
  return adds > missing.filter((k) => gone.has(k)).length;
}

let running = false;

/** Fill what is missing. Returns the homes written: ['1 Main']. */
export async function keepWhoLivesHere({ rentals = [], doors = [], invites = [] } = {}, io = CLOUD) {
  if (running || !rentals.length || !doors.length) return [];
  running = true;
  try {
    const [forms, apps] = await Promise.all([io.loadTenantForms(), io.loadApplications()]);
    if (!forms?.ok || !apps?.ok) return [];
    const rows = homesBoard({ rentals, doors, invites, requests: forms.requests, details: forms.details });
    const kept = [];
    for (const { row, app, adds } of fillPlan(rows, apps.applications)) {
      if (!row.door) continue;
      const past = await io.loadRecordChanges(row.door.id);
      if (!past?.ok) continue;
      const gone = takenAway(past.changes, row.answers);
      if (!stillGains({ row, app, adds }, gone)) continue;
      const r = await io.fillFromApplication({ row: { ...row, livesHere: row.livesHere && isPast(app) }, app, leave: gone });
      if (r?.ok) kept.push(row.place);
    }
    if (kept.length && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(APPLICATIONS_CHANGED));
    return kept;
  } finally {
    running = false;
  }
}
