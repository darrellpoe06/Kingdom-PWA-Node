// =============================================================================
// team-activity — what each person the family let in has done (DR-2265)
// =============================================================================
// Darrell, 2026-12-22, of the manager: "we're able to see what she's doing, and
// she's not able to see what we're doing."
//
// Pure. The database writes the line by itself on every change to rent, work,
// papers, cameras and stays (door_events, 0262), with who and when. This puts
// each line in words and gathers them by person. The family's own changes are
// left out: this is about the people they let in.
// =============================================================================
const STATUS = Object.freeze({
  submitted: 'filed',
  received: 'received',
  scheduled: 'scheduled',
  'in-progress': 'started',
  resolved: 'marked fixed',
  declined: 'declined',
  cancelled: 'cancelled',
  reported: 'reported',
  confirmed: 'confirmed',
  approved: 'approved',
  waitlisted: 'approved, on the waiting list',
});
const word = (s) => STATUS[s] || String(s || '').replace(/[-_]/g, ' ');

/** One change, as a sentence without a name: "marked fixed: Sink leaks". */
export function inWords(e = {}, titles = new Map()) {
  const what = titles.get(e.subject_id) || e.detail?.title || '';
  const about = what ? `: ${what}` : '';
  if (e.subject === 'work') {
    if (e.event === 'filed') return `reported a problem${about}`;
    if (e.event === 'assigned') return e.to_value ? `sent ${e.to_value}${about}` : `took the worker off${about}`;
    if (e.event === 'priority') return `made it ${word(e.to_value)}${about}`;
    if (e.event === 'status') return `${word(e.to_value)}${about}`;
  }
  if (e.subject === 'rent') {
    if (e.event === 'reported') return 'recorded a rent payment';
    if (e.event === 'status') return `${word(e.to_value)} a rent payment`;
    return 'changed a rent record';
  }
  const kind = { document: 'a paper', camera: 'camera access', stay: 'a stay', wall: 'a stay picture' }[e.subject] || 'a record';
  return `${word(e.to_value || e.event)} ${kind}${about}`;
}

/**
 * @param {object} args
 * @param {object[]} args.events  door_events, any order
 * @param {object[]} args.invites the people the family let in
 * @param {object[]} args.requests jobs, for their titles
 * @returns {object[]} each person with their lines, most recent first
 */
const OPENED = Object.freeze({
  every: 'one of their homes',
  always: 'always open to them',
  advertised: 'advertised',
  job: 'a job there is open',
  message: 'the tenant wrote',
  rent: 'rent is coming up or not in yet',
});

export function teamActivity({ events = [], invites = [], requests = [], openings = [], reads = [], papers = [], homes = [] } = {}) {
  const titles = new Map((requests || []).map((r) => [r.id, r.title]));
  const people = new Map();
  for (const i of invites || []) {
    if (!i?.claimed_by || !['manager', 'field_worker'].includes(i.role_label)) continue;
    const had = people.get(i.claimed_by);
    const name = String(i.display_name || '').trim();
    people.set(i.claimed_by, {
      id: i.claimed_by,
      name: name || had?.name || 'Someone you invited',
      role: i.role_label === 'manager' || had?.role === 'Manager' ? 'Manager' : '1099 worker',
      lines: had?.lines || [],
    });
  }
  const latest = [...(events || [])].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  for (const e of latest) people.get(e.by_user)?.lines.push({ id: e.id, at: e.at, said: inWords(e, titles) });
  // WHO LOOKED, AND WHY (DR-2315): opening a home's records, and opening a paper.
  const place = new Map((homes || []).map((h) => [h.id, h.display_name || h.address]));
  const paper = new Map((papers || []).map((d) => [d.id, d.title]));
  for (const o of openings || [])
    people.get(o.person)?.lines.push({ id: o.id, at: o.at, said: `opened ${place.get(o.rental_id) || 'a home'} (${o.reason === 'said' ? `their reason: ${o.said}` : OPENED[o.reason] || o.reason})` });
  for (const d of reads || []) people.get(d.reader_user_id)?.lines.push({ id: d.id, at: d.opened_at, said: `read a paper: ${paper.get(d.document_id) || 'a paper'}` });
  for (const p of people.values()) p.lines.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return [...people.values()].sort((a, b) => String(b.lines[0]?.at || '').localeCompare(String(a.lines[0]?.at || '')) || a.name.localeCompare(b.name));
}
