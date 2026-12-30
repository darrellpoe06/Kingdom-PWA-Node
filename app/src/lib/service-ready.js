// Scriptures and words made ready for each part of the service (DR-2544).
//
// Darrell 2026-12-30: "If this is for the Giver's Creed, then these would be the scriptures for the Giver's Creed in that time. If this is
// for the sermon, these would be the scriptures for the sermon... set that along the order of service... and have preset titles that we
// know because they're inside of the order of service... quickly editable." They live in the service's own plan (DR-2530), as
// `ready` on each part: "John 3:16-18", or any words. Everybody who runs the screens sees the same ones.
import { supabase } from './supabase.js';
import { toSegmentShape } from './service-program.js';
import { loadPlans, partsFrom, savePlan, timed } from './church-wall-plan.js';

const HOUR = 3600000;
export const MOST_READY = 40;
const two = (n) => String(n).padStart(2, '0');
export const dayOf = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

/** The orders of service from today on. */
export async function comingOrders(instance, client = supabase) {
  try {
    const { data } = await client
      .from('church_service_programs')
      .select('id, service_date, service_slot, start_time, title, status')
      .eq('instance_id', instance)
      .gte('service_date', dayOf(new Date()))
      .neq('status', 'archived')
      .order('service_date')
      .limit(12);
    return data || [];
  } catch {
    return [];
  }
}
export async function linesOf(program, client = supabase) {
  const { data, error } = await client.from('church_service_segments').select('*').eq('program_id', program).order('sort_order');
  return error ? null : data.map(toSegmentShape);
}
/** The plan an order of service becomes. Saved only when somebody makes or keeps something. */
export async function planOf(order, client = supabase) {
  const lines = (await linesOf(order.id, client)) || [];
  const at = new Date(`${order.service_date}T${/^\d\d:\d\d/.test(order.start_time || '') ? order.start_time.slice(0, 5) : '11:00'}`);
  return {
    program_id: order.id,
    name: `${order.title}${order.service_slot ? `, ${order.service_slot}` : ''}`.slice(0, 160),
    starts_at: at.toISOString(),
    parts: partsFrom(lines),
  };
}
/** The service that is on now, or the next one. Pure. */
export const nearest = (plans, now = Date.now()) =>
  (plans || []).filter((p) => new Date(p.starts_at).getTime() > now - 8 * HOUR).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0] || null;

/** The coming service's plan, or what its Order of Service would make. null when there is neither, or this person may not see them. */
export async function comingService(instance, now = Date.now()) {
  const [plans, orders] = await Promise.all([loadPlans(instance), comingOrders(instance)]);
  if (plans === null) return null;
  const plan = nearest(plans, now);
  const order = orders.find((o) => !plans.some((p) => p.program_id === o.id));
  if (order && (!plan || order.service_date < dayOf(new Date(plan.starts_at)))) {
    const made = await planOf(order).catch(() => null);
    if (made?.parts.length) return made;
  }
  return plan;
}
/** The part whose time it is, or the first. Pure. */
export function partNow(plan, now = Date.now()) {
  const parts = timed(plan);
  return (parts.filter((p) => p.at <= now).at(-1) || parts[0])?.id || '';
}
/** What is ready for a part: its own name first, then what was kept for it. Pure. */
export const readyFor = (part) => (part ? [...new Set([String(part.title || '').trim(), ...(part.ready || [])].filter(Boolean))] : []);
const withReady = (plan, id, change) => ({
  ...plan,
  parts: plan.parts.map((p) => (p.id === id ? { ...p, ready: [...new Set(change(p.ready || []))].slice(0, MOST_READY) } : p)),
});
/** Keep words for a part, or let them go. { ok, plan }. Somebody else's change made meanwhile is kept too. */
export async function changeReady(instance, plan, id, change, { save = savePlan, load = loadPlans } = {}) {
  let next = withReady(plan, id, change);
  let got = await save(instance, next);
  if (!got.ok && got.stale) {
    const theirs = (await load(instance))?.find((p) => p.id === plan.id);
    if (theirs?.parts.some((p) => p.id === id)) {
      next = withReady(theirs, id, change);
      got = await save(instance, next);
    }
  }
  return got.ok ? { ok: true, plan: got.row } : { ok: false, plan };
}
