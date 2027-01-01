// =============================================================================
// service-program — the Order of Service: ONE master program per Sunday worship,
// from which each staff SECTOR reads a derived view scoped to their part.
// =============================================================================
// Darrell 2026-06-24. The conductor's score for Sunday: the steward (owner/admin)
// builds ONE ordered run-of-show (segments with timing + an owning sector + per-
// sector cues + soft refs to the real choir songs / sermon), and every staff
// member reads the SAME master, each through their own sector LENS:
//   - Choir / Worship  -> their selections + cues + when they're up
//   - Preacher (Pulpit) -> the sermon slot + scripture + notes
//   - Music / Keys      -> song keys / arrangements / cues
//   - Media / AV        -> what to display when (presenter cues)
//   - Ushers / Offering -> their cues + timing
//   - Hospitality       -> welcome / announcements cues
//
// The per-sector view is a FOCUS, not a security wall: the whole team reads the
// master (RLS read = user_in_choir), so deriveSectorView() runs purely on the
// client. Mirrors choir-sync.js: tenant via churchInstanceId(), postgres_changes
// realtime, owner/admin writes. Backed by 0041-service-program.sql.
//
// Pure helpers (mappers, sectorForRole, computeSchedule, reflowProgram,
// deriveSectorView, seedDefaultOrder) are exported for tests — no Supabase, so a
// vitest run locks the timing math + the derivation the surface depends on
// (DR-0076: measure, don't claim).
// =============================================================================
import supabase from './supabase.js';
import { held, shown, watchHeld } from './held.js';
import { keep, kept } from './kept.js';
import { KEEPS } from './live-lists.js';
import { churchInstanceId } from './church-instance.js';

// --- Sector taxonomy ---------------------------------------------------------
// The owning-sector set a segment can carry (DB CHECK mirrors these). 'general'
// = an all-hands moment (MC / whole room), shown to every lens.
export const SECTORS = [
  { key: 'worship',     label: 'Choir / Worship',          short: 'Choir',       emoji: '\u{1F3B5}' },
  { key: 'pulpit',      label: 'Preacher / Pastor',        short: 'Pulpit',      emoji: '\u{1F4D6}' },
  { key: 'music',       label: 'Music / Keys',             short: 'Music',       emoji: '\u{1F3B9}' },
  { key: 'media',       label: 'Media / AV',               short: 'Media',       emoji: '\u{1F5A5}' },
  { key: 'ushers',      label: 'Ushers / Offering',        short: 'Ushers',      emoji: '\u{1F9FA}' },
  { key: 'hospitality', label: 'Welcome / Announcements',  short: 'Welcome',     emoji: '\u{1F4E3}' },
  { key: 'pastoral',    label: 'Prayer / Altar',           short: 'Pastoral',    emoji: '\u{1F64F}' },
  { key: 'general',     label: 'All hands',                short: 'All',         emoji: '\u{1F465}' },
];
// The lens a viewer reads through. STEWARD sees every sector and edits the master.
export const STEWARD = 'steward';
const SECTOR_BY_KEY = Object.fromEntries(SECTORS.map((s) => [s.key, s]));
export function sectorLabel(key) {
  if (key === STEWARD) return 'Steward (all sectors)';
  return SECTOR_BY_KEY[key]?.label || key;
}
export function sectorShort(key) {
  if (key === STEWARD) return 'All';
  return SECTOR_BY_KEY[key]?.short || key;
}

// Map a signed-in member to the sector they run, so their first view lands on
// their own part. Owner/admin steward the whole master.
export function sectorForRole(role, choirRole) {
  if (role === 'owner' || role === 'admin') return STEWARD;
  switch (choirRole) {
    case 'musician': return 'music';
    case 'sound':
    case 'media':
    case 'tech': return 'media';
    case 'director':
    case 'assistant':
    case 'member': return 'worship';
    default: return 'worship';
  }
}

// --- Pure mappers ------------------------------------------------------------
export function toProgramShape(row) {
  return {
    id: row.id,
    serviceDate: row.service_date ?? null,
    serviceType: row.service_type ?? 'sunday',
    serviceSlot: row.service_slot ?? null,
    title: row.title ?? 'Order of Worship',
    theme: row.theme ?? null,
    scriptureRef: row.scripture_ref ?? null,
    startTime: row.start_time ?? null,
    targetMinutes: row.target_minutes ?? null,
    status: row.status ?? 'draft',
    notes: row.notes ?? null,
    // ACTUAL side (0045) — what really happened + the blueprint lineage. Null
    // until the service is reconciled (see lib/service-actuals.js).
    actualStartTime: row.actual_start_time ?? null,
    actualTotalMinutes: Number.isFinite(row.actual_total_minutes) ? row.actual_total_minutes : null,
    actualNotes: row.actual_notes ?? null,
    harvestSource: row.harvest_source ?? null,
    reconciledAt: row.reconciled_at ?? null,
    reconciledBy: row.reconciled_by ?? null,
    blueprintSourceId: row.blueprint_source_id ?? null,
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
  };
}

export function toSegmentShape(row) {
  return {
    id: row.id,
    programId: row.program_id,
    sortOrder: row.sort_order ?? 0,
    title: row.title ?? '',
    sector: row.sector ?? 'general',
    ownerName: row.owner_name ?? null,
    // Key personnel + the auxiliary carrying the line (0292, DR-1029). A row
    // from before 0292 names its one owner as its first key person.
    personnel: Array.isArray(row.personnel) && row.personnel.length ? row.personnel.map((x) => String(x).trim()).filter(Boolean)
      : (row.owner_name && String(row.owner_name).trim() ? [String(row.owner_name).trim()] : []),
    auxiliary: row.auxiliary && String(row.auxiliary).trim() ? String(row.auxiliary).trim() : null,
    plannedMinutes: Number.isFinite(row.planned_minutes) ? row.planned_minutes : 5,
    flexible: row.flexible !== false,
    scriptureRef: row.scripture_ref ?? null,
    sermonId: row.sermon_id ?? null,
    songIds: Array.isArray(row.song_ids) ? row.song_ids : [],
    cues: (row.cues && typeof row.cues === 'object') ? row.cues : {},
    notes: row.notes ?? null,
    createdAt: row.created_at ?? null,
  };
}

// --- Time math (pure) --------------------------------------------------------
// 'HH:MM' (24h) <-> minutes-since-midnight. Tolerant: bad input -> null.
export function parseClock(hhmm) {
  if (typeof hhmm !== 'string') return null;
  const m = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]); const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}
// minutes-since-midnight -> '7:05 PM' (12h, no leading zero on hour).
export function formatClock(mins) {
  if (!Number.isFinite(mins)) return '';
  let m = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60); const min = m % 60;
  const ampm = h24 < 12 ? 'AM' : 'PM';
  let h12 = h24 % 12; if (h12 === 0) h12 = 12;
  return `${h12}:${String(min).padStart(2, '0')} ${ampm}`;
}

// --- The service day and its posted times (pure) ----------------------------
// Darrell's Fold, 2026-10-15: a new Sunday order opened dated that Thursday,
// and its "today" was read in UTC, so after 7 PM Central it was tomorrow.
// A new order now opens on the next day its service meets, in local time,
// and offers the times the church posts for that service.
const SERVICE_WEEKDAY = Object.freeze({ sunday: 0, wednesday: 3 });

// A Date -> 'YYYY-MM-DD' on the device's own calendar, never UTC.
export function localIsoDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// The next date the service meets, today included. A special service has no
// fixed day, so it opens on today.
export function nextServiceDate(serviceType, now = new Date()) {
  const want = SERVICE_WEEKDAY[serviceType];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (want != null) d.setDate(d.getDate() + ((want - d.getDay() + 7) % 7));
  return localIsoDate(d);
}

// The weekday a stored 'YYYY-MM-DD' falls on, or '' when it is not a date.
export function weekdayOf(iso) {
  const m = typeof iso === 'string' && iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()];
}

// True when a Sunday or Wednesday order is dated on another day of the week.
export function dayMismatch(iso, serviceType) {
  const want = SERVICE_WEEKDAY[serviceType];
  const day = weekdayOf(iso);
  if (want == null || !day) return false;
  return day.toLowerCase() !== serviceType;
}

// '1:00 PM' -> '13:00'; anything else -> null.
export function clockTo24(text) {
  const m = typeof text === 'string' && text.trim().match(/^(\d{1,2}):(\d{2})\s*([AaPp])[Mm]$/);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (/p/i.test(m[3])) h += 12;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

// The start times a church posts for a service type, as 'HH:MM', in posted
// order. Reads the church's own posted schedule; never invents a time.
export function postedStartTimes(serviceType, services = []) {
  const day = { sunday: 'Sunday', wednesday: 'Wednesday' }[serviceType];
  if (!day) return [];
  return services.filter((s) => s && s.day === day).map((s) => clockTo24(s.time)).filter(Boolean);
}

// The one time a service is known to start: its own weekday's posted time. A
// service on any other day has no usual time, so it is asked and never filled
// in (DR-2585: New Year's Eve, a Thursday night, was filed at Sunday's 11:00).
export function usualStart(serviceType, date, services = []) {
  const posted = postedStartTimes(serviceType, services);
  return posted.length === 1 && !dayMismatch(date, serviceType) ? posted[0] : '';
}
/** An order dated off its own day that still carries that day's time: nobody chose it. */
export const timeToCheck = (p, services = []) => !!p?.id && dayMismatch(p.serviceDate, p.serviceType) && (!p.startTime || postedStartTimes(p.serviceType, services).includes(String(p.startTime).slice(0, 5)));

// --- One live order, carried forward (pure) ---------------------------------
// Darrell 2026-10-15: "We need to edit the last one or update the last one and
// archive the previous ones... We should not have repeated start from scratch
// situations." A new service starts from the last order of the same service,
// its lines, people and minutes carried; the earlier orders are archived, never
// deleted; and a date that already has an order opens that order instead.

// The order a page opens on: the one chosen, else the next service to come
// (DR-2558: with New Year's Eve and Sunday both made, Sunday's opened first),
// else the newest that is not archived, else the newest of all. `programs`
// arrive newest first.
export function currentProgram(programs, selectedId = null, today = localIsoDate()) {
  const list = programs || [];
  const live = list.filter((p) => p.status !== 'archived');
  const toCome = live.filter((p) => String(p.serviceDate || '') >= today).sort((a, b) => `${a.serviceDate}${a.startTime || ''}`.localeCompare(`${b.serviceDate}${b.startTime || ''}`));
  return list.find((p) => p.id === selectedId) || toCome[0] || live[0] || list[0] || null;
}

// The order already holding this date and service, if one exists. A second
// service that day has its own start time or slot, and is its own order
// (DR-2558); with neither given, the date and service decide.
export function existingOrderFor(programs, serviceDate, serviceType, { startTime = null, serviceSlot = null } = {}) {
  const hhmm = (t) => String(t || '').slice(0, 5);
  return (programs || []).find((p) => p.serviceDate === serviceDate && p.serviceType === serviceType
    && (!startTime || !p.startTime || hhmm(p.startTime) === hhmm(startTime))
    && (!serviceSlot || !p.serviceSlot || same(p.serviceSlot, serviceSlot))) || null;
}
const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

// The last order of this service before the given date, any status.
export function lastOrderOf(programs, serviceType, beforeDate) {
  const all = (programs || []).filter((p) => p.serviceType === serviceType && (!beforeDate || String(p.serviceDate || '') < String(beforeDate)));
  // A Sunday follows a Sunday: New Year's Eve filed as "Sunday" is used only when there is no other (DR-2558).
  const onItsDay = all.filter((p) => !dayMismatch(p.serviceDate, serviceType));
  return (onItsDay.length ? onItsDay : all)
    .sort((a, b) => String(b.serviceDate || '').localeCompare(String(a.serviceDate || '')))[0] || null;
}

// The lines of an order, ready to be a new order's lines: title, team, people,
// auxiliary, minutes, cues and notes carry; the scripture, sermon and songs are
// that day's and are chosen fresh. Kept in their order.
export function carryForwardSegments(segments) {
  return [...(segments || [])].sort(bySortOrder).map((s, i) => ({
    title: s.title || '',
    sector: s.sector || 'general',
    personnel: peopleOf(s),
    auxiliary: s.auxiliary || null,
    plannedMinutes: Number.isFinite(s.plannedMinutes) ? s.plannedMinutes : 5,
    flexible: s.flexible !== false,
    cues: (s.cues && typeof s.cues === 'object') ? { ...s.cues } : {},
    notes: s.notes || '',
    scriptureRef: '',
    sermonId: null,
    songIds: [],
    sortOrder: (i + 1) * 10,
  }));
}

// The orders a new one dated `newDate` retires: every earlier one not already
// archived, never the new one itself, and never a service that has not been
// held yet (DR-2558: Sunday's order put New Year's Eve's away).
export function ordersToArchive(programs, newDate, keepId = null, today = localIsoDate()) {
  return (programs || [])
    .filter((p) => p.id !== keepId && p.status !== 'archived' && String(p.serviceDate || '') < String(newDate || '') && String(p.serviceDate || '') < today)
    .map((p) => p.id);
}

// What a new order will start from, in words the form can show.
export function startsFromSay(programs, segments, serviceType, serviceDate) {
  const last = lastOrderOf(programs, serviceType, serviceDate);
  const lines = last ? (segments || []).filter((s) => s.programId === last.id).length : 0;
  if (last && lines > 0) return { from: 'last', programId: last.id, lines, say: `Starts from the ${last.serviceDate} order, ${lines} lines carried forward.` };
  return { from: 'standard', programId: null, lines: seedDefaultOrder().length, say: `Starts from Bishop Gwin’s order, ${seedDefaultOrder().length} lines.` };
}

// --- Every Sunday has its order (DR-2558) -----------------------------------
// Darrell 2026-12-30: "we know every Sunday we'll have one. That should not be
// something I gotta go, okay, next Sunday we're going to put that in." A Sunday
// nobody has opened yet is read from the Sunday before it, so a change made this
// week is already in next week's. It is written down when somebody edits it.
export const SUNDAYS_AHEAD = 52;
const READY = 'sunday:';
export const isReadySunday = (p) => String(p?.id || '').startsWith(READY);

export function sundaysAhead(programs, { now = new Date(), count = SUNDAYS_AHEAD, startTime = '11:00' } = {}) {
  const first = nextServiceDate('sunday', now);
  const [y, m, d] = first.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => localIsoDate(new Date(y, m - 1, d + i * 7)))
    .filter((date) => !existingOrderFor(programs, date, 'sunday'))
    .map((date) => ({
      id: `${READY}${date}`, serviceDate: date, serviceType: 'sunday', serviceSlot: '', title: 'Order of Worship', theme: '', scriptureRef: '',
      startTime, targetMinutes: null, status: 'draft', notes: '',
    }));
}

/** The lines a Sunday not opened yet will have: the last Sunday's, else Bishop Gwin's order. */
export function readyLines(program, programs, segments) {
  const last = lastOrderOf(programs, 'sunday', program.serviceDate);
  const lines = last ? (segments || []).filter((s) => s.programId === last.id) : [];
  return (lines.length ? carryForwardSegments(lines) : seedDefaultOrder()).map((s, i) => ({ ...s, id: `${program.id}:${i}`, programId: program.id }));
}

/** The picker: what is to come, soonest first; then what was, latest first. */
export function servicesByTime(programs, today = localIsoDate()) {
  const at = (p) => `${p.serviceDate || ''} ${p.startTime || ''}`;
  const list = [...(programs || [])].sort((a, b) => at(a).localeCompare(at(b)));
  return { toCome: list.filter((p) => String(p.serviceDate || '') >= today), before: list.filter((p) => String(p.serviceDate || '') < today).reverse() };
}

const bySortOrder = (a, b) => ((a.sortOrder ?? 0) - (b.sortOrder ?? 0)) || String(a.id ?? '').localeCompare(String(b.id ?? ''));

const bySort = (a, b) => (a.sortOrder - b.sortOrder) || String(a.id).localeCompare(String(b.id));

// --- The service window (pure) ----------------------------------------------
// Darrell 2026-10-15: "Services time needs to be between 1 hour and 15 minutes
// to 1 hour 30 minutes max." Both orders are read against it: the plan's total
// says whether the order fits, the clocked total whether the service did, and
// the track record counts a service kept only inside it.
export const SERVICE_WINDOW = Object.freeze({ minMinutes: 75, maxMinutes: 90 });

/** Where a total stands against the window: { ok, over, under, say }. */
export function windowSay(minutes, w = SERVICE_WINDOW) {
  if (!Number.isFinite(minutes)) return { ok: false, over: 0, under: 0, say: '' };
  if (minutes > w.maxMinutes) return { ok: false, over: minutes - w.maxMinutes, under: 0, say: `${minutes - w.maxMinutes}\u2032 over the ${w.maxMinutes}\u2032 limit` };
  if (minutes < w.minMinutes) return { ok: false, over: 0, under: w.minMinutes - minutes, say: `${w.minMinutes - minutes}\u2032 under the ${w.minMinutes}\u2032 floor` };
  return { ok: true, over: 0, under: 0, say: `within ${w.minMinutes}\u2013${w.maxMinutes}\u2032` };
}

// --- People (pure) -----------------------------------------------------------
// Darrell 2026-10-15: "add key personnel to each task on the order of services
// list... or add a auxiliary." A line names the people carrying it (several,
// not one) and, when a whole group carries it, the auxiliary (Choir, Ushers,
// Deacons). The names are the church's own words; nothing is looked up.

/** "Bishop Gwin, Sis. Jones; Bro. Lee" -> ['Bishop Gwin', 'Sis. Jones', 'Bro. Lee'] (deduped, order kept). */
export function parsePeople(text) {
  const seen = new Set();
  const out = [];
  for (const raw of String(text || '').split(/[,;\n]/)) {
    const name = raw.replace(/\s+/g, ' ').trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key); out.push(name);
  }
  return out;
}

/** The key people on a segment: its personnel, or its one legacy owner. */
export function peopleOf(seg) {
  const list = Array.isArray(seg?.personnel) ? seg.personnel.map((x) => String(x).trim()).filter(Boolean) : [];
  if (list.length) return list;
  const owner = seg?.ownerName ? String(seg.ownerName).trim() : '';
  return owner ? [owner] : [];
}

/** "Choir · Bishop Gwin, Sis. Jones" — the auxiliary first, then the people; '' when none. */
export function whoText(seg) {
  const aux = seg?.auxiliary ? String(seg.auxiliary).trim() : '';
  const people = peopleOf(seg);
  return [aux, people.join(', ')].filter(Boolean).join(' · ');
}

/**
 * Who serves, and for how long: one row per person and per auxiliary across the
 * order, with their minutes summed and the lines they carry, most minutes first.
 * A church reads its people's load from this; the header still totals the whole.
 */
/**
 * The PLAYBOOK for a Sunday or a Wednesday (Darrell, 2026-10-15: "Governance
 * comes from a team and is distributed; BG is the key figure in the process and
 * Christina is also; everyone else follows these processes, so we need that as
 * a playbook for that Sunday or Wednesday"). One read across EVERY sector of
 * the one master order: the clock of each line from the start time, who
 * carries it, and what each team does and when — the Media team's stops, the
 * Choir's stops, the ushers', each with its cue. Pure; the view reads it and
 * prints it. `presiding` is the people on the fixed pulpit line (the Speaker —
 * Bishop Gwin on this order); `finalizers` the roster members who sign the
 * master, beside the stewards who always do.
 */
export function playbookFor(program, segments, { members = [] } = {}) {
  const scheduled = computeSchedule(segments, program?.startTime);
  const lines = scheduled.map((s) => ({
    id: s.id,
    order: s.sortOrder,
    startClock: s.startClock,
    endClock: s.endClock,
    minutes: Number.isFinite(s.plannedMinutes) ? s.plannedMinutes : 0,
    title: s.title,
    sector: s.sector,
    sectorLabel: sectorLabel(s.sector),
    who: whoText(s),
    personnel: peopleOf(s),
    auxiliary: s.auxiliary || null,
    cues: s.cues || {},
    flexible: s.flexible !== false,
    scriptureRef: s.scriptureRef || null,
    notes: s.notes || null,
  }));
  const total = lines.reduce((n, l) => n + l.minutes, 0);
  const pulpit = scheduled.find((s) => s.sector === 'pulpit' && s.flexible === false) || scheduled.find((s) => s.sector === 'pulpit') || null;
  const presiding = pulpit ? peopleOf(pulpit) : [];
  const finalizers = (members || []).filter((m) => m && m.isFinalizer && m.displayName).map((m) => m.displayName);
  const sectors = SECTORS.filter((sec) => sec.key !== 'general').map((sec) => {
    const stops = lines
      .filter((l) => l.sector === sec.key || l.sector === 'general' || !!l.cues[sec.key])
      .map((l) => ({ ...l, cue: l.cues[sec.key] || null, owns: l.sector === sec.key }));
    return { key: sec.key, label: sec.label, short: sec.short, stops };
  }).filter((sec) => sec.stops.some((st) => st.owns || st.cue));
  return {
    title: program?.title || 'Order of Worship',
    serviceDate: program?.serviceDate || null,
    serviceType: program?.serviceType || 'sunday',
    startTime: program?.startTime || null,
    endClock: lines.length ? lines[lines.length - 1].endClock : null,
    lines,
    total,
    window: lines.length ? windowSay(total) : null,
    presiding,
    finalizers,
    sectors,
  };
}

export function whoServes(segments) {
  const acc = new Map();
  const add = (name, kind, seg) => {
    const key = `${kind}:${name.toLowerCase()}`;
    const row = acc.get(key) || { name, kind, minutes: 0, count: 0, titles: [] };
    row.minutes += Number.isFinite(seg.plannedMinutes) ? seg.plannedMinutes : 0;
    row.count += 1;
    row.titles.push(seg.title || '');
    acc.set(key, row);
  };
  for (const seg of [...(segments || [])].sort(bySort)) {
    for (const name of peopleOf(seg)) add(name, 'person', seg);
    const aux = seg?.auxiliary ? String(seg.auxiliary).trim() : '';
    if (aux) add(aux, 'auxiliary', seg);
  }
  return [...acc.values()].sort((a, b) => (b.minutes - a.minutes) || a.name.localeCompare(b.name));
}

// Attach a running clock to each segment from the program start time. Pure: each
// segment gets startMin/endMin (minutes-since-midnight) + startClock label.
export function computeSchedule(segments, startTime) {
  const start = parseClock(startTime);
  const ordered = [...(segments || [])].sort(bySort);
  let cursor = start;
  return ordered.map((s) => {
    const dur = Number.isFinite(s.plannedMinutes) ? s.plannedMinutes : 0;
    const startMin = Number.isFinite(cursor) ? cursor : null;
    const endMin = Number.isFinite(cursor) ? cursor + dur : null;
    if (Number.isFinite(cursor)) cursor += dur;
    return {
      ...s,
      startMin, endMin,
      startClock: startMin != null ? formatClock(startMin) : null,
      endClock: endMin != null ? formatClock(endMin) : null,
    };
  });
}

// Reflow the run-of-show when the service actually has more/less time than
// planned. FIXED segments (flexible === false, e.g. the sermon) keep their
// planned minutes; the FLEXIBLE remainder scales proportionally to hit
// actualTotalMin. Pure -> each segment gets adjustedMinutes; returns { segments,
// plannedTotal, fixedTotal, flexTotal, scale, feasible }.
export function reflowProgram(segments, actualTotalMin) {
  const ordered = [...(segments || [])].sort(bySort);
  const plannedTotal = ordered.reduce((n, s) => n + (s.plannedMinutes || 0), 0);
  const fixedTotal = ordered.filter((s) => s.flexible === false).reduce((n, s) => n + (s.plannedMinutes || 0), 0);
  const flexTotal = plannedTotal - fixedTotal;
  const target = Number.isFinite(actualTotalMin) ? actualTotalMin : plannedTotal;
  const flexBudget = Math.max(0, target - fixedTotal);
  // feasible = the fixed segments alone already fit in the available time.
  const feasible = target >= fixedTotal;
  const scale = flexTotal > 0 ? flexBudget / flexTotal : 1;
  const out = ordered.map((s) => {
    if (s.flexible === false) return { ...s, adjustedMinutes: s.plannedMinutes || 0 };
    const adj = Math.max(1, Math.round((s.plannedMinutes || 0) * scale));
    return { ...s, adjustedMinutes: (s.plannedMinutes || 0) > 0 ? adj : 0 };
  });
  return { segments: out, plannedTotal, fixedTotal, flexTotal, scale, feasible };
}

// --- The derivation: one master -> one sector's view (pure) ------------------
// flow keeps EVERY segment (the staffer always sees the whole flow for context),
// flagging the ones they own (isMine), attaching THEIR cue, and resolving the
// real linked songs/sermon so the view shows live data, not ids.
export function deriveSectorView(program, segments, sector, { songs = [], sermons = [] } = {}) {
  const songById = new Map((songs || []).map((s) => [s.id, s]));
  const sermonById = new Map((sermons || []).map((s) => [s.id, s]));
  const scheduled = computeSchedule(segments, program?.startTime);
  const isSteward = sector === STEWARD;
  const flow = scheduled.map((s) => {
    const mine = isSteward || s.sector === sector || s.sector === 'general';
    const linkedSongs = (s.songIds || []).map((id) => songById.get(id)).filter(Boolean);
    const linkedSermon = s.sermonId ? (sermonById.get(s.sermonId) || null) : null;
    return {
      id: s.id,
      order: s.sortOrder,
      title: s.title,
      ownerSector: s.sector,
      ownerSectorLabel: sectorLabel(s.sector),
      ownerName: s.ownerName || null,
      personnel: peopleOf(s),
      auxiliary: s.auxiliary || null,
      who: whoText(s),
      plannedMinutes: s.plannedMinutes,
      flexible: s.flexible,
      startClock: s.startClock,
      endClock: s.endClock,
      scriptureRef: s.scriptureRef || null,
      notes: s.notes || null,
      isMine: mine,
      isOwner: isSteward ? false : s.sector === sector,
      myCue: isSteward ? null : (s.cues?.[sector] || null),
      cues: s.cues || {},
      songs: linkedSongs,
      sermon: linkedSermon,
    };
  });
  const plannedTotalMinutes = scheduled.reduce((n, s) => n + (s.plannedMinutes || 0), 0);
  return {
    sector,
    sectorLabel: sectorLabel(sector),
    programId: program?.id || null,
    programTitle: program?.title || 'Order of Worship',
    theme: program?.theme || null,
    scriptureRef: program?.scriptureRef || null,
    serviceDate: program?.serviceDate || null,
    serviceType: program?.serviceType || 'sunday',
    serviceSlot: program?.serviceSlot || null,
    status: program?.status || 'draft',
    startTime: program?.startTime || null,
    targetMinutes: program?.targetMinutes || null,
    flow,
    myStops: isSteward ? flow : flow.filter((f) => f.isOwner),
    mineCount: isSteward ? flow.length : flow.filter((f) => f.isOwner).length,
    plannedTotalMinutes,
    window: windowSay(plannedTotalMinutes),
  };
}

// A one-tap starting order so a steward's first build is a real run-of-show, not
// a blank page (SEED-DATA-AS-ASPIRATION). It is the church's own order as it
// last ran: Christina's Order of Service for 10-11-2026, which Darrell sent on
// 2026-10-15 ("From Christina this is the most recent one"). Every line carries
// the people named on it, the TLC Ensemble carries both selections with the
// band, and the media cues are the sheet's own (headphone levels, the Giver's
// Creed PowerPoint after the Call to Give, the mic plan). The two items that
// belonged to that Sunday alone (the Pastor's Appreciation Presentation and the
// Park District signatures) are not repeated; the special line stays open for
// whatever a Sunday brings. The Message is FIXED (flexible:false) so a reflow
// never compresses the Word. Returns template segment shapes (no ids / no DB).
export const TLC_ENSEMBLE_BAND = Object.freeze([
  'Brother Fontaine Love (organ)',
  'Brother Christian Cunningham (piano)',
  'Brother Pancho Moore (drums)',
  'Brother Charles Wilson (bass)',
  'Brother Kenneth Odom (saxophone)',
]);
const LEVELS_CUE = 'Check levels in headphones (soloist, singers and instruments)';
export const MIC_PLAN = 'Speakers\u2019 and lead singers\u2019 mics HOT until the message, then mute. Singers\u2019 mics HOT until the message, then mute. Bishop Gwin\u2019s mic HOT the entire service.';
export function seedDefaultOrder() {
  const t = [
    { title: 'Call to Worship and Prayer', sector: 'pastoral', planned: 5, flexible: true, people: ['Brother Clifton Reed'], auxiliary: '', cues: { media: MIC_PLAN } },
    { title: 'Announcements', sector: 'hospitality', planned: 5, flexible: true, people: ['Sister Kristy Reed'], auxiliary: '', cues: {} },
    { title: 'Special presentation (if we have one)', sector: 'general', planned: 10, flexible: true, people: [], auxiliary: '', cues: {} },
    { title: 'Selection', sector: 'worship', planned: 5, flexible: true, people: [...TLC_ENSEMBLE_BAND], auxiliary: 'TLC Ensemble', cues: { media: LEVELS_CUE } },
    { title: 'The Call to Give', sector: 'ushers', planned: 8, flexible: true, people: ['Bishop Gwin'], auxiliary: 'Ushers', cues: { media: 'Play The Giver\u2019s Creed PowerPoint after The Call to Give' } },
    { title: 'Selection', sector: 'worship', planned: 10, flexible: true, people: [...TLC_ENSEMBLE_BAND], auxiliary: 'TLC Ensemble', cues: { media: LEVELS_CUE } },
    { title: 'Message / Invitation to Christ / Prayer / Benediction', sector: 'pulpit', planned: 38, flexible: false, people: ['Bishop Gwin'], auxiliary: '', cues: { media: 'Mute the speakers\u2019 and singers\u2019 mics at the message; Bishop Gwin\u2019s mic stays HOT' } },
    { title: 'Closing', sector: 'music', planned: 3, flexible: true, people: ['Musicians'], auxiliary: '', cues: {} },
  ];
  return t.map((x, i) => ({
    title: x.title,
    sector: x.sector,
    ownerName: x.people[0] || '',
    personnel: [...x.people],
    auxiliary: x.auxiliary || null,
    plannedMinutes: x.planned,
    flexible: x.flexible,
    sortOrder: (i + 1) * 10,
    scriptureRef: '',
    sermonId: null,
    songIds: [],
    cues: { ...x.cues },
    notes: '',
  }));
}

// --- Access (mirrors getChoirAccess) -----------------------------------------
// canEdit (FINALIZE the master) = owner/admin OR a designated worship-team
// finalizer (the keyboardist circle, 0043). The finalizer flag is orthogonal to
// the musical role: a musician can be a finalizer without being an instance
// admin.
//
// canSee IS ANY MEMBER OF THE CHURCH SPACE (DR-1037). It used to be any CHOIR
// member, and Darrell reported the consequence: "Christina does not see the
// order of service!!!!!!!!! Either!!!!!!!!!" The order of service is what the
// whole house walks into on Sunday and Wednesday, and since 0292 each line
// names the auxiliary carrying it -- the Choir, the Ushers, the Deacons -- so an
// usher could be named ON the order and unable to open it. A truthy `role` means
// user_role_in_instance returned a row from instance_members, so this is a
// member of THIS space and never merely someone signed in.
//
// The 0293 policies are the other half of this: without them the page renders
// and the database returns nothing, and without this the tab stays hidden no
// matter what the policies allow. Neither half works alone.
export function deriveAccess(role, inChoir, isFinalizer = false) {
  const isAdmin = role === 'owner' || role === 'admin';
  const canEdit = isAdmin || isFinalizer === true;
  const isMember = typeof role === 'string' && role !== '';
  const canSee = canEdit || inChoir === true || isMember;
  return { canSee, canEdit };
}

async function currentSession() {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

function resolveActorName(session) {
  const meta = (session && session.user && session.user.user_metadata) || {};
  return meta.full_name || meta.name || session?.user?.email?.split('@')[0] || 'Member';
}

export async function getServiceProgramAccess(displayName) {
  const session = await currentSession();
  if (!session) return { signedIn: false, canSee: false, canEdit: false, isFinalizer: false, tenantId: null, role: null, sector: 'worship', actorName: null, email: null, errors: [] };
  const email = session.user?.email ?? null;
  const tenantId = await churchInstanceId(displayName);
  if (!tenantId) return { signedIn: true, canSee: false, canEdit: false, isFinalizer: false, tenantId: null, role: null, choirRole: null, sector: 'worship', actorName: resolveActorName(session), email, errors: ['no church space answered for this account'] };
  const [roleRes, choirRes, finRes, member, tech, media, keeps] = await Promise.all([
    supabase.rpc('user_role_in_instance', { tenant_uuid: tenantId }),
    supabase.rpc('user_in_choir', { instance_uuid: tenantId }),
    supabase.rpc('user_is_worship_finalizer', { instance_uuid: tenantId }),
    supabase.from('choir_members').select('choir_role').eq('instance_id', tenantId).eq('user_id', session.user.id).maybeSingle(),
    supabase.rpc('church_area', { p_instance: tenantId, p_area: 'it' }), // the IT department reads the media team's part (DR-2523)
    supabase.rpc('church_area', { p_instance: tenantId, p_area: 'media' }), // and so does the media department (DR-2529)
    supabase.rpc('church_area', { p_instance: tenantId, p_area: 'service' }), // the church office keeps the order (DR-2563)
  ]);
  // Every read that failed is NAMED, never swallowed into "not on the team":
  // a refused screen must say what was read, so the next screenshot is a
  // diagnosis (DR-0076 — the surface says the truth it measured).
  const errors = [];
  if (roleRes?.error) errors.push(`role read failed: ${roleRes.error.message || roleRes.error}`);
  if (choirRes?.error) errors.push(`choir read failed: ${choirRes.error.message || choirRes.error}`);
  if (finRes?.error) errors.push(`finalizer read failed: ${finRes.error.message || finRes.error}`);
  if (member?.error) errors.push(`roster read failed: ${member.error.message || member.error}`);
  const role = roleRes?.data; const inChoir = choirRes?.data; const isFinalizer = finRes?.data;
  const { canEdit, canSee } = deriveAccess(role, inChoir, isFinalizer === true || keeps?.data === true);
  const choirRole = member?.data?.choir_role ?? null;
  return { signedIn: true, canSee, canEdit, isFinalizer: !!isFinalizer, tenantId, role: role ?? null, choirRole, sector: sectorForRole(role, choirRole || (tech?.data === true || media?.data === true ? 'tech' : null)), actorName: resolveActorName(session), email, errors };
}

/**
 * The lines a refused Order of Service screen shows, from the access that was
 * actually read — the account, whether a church space answered, the role it
 * holds there, the roster, and every read that failed. Pure, so the words are
 * pinned by test and the screen can never say "ask a steward" to the steward
 * without also saying what it measured.
 */
export function accessDiagnosis(a) {
  const lines = [];
  if (!a) return lines;
  lines.push(`Signed in as ${a.email || a.actorName || 'an unknown account'}.`);
  if (!a.tenantId) {
    lines.push('No church space answered for this account. A steward adds you by inviting your email from the Choir tab.');
  } else {
    lines.push(`Your role in the church space: ${a.role || 'none recorded'}.`);
    lines.push(`Choir roster: ${a.choirRole ? `on it as ${a.choirRole}` : 'not on it'}.`);
    if (a.role === 'owner' || a.role === 'admin') lines.push('An owner or admin always sees and edits the order — if you are reading this, a read above failed; tap Retry.');
  }
  for (const e of a.errors || []) lines.push(`Read failed — ${e}`);
  return lines;
}

// --- Realtime subscribe (mirrors choir-sync.makeSubscriber) ------------------
// The page asks for the church's copy again after it saves; it does not wait to
// be told (DR-2558: a new Sunday was saved and the page went on showing the old).
const rereads = new Map();
export async function rereadOrders() {
  const [programs, segments] = await Promise.all(['church_service_programs', 'church_service_segments'].map((t) => rereads.get(t)?.() ?? null));
  return { programs, segments };
}

function makeSubscriber(table, mapRow, orderBy) {
  return function subscribe(onChange) {
    let channel = null;
    let cancelled = false;
    let unwatch = () => {};
    let back = null;
    (async () => {
      const session = await currentSession();
      if (!session || cancelled) return;
      // What the phone last had, and what waits on it, show at once (DR-2466).
      const had = KEEPS.has(table) ? kept(`rows:${table}`)?.value : null;
      let rowsNow = Array.isArray(had) ? had : null;
      const paint = () => { if (rowsNow && !cancelled) onChange(shown(table, rowsNow, (r) => mapRow(r))); };
      paint();
      const fetchAll = async () => {
        const q = supabase.from(table).select('*');
        const { data, error } = orderBy ? await q.order(orderBy.col, { ascending: orderBy.asc }) : await q;
        if (error) { console.warn(`[service-program] ${table} fetch failed:`, error); return null; }
        rowsNow = data || [];
        if (KEEPS.has(table)) keep(`rows:${table}`, rowsNow);
        return rowsNow;
      };
      const show = () => fetchAll().then((rows) => { if (rows) paint(); return rows; }).catch(() => null);
      if (cancelled) return;
      rereads.set(table, async () => ((await show()) ? shown(table, rowsNow, (r) => mapRow(r)) : null));
      unwatch = watchHeld(table, () => { paint(); show(); });
      if (KEEPS.has(table) && typeof window !== 'undefined') { back = show; window.addEventListener('online', back); }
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

export const subscribePrograms = makeSubscriber('church_service_programs', toProgramShape, { col: 'service_date', asc: false });
export const subscribeSegments = makeSubscriber('church_service_segments', toSegmentShape, { col: 'sort_order', asc: true });

// Collaborative-edit institutional memory: the "who changed what" trail (0043).
export function toChangeShape(row) {
  return {
    id: row.id,
    programId: row.program_id ?? null,
    segmentId: row.segment_id ?? null,
    actorName: row.actor_name ?? null,
    action: row.action,
    summary: row.summary ?? null,
    createdAt: row.created_at ?? null,
  };
}
export const subscribeChanges = makeSubscriber('church_service_program_changes', toChangeShape, { col: 'created_at', asc: false });

// Roster slice used by the finalizer-management strip (owner/admin designates
// who is in the finalizer circle). Carries the is_finalizer flag (0043).
export function toFinalizerMemberShape(row) {
  return {
    id: row.id,
    userId: row.user_id ?? null,
    displayName: row.display_name,
    choirRole: row.choir_role ?? 'member',
    isFinalizer: row.is_finalizer === true,
  };
}
export const subscribeFinalizerMembers = makeSubscriber('choir_members', toFinalizerMemberShape, { col: 'created_at', asc: true });

// --- Writes (finalizer circle via RLS; fail soft + surface to caller) --------
async function writeContext(displayName) {
  const session = await currentSession();
  if (!session) return { error: 'signed-out' };
  const tenantId = await churchInstanceId(displayName);
  if (!tenantId) return { error: 'no-church' };
  return { tenantId, userId: session.user.id, actorName: resolveActorName(session) };
}

// Human-readable line for the change trail. Pure (exported for tests).
export function summarizeChange(action, title) {
  const t = title ? ` "${title}"` : '';
  switch (action) {
    case 'create-program': return 'Created the order of service';
    case 'edit-program':   return 'Edited the master order';
    case 'add-segment':    return `Added segment${t}`;
    case 'edit-segment':   return `Edited segment${t}`;
    case 'delete-segment': return `Removed segment${t}`;
    case 'seed-order':     return 'Started from the standard order';
    case 'import-email':   return `Imported the order from the church email${t}`;
    case 'carry-forward':  return `Carried the order forward from${t}`;
    case 'delete-program': return `Deleted the order of service${t}`;
    case 'archive-program': return `Archived the earlier order${t}`;
    default:               return action;
  }
}

// Append to the institutional-memory trail. Best-effort: a logging failure never
// blocks (or rolls back) the edit it records.
async function logChange(ctx, programId, segmentId, action, title) {
  try {
    await held.from('church_service_program_changes').insert({
      instance_id: ctx.tenantId,
      program_id: programId ?? null,
      segment_id: segmentId ?? null,
      actor: ctx.userId,
      actor_name: ctx.actorName ?? null,
      action,
      summary: summarizeChange(action, title),
    });
  } catch (e) { console.warn('[service-program] change-log failed:', e); }
}

export async function saveProgram(program, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = {
    service_date: program.serviceDate ?? null,
    service_type: program.serviceType ?? 'sunday',
    service_slot: program.serviceSlot || null,
    title: program.title || 'Order of Worship',
    theme: program.theme || null,
    scripture_ref: program.scriptureRef || null,
    start_time: program.startTime || null,
    target_minutes: Number.isFinite(program.targetMinutes) ? program.targetMinutes : null,
    status: program.status || 'draft',
    notes: program.notes || null,
  };
  if (program.id) {
    const { error } = await held.from('church_service_programs').update({ ...row, updated_by: ctx.userId }).eq('id', program.id);
    if (error) return { skipped: 'update-error', error };
    await logChange(ctx, program.id, null, 'edit-program', program.title);
    return { saved: true };
  }
  const { data, error } = await held.from('church_service_programs')
    .insert({ ...row, instance_id: ctx.tenantId, created_by: ctx.userId }).select('id').single();
  if (error) return { skipped: 'insert-error', error };
  await logChange(ctx, data?.id, null, 'create-program', program.title);
  return { saved: true, id: data?.id };
}

export async function deleteProgram(id, meta = {}) {
  const ctx = await writeContext(meta.displayName);
  const { error } = await held.from('church_service_programs').delete().eq('id', id);
  if (error) return { skipped: 'delete-error', error };
  if (!ctx.error) await logChange(ctx, null, null, 'delete-program', meta.title);
  return { deleted: true };
}

export function segmentRow(seg) {
  const personnel = peopleOf(seg);
  return {
    title: seg.title || '',
    sector: seg.sector || 'general',
    // The first key person doubles as the legacy owner so older readers
    // (the email import's preview, the blueprint) keep a name to show.
    owner_name: personnel[0] || seg.ownerName || null,
    personnel,
    auxiliary: seg.auxiliary && String(seg.auxiliary).trim() ? String(seg.auxiliary).trim().slice(0, 80) : null,
    planned_minutes: Number.isFinite(seg.plannedMinutes) ? seg.plannedMinutes : 5,
    flexible: seg.flexible !== false,
    scripture_ref: seg.scriptureRef || null,
    sermon_id: seg.sermonId || null,
    song_ids: Array.isArray(seg.songIds) ? seg.songIds : [],
    cues: (seg.cues && typeof seg.cues === 'object') ? seg.cues : {},
    notes: seg.notes || null,
    sort_order: Number.isFinite(seg.sortOrder) ? seg.sortOrder : 0,
  };
}

export async function saveSegment(programId, seg, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const row = segmentRow(seg);
  if (seg.id) {
    const { error } = await held.from('church_service_segments').update({ ...row, updated_by: ctx.userId }).eq('id', seg.id);
    if (error) return { skipped: 'update-error', error };
    await logChange(ctx, programId, seg.id, 'edit-segment', seg.title);
    return { saved: true };
  }
  const { error } = await held.from('church_service_segments')
    .insert({ ...row, program_id: programId, instance_id: ctx.tenantId, created_by: ctx.userId });
  if (error) return { skipped: 'insert-error', error };
  await logChange(ctx, programId, null, 'add-segment', seg.title);
  return { saved: true };
}

// meta = { programId, title } so the deletion is recorded in the trail with a
// readable summary (the row is gone, but the institutional memory keeps it).
export async function deleteSegment(id, meta = {}) {
  const ctx = await writeContext(meta.displayName);
  const { error } = await held.from('church_service_segments').delete().eq('id', id);
  if (error) return { skipped: 'delete-error', error };
  if (!ctx.error) await logChange(ctx, meta.programId ?? null, id, 'delete-segment', meta.title);
  return { deleted: true };
}

// Insert a whole template order at once (one-tap "start from template" or the
// paste-from-email import). Best-effort; returns the count inserted.
async function insertTemplateSegments(programId, templateSegments, action, title, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const rows = (templateSegments || []).map((seg) => ({
    ...segmentRow(seg), program_id: programId, instance_id: ctx.tenantId, created_by: ctx.userId,
  }));
  if (rows.length === 0) return { skipped: 'no-segments' };
  const { error } = await held.from('church_service_segments').insert(rows);
  if (error) return { skipped: 'insert-error', error };
  await logChange(ctx, programId, null, action, title);
  return { saved: true, count: rows.length };
}

export async function seedProgramSegments(programId, displayName) {
  return insertTemplateSegments(programId, seedDefaultOrder(), 'seed-order', null, displayName);
}

// Two lines trade places. Only the ones whose place changed are written.
export function movedLines(segments, id, dir) {
  const list = [...(segments || [])].sort(bySortOrder);
  const from = list.findIndex((s) => s.id === id);
  const to = from + dir;
  if (from < 0 || to < 0 || to >= list.length) return [];
  [list[from], list[to]] = [list[to], list[from]];
  return list.map((s, i) => ({ ...s, sortOrder: (i + 1) * 10 })).filter((s) => (segments.find((x) => x.id === s.id) || {}).sortOrder !== s.sortOrder);
}

// A new order takes the last order's lines (carryForwardSegments), recorded in
// the change trail as carried forward from that date.
export async function carryForwardOrder(programId, sourceSegments, fromDate, displayName) {
  return insertTemplateSegments(programId, carryForwardSegments(sourceSegments), 'carry-forward', fromDate || null, displayName);
}

// Archive the earlier orders: a status change, never a delete, so every past
// order and its actual times stay on the record and can be reopened.
export async function archivePrograms(ids, displayName) {
  const list = (ids || []).filter(Boolean);
  if (!list.length) return { saved: true, count: 0 };
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const { error } = await held.from('church_service_programs')
    .update({ status: 'archived', updated_by: ctx.userId }).in('id', list);
  if (error) return { skipped: 'update-error', error };
  for (const id of list) await logChange(ctx, id, null, 'archive-program', null);
  return { saved: true, count: list.length };
}

// The one road a new order takes (DR-1044): an order already on that date and
// service is opened, never doubled; otherwise the order is made, its lines come
// from the last order of the same service (or Bishop Gwin's order when there is
// none), and the earlier orders are archived.
export async function startOrder(form, { programs = [], segments = [] } = {}, displayName) {
  const dup = existingOrderFor(programs, form.serviceDate, form.serviceType, form);
  if (dup) return { opened: true, id: dup.id };
  const made = await saveProgram({ ...form, id: null }, displayName);
  if (!made?.id) return made;
  const last = lastOrderOf(programs, form.serviceType, form.serviceDate);
  const lastSegs = last ? segments.filter((s) => s.programId === last.id) : [];
  const lines = lastSegs.length
    ? await carryForwardOrder(made.id, lastSegs, last.serviceDate, displayName)
    : await seedProgramSegments(made.id, displayName);
  if (lines?.skipped) return { ...lines, id: made.id };
  const archived = await archivePrograms(ordersToArchive(programs, form.serviceDate, made.id), displayName);
  return { saved: true, id: made.id, from: lastSegs.length ? 'last' : 'standard', lines: lines?.count || 0, archived: archived?.count || 0, skipped: archived?.skipped };
}

// The paste-from-email import lands its parsed segments through the same lane,
// recorded in the change trail as its own action (institutional memory: the
// order came from the church email, not the standard template).
export async function importSegmentsFromEmail(programId, parsedSegments, displayName) {
  return insertTemplateSegments(programId, parsedSegments, 'import-email', `${(parsedSegments || []).length} segments`, displayName);
}

// Designate (or remove) a worship-team finalizer. Owner/admin only — the
// choir_members UPDATE policy (0011) enforces it, so a finalizer who is just a
// musician cannot promote others; governance stays with the stewards. This is
// how the keyboardist (Christian) is added to the circle once he's on the roster.
export async function setFinalizer(memberUserId, value, displayName) {
  const ctx = await writeContext(displayName);
  if (ctx.error) return { skipped: ctx.error };
  const { error } = await supabase.from('choir_members')
    .update({ is_finalizer: value === true })
    .eq('instance_id', ctx.tenantId).eq('user_id', memberUserId);
  return error ? { skipped: 'update-error', error } : { saved: true };
}
