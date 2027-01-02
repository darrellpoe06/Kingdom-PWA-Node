// Whose time at a home each thing belongs to. One rule, for Messages, History and Door history (DR-2705).
//
// Darrell, 2027-01-02: "We have the history of the door, we have the history, and then we have messages. All those work together. Some show
// the tenant stuff, some don't. Some keep the information historical, so even when somebody moves out, some don't."
//
// A thing is a tenant's when it is on their tenancy and came at or after the day the home became theirs (tenant_from, 0306). Before that
// day the same record was the empty home's, and what is on it stays the home's. Nothing is ever dropped: it is somebody's, or the home's.
import { tenantSightStart } from './model.js';
import { hasEnded } from './timeline.js';

const ms = (v) => {
  const t = Date.parse(v || '');
  return Number.isFinite(t) ? t : null;
};
export const nameOf = (t) => String(t?.tenant_name || '').trim() || (tenantSightStart(t) ? 'The tenant' : '');

/** The tenancy a dated thing is part of, or null when it is the home's own. */
export function tenantOf({ tenancyId, at }, tenancies = []) {
  const t = tenancyId ? tenancies.find((x) => x?.id === tenancyId) : null;
  const from = t ? tenantSightStart(t) : null;
  const when = ms(at);
  return from && (when === null || when >= from.ms) ? t : null;
}

/**
 * The messages at a home: the ones with whoever lives there now, and everybody before them, each under their own name, newest first.
 * A home with nobody in it has no `now`; its own words are under '' and are kept like the rest.
 */
export function byWhoseTime(messages = [], tenancies = [], currentId = null) {
  const open = tenancies.find((x) => x?.id === currentId);
  const nobody = !open || !tenantSightStart(open); // an empty home's own words are shown, not folded away
  const now = [];
  const groups = new Map();
  for (const m of messages) {
    const t = tenantOf({ tenancyId: m.tenancy_id, at: m.sent_at }, tenancies);
    if (currentId && m.tenancy_id === currentId && (t || nobody)) {
      now.push(m);
      continue;
    }
    const key = t ? t.id : '';
    if (!groups.has(key)) groups.set(key, { key, name: t ? nameOf(t) : '', left: Boolean(t && hasEnded(t, tenancies)), messages: [] });
    groups.get(key).messages.push(m);
  }
  const last = (g) => g.messages.reduce((a, m) => (String(m.sent_at) > a ? String(m.sent_at) : a), '');
  return { now, before: [...groups.values()].sort((a, b) => last(b).localeCompare(last(a))) };
}

/** On History: whose time a line was, said only when it was not the time of whoever lives there now. */
export function timeWords(event, tenancies = [], currentId = null) {
  if (!tenancies.length || !event.tenancyId) return '';
  const t = tenantOf(event, tenancies);
  if (t) return t.id === currentId ? '' : `while ${nameOf(t)} lived here`;
  const now = tenancies.find((x) => x?.id === currentId);
  return nameOf(now) ? `before ${nameOf(now)}` : '';
}
