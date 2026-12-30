// Who somebody is, from every record we keep of them, app by app (DR-2501, 0436).
import supabase from './supabase.js';

const KIND = {
  tenant: 'Tenant',
  applicant: 'Applied for a home',
  'tenant form': 'Filled in the tenant form',
  household: 'In a household',
  guest: 'Asked for a stay',
  worker: '1099 worker',
  'on a job': 'On a job',
  'invited manager': 'Property manager',
  'invited field_worker': '1099 worker',
  'church roll': 'On the church roll',
  'church leader': 'Church leader',
  'bus ministry': 'Bus ministry',
  'building request': 'Asked to use the building',
  conference: 'Registered for a conference',
  customer: 'Customer',
  class: 'Signed up for a class',
  'invited colleague': 'Invited colleague',
};
// Being on one of these gives a person a place, so not being connected is something to fix. The others only say who they are.
const HAS_A_PLACE = ['tenant', 'household', 'worker', 'on a job', 'church roll', 'church leader', 'bus ministry', 'invited colleague'];
// Taken up by itself the next time they open the app, so it is waiting on them and not on the owner.
const WAITS = ['invited manager', 'invited field_worker'];

export const sayKind = (k) => KIND[k] || k;
/** { text, app, connected, fix } for each record of one person, the ones to fix first. */
export const whoLines = (recs = []) =>
  recs
    .map((r) => ({
      text: [sayKind(r.kind), r.where].filter(Boolean).join(', '),
      app: r.app,
      slug: r.slug,
      connected: !!r.tied,
      waits: !r.tied && WAITS.includes(r.kind),
      fix: !r.tied && HAS_A_PLACE.includes(r.kind),
    }))
    .sort((a, b) => Number(b.fix) - Number(a.fix));
/** The same lines said once each, with how many times: twenty applications for one home are one line. */
export const grouped = (lines = []) => {
  const seen = new Map();
  for (const l of lines) {
    const k = JSON.stringify([l.app, l.text, l.connected]);
    if (seen.has(k)) seen.get(k).times += 1;
    else seen.set(k, { ...l, times: 1 });
  }
  return [...seen.values()];
};
// What somebody is to an app, for the badge of a person who holds no seat, the strongest first (DR-2531).
const KNOWN = [
  ['tenant', 'tenant'],
  ['household', 'household'],
  ['tenant form', 'tenant'],
  ['worker', 'worker'],
  ['on a job', 'worker'],
  ['invited manager', 'manager'],
  ['invited field_worker', 'worker'],
  ['invited colleague', 'colleague'],
  ['church roll', 'member'],
  ['bus ministry', 'bus ministry'],
  ['customer', 'customer'],
  ['class', 'student'],
  ['guest', 'guest'],
  ['applicant', 'applicant'],
  ['conference', 'conference guest'],
  ['building request', 'building request'],
];
/** 'Poe Properties tenant', 'Moore Divahs customer'; '' for somebody on no record. */
export function knownAs(recs = []) {
  for (const [kind, word] of KNOWN) {
    const r = recs.find((x) => x.kind === kind);
    if (r) return `${r.app} ${word}`;
  }
  return '';
}
/** The number to watch: people signed in, on a record that gives them a place, and not connected to it. */
export const notConnected = (all = {}) => Object.values(all).filter((recs) => whoLines(recs).some((l) => l.fix)).length;

export async function loadWhoIsWho(instanceId = null, client = supabase) {
  try {
    const { data, error } = await client.rpc('who_is_who', instanceId ? { p_instance: instanceId } : {});
    return error ? { ok: false, reason: error.message } : { ok: true, data: data || {} };
  } catch (e) {
    return { ok: false, reason: e?.message || 'the server could not be reached' };
  }
}
