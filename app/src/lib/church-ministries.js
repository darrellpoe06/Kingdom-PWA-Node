// =============================================================================
// church-ministries — ONE named list of the church's ministries, and the thing
// the app organizes itself around.
// =============================================================================
// Declared by Darrell 2026-09-11, while the COLG leadership worked the app:
// "after a certain what different ministries we have and organize around
// that." It is the answer to what they were already doing on screen —
//
//   "So it looks like they've got all these different categories. They can just
//    go to the category they wanna go to... and then work that category."
//   "Now the members see bus ministry, they see different things... so I wanna
//    join the choir if I wanna do this."
//
// — and to the two places the app fell down while they watched:
//
//   "I don't see the church band."      (a real ministry with no entry anywhere)
//   "Which one is it — the church, and his choir, and his choir? We don't want
//    the choir. We want the church."    (Choir drowning the Church list)
//
// WHY A REGISTRY AND NOT ANOTHER LIST. There was already a ministries list in
// this repo — OPS_MINISTRIES in lib/ministry-ops.js — but it lived inside an
// internal staff ops surface, nothing else read it, and it was missing the
// band. A second hand-kept list is how the feedback-area list went stale twice
// (scripts/feedback-area-guard.mjs exists because of that). So this is the ONE
// list: the member-facing directory, the feedback picker's Ministries group,
// and the ops picker all derive from here.
//
// PROVENANCE, PER ENTRY. `source` says how we know this ministry exists, and
// `surface` says whether the app actually has a place for it yet. Nothing here
// is guessed: every entry traces to a live surface in this repo, to the ops
// list, or to Darrell naming it on 2026-09-11. The church office adds the rest
// — `isConfirmedRoster` stays false until they do, and the directory says so
// out loud rather than implying this is the complete roster (DR-0076: honest
// uncertainty is a required output, never papered over).
// =============================================================================

// surface: the in-app route this ministry already has, or null when the
//          ministry is named but has no surface of its own yet.
// join:    what a member is actually asking for when they tap it.
// The church's own published call for volunteers — the authoritative roster.
const FLYER = 'the Love Corner Experience volunteer flyer, published by the church 2026-09 ("We Need You!")';

// A NOTE ON DOUBLE-BARRELLED NAMES. Two entries carry both our word and the
// church's printed one — "Church Band / Instrumental Ministry" and "New
// Members & Membership Care". They are ONE ministry each, not two, but the
// flyer is what a volunteer is holding: someone reading "Instrumental
// Ministry" off the paper must find it in the app under that word, and a
// second near-identical entry would split one ministry's people across two
// lists. The gate that caught this reads from the FLYER, so it fails whenever
// the app drifts from what the church published — the only direction that
// matters.
const WEBSITE = 'the church website, thechurchofthelivinggod.com';
export const CHURCH_MINISTRIES = [
  {
    id: 'bus',
    name: 'Bus / Van Ministry',
    blurb: 'Rides to service — routes, drivers, and a pickup you can ask for.',
    surface: { view: 'church', sub: 'bus' },
    feedbackKey: 'church-bus',
    join: 'Ask for a ride, or ask the coordinator about driving.',
    source: 'live surface since 2026-07-12 (Deacon Anderson, coordinator)',
  },
  {
    id: 'choir',
    name: 'Choir',
    blurb: 'The worship team — set lists, rehearsal, availability, the songbook.',
    surface: { view: 'church', sub: 'choir' },
    feedbackKey: 'church-choir',
    partOf: 'music',
    join: 'Ask the director about joining the choir.',
    source: 'live surface (director hub)',
  },
  {
    id: 'band',
    name: 'Church Band / Instrumental Ministry',
    blurb: 'The musicians who play with the choir and through the service.',
    // Named by Darrell 2026-09-11 precisely BECAUSE it was missing: "I don't
    // see the church band." It has no surface yet — saying so is the honest
    // state, and it is what makes the gap visible instead of silent.
    surface: null,
    feedbackKey: 'church-band',
    partOf: 'music',
    join: 'Ask about playing with the band.',
    source: 'named by Darrell 2026-09-11 as missing from the app',
  },
  {
    id: 'media',
    name: 'Media / Broadcast',
    blurb: 'Cameras, sound, the stream, and the video wall.',
    surface: null, // it works in several tabs, and none of them is the whole team: WORKS_IN names each
    feedbackKey: 'church-videowall',
    join: 'Ask about serving on a station — every operator is taught one.',
    source: 'live surfaces + the broadcast team course (Deacon Wright founded)',
  },
  {
    id: 'ushers',
    name: 'Ushers',
    blurb: 'Greeting, seating, and the order of the house.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about serving on the usher board.',
    source: 'OPS_MINISTRIES (lib/ministry-ops.js, 2026-07-13)',
  },
  {
    id: 'security',
    name: 'Security',
    blurb: 'Watching over the house while the people worship.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about serving on the security team.',
    source: 'OPS_MINISTRIES (lib/ministry-ops.js, 2026-07-13)',
  },
  {
    id: 'hospitality',
    name: 'Hospitality',
    blurb: 'Meals, gatherings, and making room for people.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about helping with hospitality.',
    source: 'OPS_MINISTRIES (lib/ministry-ops.js, 2026-07-13)',
  },
  {
    id: 'clothes',
    name: 'Clothes Ministry',
    blurb: 'Clothes for people in the community who need them.',
    surface: { view: 'church', sub: 'clothes' },
    // Its page holds who was helped: the door opens for whoever runs it and the church office, and nobody meets a lock here.
    keptFor: 'clothes',
    feedbackKey: 'church-clothes',
    join: 'Ask about bringing clothes or helping to give them out.',
    source: 'named by Darrell 2026-12-31 (Deacon Clarence Smith)',
  },
  {
    id: 'outreach',
    name: 'Outreach',
    blurb: 'Who the church serves and reaches next.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about going out with the outreach team.',
    source: 'OPS_MINISTRIES + the church project board',
  },
  {
    id: 'new-members',
    name: 'New Members & Membership Care',
    blurb: 'The welcome for someone who just joined — the card, and what comes next.',
    // Named by Darrell 2026-09-11 as the SECOND pilot after giving: "you wanna
    // deal with the new members?... I think November would be good."
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Just joined? This is where the welcome starts.',
    source: 'named by Darrell 2026-09-11 as the second pilot (target November)',
  },
  // -------------------------------------------------------------------------
  // THE CHURCH'S OWN PUBLISHED ROSTER, 2026-09-20.
  // -------------------------------------------------------------------------
  // Darrell sent the "Love Corner Experience" volunteer flyer — the church's
  // own printed call for volunteers, QR code on it, twenty-one ministries
  // named — and asked whether the process is in place to support it TODAY.
  //
  // It was not. The app carried NINE of them. A person scans that QR, arrives
  // wanting the Prayer Ministry or Children's Ministry, and finds no such
  // thing — which reads as "they do not want me", on the one surface the
  // church printed a QR code to send them to.
  //
  // This is also the source the file has been waiting for since 2026-09-11:
  // "the church office sets the real list." A flyer the church published IS
  // the office naming it, so the roster below is confirmed and the hedge that
  // stood in for it comes down.
  {
    id: 'music',
    name: 'Music Ministry',
    blurb: 'The singers and the musicians: set lists, rehearsal, the songbook, and who plays.',
    // One ministry, two groups (Darrell 2026-12-31: "There's no difference between the music ministry and the choir... we have musicians as
    // well"). Each group keeps its own id, so every team, note and record already filed under it stays where it is (DR-2593).
    surface: { view: 'church', sub: 'choir' },
    groups: [
      ['choir', 'Choir'],
      ['band', 'Musicians'],
    ],
    feedbackKey: 'church-music',
    join: 'Ask about singing or playing.',
    source: FLYER,
  },
  {
    id: 'it',
    name: 'IT Ministry',
    blurb: 'The computers, the network and the screens that carry the service.',
    surface: null,
    feedbackKey: 'church-it',
    join: 'Ask about helping with the tech.',
    source: FLYER,
  },
  {
    id: 'parking',
    name: 'Parking & Traffic Ministry',
    blurb: 'The lot on a Sunday morning — safe arrivals, safe departures.',
    surface: null,
    feedbackKey: 'church-parking',
    join: 'Ask about helping in the lot.',
    source: FLYER,
  },
  {
    id: 'deacons',
    name: 'Deacons',
    blurb: 'Serving the congregation and supporting the pastor.',
    surface: null,
    feedbackKey: 'church-deacons',
    join: 'Ask a deacon about the ministry.',
    source: FLYER,
  },
  {
    id: 'prayer',
    name: 'Prayer Ministry',
    blurb: 'Standing in prayer for the church and for whoever asks.',
    surface: null,
    feedbackKey: 'church-prayer',
    join: 'Ask about joining the prayer ministry.',
    source: FLYER,
  },
  {
    id: 'missions',
    name: 'Missions & Evangelism',
    blurb: 'Carrying the Word beyond the building.',
    surface: null,
    feedbackKey: 'church-missions',
    join: 'Ask about missions and evangelism.',
    source: FLYER,
  },
  {
    id: 'children',
    name: "Children's Ministry",
    blurb: 'The youngest of the house — teaching, care and a safe room.',
    // teachers, children, attendance and lessons read
    surface: { view: 'church', sub: 'classes' },
    feedbackKey: 'church-children',
    join: 'Ask about serving with the children.',
    source: FLYER,
  },
  {
    id: 'youth',
    name: 'Youth Ministry',
    blurb: 'The teenagers — discipleship, activities and a place to belong.',
    // the Youth Zone (DR-1456) is this ministry's page
    surface: { view: 'church', sub: 'youth' },
    feedbackKey: 'church-youth',
    join: 'Ask about serving with the youth.',
    source: FLYER,
  },
  {
    id: 'college',
    name: 'College Ministry',
    blurb: 'Students away from home, kept close to the house.',
    surface: null,
    feedbackKey: 'church-college',
    join: 'Ask about the college ministry.',
    source: FLYER,
  },
  {
    id: 'school-outreach',
    name: 'School Outreach & Youth Education',
    blurb: 'Into the schools — tutoring, mentoring and the education of the young.',
    surface: null,
    feedbackKey: 'church-school-outreach',
    join: 'Ask about school outreach and tutoring.',
    source: FLYER,
  },
  {
    id: 'administration',
    name: 'Administration',
    blurb: 'The office work that keeps everything else running.',
    surface: null,
    feedbackKey: 'church-administration',
    join: 'Ask about helping in the office.',
    source: FLYER,
  },
  {
    id: 'events',
    name: 'Events & Special Programs',
    blurb: 'Programs, banquets and the days the house sets apart.',
    // NOT `church-events` — that key is Campus Rentals, a different thing
    // entirely. Pointing here would have quietly filed a volunteer's note
    // about the Christmas program into the building-rental queue.
    surface: null,
    feedbackKey: 'church-events-programs',
    join: 'Ask about helping with events.',
    source: FLYER,
  },
  {
    id: 'care',
    name: 'Care & Benevolence',
    blurb: 'Practical help for members in need — quietly, and without shame.',
    surface: null,
    feedbackKey: 'church-care',
    join: 'Ask about the care and benevolence ministry.',
    source: FLYER,
  },
  {
    id: 'counseling',
    name: 'Counseling Support',
    blurb: 'Walking alongside people through hard seasons.',
    surface: null,
    feedbackKey: 'church-counseling',
    join: 'Ask about counseling support.',
    source: FLYER,
  },
  // -------------------------------------------------------------------------
  // THE CHURCH'S OWN WEBSITE, read 2026-12-31 (DR-2605). Darrell: "We have all those ministries in the church. They're literally on the
  // website." Four of these have a page that is not in the site's menu, and three post their own flyers.
  // -------------------------------------------------------------------------
  {
    id: 'griefshare',
    name: 'GriefShare',
    blurb: 'A ministry of healing: help and encouragement after the death of a loved one. A 13-week group, on Wednesday evenings when a class is running.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask when the next class begins.',
    source: `${WEBSITE}: flyers on Current Events`,
  },
  {
    id: 'men',
    name: "Men's Fellowship",
    blurb: 'Iron sharpens iron. All men are welcome.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about the next gathering of the men.',
    source: `${WEBSITE}: flyer on Current Events`,
  },
  {
    id: 'women',
    name: "Women's Fellowship",
    blurb: 'Women coming together to encourage, uplift, and grow in the Word and in purpose.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about the next gathering of the women.',
    source: `${WEBSITE}: flyer on Current Events`,
  },
  {
    id: 'single-mothers',
    name: "Single Mothers' Ministry",
    blurb: 'Mothers and their children, with the house around them.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about joining, or about helping.',
    source: `${WEBSITE}: /single-mothers-ministry.html`,
  },
  {
    id: 'sista-circle',
    name: 'Sista Circle',
    blurb: 'The sisters of the house, together across the ages.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about the circle.',
    source: `${WEBSITE}: /sista-circle.html`,
  },
  {
    id: 'tlc-kings',
    name: 'TLC Kings',
    blurb: 'The boys of the house, with the men who walk beside them.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about the Kings, or about walking beside them.',
    source: `${WEBSITE}: /tlc-kings.html`,
  },
  {
    id: 'praise-dance',
    name: 'Youth Praise Dancers',
    blurb: 'Three groups: ages 4 to 7, 8 to 12, and 12 to 18. Rehearsal is on Tuesdays from 6:00 to 7:00 PM.',
    surface: null,
    feedbackKey: 'church-ministries',
    join: 'Ask about dancing, or about helping at rehearsal.',
    source: `${WEBSITE}: /youth-praise-dancers.html`,
  },
];

// CONFIRMED 2026-09-20 against the church's OWN published flyer. The hedge
// below stood for "we are guessing at their list"; a roster the church printed
// and put a QR code on is not a guess, it is the office naming it. Keeping the
// disclaimer up after that would be its own kind of dishonesty — understating
// what we know is as much a failure of truth as overstating it (DR-0100).
export const MINISTRY_ROSTER_IS_CONFIRMED = true;
export const MINISTRY_ROSTER_NOTE =
  'These are the ministries the church names on its own volunteer flyer and website. If your gift is not on the list, there is still a place for you — say so and the office will point you to it.';

export const ministryById = (id) => CHURCH_MINISTRIES.find((m) => m.id === id) || null;
export const ministryName = (id) => ministryById(id)?.name || id;

// Ministries that already have a place in the app to go to, vs. the ones a
// member can only ask about today. Keeping the difference visible is the point:
// a directory that implies a surface exists when it doesn't is the painted
// number this project refuses (DR-0061 reality-trace).
/**
 * WHERE EACH MINISTRY ALREADY WORKS IN THE APP (DR-2604). `surface` is a page of a ministry's own; these are the tabs its people really use,
 * by tab, then the section to open and the words for it when it is one part of a tab, or an address when it is another of our apps. Darrell 2026-12-31: "The IT and media team actually
 * do have ministries, and they actually have the last like 5 tabs... this should reflect the reality that we're actually in."
 * Only a tab that is doing that ministry's work today is named. A ministry with none is still a ministry: it has its team and its leaders.
 */
export const WORKS_IN = Object.freeze({
  media: [['videowall'], ['program'], ['harvest'], ['devices']],
  it: [['devices'], ['infra-plan'], ['observe'], ['videowall']],
  music: [['choir'], ['program']],
  security: [['observe']],
  ushers: [['program']],
  hospitality: [['program']],
  prayer: [['home', 'prayer', 'Prayer requests'], ['program']],
  outreach: [['clothes'], ['projects']],
  'new-members': [['my-record'], ['members']],
  administration: [['members'], ['access'], ['posts'], ['projects'], ['giving-book']],
  events: [['home', 'times', 'Church calendar'], ['movies'], ['conference'], ['events']],
  children: [['classes'], ['youth']],
  youth: [['youth'], ['classes']],
  'school-outreach': [['learn'], ['classes']],
  // Darrell 2026-12-31: "Is that the same thing, same ministry? Sure. Yes, it is... take them to that as well."
  counseling: [['', null, 'TLC Therapy Solutions', '/tlc/app/']],
  care: [['clothes']],
});
/** Every door a ministry has: its own page first, then the tabs its people use. [{ sub, section, words, href }] */
export function doorsOf(m) {
  const listed = (WORKS_IN[m.id] || []).map(([sub, section = null, words = '', href = '']) => ({ sub, section, words, href }));
  const own = m.surface && !listed.some((d) => d.sub === m.surface.sub) ? [{ sub: m.surface.sub, section: null, words: '', href: '' }] : [];
  return [...own, ...listed];
}

/** The ministries as the page shows them: a group inside another ministry is on that ministry's card, not on one of its own. */
export const shownMinistries = (list = CHURCH_MINISTRIES) => list.filter((m) => !m.partOf);

/**
 * WHAT THE OFFICE POSTS FOR EACH MINISTRY (DR-2605): a flyer on the church's website finds its ministry by the name of its picture, so a new
 * one lands on the right card the day the office puts it up. A flyer that names nobody's ministry stays with Events & Special Programs.
 */
const POSTED = [
  ['griefshare', /grief/],
  ['men', /\bmen s?\b|father/],
  ['women', /\bwomen s?\b|ladies|mother/],
  ['praise-dance', /dance/],
  ['youth', /\byouth\b|teen/],
  ['children', /child|kids|vacation bible/],
  ['school-outreach', /school|reading|unit 4/],
  ['care', /haircut|health|cancer|pantry|clothes/],
  ['outreach', /community|homecoming|haircut|paint the church/],
  ['music', /choir|concert|le andria/],
];
/** Pure. { ministry id: [the flyers posted for it, newest first] } from the website's own list. */
export function flyersByMinistry(flyers = []) {
  const out = {};
  for (const f of flyers) {
    const words = String(f?.path || '')
      .split('/')
      .pop()
      .toLowerCase()
      .replace(/\.[a-z]+$/, '')
      .replace(/[-_]+/g, ' ');
    const for_ = POSTED.filter(([, re]) => re.test(words)).map(([id]) => id);
    for (const id of for_.length ? for_ : ['events']) (out[id] ||= []).push(f);
  }
  return out;
}

/** Does this ministry already work somewhere in the app? */
export const worksInTheApp = (m) => Boolean(m && doorsOf(m).length);
export const ministriesWithSurface = () => CHURCH_MINISTRIES.filter(worksInTheApp);
export const ministriesWithoutSurface = () => CHURCH_MINISTRIES.filter((m) => !worksInTheApp(m));

// The ops picker's shape ([key, label] pairs), derived so the internal staff
// list and the member-facing directory can never drift apart again.
export const opsMinistryOptions = () => [['general', 'General / Platform'], ...CHURCH_MINISTRIES.map((m) => [m.id, m.name])];

// matchesMinistry — the type-to-filter predicate, shared by every surface that
// lets someone hunt for their ministry by name. Matches the name, the blurb, and
// the id, so "band", "music", "ride" and "bus" all land somewhere sensible.
export function matchesMinistry(ministry, query) {
  const q = String(query || '')
    .trim()
    .toLowerCase();
  if (!q) return true;
  const inside = (ministry.groups || []).map(([id, label]) => `${id} ${label} ${ministryById(id)?.name || ''} ${ministryById(id)?.blurb || ''}`);
  const hay = `${ministry.id} ${ministry.name} ${ministry.blurb} ${ministry.join} ${inside.join(' ')}`.toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

// =============================================================================
// THE LIST IS THE OFFICE'S, AND THIS ARRAY IS ONLY ITS FLOOR
// =============================================================================
// Darrell 2026-09-20: "We can just make the list like our others in Books....
// we can add as we need and we have a list we can edit at anytime.... so
// expandable by staff and no need for technical work."
//
// Right, and it is the correction to how the flyer's fourteen were added that
// morning: by editing this array, which means the fifteenth needs an agent, a
// commit, a review and a deploy. A church that starts a Motorcycle Ministry on
// a Tuesday should have it on the volunteer list on Tuesday.
//
// So church_ministries (0223) is the living list and everything above is the
// SEED. The merge below is deliberately floor-shaped: rows the office has
// written WIN, and every seeded ministry the office has not touched still
// appears. That ordering is what makes the change safe to ship on a Sunday
// morning -- an empty table, an offline phone and a signed-out visitor all
// still see the church's real ministries, because the database can only ever
// ADD to the floor.

/** A stored row -> the shape every surface here already renders. */
export function ministryFromRow(row) {
  if (!row || !row.slug) return null;
  return {
    id: String(row.slug),
    name: row.name || String(row.slug),
    blurb: row.blurb || '',
    surface: row.view ? { view: row.view, sub: row.sub || undefined } : null,
    feedbackKey: row.feedback_key || null,
    join: row.join_note || '',
    source: 'the church office, edited in the app',
    sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 100,
    fromOffice: true,
  };
}

/**
 * The list a surface should render: the seed, with the office's own rows laid
 * over it.
 *
 * A row matching a seeded slug REPLACES it -- renaming "Bus / Van Ministry" in
 * the app has to actually rename it, or the edit box is a lie. A row with a new
 * slug is appended. A seeded ministry with no row is kept, which is the whole
 * point of a floor.
 *
 * Rows are sorted by sort_order then name so the office can order its own list;
 * seeded entries hold their authored order ahead of anything new, because that
 * order was chosen to put the ministries with real surfaces first.
 */
export function mergeMinistries(rows) {
  const list = Array.isArray(rows) ? rows.map(ministryFromRow).filter(Boolean) : [];
  const bySlug = new Map(list.map((m) => [m.id, m]));
  // What the office wrote wins. What it has no box for (the groups inside a ministry, its own page) stays as it was.
  const over = (seed, row) => ({ ...seed, ...row, surface: row.surface || seed.surface, feedbackKey: row.feedbackKey || seed.feedbackKey });
  const retired = new Set((Array.isArray(rows) ? rows : []).filter((r) => r?.is_active === false).map((r) => String(r.slug)));
  const merged = CHURCH_MINISTRIES.map((seed) => (bySlug.has(seed.id) ? over(seed, bySlug.get(seed.id)) : seed));
  const seeded = new Set(CHURCH_MINISTRIES.map((m) => m.id));
  const added = list.filter((m) => !seeded.has(m.id)).sort((a, b) => a.sortOrder - b.sortOrder || String(a.name).localeCompare(String(b.name)));
  return [...merged, ...added].filter((m) => !retired.has(m.id));
}

/** What the office is editing, for an editor that needs the DB shape back. */
export function ministryToRow(m, { tenantId, userId } = {}) {
  return {
    instance_id: tenantId,
    created_by: userId,
    slug: m.id,
    name: m.name,
    blurb: m.blurb || null,
    join_note: m.join || null,
    view: m.surface?.view || null,
    sub: m.surface?.sub || null,
    feedback_key: m.feedbackKey || null,
    sort_order: Number.isFinite(m.sortOrder) ? m.sortOrder : 100,
    is_active: m.isActive !== false,
  };
}
