// What the app keeps about an application, said where the landlord reads it (DR-2392).
// Darrell 2026-12-25: "how the data is saved or not in each situation?!!!!! Also how to
// permanently delete test etc." Each line is what the database does, and a test holds
// the lines to the database's own words.
import supabase from '../../lib/supabase.js';

/** Every situation, one line each. */
export const WHAT_IS_KEPT = Object.freeze([
  ['They start and close the page before Send', 'Nothing is saved. They start again.'],
  ['They press Send', 'Every answer, the home, the time, and a signed copy of what they agreed to. Never a Social Security or driver’s license number.'],
  ['They add answers or papers later', 'Added to the same application. What they said first is never changed.'],
  ['You mark it, approve it or decline it', 'Each change is kept: the day, who did it, and the reason. The applicant never sees the reason.'],
  ['They withdrew', 'All of it is kept, under Past applications.'],
  ['You call a landlord or a reference', 'Each call is its own note, kept with the application.'],
  ['They move in', 'Their answers are copied to the home’s record. The application stays too.'],
  ['It came from your old form', 'Every answer, with the day they really sent it. Pay stubs stay in Google Drive.'],
  ['You delete it for good', 'All of it goes: answers, papers, calls, reasons and the signed copy. Only a note that one was deleted stays, with no name.'],
]);

/** The nightly copies of the database that still hold it (infra/nas-db-backup, BACKUP_KEEP). */
export const BACKUPS_KEPT = 14;

const TWO_YEARS = 2 * 365.25 * 86400000;
/** A federal fair housing suit may be brought for two years (42 U.S.C. 3613(a)(1)(A)). */
export function keepUntil(app = {}, now = Date.now()) {
  const from = Date.parse(app.decided_at || app.created_at || '');
  return Number.isFinite(from) && from + TWO_YEARS > now ? new Date(from + TWO_YEARS) : null;
}

const plain = (s) =>
  String(s || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
export const sameName = (a, b) => plain(a) === plain(b);

const ask = async (go) => {
  try {
    const { data, error } = await go();
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'the server could not be reached' };
  }
};
export const loadMarks = (id, c = supabase) =>
  ask(() => c.from('application_marks').select('status, reason, by_name, at').eq('application_id', id).order('at', { ascending: true }).limit(100));
export const deleteApplication = (id, { test = false, name = '' } = {}, c = supabase) =>
  ask(() => c.rpc('delete_application', { p_application: id, p_test: test, p_name: name }));
