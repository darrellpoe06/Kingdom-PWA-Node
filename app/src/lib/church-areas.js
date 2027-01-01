// The areas of the church an owner opens for a person, one at a time (0416, DR-2455). The database holds each one: this is
// what the screens call them. Giving, the books, people's records, sermon prep and who belongs are in no area on purpose.
export const CHURCH_AREAS = Object.freeze([
  { key: 'write:bus', name: 'Bus ministry', note: 'Drivers, routes, vans, the schedule and every ride request.' },
  { key: 'write:choir', name: 'Choir', note: 'Songs, the schedule, the roster, notes and absences.' },
  { key: 'write:calendar', name: 'Church calendar', note: 'Puts dates on the calendar, takes them down, and names who posts for a ministry.' },
  { key: 'write:classes', name: 'Classes', note: 'Makes classes, seats teachers, and opens every class with its children.' },
  { key: 'write:ministries', name: 'Ministries', note: 'Every ministry’s roster, plans and meetings.' },
  { key: 'write:clothes', name: 'Clothes ministry', note: 'What clothes came in, who was helped, and what each person was given.' },
  { key: 'write:events', name: 'Campus rentals and conferences', note: 'Rooms, sessions, conferences, movie nights and who signed up. Never what anybody gave.' },
  { key: 'write:projects', name: 'Projects', note: 'The project board, the video wall and what each project costs.' },
  { key: 'write:media', name: 'Recordings and devices', note: 'The recordings ledger, speakers’ names and the list of church equipment.' },
  { key: 'write:service', name: 'Order of Service', note: 'Every Sunday and special service: who does each part, the times, and what goes on the wall.' },
  { key: 'write:it', name: 'IT and network', note: 'The list of church equipment, and the plan for the network, the machines and the cameras.' },
  { key: 'write:ai', name: 'AI', note: 'The plan for the church’s own AI: the machines it runs on, the tools weighed for it, and the rule of fairness.' },
]);
/** A department, and the areas it needs, given in one tap (DR-2523). The boxes stay: any one can come off after. */
export const CHURCH_JOBS = Object.freeze([
  {
    key: 'office',
    name: 'Church office',
    areas: ['write:calendar', 'write:service', 'write:events', 'write:ministries', 'write:bus'],
    note: 'The church calendar, the Order of Service, rooms and conferences, every ministry’s roster and meetings, and rides. Not giving, the books or people’s records.',
  },
  {
    key: 'it',
    name: 'IT department',
    areas: ['write:it', 'write:projects'],
    note: 'The network plan, Devices, Projects, running the Video Wall and what it costs, and the media team’s Order of Service.',
  },
  { key: 'ai', name: 'AI department', areas: ['write:ai', 'write:projects'], note: 'The plan for the church’s own AI, Projects, and running the Video Wall.' },
  {
    key: 'media',
    name: 'Media department',
    areas: ['write:media'],
    note: 'Running the Video Wall, the recordings, Devices, and the media team’s Order of Service.',
  },
]);
/** The jobs this person holds: every area of it is open. */
export const jobsOf = (grants = [], userId) => CHURCH_JOBS.filter((j) => j.areas.every((k) => grants.some((g) => g.userId === userId && g.capability === k)));
/** Open each area of a job, one after another. The first one that is refused stops it, and is said. */
export async function giveJob(job, give) {
  for (const k of job.areas) {
    const r = await give(k);
    if (r?.skipped || r?.error) return { ok: false, at: k };
  }
  return { ok: true };
}
/** Take a job back: each area of it, but none that another job they still hold needs. */
export async function takeJob(job, grants, userId, take) {
  const stays = new Set(jobsOf(grants, userId).filter((j) => j.key !== job.key).flatMap((j) => j.areas));
  for (const k of job.areas.filter((a) => !stays.has(a) && grants.some((g) => g.userId === userId && g.capability === a))) {
    const r = await take(k);
    if (r?.skipped || r?.error) return { ok: false, at: k };
  }
  return { ok: true };
}
/** What stays shut to everyone who is not an administrator of the whole church, in words. */
export const ALWAYS_SHUT = Object.freeze(['Giving and the Giving Book', 'The church’s books and money', 'People’s private records', 'Sermon prep', 'Adding or removing people', 'Giving access to anybody else']);
/** What a job, or a set of areas, opens and leaves shut, as names. */
export const whatItOpens = (keys = []) => ({
  opens: CHURCH_AREAS.filter((a) => keys.includes(a.key)),
  shut: [...CHURCH_AREAS.filter((a) => !keys.includes(a.key)).map((a) => a.name), ...ALWAYS_SHUT],
});
export const NEVER_IN_AN_AREA = 'Giving, the books, people’s records, sermon prep, and adding or removing people are never opened by these.';

const has = (caps, area) => Array.isArray(caps) && caps.includes(`write:${area}`);
/** The tabs that were only for staff, and the areas that open each. */
const OPENED_BY = { videowall: ['projects', 'it', 'ai', 'media'], harvest: ['media'], devices: ['media', 'it'], 'infra-plan': ['it', 'ai'] };
/** Who opens the clothes ministry: its own area, or the church office. Staff do not, for it holds who was helped (0467). */
export const opensClothes = (office, caps) => !!office || has(caps, 'clothes');
export const areaOpensTab = (tab, caps) => (OPENED_BY[tab] || []).some((a) => has(caps, a));
/** The parts of the Infra Plan this person opens: IT and AI are two departments. The office opens both. */
export const planParts = (office, caps) => ['it', 'ai'].filter((a) => office || has(caps, a));

/** What this person was given, in the words above: ['Choir', 'Classes']. */
export const areasOf = (grants = [], userId) =>
  CHURCH_AREAS.filter((a) => grants.some((g) => g.userId === userId && g.capability === a.key)).map((a) => a.name);
