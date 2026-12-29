// =============================================================================
// bus-ministry-sync — Supabase-backed Bus/Van Ministry (roster + routes + vans +
// schedule + reminders + messages + dev/ops requests).
// =============================================================================
// Mirrors choir-sync.js: writeContext() resolves the church tenant before any
// write (so RLS passes), and a postgres_changes realtime stream keeps the
// ministry's devices live. Backed by the bus_* tables from
// infra/supabase/migrations-auto/0095-bus-ministry.sql. Writes fail soft and
// surface { skipped } to the caller; RLS is the real enforcement.
//
// Pure logic (shapes, coverage, reminder plan, date math) lives in
// lib/bus-ministry.js and is re-exported here for the surface's convenience.
// =============================================================================
import supabase from './supabase.js';
import { held, shown, watchHeld, whenSent } from './held.js';
import { churchInstanceId, churchInstanceResolve } from './church-instance.js';
import { askRole, askPredicate, knownOrUnavailable } from './church-access.js';
import { keep, kept } from './kept.js';
import { inviteToChurch, isValidInviteEmail } from './choir-sync.js';
import { ringForARide } from '../modules/properties/tell-the-landlord.js';
import {
  toDriverShape, toRouteShape, toVanShape, toScheduleShape, toReminderShape, toBusMessageShape, toRequestShape,
  toRideRequestShape,
  deriveAccess, buildReminderPlan,
  STARTER_ROUTES, STARTER_VANS, DEFAULT_ARRIVE, DEFAULT_END,
} from './bus-ministry.js';
import { givenName } from './given-name.js';

export * from './bus-ministry.js';
export { inviteToChurch, isValidInviteEmail };

async function currentSession() {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}
function resolveDisplayName(session, explicit) {
  const trimmed = (explicit || '').trim();
  if (trimmed) return trimmed;
  return givenName(session) || session?.user?.email?.split('@')[0] || 'Driver';
}
async function writeContext(displayName) {
  const session = await currentSession();
  if (!session) return { error: 'signed-out' };
  const tenantId = await churchInstanceId(displayName);
  if (!tenantId) return { error: 'no-church' };
  return { tenantId, userId: session.user.id, displayName: resolveDisplayName(session, displayName) };
}

// --- Access ------------------------------------------------------------------
export async function getBusAccess(displayName) {
  const session = await currentSession();
  if (!session) return { signedIn: false, canSee: false, canEdit: false, tenantId: null, role: null };
  const home = await churchInstanceResolve(displayName);
  if (!home.ok) return { signedIn: true, ...knownOrUnavailable([home], deriveAccess), tenantId: null, role: null };
  const tenantId = home.value ?? null;
  if (!tenantId) return { signedIn: true, canSee: false, canEdit: false, tenantId: null, role: null };
  // A read that could not be made is NOT a no (DR-1053). deriveAccess is
  // unchanged and still receives exactly the two values it always did.
  const [roleAnswer, memberAnswer, runs] = await Promise.all([
    askRole(tenantId),
    askPredicate('user_in_bus_ministry', { instance_uuid: tenantId }),
    askPredicate('user_runs_bus', { instance_uuid: tenantId }),
  ]);
  // An unanswered `runs` only holds back the editing, never the page.
  const verdict = knownOrUnavailable([roleAnswer, memberAnswer], (role, member) => deriveAccess(role, member, runs.ok && runs.value === true));
  // When any of this came from the phone and not the church, the page says how old it is (DR-2452).
  const old = [home, roleAnswer, memberAnswer].filter((a) => a.kept).map((a) => a.at);
  return { signedIn: true, ...verdict, tenantId, role: roleAnswer.ok ? (roleAnswer.value ?? null) : null, keptAt: old.length ? Math.min(...old) : null };
}

// --- Generic realtime subscriber (mirror choir-sync.makeSubscriber) ----------
function makeSubscriber(table, mapRow, orderBy) {
  return function subscribe(onChange) {
    let channel = null;
    let cancelled = false;
    let back = null;
    let rowsNow = null;
    let unwatch = () => {};
    (async () => {
      const session = await currentSession();
      if (!session || cancelled) return;
      const myUserId = session.user.id;
      const fetchAll = async () => {
        const q = supabase.from(table).select('*');
        const { data, error } = orderBy ? await q.order(orderBy.col, { ascending: orderBy.asc }) : await q;
        if (error) { console.warn(`[bus-sync] ${table} fetch failed:`, error); return null; }
        keep(`rows:${table}`, data || []);
        rowsNow = data || [];
        return rowsNow;
      };
      const paint = () => { if (rowsNow && !cancelled) onChange(shown(table, rowsNow, (r) => mapRow(r, myUserId))); };
      const show = () => fetchAll().then((rows) => { if (rows) paint(); }).catch(() => {});
      // A change waiting on this phone is on the list at once (DR-2466).
      unwatch = watchHeld(table, () => { paint(); show(); });
      // What the phone last had is on the screen at once; the live rows replace it when they land (DR-2452).
      const had = kept(`rows:${table}`);
      if (had && Array.isArray(had.value)) { rowsNow = had.value; paint(); }
      if (typeof window !== 'undefined') { back = show; window.addEventListener('online', back); }
      await show();
      if (cancelled) return;
      channel = supabase
        .channel(`${table}-stream`)
        .on('postgres_changes', { event: '*', schema: 'public', table }, show)
        .subscribe();
    })();
    return function unsubscribe() {
      cancelled = true;
      unwatch();
      if (back) window.removeEventListener('online', back);
      if (channel) supabase.removeChannel(channel);
    };
  };
}

export const subscribeDrivers     = makeSubscriber('bus_drivers', toDriverShape, { col: 'created_at', asc: true });
export const subscribeRoutes      = makeSubscriber('bus_routes', toRouteShape, { col: 'sort_order', asc: true });
export const subscribeVans        = makeSubscriber('bus_vans', toVanShape, { col: 'created_at', asc: true });
export const subscribeSchedule    = makeSubscriber('bus_schedule', toScheduleShape, { col: 'service_date', asc: true });
export const subscribeReminders   = makeSubscriber('bus_reminders', toReminderShape, { col: 'send_on', asc: true });
export const subscribeBusMessages = makeSubscriber('bus_messages', toBusMessageShape, { col: 'created_at', asc: true });
export const subscribeRequests    = makeSubscriber('bus_requests', toRequestShape, { col: 'created_at', asc: false });
export const subscribeRideRequests = makeSubscriber('bus_ride_requests', toRideRequestShape, { col: 'created_at', asc: false });

// A ride request that waited rings the bus team when it really goes, not before (DR-2466).
whenSent('bus_ride_requests', async (op) => {
  if (op.kind === 'insert' || op.patch?.status) ringForARide(await churchInstanceId());
});

// --- Roster ------------------------------------------------------------------
export async function saveDriver(driver, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = {
    user_id: driver.userId ?? null,
    display_name: driver.displayName ?? '',
    phone: driver.phone ?? null,
    email: driver.email ?? null,
    driver_role: driver.role ?? 'driver',
    notes: driver.notes ?? null,
    active: driver.active !== false,
  };
  if (driver.id) {
    const { error, held: waits } = await held.from('bus_drivers').update(row).eq('id', driver.id);
    return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
  }
  const { data, error, held: waits } = await held.from('bus_drivers').insert({ ...row, instance_id: ctx.tenantId, added_by: ctx.userId }).select('id').maybeSingle();
  return error ? { skipped: 'insert-error', error } : { saved: true, id: data ? data.id : null, ...(waits && { waits }) };
}
/**
 * From the number or email on the list to that person's sign-in (0412). Asked once it says who it found:
 * { found, name, since }. Asked again with that `yes`, it connects them: { connected }. Otherwise { reason }.
 */
export async function connectDriver(id, yes = null) {
  const { data, error } = await supabase.rpc('bus_connect', { p_driver: id, p_yes: yes });
  return error || !data ? { reason: 'unreachable' } : data;
}
/** Only the job changes. The rest of the row, their sign-in with it, is left alone. */
export async function setDriverRole(id, role) {
  const { data, error, held: waits } = await held.from('bus_drivers').update({ driver_role: role }).eq('id', id).select('id');
  return error || !(data || []).length ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
}
/** A link for this person's own phone (0412): { token } or { reason }. */
export async function inviteDriver(id) {
  const { data, error } = await supabase.rpc('bus_invite', { p_driver: id });
  return error || !data ? { reason: 'unreachable' } : data;
}
/** The office passed the invite on: 'shared', 'copied', 'text' or 'email' (0415). Never holds up the sending. */
export const inviteHanded = (id, how) =>
  Promise.resolve(supabase.rpc('bus_invite_handed', { p_driver: id, p_how: how })).then(
    (r) => r?.data === true,
    () => false
  );
/** Who the bus team is: names, jobs and pictures, and nothing else about them (0415). */
export async function loadBusTeam() {
  const { data, error } = await supabase.rpc('bus_team');
  return error || !Array.isArray(data) ? null : data;
}
export async function removeDriver(id) {
  const { error, held: waits } = await held.from('bus_drivers').delete().eq('id', id);
  return error ? { skipped: 'delete-error', error } : { deleted: true, ...(waits && { waits }) };
}

// --- Routes ------------------------------------------------------------------
export async function saveRoute(route, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = {
    name: route.name ?? '',
    area: route.area ?? null,
    description: route.description ?? null,
    accessible: route.accessible === true,
    sort_order: Number.isFinite(route.sortOrder) ? route.sortOrder : 0,
    active: route.active !== false,
  };
  if (route.id) {
    const { error, held: waits } = await held.from('bus_routes').update({ ...row, updated_by: ctx.userId }).eq('id', route.id);
    return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
  }
  const { error, held: waits } = await held.from('bus_routes').insert({ ...row, instance_id: ctx.tenantId, created_by: ctx.userId });
  return error ? { skipped: 'insert-error', error } : { saved: true, ...(waits && { waits }) };
}
export async function removeRoute(id) {
  const { error, held: waits } = await held.from('bus_routes').delete().eq('id', id);
  return error ? { skipped: 'delete-error', error } : { deleted: true, ...(waits && { waits }) };
}
export async function addStarterRoutes(displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const rows = STARTER_ROUTES.map((r) => ({ ...r, instance_id: ctx.tenantId, created_by: ctx.userId }));
  const { error, held: waits } = await held.from('bus_routes').insert(rows);
  return error ? { skipped: 'insert-error', error } : { saved: rows.length, ...(waits && { waits }) };
}

// --- Vans --------------------------------------------------------------------
export async function saveVan(van, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = {
    name: van.name ?? '',
    capacity: Number.isFinite(van.capacity) ? van.capacity : null,
    accessible: van.accessible === true,
    notes: van.notes ?? null,
    active: van.active !== false,
  };
  if (van.id) {
    const { error, held: waits } = await held.from('bus_vans').update({ ...row, updated_by: ctx.userId }).eq('id', van.id);
    return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
  }
  const { error, held: waits } = await held.from('bus_vans').insert({ ...row, instance_id: ctx.tenantId, created_by: ctx.userId });
  return error ? { skipped: 'insert-error', error } : { saved: true, ...(waits && { waits }) };
}
export async function removeVan(id) {
  const { error, held: waits } = await held.from('bus_vans').delete().eq('id', id);
  return error ? { skipped: 'delete-error', error } : { deleted: true, ...(waits && { waits }) };
}
export async function addStarterVans(displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const rows = STARTER_VANS.map((v) => ({ ...v, instance_id: ctx.tenantId, created_by: ctx.userId }));
  const { error, held: waits } = await held.from('bus_vans').insert(rows);
  return error ? { skipped: 'insert-error', error } : { saved: rows.length, ...(waits && { waits }) };
}

// --- Schedule ----------------------------------------------------------------
export async function saveScheduleRow(item, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = {
    service_date: item.serviceDate,
    service_slot: item.serviceSlot ?? null,
    route_id: item.routeId ?? null,
    route_name: item.routeName ?? null,
    van_id: item.vanId ?? null,
    van_name: item.vanName ?? null,
    driver_id: item.driverId ?? null,
    driver_user_id: item.driverUserId ?? null,
    driver_name: item.driverName ?? null,
    arrive_time: item.arriveTime || DEFAULT_ARRIVE,
    end_time: item.endTime || DEFAULT_END,
    status: item.status ?? (item.driverName ? 'scheduled' : 'open'),
    notes: item.notes ?? null,
  };
  if (item.id) {
    const { error, held: waits } = await held.from('bus_schedule').update({ ...row, updated_by: ctx.userId }).eq('id', item.id);
    return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
  }
  const { error, held: waits } = await held.from('bus_schedule').insert({ ...row, instance_id: ctx.tenantId, created_by: ctx.userId });
  return error ? { skipped: 'insert-error', error } : { saved: true, ...(waits && { waits }) };
}
export async function removeScheduleRow(id) {
  const { error, held: waits } = await held.from('bus_schedule').delete().eq('id', id);
  return error ? { skipped: 'delete-error', error } : { deleted: true, ...(waits && { waits }) };
}
// A driver confirms/declines their OWN assignment (RLS allows the self-update).
export async function setScheduleStatus(id, status) {
  const { error, held: waits } = await held.from('bus_schedule').update({ status }).eq('id', id);
  return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
}

// --- Reminders ---------------------------------------------------------------
// "The schedule is out -> reminders go out." Build a plan from the assigned rows
// for a date and insert the pending reminders (idempotency is the coordinator's:
// this is an explicit action, mirroring how the sister used to make the calls).
export async function scheduleReminders(scheduleRows, opts, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const plan = buildReminderPlan(scheduleRows, opts || {});
  if (!plan.length) return { saved: 0 };
  const rows = plan.map((p) => ({
    instance_id: ctx.tenantId,
    service_date: p.serviceDate,
    schedule_id: p.scheduleId,
    driver_id: p.driverId,
    driver_user_id: p.driverUserId,
    driver_name: p.driverName,
    route_name: p.routeName,
    send_on: p.sendOn,
    channel: p.channel,
    status: 'pending',
    created_by: ctx.userId,
  }));
  const { error, held: waits } = await held.from('bus_reminders').insert(rows);
  return error ? { skipped: 'insert-error', error } : { saved: rows.length, ...(waits && { waits }) };
}
export async function markReminderSent(id, note) {
  const { data: sess } = await supabase.auth.getSession();
  const patch = { status: 'sent', sent_at: new Date().toISOString(), sent_by: sess?.session?.user?.id ?? null };
  if (note != null) patch.note = note;
  const { error, held: waits } = await held.from('bus_reminders').update(patch).eq('id', id);
  return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
}
export async function acknowledgeReminder(id) {
  const { error, held: waits } = await held.from('bus_reminders').update({ status: 'acknowledged' }).eq('id', id);
  return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
}
export async function removeReminder(id) {
  const { error, held: waits } = await held.from('bus_reminders').delete().eq('id', id);
  return error ? { skipped: 'delete-error', error } : { deleted: true, ...(waits && { waits }) };
}

// --- Messages ----------------------------------------------------------------
export async function sendBusMessage(body, displayName) {
  const text = (body || '').trim();
  if (!text) return { skipped: 'empty' };
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const { error, held: waits } = await held.from('bus_messages').insert({
    instance_id: ctx.tenantId, user_id: ctx.userId, display_name: ctx.displayName, body: text,
  });
  return error ? { skipped: 'insert-error', error } : { sent: true, ...(waits && { waits }) };
}

// --- Dev/Ops requests --------------------------------------------------------
export async function submitRequest(request, displayName) {
  const text = (request.title || '').trim();
  if (!text) return { skipped: 'empty' };
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const { error, held: waits } = await held.from('bus_requests').insert({
    instance_id: ctx.tenantId,
    title: text,
    detail: request.detail ?? null,
    submitted_by: ctx.userId,
    submitter_name: ctx.displayName,
    priority: request.priority ?? 'normal',
    status: 'new',
    created_by: ctx.userId,
  });
  return error ? { skipped: 'insert-error', error } : { saved: true, ...(waits && { waits }) };
}
export async function updateRequest(id, patch, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = {};
  if (patch.status != null) row.status = patch.status;
  if (patch.priority != null) row.priority = patch.priority;
  if (patch.resolution != null) row.resolution = patch.resolution;
  row.updated_by = ctx.userId;
  const { error, held: waits } = await held.from('bus_requests').update(row).eq('id', id);
  return error ? { skipped: 'update-error', error } : { saved: true, ...(waits && { waits }) };
}

// --- Ride requests (a rider asks for a pickup; the coordinator acts) ----------
// Any signed-in church member can file one (RLS: user_in_instance + own id).
// Fails soft; the client shows the reason. `form` is the rider-facing shape.
export async function submitRideRequest(form, displayName) {
  const name = (form?.riderName || '').trim();
  const area = (form?.pickupArea || '').trim();
  const address = (form?.pickupAddress || '').trim();
  if (!name || (!area && !address)) return { skipped: 'incomplete' };
  const passengers = Number(form.passengers);
  const ride = {
    rider_name: name,
    rider_phone: (form.riderPhone || '').trim() || null,
    pickup_area: area || null,
    pickup_address: address || null,
    service_date: form.serviceDate || null,
    service_slot: form.serviceSlot || null,
    passengers: Number.isFinite(passengers) && passengers >= 1 ? Math.floor(passengers) : 1,
    accessible_needed: !!form.accessibleNeeded,
    notes: (form.notes || '').trim() || null,
  };
  const ctx = await writeContext(displayName);
  if (ctx.error === 'no-church') {
    // Signed in and not in the church yet: they can still ask (DR-2453). It joins them to nothing.
    const { data, error } = await supabase.rpc('ask_for_a_ride', { p_ride: ride });
    if (error) return { skipped: 'insert-error', error };
    if (data?.saved) ringForARide(data.church);
    return data?.saved ? { saved: true } : { skipped: data?.skipped || 'insert-error' };
  }
  if (ctx.error) return { skipped: ctx.error };
  const { error, held: waits } = await held.from('bus_ride_requests').insert({
    instance_id: ctx.tenantId,
    requested_by: ctx.userId,
    ...ride,
    status: 'new',
    created_by: ctx.userId,
  });
  if (error) return { skipped: 'insert-error', error };
  if (!waits) ringForARide(ctx.tenantId);
  return { saved: true, ...(waits && { waits }) };
}

// The coordinator moves a request along (status / driver assignment / a note),
// or the rider cancels their own. RLS decides who may actually write.
export async function updateRideRequest(id, patch, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = { updated_by: ctx.userId };
  if (patch.status != null) row.status = patch.status;
  if (patch.assignedDriverId !== undefined) row.assigned_driver_id = patch.assignedDriverId;
  if (patch.assignedDriverName !== undefined) row.assigned_driver_name = patch.assignedDriverName;
  if (patch.coordinatorNote !== undefined) row.coordinator_note = patch.coordinatorNote;
  const { error, held: waits } = await held.from('bus_ride_requests').update(row).eq('id', id);
  if (error) return { skipped: 'update-error', error };
  if (row.status && !waits) ringForARide(ctx.tenantId);
  return { saved: true, ...(waits && { waits }) };
}
