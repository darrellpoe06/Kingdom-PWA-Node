// =============================================================================
// tenant-form-cloud — sending, reading and answering the tenant form (0358)
// =============================================================================
import { tellTheLandlord } from './tell-the-landlord.js';
import { sendSigned } from './sign-form.js';
import supabase, { signUpWithPhonePin, signInWithPhonePin } from '../../lib/supabase.js';
import { createTenancy, updateTenancy, inviteToProperties, updateRental } from './cloud.js';
import { tenancyForTenantInvite } from './staging.js';
import { correctionsFrom, detailsFrom } from './tenant-form.js';
import { detailsFromApplication, finishesName } from './past-applications.js';

const no = (reason, error) => ({ ok: false, reason, error: error?.message || (error ? String(error) : null) });

/**
 * Make their login, or open the one they already have. A person who made a PIN
 * for another door of this app types the same one here; a wrong one is said as
 * that, never as a failed form.
 */
export async function openLogin({ phone, pin, name }, auth = { signUp: signUpWithPhonePin, signIn: signInWithPhonePin }) {
  try {
    const made = await auth.signUp(phone, pin, name);
    if (made?.data?.session) return { ok: true };
    const had = await auth.signIn(phone, pin);
    if (had?.data?.session) return { ok: true };
    const taken = /already|registered|exists/i.test(made?.error?.message || '') || !made?.error;
    if (taken) return no('pin', had?.error);
    return no('login', made.error);
  } catch (e) {
    return no('login', e);
  }
}

export async function submitTenantForm({ rentalId, first, last, phone, email, details, signed = '' }, client = supabase) {
  try {
    const { data, error } = await sendSigned(client, 'submit_tenant_form', {
      p_rental: rentalId,
      p_first: String(first || '').trim(),
      p_last: String(last || '').trim(),
      p_phone: String(phone || '').trim(),
      p_email: String(email || '').trim(),
      p_details: detailsFrom(details),
    }, signed);
    if (error) return no(/not taking forms/.test(error.message) ? 'closed' : 'send', error);
    tellTheLandlord('tenant-form', rentalId);
    return { ok: true, state: data };
  } catch (e) {
    return no('send', e);
  }
}

/** Where the signed-in person's own form stands: none, pending, more-info, denied or approved. */
export async function myFormStatus(client = supabase) {
  try {
    const { data, error } = await client.rpc('my_portal_status');
    if (error) return no('read-failed', error);
    const row = Array.isArray(data) ? data[0] : data;
    return { ok: true, state: row?.state || 'none', note: row?.landlord_note || '' };
  } catch (e) {
    return no('read-failed', e);
  }
}

/** What is on file for the home the signed-in tenant lives in; the wall answers with their own row alone. */
export async function myHomeDetails(client = supabase) {
  try {
    const { data, error } = await client.from('tenancy_details').select('*').order('updated_at', { ascending: false }).limit(1);
    if (error) return no('read-failed', error);
    const row = data?.[0];
    return { ok: true, tenancyId: row?.tenancy_id || null, details: row?.details || {}, checkedAt: row?.checked_at || row?.updated_at || null };
  } catch (e) {
    return no('read-failed', e);
  }
}

export async function loadTenantForms(client = supabase) {
  try {
    const [asked, told] = await Promise.all([
      client
        .from('tenant_portal_requests')
        .select(
          'id, instance_id, requested_by, rental_id, first_name, last_name, phone, email, status, details, matched_tenancy_id, linked_tenancy_id, created_at, decided_by'
        )
        .order('created_at', { ascending: false })
        .limit(200),
      client.from('tenancy_details').select('*').limit(500),
    ]);
    if (asked.error || told.error) return no('read-failed', asked.error || told.error);
    return { ok: true, requests: asked.data || [], details: told.data || [] };
  } catch (e) {
    return no('read-failed', e);
  }
}

/** One tenant's record, for the papers written about their home. */
export async function loadTenantRecord(tenancyId, client = supabase) {
  try {
    const { data, error } = await client.from('tenancy_details').select('details').eq('tenancy_id', tenancyId).maybeSingle();
    return error ? no('read-failed', error) : { ok: true, details: data?.details || {} };
  } catch (e) {
    return no('read-failed', e);
  }
}

/** A tenant's own cell and email on their own home (0437). Sent empty, one is left as it was. */
export async function changeHowToReachMe(tenancyId, phone, email, client = supabase) {
  try {
    const { error } = await client.rpc('change_how_to_reach_me', { p_tenancy: tenancyId, p_phone: phone, p_email: email });
    return error ? no('write-failed', error) : { ok: true };
  } catch (e) {
    return no('unexpected', e);
  }
}

/** Every change to one tenant's record, newest first (0366). */
export async function loadRecordChanges(tenancyId, client = supabase) {
  try {
    const { data, error } = await client
      .from('tenancy_details_changes')
      .select('id, changes, by_role, at')
      .eq('tenancy_id', tenancyId)
      .order('at', { ascending: false })
      .limit(50);
    if (error) return no('read-failed', error);
    // Owners read who made each change by name (0445); to everybody else the database gives none, and the role stands.
    const who = await client.rpc('who_made_changes', { p_tenancy: tenancyId }).then(
      (r) => r.data,
      () => null
    );
    const names = Object.fromEntries((Array.isArray(who) ? who : []).map((w) => [w.change_id, w.name]));
    return { ok: true, changes: (data || []).map((c) => (names[c.id] ? { ...c, by_name: names[c.id] } : c)) };
  } catch (e) {
    return no('read-failed', e);
  }
}

export async function decideTenantForm({ requestId, decision, tenancyId = null, note = null }, client = supabase) {
  try {
    const { error } = await client.rpc('decide_portal_request', { p_request: requestId, p_decision: decision, p_tenancy: tenancyId, p_note: note });
    return error ? no('write-failed', error) : { ok: true };
  } catch (e) {
    return no('unexpected', e);
  }
}

export async function saveTenancyDetails(tenancyId, values, client = supabase, words = '') {
  try {
    const { error } = await sendSigned(client, 'save_tenancy_details', { p_tenancy: tenancyId, p_details: correctionsFrom(values) }, words);
    return error ? no('write-failed', error) : { ok: true };
  } catch (e) {
    return no('unexpected', e);
  }
}

/** The tenancy this tenant belongs on: theirs if there is one, made if not (DR-1167). */
export async function tenancyFor({ rental, door, name, phone }, io = { createTenancy, updateTenancy }) {
  // The person already named on this door is who the form is for. Matching by
  // phone alone would make a second tenancy for them when none is on file.
  const same = (v) =>
    String(v || '')
      .trim()
      .toLowerCase();
  if (door && door.status !== 'ended' && same(door.tenant_name) && same(door.tenant_name) === same(name)) return { ok: true, door };
  const plan = tenancyForTenantInvite({ door, rental, instanceId: rental?.instance_id || null, invitee: { displayName: name, phone } });
  if (!plan.ok) return plan;
  if (plan.action === 'use') return { ok: true, door: plan.door };
  if (plan.action === 'hold') {
    const res = await io.updateTenancy(plan.door.id, plan.patch, {
      summary: `Unit record is now ${plan.patch.tenant_name || 'the invited tenant'}'s tenancy; their history starts here.`,
      instanceId: plan.door.instance_id,
    });
    return res.ok ? { ok: true, door: res.row || plan.door } : no(res.reason, res.error);
  }
  // They live there now, so the tenancy is a live one, at the rent on file.
  const res = await io.createTenancy({ ...plan.row, status: 'active', monthly_rent: Number(rental?.monthly_rent) || 0 });
  return res.ok ? { ok: true, door: res.row } : no(res.reason, res.error);
}

/** Before the text goes: the invitation that lets this number straight in. */
export async function readyToText({ row, name, phone }, io = { createTenancy, updateTenancy, inviteToProperties }) {
  if (row.invite) return { ok: true };
  const who = String(name || row.name || 'Tenant').trim();
  const t = await tenancyFor({ rental: row.rental, door: row.door, name: who, phone }, io);
  if (!t.ok) return t;
  return io.inviteToProperties({
    instanceId: t.door.instance_id,
    phone,
    roleLabel: 'tenant',
    tenancyId: t.door.id,
    scopeRef: t.door.rental_ref,
    displayName: who,
  });
}

/**
 * What an application already says, put on the home its sender lives in, so
 * nobody types it twice (DR-2248). A name or a phone on file is never changed.
 */
export async function fillFromApplication({ row, app, leave = new Set() }, io = { createTenancy, updateTenancy, saveTenancyDetails }) {
  const t =
    row.name && row.door
      ? { ok: true, door: row.door }
      : await tenancyFor({ rental: row.rental, door: row.door, name: row.name || app.applicant_name, phone: row.phone || app.applicant_phone }, io);
  if (!t.ok) return t;
  const patch = {};
  if (!t.door.tenant_phone && app.applicant_phone) patch.tenant_phone = app.applicant_phone;
  if (!t.door.tenant_email && app.applicant_email) patch.tenant_email = app.applicant_email;
  // A first name on file is finished, never replaced: "Ann" becomes "Ann Lee".
  // The board may know them only from the home itself, with no name on the
  // tenancy: the name goes on it too, or the same press is asked for forever (DR-2323).
  const known = String(t.door.tenant_name || row.name || '').trim();
  if (finishesName(known, app)) patch.tenant_name = app.applicant_name.trim().replace(/\s+/g, ' ');
  else if (known && !String(t.door.tenant_name || '').trim()) patch.tenant_name = known;
  // Chosen for a home that is rented and not advertised: they live there now, they are not "moving in".
  if (row.livesHere && t.door.status === 'pending') patch.status = 'active';
  if (Object.keys(patch).length) {
    const u = await io.updateTenancy(t.door.id, patch, { summary: 'completed from their application: they live here.', instanceId: t.door.instance_id });
    if (!u.ok) return u;
  }
  // What is already answered on this home stands; the application fills the gaps.
  const adds = Object.fromEntries(Object.entries(detailsFromApplication(app)).filter(([k]) => !leave.has(k)));
  return io.saveTenancyDetails(t.door.id, { ...adds, ...row.answers });
}

/**
 * Approved, and moving in: the home takes them from their own application, and
 * nobody types it twice (DR-2303). The same steps the desk already had, joined:
 * the tenancy, their answers, the invitation, and the ad taken down. Someone
 * still living there is never written over. A step that fails is named, and
 * pressing again finishes it.
 */
export async function moveIn({ app, rental, door = null }, io = { createTenancy, updateTenancy, saveTenancyDetails, inviteToProperties, updateRental }) {
  const name = String(app?.applicant_name || '').trim();
  const same = (v) =>
    String(v || '')
      .trim()
      .toLowerCase() === name.toLowerCase();
  if (!rental) return no('no-home', { message: 'this application names no home of ours' });
  if (door && door.tenant_name && !same(door.tenant_name))
    return no('lived-in', { message: `${door.tenant_name} is still on this home. End that tenancy first` });
  const t = await tenancyFor({ rental, door, name, phone: app.applicant_phone }, io);
  if (!t.ok) return t;
  const left = [];
  const filled = await fillFromApplication({ row: { rental, door: { tenant_name: name, ...t.door }, name, phone: app.applicant_phone }, app }, io);
  if (!filled?.ok) left.push('their answers were not copied');
  if (app.applicant_phone) {
    const asked = await io.inviteToProperties({
      instanceId: rental.instance_id,
      phone: app.applicant_phone,
      roleLabel: 'tenant',
      tenancyId: t.door.id,
      scopeRef: t.door.rental_ref || rental.slug,
      displayName: name,
    });
    if (!asked?.ok) left.push('their invitation was not made');
  }
  if (rental.listed_at) {
    const down = await io.updateRental(rental.id, { listed_at: null }, { summary: `${name} is moving in; listing withdrawn` });
    if (!down?.ok) left.push('the ad is still up');
  }
  return { ok: true, door: t.door, left };
}
