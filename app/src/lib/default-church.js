// =============================================================================
// COLG_DEFAULT_CHURCH — the platform's DEFAULT CHURCH HOME (D21).
// The Church of the Living God ("The Love Corner"), Champaign IL, is the named
// FIRST community per COMMUNITY-FIRST-MISSION.md and the binding spec
// project_church_tab_directory_love_corner_default. Every user who has not set
// their own church home in Settings lands here: the unchurched get access to
// OUR church (the Father's Business anchor). This is the anchor entry of the
// multi-church PoeTech partner directory.
//
// Moved out of the monolith shell 2026-07-03 as part of the Church-module
// extraction (church home → components/ChurchHome.jsx): both the seed data in
// the shell and the ChurchHome module read this ONE record, so the default
// stays a single source of truth across the module boundary (feature modules
// may import lib/, never the shell — module-boundary-guard).
//
// PRIVACY NOTE: COLG's directory facts below (public church name, public
// address, public service times, the giving link the church already publishes)
// are PUBLIC-by-design — public information about a public institution, the
// platform's anchor community. This is a DIFFERENT category from the family's
// private financial seed that the 2026-05-28 demo-background sanitization
// guards. COLG-as-home-instance-default is established design intent
// (docs/01-architecture/task-cards/2026-05-22-counseling-subtab-inside-church.md).
// All facts verified against the COLG site + the Bishop Gwin migration brief
// (docs/99-session-notes/2026-06-03-bishop-gwin-colg-migration-brief.md):
// founded July 1946, Sunday Worship 11 AM, Wed Bible Study 1 PM + 6 PM,
// 312 E. Bradley Ave, giving runs through the church's own secure page.
// =============================================================================
const COLG_SITE = 'https://thechurchofthelivinggod.com';
export const COLG_DEFAULT_CHURCH = {
  name: 'The Church of the Living God',
  nickname: 'Also known as The Love Corner — Champaign IL',
  site: COLG_SITE,
  address: '312 E. Bradley Ave, Champaign, IL 61820',
  // Verified against the church's own printed documents (2026-07-12: the July
  // 2026 calendar + orders of service + Bible-quiz headers, all carrying the
  // official letterhead). Senior Bishop Lloyd E. Gwin, Pastor.
  pastor: 'Senior Bishop Lloyd E. Gwin',
  phone: '217-359-6920',
  officeHours: 'Mon–Fri 11:00 AM – 6:00 PM · Closed Sat & Sun',
  contactEmail: '',
  // Founded July 1946 (verified: Bishop Gwin migration brief + the official
  // letterhead on the July 2026 calendar/orders of service, 2026-07-12).
  founded: 1946,
  services: [
    { id: 'svc-sun',  day: 'Sunday',    time: '11:00 AM', endTime: '12:15 PM', label: 'Sunday Worship', online: true },
    { id: 'svc-wed1', day: 'Wednesday', time: '1:00 PM',  label: 'Bible Study',    online: true },
    { id: 'svc-wed2', day: 'Wednesday', time: '6:00 PM',  label: 'Bible Study',    online: true },
  ],
  // youtubeChannelId — COLG's YouTube channel (@TheLoveCorner). Resolved and
  // verified 2026-06-14 from the live-stream reference video UEtTGPaKI3k
  // (oEmbed author "The Love Corner" -> channel UC821pJh7YR5llBNnWUJj-ZA).
  // The Live Worship section embeds this CHANNEL's current broadcast via the
  // no-API-key /embed/live_stream?channel= pattern, so it auto-follows every
  // future stream with no weekly video-ID edits. Other churches set their own.
  youtubeChannelId: 'UC821pJh7YR5llBNnWUJj-ZA',
  media: { youtube: 'https://www.youtube.com/@TheLoveCorner' },
  links: {
    // Giving runs through the church's own secure page. The exact giving
    // deep-link is confirmed with the church office and swapped in (V1); the
    // site root carries the published giving link today, so the Give button is
    // accurate (no payment data touches this app).
    give: COLG_SITE,
    about: COLG_SITE,
  },
  // WHERE THE GIVING PAGE LIVES ON THE SITE.
  //
  // Darrell, 2026-09-11, opening this very button in front of the COLG
  // leadership and landing on the homepage: "And, actually, this should go
  // straight to the pay page... is this the pay page? No. That's not the pay
  // page. So we wanted to go to the actual Menu, and then Tithes and Offering
  // guest page. This is the link we need."
  //
  // The exact URL is not in this record yet — he had it on his screen, not in
  // the transcript, and this repo's binding rule is that we NEVER invent a
  // giving URL (lib/giving.js). So what ships is the part that IS verified: his
  // own words for the two taps that get there. Until the office hands over the
  // deep-link, the app stops dropping someone on a homepage with no directions
  // and tells them exactly where to go. When the URL arrives it goes in
  // `links.give` above and the hint retires itself (resolveGiveDestination
  // suppresses it the moment a real deep-link is set).
  givingPageHint: 'On the church website: Menu → Tithes and Offering',
  tagline: 'Reviving Faith · Restoring Hope · Rebuilding Communities',
  // Announced events — the church's own published announcements (identity-class
  // data like the service times; announced from the pulpit in the 2026-07
  // "Celebration" service). Each renders in Parish Life with save-to-calendar.
  announcedEvents: [
    { id: 'evt-77th-assembly', name: '77th National Assembly — Positioned for Purpose', date: '2026-07-14', endDate: '2026-07-16', detail: 'E-MEG Christian Center (South Campus), 1109 N. Fourth St, Champaign' },
    { id: 'evt-gospel-fest', name: 'Gospel Fest', date: '2026-08-29', detail: 'Featuring Leandrea Johnson' },
  ],
  verse: { ref: 'Psalm 34:3', text: 'O magnify the LORD with me, and let us exalt his name together.' },
  isDefaultHome: true,
};

// A phone keeps its own copy of the church record, and an old copy has no service times, or has them in words no calendar can place.
// Somebody not signed in holds a blank one named "Your home church" (2027-01-01: the open calendar had no Sunday and no Wednesday on it).
// In the church's own app it is always this church, whatever the phone holds.
const inItsOwnApp = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/lovecorner/');
const isOurs = (church) =>
  !church?.name ||
  church.name === 'Your home church' ||
  church.isDefaultHome === true ||
  /church of the living god/i.test(church.name) ||
  /love corner/i.test(church.nickname || '') ||
  inItsOwnApp();
const placed = (s) => /^(Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)day$/.test(s?.day || '') && !!s.label && /\d/.test(s.time || '');
/** The church's weekly services: as this church keeps them, or the ones on record when a phone's copy has none that can be placed (DR-2626). */
export const weeklyServices = (church) => {
  const own = (church?.services || []).filter(placed);
  return own.length || !isOurs(church) ? own : COLG_DEFAULT_CHURCH.services;
};
// Announced since that record was written. Ari's own book of what is coming takes this over.
const SINCE = [
  { id: 'evt-new-years-eve-2026', name: 'New Year’s Eve Service', date: '2026-12-31', time: '10:30 PM', place: '312 E. Bradley Ave, Champaign', detail: '' },
];
/** What the church has announced, newest on record first; a phone's older copy never hides one (DR-2626). */
export const announcedBy = (church) => {
  const ours = isOurs(church) ? [...SINCE, ...COLG_DEFAULT_CHURCH.announcedEvents] : [];
  const had = new Set(ours.map((e) => e.id));
  return [...ours, ...(church?.announcedEvents || []).filter((e) => !had.has(e?.id))];
};
