// =============================================================================
// ministry-roster — who is on a team, for every team (DR-1052)
// =============================================================================
// Darrell, 2026-10-15, from his phone on the Choir tab: "Media?!!!!!!!!!! Other
// members of the other teams who should have access..."
//
// WHY THIS EXISTS, measured before it was written. The church names 23
// ministries in lib/church-ministries.js — bus, choir, band, MEDIA, ushers,
// security, hospitality, outreach, music, it, parking, deacons, prayer,
// missions, children, youth, college, administration, events, care and the
// rest. Across every migration and every lib on main there were exactly four
// membership predicates: user_in_instance (the whole house, not a team),
// user_in_choir, user_in_security, user_in_group. So 23 teams, one of them
// seatable. A Media volunteer could not be ON the media team anywhere in the
// system, and the only door that existed was being added to the CHOIR's roster
// as choir_role 'media' — a team as a role inside another team.
//
// 0296 adds the seat (ministry_members + user_in_ministry). This is the thin
// data layer over it, mirroring choir-sync's addMember/removeMember exactly so
// a reader who knows the choir knows this.
//
// THE MINISTRY ID IS THE REGISTRY'S ID, never free text typed at a call site:
// church-ministries.js is the one list the feedback picker, the staff ops list
// and the ministries surface already read, and a second vocabulary is the
// go-stale failure feedback-area-guard exists to catch.
import supabase from './supabase.js';
import { churchInstanceId } from './church-instance.js';
import { ask, askRoleIn } from './church-access.js';
import { ministryById } from './church-ministries.js';
import { listInstanceMembersStrict } from './member-roles.js';

async function currentSession() {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

/** Pure. A roster row as the app reads it. Exported for tests. */
export function toMemberShape(row) {
  return {
    id: row.id,
    ministry: row.ministry,
    userId: row.user_id ?? null,
    displayName: row.display_name ?? '',
    teamRole: row.team_role ?? 'member',
    job: row.job ?? 'member',
    duties: row.duties ?? '',
    servesWith: row.serves_with ?? null, // the leader they serve with (0472); null is the whole team's
    place: row.place ?? null, // where they stand in the team (0473); null is not placed yet
    linked: !!row.user_id,          // false = on the roster, no app account yet
    createdAt: row.created_at ?? null,
  };
}

/**
 * Pure. Is this a ministry the church actually names? Exported for tests.
 *
 * The roster is keyed by the registry's id, so a typo cannot quietly create a
 * team that exists only in one roster row and shows up nowhere else.
 */
export const isKnownMinistry = (id) => !!ministryById(id);

async function writeContext() {
  const session = await currentSession();
  if (!session) return { error: 'signed-out' };
  const tenantId = await churchInstanceId();
  if (!tenantId) return { error: 'no-church' };
  return { tenantId, userId: session.user.id };
}

/**
 * My role in the church, or null. Asks the same RPC getChoirAccess asks, so
 * the ministries surface and the choir surface cannot disagree about who the
 * caller is. Only owner/admin may edit a roster (0296 RLS); everyone else
 * reads the team they are on.
 */
export async function myChurchRole() {
  const session = await currentSession();
  if (!session) return null;
  const tenantId = await churchInstanceId();
  if (!tenantId) return null;
  // A read that could not be made is NOT a no (DR-1053).
  const answer = await askRoleIn(tenantId, 'ministries');
  return answer.ok ? (answer.value ?? null) : null;
}

/** Pure. Who may edit a roster — owner/admin, mirroring the 0296 write policy. */
export const canEditRoster = (role) => role === 'owner' || role === 'admin';

/**
 * The roster of ONE team. RLS returns rows only to that team and to
 * owner/admin (0296), so an empty list is an honest "you are not on this team
 * or it has nobody yet" — never a silent partial.
 */
export async function listMinistryMembers(ministry) {
  if (!isKnownMinistry(ministry)) return { ok: true, rows: [], reason: 'unknown-ministry' };
  const session = await currentSession();
  if (!session) return { ok: true, rows: [], reason: 'signed-out' };
  const tenantId = await churchInstanceId();
  if (!tenantId) return { ok: true, rows: [], reason: 'no-church' };
  const answer = await ask(() => supabase
    .from('ministry_members')
    .select('*')
    .eq('instance_id', tenantId)
    .eq('ministry', ministry)
    .order('display_name', { ascending: true }));
  // AN EMPTY ROSTER AND AN UNREAD ROSTER ARE DIFFERENT THINGS (DR-1053).
  // This returned [] for both until 2026-10-15, and the panel then told the
  // person "nobody is listed for Media that you can see — ask a director to
  // add you": a statement about their standing, assembled out of a failed
  // read. That is the exact defect the Choir tab showed Darrell an hour
  // before this file was written, reproduced in the surface built for his
  // own question about Media.
  if (!answer.ok) return { ok: false, rows: [], reason: answer.reason, message: answer.message };
  return { ok: true, rows: inOrder((answer.value ?? []).map(toMemberShape)), reason: 'answered' };
}

/** Am I on this team? Asks the database's own predicate, not a local guess. */
export async function amIOnMinistry(ministry) {
  if (!isKnownMinistry(ministry)) return false;
  const session = await currentSession();
  if (!session) return false;
  const tenantId = await churchInstanceId();
  if (!tenantId) return false;
  const { data, error } = await supabase.rpc('user_in_ministry', {
    instance_uuid: tenantId,
    ministry_in: ministry,
  });
  return error ? false : data === true;
}

/**
 * Seat someone on a team. Owner/admin only — enforced by ministry_members_write
 * RLS (0296), not by this function; this reports the refusal rather than
 * pretending it worked.
 *
 * userId null is deliberate and matches the choir: a director can build the
 * roster before the people have app accounts.
 */
export async function addMinistryMember(ministry, member) {
  if (!isKnownMinistry(ministry)) return { skipped: 'unknown-ministry' };
  const name = (member?.displayName ?? '').trim();
  if (!name) return { skipped: 'no-name' };
  const ctx = await writeContext();
  if (ctx.error) return { skipped: ctx.error };
  const { error } = await supabase.from('ministry_members').insert({
    instance_id: ctx.tenantId,
    ministry,
    user_id: member.userId ?? null,
    display_name: name,
    team_role: (member.teamRole ?? '').trim() || 'member',
    ...(member.job ? { job: member.job } : {}),
    ...((member.duties ?? '').trim() ? { duties: member.duties.trim().slice(0, 500) } : {}),
    added_by: ctx.userId,
  });
  return error ? { skipped: 'insert-error', error } : { saved: true };
}

/** Take someone off a team. Owner/admin only (RLS). */
export async function removeMinistryMember(id) {
  const { error } = await supabase.from('ministry_members').delete().eq('id', id);
  return error ? { skipped: 'delete-error', error } : { deleted: true };
}

/** The jobs every ministry has. What a person does on the team (camera, door, meals) is typed beside it. */
export const MINISTRY_JOBS = Object.freeze([
  ['leader', 'Leader', 'Leads this ministry with the team. More than one person can lead.'],
  ['assistant', 'Assistant', 'Learns from the leader, and covers when the leader is away.'],
  ['member', 'On the team', 'Serves when scheduled, and tells the leader early if they cannot.'],
]);
/** What each does when more than one leads. A leader is a leader: no number, and the order says the rest (DR-2599). */
const TOGETHER = {
  leader: 'Leads side by side with the others. Go to them directly.',
  assistant: 'Learns from those who lead, and covers when they are away.',
  member: 'Serves when scheduled, and tells one of those who lead early if they cannot.',
};
export const jobWords = (job, leaders = 1) => {
  const [key, name, what] = MINISTRY_JOBS.find(([k]) => k === job) || MINISTRY_JOBS[2];
  return leaders > 1 ? [key, name, TOGETHER[key]] : [key, name, what];
};
const JOB_TURN = { leader: 0, assistant: 1, member: 2 };
/** Pure. The order the team was put in; whoever has no place yet follows, those who lead first, then by name. The database answers the same. */
export const inOrder = (rows) =>
  [...(rows || [])].sort(
    (a, b) =>
      (a.place ?? 1e6) - (b.place ?? 1e6) || (JOB_TURN[a.job] ?? 2) - (JOB_TURN[b.job] ?? 2) || a.displayName.localeCompare(b.displayName)
  );
/** Pure. How many lead, from rows that carry a job. */
export const howManyLead = (rows) => (rows || []).filter((r) => r.job === 'leader').length;

const here = () => churchInstanceId();
/** { media: [{ name, job, duties, picture, mine }] } for people in the church; {} when it could not be read. */
export async function loadMinistryLeaders() {
  const church = await here();
  if (!church) return {};
  const { data, error } = await supabase.rpc('ministry_leaders', { p_instance: church });
  if (error || !Array.isArray(data)) return {};
  const out = {};
  for (const r of data) (out[r.ministry] ||= []).push(r);
  return out;
}
/** { ushers: [{ name, job }] }: who leads each ministry, for anybody, signed in or not (0488). {} when it could not be read. */
export async function loadWhoLeads() {
  const { data, error } = await supabase.rpc('community_leaders', { p_slug: 'colg' });
  if (error || !Array.isArray(data)) return {};
  const out = {};
  for (const r of data) (out[r.ministry] ||= []).push(r);
  return out;
}
/** May I keep this team and its guidelines? The database answers. */
export async function iLead(ministry) {
  const church = await here();
  if (!church) return false;
  const { data, error } = await supabase.rpc('leads_ministry', { p_instance: church, p_ministry: ministry });
  return !error && data === true;
}
export async function loadGuidelines(ministry) {
  const church = await here();
  if (!church) return '';
  const { data } = await supabase.from('ministry_guides').select('guidelines').eq('instance_id', church).eq('ministry', ministry).maybeSingle();
  return data?.guidelines || '';
}
export async function saveGuidelines(ministry, words) {
  const church = await here();
  if (!church) return false;
  const { error } = await supabase
    .from('ministry_guides')
    .upsert({ instance_id: church, ministry, guidelines: words.trim().slice(0, 6000), updated_at: new Date().toISOString() }, { onConflict: 'instance_id,ministry' });
  return !error;
}
/** The job and what one person answers for. */
export async function changeMinistryMember(id, { job, duties, userId, servesWith }) {
  const { data, error } = await supabase
    .from('ministry_members')
    .update({ ...(userId ? { user_id: userId } : {}), ...(servesWith !== undefined ? { serves_with: servesWith || null } : {}), ...(job ? { job } : {}), ...(duties != null ? { duties: duties.trim().slice(0, 500) || null } : {}) })
    .eq('id', id)
    .select('id');
  return !error && (data || []).length > 0;
}

/** The church's people by name, for the office to pick from; [] for anyone else. */
export async function peopleOfTheChurch() {
  const church = await here();
  if (!church) return [];
  const rows = await listInstanceMembersStrict(church);
  return rows
    .filter((m) => m.userId)
    .map((m) => ({ userId: m.userId, name: m.displayName || m.email || 'No name yet' }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
