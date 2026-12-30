// What people do in each app, when, and where it broke for them (DR-2536).
//
// Darrell 2026-12-29: "What is our tenants going to the most? What is our managers going to the most?... What do they get stuck at?"
// Every number is a recorded visit. Where there are too few to say something true, it says that.
import { DOORS } from './app-doors.js';
import { lessonHere } from './lesson-here.js';
import { PARAM_TAB } from '../modules/properties/addressing.js';
import { MANAGER_TABS, TENANT_TABS, WORKER_TABS } from '../modules/properties/model.js';

export const ROLE_WORDS = {
  owner: 'Owners',
  admin: 'Admins',
  manager: 'Managers',
  field_worker: 'Workers',
  member: 'Members',
  viewer: 'Viewers',
  tenant: 'Tenants',
  household: 'Household',
  none: 'Everyone else',
};
export const roleWords = (r) => ROLE_WORDS[r] || String(r || '').replace(/_/g, ' ');

const DAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const clock = (h) => `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;
export const ENOUGH = 10; // fewer visits than this cannot name a busy time

/** Pure: when a kind of person comes most. `hours` are { dow, hour, n }, a visit being one person in one hour. */
export function busyLine(hours = []) {
  const total = hours.reduce((n, h) => n + h.n, 0);
  if (!total) return 'No visits in this time.';
  if (total < ENOUGH) return `${total} ${total === 1 ? 'visit' : 'visits'}: too few to call a busy time yet.`;
  const by = (key, size) => {
    const out = Array(size).fill(0);
    for (const h of hours) out[h[key]] += h.n;
    return out;
  };
  const days = by('dow', 7);
  const clockHours = by('hour', 24);
  let start = 0;
  let most = -1;
  for (let h = 0; h < 24; h += 1) {
    const n = clockHours[h] + clockHours[(h + 1) % 24] + clockHours[(h + 2) % 24];
    if (n > most) [start, most] = [h, n];
  }
  return `Busiest on ${DAYS[days.indexOf(Math.max(...days))]}, and from ${clock(start)} to ${clock(start + 3)}.`;
}

const TABS_OF = { manager: MANAGER_TABS, owner: MANAGER_TABS, admin: MANAGER_TABS, field_worker: WORKER_TABS, tenant: TENANT_TABS, household: TENANT_TABS };

/** Pure: the pages this kind of person has in Poe Properties that none of them opened. The other apps have no fixed list to hold it to. */
export function notOpened(door, role, opened = []) {
  if (door !== 'properties' || !TABS_OF[role]) return [];
  const seen = new Set(opened.map((o) => o.name));
  return TABS_OF[role].filter((t) => !seen.has(`properties/${t.id}`)).map((t) => t.label);
}

/** Pure: a page of Poe Properties by its own label, the way that kind of person sees it. */
export function propertyPage(name, role) {
  const id = /^properties\/(.+)$/.exec(name || '')?.[1];
  const tab = id && [...(TABS_OF[role] || []), ...MANAGER_TABS, ...WORKER_TABS, ...TENANT_TABS].find((t) => t.id === id);
  return tab ? tab.label : null;
}

/** Pure: the course and lesson in a recorded lesson, or null. */
export function lessonIn(name) {
  const m = /^lesson\/([^/]+)\/(.+)$/.exec(name || '');
  return m ? { courseKey: m[1], lessonId: m[2] } : null;
}

/** Pure: where a recorded thing opens. Something done, not a page, has nowhere to open and says ''. */
export function whereItIs({ name, kind = 'view', door } = {}, loc) {
  const lesson = lessonIn(name);
  if (lesson) return lessonHere({ ...lesson, ...(loc ? { loc } : {}) });
  if (kind !== 'view' || !name) return '';
  const path = (key) => DOORS.find((d) => d.key === key)?.path;
  if (name.startsWith('properties/')) return `${path('properties')}?${PARAM_TAB}=${encodeURIComponent(name.slice(11))}`;
  if (name.startsWith('moore/')) return path('moore');
  return `${path(name === 'church' && door === 'lovecorner' ? 'lovecorner' : 'poetech')}?view=${encodeURIComponent(name)}`;
}
