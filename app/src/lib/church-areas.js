// The areas of the church an owner opens for a person, one at a time (0416, DR-2455). The database holds each one: this is
// what the screens call them. Giving, the books, people's records, sermon prep and who belongs are in no area on purpose.
export const CHURCH_AREAS = Object.freeze([
  { key: 'write:bus', name: 'Bus ministry', note: 'Drivers, routes, vans, the schedule and every ride request.' },
  { key: 'write:choir', name: 'Choir', note: 'Songs, the schedule, the roster, notes and absences.' },
  { key: 'write:calendar', name: 'Church calendar', note: 'Puts dates on the calendar, takes them down, and names who posts for a ministry.' },
  { key: 'write:classes', name: 'Classes', note: 'Makes classes, seats teachers, and opens every class with its children.' },
  { key: 'write:ministries', name: 'Ministries', note: 'Every ministry’s roster, plans and meetings.' },
  { key: 'write:events', name: 'Campus rentals and conferences', note: 'Rooms, sessions, conferences and who signed up.' },
  { key: 'write:projects', name: 'Projects', note: 'The project board, the video wall and what each project costs.' },
  { key: 'write:media', name: 'Recordings and devices', note: 'The recordings ledger, speakers’ names and the list of church equipment.' },
]);
export const NEVER_IN_AN_AREA = 'Giving, the books, people’s records, sermon prep, and adding or removing people are never opened by these.';

const has = (caps, area) => Array.isArray(caps) && caps.includes(`write:${area}`);
/** The tabs that were only for staff, for someone given that one area. */
export const areaOpensTab = (tab, caps) =>
  tab === 'videowall' ? has(caps, 'projects') : tab === 'harvest' || tab === 'devices' ? has(caps, 'media') : false;

/** What this person was given, in the words above: ['Choir', 'Classes']. */
export const areasOf = (grants = [], userId) =>
  CHURCH_AREAS.filter((a) => grants.some((g) => g.userId === userId && g.capability === a.key)).map((a) => a.name);
