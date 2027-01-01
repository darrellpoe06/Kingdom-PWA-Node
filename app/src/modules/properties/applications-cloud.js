// =============================================================================
// applications-cloud — the landlord's read and write of rental_applications
// =============================================================================
// Its own file (DR-2119): cloud.js is at its line ceiling, and the applicant's
// side (the INSERT, `submitApplication`) stays there with the public form.
// These two are the landlord's side, which did not exist until now.
// =============================================================================
import supabase from '../../lib/supabase.js';
import { sendSigned } from './sign-form.js';

const ok = (extra = {}) => ({ ok: true, ...extra });
const no = (reason, error) => ({ ok: false, reason, error: (error && error.message) || undefined });
const userId = async (client) => {
  try {
    return (await client.auth.getUser()).data?.user?.id || null;
  } catch {
    return null;
  }
};

/** The applicants whose last word is still ours to answer (DR-2578). A failed read never hides the applications; it is said beside them. */
async function whoIsWaitingOnAnAnswer(client) {
  const talk = new Map();
  try {
    const { data, error } = await client.from('application_messages').select('id, application_id, from_role, sent_at, settled_at').order('sent_at', { ascending: false }).limit(1000);
    if (error) return { talk, unread: !['PGRST205', '42P01'].includes(error.code) }; // a database from before 0463 has no such table
    const heard = new Set();
    for (const m of Array.isArray(data) ? data : []) {
      if (!m.application_id || heard.has(m.application_id)) continue;
      heard.add(m.application_id);
      if (m.from_role === 'applicant' && !m.settled_at) talk.set(m.application_id, { id: m.id, at: m.sent_at });
    }
    return { talk, unread: false };
  } catch {
    return { talk, unread: true };
  }
}

/** Questions asked before applying whose last word is still ours to answer, for the bell and the bar (DR-2582). It never throws. */
export async function questionsWaiting(client = supabase) {
  try {
    const { data, error } = await client
      .from('home_question_messages')
      .select('id, question_id, from_role, sent_at, settled_at, home_questions(asker_name, rental_id, stopped_at)')
      .order('sent_at', { ascending: false })
      .limit(1000);
    if (error) return no('read-failed', error);
    const heard = new Set();
    const waiting = [];
    for (const m of Array.isArray(data) ? data : []) {
      if (!m.question_id || heard.has(m.question_id)) continue;
      heard.add(m.question_id);
      const q = m.home_questions || {};
      if (m.from_role === 'asker' && !m.settled_at && !q.stopped_at) waiting.push({ id: m.id, at: m.sent_at, name: q.asker_name, rental_id: q.rental_id });
    }
    return ok({ questions: waiting });
  } catch (e) {
    return no('unexpected', e);
  }
}

/**
 * Every application this person may read (DR-2119). 0152's policy does the
 * scoping: the instance's own people and an application.review manager get
 * rows; anyone else gets none. Until this existed the table was written and
 * never read. A failed read is returned as a failure, so the screen cannot
 * say "none yet" over applications it could not load.
 */
export async function loadApplications(client = supabase) {
  const waiting = whoIsWaitingOnAnAnswer(client); // side by side, so it adds no wait; it never throws
  try {
    const { data, error } = await client
      .from('rental_applications')
      .select('*') // every column the reader may have, so a new one never breaks an older database
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) return no('read-failed', error);
    // A manager also gets the history of the past ones that are the landlord's to
    // open: who, where, when, and nothing they answered (0383, DR-2324).
    const h = client.rpc ? await client.rpc('past_applications_history') : {};
    const missing = h.error?.code === 'PGRST202' || h.error?.code === '42883'; // a database from before 0383 has no such list
    if (h.error && !missing) return no('read-failed', h.error);
    const { talk, unread } = await waiting;
    const have = new Set((data || []).map((a) => a.id));
    const closed = (Array.isArray(h.data) ? h.data : []).filter((a) => !have.has(a.id)).map((a) => ({ ...a, answers: {}, closed: true }));
    return ok({ talkUnread: unread, applications: [...(data || []).map((a) => (talk.has(a.id) ? { ...a, talk: talk.get(a.id) } : a)), ...closed].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))) });
  } catch (e) {
    return no('unexpected', e);
  }
}

/**
 * Record where an application stands. The patch comes from applications.js
 * `planDecision`, which has already refused a decision without a lawful
 * reason; the database refuses it again (0152). Who decided is stamped here,
 * from the session, never from the caller.
 */
export async function patchApplication(id, patch = {}, client = supabase) {
  if (!id) return no('no-application');
  try {
    const row = { ...patch };
    if (['approved', 'waitlisted', 'declined'].includes(row.status)) row.decided_by = await userId(client);
    const { data, error } = await client.from('rental_applications').update(row).eq('id', id).select('id, status, decision_reason, decided_at').single();
    if (error) return no('update-failed', error);
    return ok({ application: data });
  } catch (e) {
    return no('unexpected', e);
  }
}

/** History, filed once (0359): the landlord's old applications, with the day each was really sent. */
export async function importPastApplications(instanceId, rows, client = supabase) {
  try {
    const { data, error } = await client.rpc('import_past_applications', { p_instance: instanceId, p_rows: rows });
    return error ? no('import-failed', error) : ok({ added: data || 0 });
  } catch (e) {
    return no('unexpected', e);
  }
}

/** Which questions an applicant has already answered, by name only (0363). */
export async function myApplicationAnswered(id, client = supabase) {
  try {
    const { data, error } = await client.rpc('my_application_answered', { p_application: id });
    const row = Array.isArray(data) ? data[0] : data;
    return error || !row ? no('read-failed', error) : ok({ answered: row.answered || [], open: Boolean(row.open) });
  } catch (e) {
    return no('unexpected', e);
  }
}

/** The applicant fills in what they left blank. What they already said is never changed. */
export async function finishMyApplication(id, answers, client = supabase, words = '') {
  try {
    const { data, error } = await sendSigned(client, 'finish_my_application', { p_application: id, p_answers: answers }, words);
    return error ? no('write-failed', error) : ok({ filled: data || 0 });
  } catch (e) {
    return no('unexpected', e);
  }
}

/** One word about the application whose id this person holds (0359). */
export async function myApplicationStatus(id, client = supabase) {
  try {
    const { data, error } = await client.rpc('my_application_status', { p_application: id });
    if (error) return no('read-failed', error);
    const row = Array.isArray(data) ? data[0] : data;
    const said = { status: row?.status || 'none', sentAt: row?.sent_at || null, decidedAt: row?.decided_at || null };
    if (said.status !== 'waitlisted') return ok(said);
    // On the list: their own day, and whether the home has gone. Never to whom (0460).
    const w = await client.rpc('my_waiting_list', { p_application: id });
    const on = Array.isArray(w.data) ? w.data[0] : w.data;
    return ok({ ...said, moneyOn: on?.money_on || '', homeGone: Boolean(on?.home_gone) });
  } catch (e) {
    return no('unexpected', e);
  }
}

/** The applicant says the day they will have the first month's rent and the deposit (0460). */
export async function myMoneyDay(id, day, client = supabase) {
  try {
    const { data, error } = await client.rpc('my_money_day', { p_application: id, p_day: day });
    return error ? no('write-failed', error) : ok({ day: data });
  } catch (e) {
    return no('unexpected', e);
  }
}

/** For the bell: the applications, and the questions asked before one, side by side so neither waits on the other (DR-2582). */
export async function whoIsWaiting(client = supabase) {
  const [a, q] = await Promise.all([loadApplications(client), questionsWaiting(client)]);
  return q.ok && a.ok ? { ...a, questions: q.questions } : a;
}
