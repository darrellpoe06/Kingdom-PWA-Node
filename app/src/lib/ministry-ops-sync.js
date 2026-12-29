// =============================================================================
// ministry-ops-sync — Supabase I/O for the Ministry Ops workspace.
// =============================================================================
// Mirrors choir/bus sync: writeContext() resolves the CHURCH tenant before any
// write (RLS passes), realtime stream keeps devices live. Backed by ministry_ops
// (0099). Staff (owner/admin) manage; the RLS read policy already scopes what a
// non-staff member can fetch to member_visible rows, so the same subscription
// safely powers both the staff board and the member digest. Pure logic
// (shapes/groupings/digest) lives in ministry-ops.js and is re-exported here.
// =============================================================================
import supabase from './supabase.js';
import { held, shown, watchHeld } from './held.js';
import { keep, kept } from './kept.js';
import { churchInstanceId } from './church-instance.js';
import { askRoleIn, knownOrUnavailable } from './church-access.js';
import { toOpsShape, canManageOps } from './ministry-ops.js';
import { givenName } from './given-name.js';

export * from './ministry-ops.js';

async function currentSession() {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}
function resolveName(session, explicit) {
  const t = (explicit || '').trim();
  if (t) return t;
  return givenName(session) || session?.user?.email?.split('@')[0] || 'Steward';
}
async function writeContext(displayName) {
  const session = await currentSession();
  if (!session) return { error: 'signed-out' };
  const tenantId = await churchInstanceId(displayName);
  if (!tenantId) return { error: 'no-church' };
  return { tenantId, userId: session.user.id, displayName: resolveName(session, displayName) };
}

export async function getOpsAccess(displayName) {
  const session = await currentSession();
  if (!session) return { signedIn: false, canManage: false, tenantId: null, role: null };
  const tenantId = await churchInstanceId(displayName);
  if (!tenantId) return { signedIn: true, canManage: false, tenantId: null, role: null };
  // A read that could not be made is NOT a no (DR-1053).
  const roleAnswer = await askRoleIn(tenantId, 'ministries');
  const verdict = knownOrUnavailable([roleAnswer], (role) => ({ canManage: canManageOps(role) }));
  return {
    signedIn: true,
    canManage: verdict.canManage === true,
    unavailable: verdict.unavailable,
    reason: verdict.reason,
    tenantId,
    role: roleAnswer.ok ? (roleAnswer.value ?? null) : null,
  };
}

export function subscribeOps(onChange) {
  let channel = null;
  let cancelled = false;
  let unwatch = () => {};
  let back = null;
  (async () => {
    const session = await currentSession();
    if (!session || cancelled) return;
    const myUserId = session.user.id;
    // What the phone last had, and what waits on it, show at once (DR-2466).
    const had = kept('rows:ministry_ops')?.value;
    let rowsNow = Array.isArray(had) ? had : null;
    const paint = () => { if (rowsNow && !cancelled) onChange(shown('ministry_ops', rowsNow, (r) => toOpsShape(r, myUserId)).filter((r) => r.ministry !== 'calendar')); };
    paint();
    const fetchAll = async () => {
      // Rows filed under the calendar ministry are the church calendar's events (DR-1585, lib/church-calendar.js), not ops work.
      const { data, error } = await supabase.from('ministry_ops').select('*').neq('ministry', 'calendar').order('week_of', { ascending: false });
      if (error) { console.warn('[ministry-ops] fetch failed:', error); return null; }
      rowsNow = data || [];
      keep('rows:ministry_ops', rowsNow);
      return rowsNow;
    };
    const show = () => fetchAll().then((rows) => { if (rows) paint(); }).catch(() => {});
    unwatch = watchHeld('ministry_ops', () => { paint(); show(); });
    if (typeof window !== 'undefined') { back = show; window.addEventListener('online', back); }
    await show();
    if (cancelled) return;
    channel = supabase
      .channel('ministry_ops-stream')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ministry_ops' }, show)
      .subscribe();
  })();
  return function unsubscribe() { cancelled = true; unwatch(); if (back) window.removeEventListener('online', back); if (channel) supabase.removeChannel(channel); };
}

export async function saveOpsItem(item, displayName) {
  const text = (item.title || '').trim();
  if (!text) return { skipped: 'empty' };
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = {
    ministry: item.ministry ?? 'general',
    title: text,
    detail: item.detail ?? null,
    status: item.status ?? 'todo',
    week_of: item.weekOf ?? null,
    owner_name: item.ownerName ?? null,
    owner_user_id: item.ownerUserId ?? null,
    member_visible: item.memberVisible === true,
  };
  if (item.id) {
    const { error } = await held.from('ministry_ops').update({ ...row, updated_by: ctx.userId }).eq('id', item.id);
    return error ? { skipped: 'update-error', error } : { saved: true };
  }
  const { error } = await held.from('ministry_ops').insert({ ...row, instance_id: ctx.tenantId, created_by: ctx.userId });
  return error ? { skipped: 'insert-error', error } : { saved: true };
}
export async function removeOpsItem(id) {
  const { error } = await held.from('ministry_ops').delete().eq('id', id);
  return error ? { skipped: 'delete-error', error } : { deleted: true };
}
export async function setOpsStatus(id, status) {
  const { error } = await held.from('ministry_ops').update({ status }).eq('id', id);
  return error ? { skipped: 'update-error', error } : { saved: true };
}
// Publish / unpublish an item to the paid members' curated digest.
export async function setMemberVisible(id, visible) {
  const { error } = await held.from('ministry_ops').update({ member_visible: !!visible }).eq('id', id);
  return error ? { skipped: 'update-error', error } : { saved: true };
}
