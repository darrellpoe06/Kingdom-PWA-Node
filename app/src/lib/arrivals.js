// =============================================================================
// arrivals — one count for everything that came in and has not been looked
// at yet (DR-0728)
// =============================================================================
// Darrell 2026-10-01, in the installed app on his phone, beside a launcher
// badge reading "19" on another app: "Why don't the PoeTech App have those
// types of notifications and the number of them if I haven't checked them
// yet?" Measured that day: the launcher badge and the "(N)" title badge
// counted UNREAD DIRECT MESSAGES only (lib/dm-notify.js). A lesson that
// finished building, a lesson that went live, a member's lesson waiting for
// his review and a steward's answer on a note all arrived in silence: each had
// a screen, none had a number.
//
// This is the pure model. It knows every KIND of arrival, turns the rows each
// screen already reads into one list, keeps a per-account "seen" mark for each
// kind, and says how many are not yet seen. It renders nothing and touches no
// network; lib/arrivals-watch.js does the watching, components/ArrivalsBell.jsx
// the showing.
//
// THE KINDS, each read from real rows (DR-0076), never inferred:
//   message          an unread direct message (the DM stream's own read state
//                    is the seen mark: reading the thread drops it)
//   lesson-ready     your lesson finished building: the row moved from
//                    `lesson-building` to `awaiting-review` (DR-0669)
//   lesson-review    the Governor decided on your lesson request (approved or
//                    declined, DR-0635); members only
//   lesson-published your lesson went live: `lesson-published` + `lesson-id:`
//   review-queue     a member's lesson waits for the Governor (his queue only)
//   feedback         a steward answered a note you sent: its triage status left
//                    'new' (DR-0616)
//   lesson-new       a lesson landed in the catalog (lesson-dates.json, which CI
//                    re-derives from git on every merge). Darrell 2026-10-21: "The
//                    arrivals popup for latest lessons don't keep up with the
//                    lessons" -- every kind above needs a row of the person's own,
//                    and the lessons built from his emailed requests (sov41-46,
//                    pm13, car1-6) never had one, so they never rang.
//   job-new          a work order was sent to you, a 1099 worker (DR-1594):
//                    one per open job my_assigned_work_orders() returns
//   tenant-form-new  a current tenant sent the form for their home (DR-2246).
//   application-new  someone applied for a home (DR-2214): one per application still
//                    marked New that the database lets this person read
//   claim-new        somebody opened an invite and waits for the yes of the person who runs that space
//   shop-new         a customer asked the shop for something, or wrote and has no answer
//   church-new       somebody signed in at the church app and is not in the church (0442)
//   grace-help       somebody asked the church office for help with a conversation, or
//                    the office answered (DR-2328). No name: a lock screen is public.
//   service-new      a recording landed on the church channel (the channel's own
//                    public feed through /api/church-recent, the feed the Past
//                    sermons tab plays from). Darrell 2026-11-18: "when BG has a
//                    new sermon from YouTube... send out a notification to users
//                    to watch it... So they know."
//
// THE SEEN MARK is a set of arrival ids per account, kept in localStorage on
// THIS DEVICE (said plainly: per device for this first cut; the Messages kind
// is the exception, because the database holds its read state). Opening the
// screen an arrival lives on marks that whole kind seen. DR-2378 (Darrell,
// 2026-12-25: "Notifications dont leave after reviewing them"): tapping a row
// marks it, closing the list marks what it listed, and the marks follow the
// person to every device (arrivals_look, 0394). A message still leaves when its
// thread is read.
// =============================================================================
import { ARRIVALS_EVENT } from './arrivals-event.js';
import { flyerLanding } from './flyer-link.js';
import { titleWithPart } from './youtube-feed.js';
import { arrivalText } from './notify-readiness.js';
import { buildStageTimes } from './lesson-stage-times.js';
import { currentDoor, messageLandingHere } from './app-doors.js';
import { lessonQuery } from './lesson-links.js';
import { jobLanding } from './assigned-work.js';
import { LIVING_LESSONS_KEY } from './lesson-links.js';

export const ARRIVAL_KINDS = Object.freeze(['message', 'lesson-ready', 'lesson-review', 'lesson-published', 'review-queue', 'feedback', 'lesson-new', 'service-new', 'job-new', 'application-new', 'tenant-form-new', 'grace-help', 'church-new', 'shop-new', 'claim-new', 'church-word', 'tenant-wrote']);

/** The kinds a screen marks seen when it opens. One source for every screen. */
export const SCREEN_KINDS = Object.freeze({
  'your-lessons': ['lesson-ready', 'lesson-review', 'lesson-published'],
  decide: ['review-queue'],
  feedback: ['feedback'],
  learn: ['lesson-new'],
  // The lesson itself, opened from its link (DR-1253): a published lesson's
  // arrival is looked at when the lesson is, not only when Your lessons is.
  lesson: ['lesson-published'],
  // The Church surface, where the recording plays (DR-1506).
  church: ['service-new'],
  // A word from Bishop Gwin or the office, read on the church's home or its calendar (DR-2640).
  'church-words': ['church-word'],
  // Help asked for or answered, opened on the Messages screen (DR-2328).
  messages: ['grace-help'],
  // Somebody new at the church app, answered on the Members page (DR-2508).
  'church-members': ['church-new'],
  // What a customer asked for or wrote, on the shop's own board (DR-2514).
  'shop-board': ['shop-new'],
  // Somebody opened an invite and waits for the yes, answered under Admin (DR-2515).
  invites: ['claim-new'],
  // A 1099 worker's own work orders, opened in Poe Properties (DR-1594).
  'properties-jobs': ['job-new'],
  // Applications to rent, opened by the landlord in Poe Properties (DR-2214).
  'properties-applications': ['application-new', 'tenant-form-new'],
});

// ── new in the catalog ───────────────────────────────────────────────────────

/** How far back a new device or account starts listing catalog lessons. */
export const CATALOG_LOOKBACK_DAYS = 7;
/** At most this many catalog lessons are listed at once, newest first. */
export const CATALOG_MAX = 20;
export const CATALOG_SINCE_PREFIX = 'poetech:arrivals-catalog-since:';

const words = (slug) => String(slug || '').replace(/^[a-z]+\d+-/i, '').replace(/-/g, ' ').replace(/\bai\b/gi, 'A.I.').trim();
const titleCase = (s) => s.replace(/(^|\s)\S/g, (c) => c.toUpperCase());

/**
 * The day this account starts listing catalog lessons from, kept on this
 * device: set once, CATALOG_LOOKBACK_DAYS before the first look, so a first
 * open lists the last week rather than every lesson ever written.
 */
export function catalogSince(storage, uid, today = new Date()) {
  const fallback = new Date(today.getTime() - CATALOG_LOOKBACK_DAYS * 86400000).toISOString().slice(0, 10);
  if (!storage || !uid) return fallback;
  try {
    const v = storage.getItem(`${CATALOG_SINCE_PREFIX}${uid}`);
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    storage.setItem(`${CATALOG_SINCE_PREFIX}${uid}`, fallback);
  } catch { /* a blocked store lists the last week every time */ }
  return fallback;
}

/** One arrival per catalog lesson added on or after `since`, newest first, at most CATALOG_MAX. */
export function catalogArrivals(lessons, { since = '' } = {}) {
  const out = [];
  for (const l of Array.isArray(lessons) ? lessons : []) {
    if (!l || !l.courseKey || !l.lessonId || !l.day || (since && l.day < since)) continue;
    out.push({
      kind: 'lesson-new',
      id: `lesson-new:${l.courseKey}/${l.lessonId}`,
      at: `${l.day}T12:00:00.000Z`,
      title: `New lesson: ${titleCase(words(l.lessonId))}`,
      detail: titleCase(String(l.courseKey).replace(/-/g, ' ').replace(/\bai\b/gi, 'A.I.')),
      screen: 'learn',
      courseKey: l.courseKey,
      lessonId: l.lessonId,
    });
    if (out.length >= CATALOG_MAX) break;
  }
  return out;
}

// ── new on the church channel ────────────────────────────────────────────────

/** At most this many channel recordings are listed at once, newest first. */
export const SERVICE_MAX = 5;

/**
 * One arrival per recording the church channel's feed carries, published on or
 * after `since` (a YYYY-MM-DD day), newest first, at most SERVICE_MAX. `videos`
 * are parseYoutubeFeed() entries. The feed lists every upload, a Sunday
 * service and a midweek Bible study alike, so the row says "service" and
 * carries the video's own title; it never guesses who preached. A video with
 * no readable publish time is left out: an arrival with an invented day would
 * ring for something old.
 */
export function serviceArrivals(videos, { since = '' } = {}) {
  const out = [];
  for (const v of Array.isArray(videos) ? videos : []) {
    if (!v || !v.videoId) continue;
    const at = iso(v.published);
    if (!at) continue;
    const day = new Date(at).toISOString().slice(0, 10);
    if (since && day < since) continue;
    out.push({
      kind: 'service-new',
      id: `service-new:${v.videoId}`,
      at: new Date(at).toISOString(),
      title: v.live ? `The church is live now: ${titleWithPart(v) || 'come and watch'}` : `New service to watch: ${titleWithPart(v) || 'a new recording'}`,
      detail: 'On the church channel. Opens in Church, where it plays.',
      screen: 'church',
      videoId: v.videoId,
    });
    if (out.length >= SERVICE_MAX) break;
  }
  return out;
}

/** The in-page event the watcher raises on every change: { count, items, all }. */
export { ARRIVALS_EVENT };
/** The in-page event a screen raises when it opens: { kinds }. */
export const ARRIVALS_SEEN_EVENT = 'poetech:arrivals-seen';

export const SEEN_KEY_PREFIX = 'poetech:arrivals-seen:';
/** Seen ids kept per account; the oldest fall off, so the store stays small. */
export const SEEN_CAP = 2000;

const has = (tags, t) => Array.isArray(tags) && tags.includes(t);
const iso = (s) => (s && Number.isFinite(Date.parse(s)) ? String(s) : '');

/**
 * The lesson arrivals in a person's own lessons (lessonItems() entries).
 * `owner` is the Governor: his lessons need no review, so the only decision
 * his `awaiting-review` names is his own.
 */
export function lessonArrivals(items, { owner = false } = {}) {
  const out = [];
  for (const it of Array.isArray(items) ? items : []) {
    if (!it || !it.id) continue;
    const tags = Array.isArray(it.progressTags) ? it.progressTags : [];
    const times = buildStageTimes(tags);
    const built = has(tags, 'lesson-captured') || !!times.pushed || !!times.published;
    if (!built && (has(tags, 'awaiting-review') || times['awaiting-review'])) {
      out.push({
        kind: 'lesson-ready',
        id: `lesson-ready:${it.id}`,
        at: iso(times['awaiting-review']) || iso(it.transcriptAt) || iso(it.createdAt),
        title: owner ? 'Your lesson is ready to review' : 'Your lesson is written',
        detail: owner
          ? 'Every version is written and waits for your choice.'
          : 'It waits for the Governor to choose a version.',
        screen: 'your-lessons',
      });
    }
    if (!owner && it.review && (it.review.state === 'approved' || it.review.state === 'declined')) {
      out.push({
        kind: 'lesson-review',
        id: `lesson-review:${it.id}`,
        at: iso(it.createdAt),
        title: it.review.state === 'approved' ? 'Your lesson request was approved' : 'Your lesson request has an answer',
        detail: String(it.review.line || ''),
        screen: 'your-lessons',
      });
    }
    // DR-2022: a lesson the app does not hold yet is not an arrival. The card
    // waits until the lesson can be opened, and then it carries its title.
    if (it.published && it.published.live !== false) {
      const label = [it.published.number, it.published.title].filter(Boolean).join(' ') || it.published.lessonId || '';
      // THE LESSON ITSELF, NOT THE WORK THAT MADE IT (DR-1253; Darrell
      // 2026-10-27, the Arrivals card for L265: "These lessons should go to
      // the actual lesson... not the research road work lesson... The links
      // need to be changed to go to the correct page... to read or have a
      // lesson read to you... Users would be confused"). This arrival carried
      // the lesson's own link in `href` and `screen: 'your-lessons'`, and the
      // landing honoured the screen — so OPEN went to the lane's Your lessons
      // panel, the record of the request, not the lesson. Now it lands in
      // Learn on the lesson, where it is read or read aloud.
      const lessonId = String(it.published.lessonId || '').trim();
      out.push({
        kind: 'lesson-published',
        id: `lesson-published:${it.id}`,
        at: iso(times.published) || iso(it.createdAt),
        title: 'Your lesson is published',
        detail: label,
        screen: lessonId ? 'learn' : 'your-lessons',
        courseKey: lessonId ? (it.published.courseKey || LIVING_LESSONS_KEY) : undefined,
        lessonId: lessonId || undefined,
        href: it.published.href || '',
      });
    }
  }
  return out;
}

/** The Governor's queue rows (member_lesson_queue) as arrivals. */
export function queueArrivals(rows) {
  return (Array.isArray(rows) ? rows : []).filter((r) => r && r.id).map((r) => ({
    kind: 'review-queue',
    id: `review-queue:${r.id}`,
    at: iso(r.created_at),
    title: 'A member’s lesson waits for your review',
    detail: String(r.sender_name || 'A member'),
    screen: 'decide',
  }));
}

/** The sender's own notes a steward has moved off 'new' (fetchMyFeedback items). */
export function feedbackArrivals(items) {
  const out = [];
  for (const f of Array.isArray(items) ? items : []) {
    if (!f || !f.id) continue;
    const status = String(f.triageStatus || f.triage_status || 'new');
    if (status === 'new') continue;
    const note = String(f.triageNotes || f.triage_notes || '').replace(/\s*\(?\bDR-\d+\)?/g, '').replace(/^An owner asked for it; the asking is the yes\.?$/, 'Yes. It is on the list to be done.').trim();
    out.push({
      kind: 'feedback',
      id: `feedback:${f.id}`,
      // The database keeps no time for the triage move (DR-0616); the note's
      // own time orders it, and the row says so rather than inventing one.
      at: iso(f.submittedAt || f.submitted_at || f.createdAt),
      title: 'Your feedback was answered',
      detail: note || `Now: ${status.replace(/-/g, ' ')}.`,
      asked: String(f.text || f.feedback_text || '').trim(),
      screen: 'feedback',
    });
  }
  return out;
}

/** A current tenant's form, waiting for a yes or already in by invitation (0358). */
/** The home a form was for, by the names the caller holds. */
const placeOf = (r, homes) => String(homes?.[r.rental_id] || '').trim();

export function tenantFormArrivals(rows, homes = {}) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.id && (r.status === 'pending' || (r.status === 'approved' && !r.decided_by)))
    .map((r) => ({
      kind: 'tenant-form-new',
      id: `tenant-form-new:${r.id}`,
      at: iso(r.created_at),
      title: r.status === 'pending' ? 'A tenant is waiting for your yes' : 'A tenant filled in their form',
      detail: `${`${r.first_name || ''} ${r.last_name || ''}`.trim() || 'No name given'}. Opens in Applications.`,
      // Counted until it is answered, whatever has been opened (DR-2278).
      waiting: r.status === 'pending',
      who: `${r.first_name || ''} ${r.last_name || ''}`.trim() || 'No name given',
      place: placeOf(r, homes),
      screen: 'properties-applications',
    }));
}

/** A tenant had the last word at a home (tenants_waiting, 0518). It waits until somebody answers, whoever has looked (DR-2705). */
export function tenantWroteArrivals(rows) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.message_id)
    .map((r) => ({
      kind: 'tenant-wrote',
      id: `tenant-wrote:${r.message_id}`,
      at: iso(r.at),
      title: 'A tenant wrote and is waiting for an answer',
      detail: `${[r.who, r.home].filter(Boolean).join(', ')}. Opens their messages.`,
      waiting: true,
      who: r.who || 'A tenant',
      place: r.home || '',
      messageId: r.message_id,
      href: `/properties/app/?p=thread&door=${r.tenancy_id}`,
      screen: 'properties-messages',
    }));
}

/** Approved and on the waiting list, and the day they said they would have the money is here (DR-2566). */
const moneyDayIsHere = (r, rows) =>
  r.status === 'waitlisted' &&
  r.money_on &&
  r.money_on <= new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date()) &&
  !rows.some((o) => o && o.id !== r.id && o.rental_id && o.rental_id === r.rental_id && o.status === 'approved' && !o.imported_from);

/** Applications to rent still marked New, for the landlord who may read them (loadApplications rows). */
export function applicationArrivals(rows, homes = {}) {
  const all = Array.isArray(rows) ? rows : [];
  const due = all
    .filter((r) => r && r.id && moneyDayIsHere(r, all))
    .map((r) => ({
      kind: 'application-new',
      id: `application-money:${r.id}:${r.money_on}`,
      at: iso(`${r.money_on}T14:00:00Z`),
      title: 'The day they said they would have the money is here',
      detail: `${String(r.applicant_name || '').trim() || 'No name given'}${placeOf(r, homes) ? `, ${placeOf(r, homes)}` : ''}. Opens in Applications.`,
      waiting: true, // until they have paid, or the day is changed
      who: String(r.applicant_name || '').trim() || 'No name given',
      place: placeOf(r, homes),
      screen: 'properties-applications',
    }));
  const came = all
    .filter((r) => r && r.id && r.status === 'submitted' && !r.imported_from) // history does not ring (0359)
    .map((r) => ({
      kind: 'application-new',
      id: `application-new:${r.id}`,
      at: iso(r.created_at),
      title: 'Someone applied to rent',
      detail: `${String(r.applicant_name || '').trim() || 'No name given'}${placeOf(r, homes) ? `, ${placeOf(r, homes)}` : ''}. Opens in Applications.`,
      waiting: true, // until it is marked reviewed or decided (DR-2278)
      who: String(r.applicant_name || '').trim() || 'No name given',
      place: placeOf(r, homes),
      screen: 'properties-applications',
    }));
  const wrote = all
    .filter((r) => r && r.id && r.talk)
    .map((r) => ({
      kind: 'application-new',
      id: `application-talk:${r.talk.id}`,
      at: iso(r.talk.at),
      title: 'An applicant wrote to you',
      detail: `${String(r.applicant_name || '').trim() || 'No name given'}${placeOf(r, homes) ? `, ${placeOf(r, homes)}` : ''}. Opens in Applications.`,
      waiting: true, // until it is answered, or marked as needing no answer (DR-2578)
      wrote: true,
      who: String(r.applicant_name || '').trim() || 'No name given',
      place: placeOf(r, homes),
      screen: 'properties-applications',
    }));
  return [...due, ...wrote, ...came];
}

/** Questions about a home from people who have not applied (DR-2582), waiting until they are answered. */
export function questionArrivals(rows, homes = {}) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.id)
    .map((r) => ({
      kind: 'application-new',
      id: `home-question:${r.id}`,
      at: iso(r.at),
      title: 'Someone asked about a home',
      detail: `${String(r.name || '').trim() || 'No name given'}${placeOf(r, homes) ? `, ${placeOf(r, homes)}` : ''}. Opens in Applications.`,
      waiting: true,
      wrote: true,
      who: String(r.name || '').trim() || 'No name given',
      place: placeOf(r, homes),
      screen: 'properties-applications',
    }));
}

/** Help with a conversation (dm_help rows this person may read), for the office and for who asked. */
export function graceArrivals(rows, me) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.id && (r.asked_by === me ? r.status === 'with-someone' || (r.status === 'settled' && r.note) : r.status === 'asked'))
    .map((r) => {
      const own = r.asked_by === me;
      return {
        kind: 'grace-help',
        id: `grace-help:${r.id}:${r.status}`,
        at: iso(own ? r.updated_at : r.created_at),
        title: own ? 'The church answered you' : 'Somebody asked for help',
        detail: 'With Grace. Opens in Messages.',
        waiting: !own, // the office's is counted until somebody takes it (DR-2278)
        screen: 'messages',
      };
    });
}

/** A word to everybody from Bishop Gwin or the church office (0491, church_words_now rows). Only in the church's own app. */
export function churchWordArrivals(rows) {
  return (Array.isArray(rows) ? rows : [])
    .filter((w) => w && w.id && w.words)
    .map((w) => ({
      kind: 'church-word',
      id: `church-word:${w.id}`,
      at: iso(w.at),
      title: w.from === 'bishop' ? 'Bishop Lloyd E. Gwin' : 'The Church of the Living God',
      detail: String(w.words),
      href: w.event && w.day ? flyerLanding(`${String(w.day).slice(2).replace(/-/g, '')}-${String(w.event).slice(0, 6)}`) : '/lovecorner/app/?view=church',
      screen: 'church-words',
    }));
}

/** The one row for unread direct messages, from the DM watcher's event detail. */
export function messageArrival({ count = 0, newest = null } = {}) {
  const n = Number(count) || 0;
  if (n <= 0) return null;
  const who = (newest && newest.senderName) || '';
  return {
    kind: 'message',
    id: `message:${(newest && newest.messageId) || 'unread'}`,
    at: iso(newest && newest.at),
    title: arrivalText({ count: n, senderName: who }),
    detail: '',
    screen: 'messages',
    count: n,
    peerUserId: (newest && newest.peerUserId) || null,
  };
}

/** Who came to the church app and is not in the church, for the office: ONE line however many came (DR-2508). */
export function newcomerArrivals(rows) {
  const waiting = (Array.isArray(rows) ? rows : []).filter((r) => r && r.user_id && !r.visitor);
  if (!waiting.length) return [];
  const newest = waiting.reduce((a, b) => (String(b.first_at) > String(a.first_at) ? b : a));
  const n = waiting.length;
  return [{
    kind: 'church-new',
    id: `church-new:${newest.user_id}`, // rings again only when somebody newer comes
    at: iso(newest.first_at),
    title: n === 1 ? 'Somebody new came to the church app' : `${n} people came to the church app`,
    detail: `${newest.name || 'No name given'}${n > 1 ? ' is the newest' : ''}. Opens in Members.`,
    waiting: true, // until the office says member or visitor (DR-2278)
    who: newest.name || 'No name given',
    screen: 'church-members',
  }];
}

/** What waits on the shop: the requests nobody has answered and the customers nobody has written back to, one line each kind (DR-2514). */
export function shopArrivals({ requests = [], threads = [] } = {}) {
  const line = (rows, id, at, title, who) => {
    if (!rows.length) return [];
    const newest = rows.reduce((a, b) => (String(at(b)) > String(at(a)) ? b : a));
    const name = who(newest) || 'No name given';
    return [{
      kind: 'shop-new',
      id: `shop-new:${id}:${at(newest)}`, // rings again only when something newer comes
      at: iso(at(newest)),
      title: title(rows.length),
      detail: `${name}${rows.length > 1 ? ' is the newest' : ''}. Opens on your board.`,
      waiting: true,
      who: name,
      screen: 'shop-board',
    }];
  };
  return [
    ...line((requests || []).filter((r) => r && r.stage === 'new'), 'asked', (r) => r.created_at, (n) => (n === 1 ? 'A customer asked for something to be made' : `${n} customers asked for something to be made`), (r) => r.name),
    ...line((threads || []).filter((t) => t && t.unansweredFromCustomer), 'wrote', (t) => t.lastAt, (n) => (n === 1 ? 'A customer wrote to the shop' : `${n} customers wrote to the shop`), (t) => t.name),
  ];
}

/** Who opened an invite and waits for the yes of the person who runs that space: one line (DR-0187, DR-2515). */
export function claimArrivals(rows) {
  const waiting = (Array.isArray(rows) ? rows : []).filter((r) => r && r.invite_id && r.claimed_at);
  if (!waiting.length) return [];
  const newest = waiting.reduce((a, b) => (String(b.claimed_at) > String(a.claimed_at) ? b : a));
  const n = waiting.length;
  return [{
    kind: 'claim-new',
    id: `claim-new:${newest.invite_id}`,
    at: iso(newest.claimed_at),
    title: n === 1 ? 'Somebody opened your invite and waits for your yes' : `${n} people opened your invites and wait for your yes`,
    detail: `Invited as ${newest.email}${n > 1 ? ', the newest' : ''}. Nobody is in until you approve.`,
    waiting: true,
    who: newest.email,
    screen: 'invites',
  }];
}

/** Every arrival, newest first. An item with no time sorts last, never first. */
export function combineArrivals({ message = null, lessons = [], queue = [], feedback = [], catalog = [], services = [], jobs = [], applications = [], questions = [], tenantForms = [], graceHelp = [], newcomers = [], shop = [], claims = [], churchWords = [], tenantsWrote = [] } = {}) {
  const all = [...(message ? [message] : []), ...lessons, ...queue, ...feedback, ...catalog, ...services, ...jobs, ...applications, ...questions, ...tenantForms, ...graceHelp, ...newcomers, ...shop, ...claims, ...churchWords, ...tenantsWrote];
  return all.sort((a, b) => {
    if (a.at && b.at) return a.at < b.at ? 1 : a.at > b.at ? -1 : 0;
    if (a.at) return -1;
    if (b.at) return 1;
    return 0;
  });
}

// ── the seen mark ────────────────────────────────────────────────────────────

export const EMPTY_SEEN = Object.freeze({ v: 1, ids: [] });

export function seenKey(uid) { return `${SEEN_KEY_PREFIX}${uid}`; }

/** Read this account's seen set. Unreadable or absent = nothing seen. */
export function loadSeen(storage, uid) {
  if (!storage || !uid) return { ...EMPTY_SEEN, ids: [] };
  try {
    const raw = storage.getItem(seenKey(uid));
    const parsed = raw ? JSON.parse(raw) : null;
    const ids = parsed && Array.isArray(parsed.ids) ? parsed.ids.filter((x) => typeof x === 'string') : [];
    return { v: 1, ids };
  } catch {
    return { v: 1, ids: [] };
  }
}

/** Write it; a storage-blocked browser simply keeps counting until next time. */
export function saveSeen(storage, uid, seen) {
  if (!storage || !uid) return false;
  try { storage.setItem(seenKey(uid), JSON.stringify({ v: 1, ids: (seen && seen.ids) || [] })); return true; } catch { return false; }
}

/** Mark every current item of these kinds seen. Pure: returns the new set. */
export function markSeen(seen, items, kinds) {
  const want = new Set(Array.isArray(kinds) ? kinds : [kinds]);
  const ids = new Set((seen && seen.ids) || []);
  for (const it of Array.isArray(items) ? items : []) {
    if (it && want.has(it.kind) && it.kind !== 'message') ids.add(it.id);
  }
  const list = [...ids];
  return { v: 1, ids: list.length > SEEN_CAP ? list.slice(list.length - SEEN_CAP) : list };
}

// NOTIFIED ONCE (Darrell 2026-12-19: "Notifications keep coming back after I
// swipe them away... fix it!!!!!!! Notified once!!!!!!!"). A swiped
// notification marks nothing seen, and the watcher's memory of what it had
// rung lived only in the page, so every restart of the watcher (an hourly token
// refresh, a resume) rang the same arrivals again. This store keeps, per
// account and device, the ids already rung: an arrival rings at most once,
// ever, whether it was swiped, tapped or left in the shade.
export const RUNG_KEY_PREFIX = 'poetech:arrivals-rung:';
export function rungKey(uid) { return `${RUNG_KEY_PREFIX}${uid}`; }

/** Read this account's rung ids. Unreadable or absent = nothing rung. */
export function loadRung(storage, uid) {
  if (!storage || !uid) return [];
  try {
    const raw = storage.getItem(rungKey(uid));
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && Array.isArray(parsed.ids) ? parsed.ids.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Add ids to the rung list and save it (the oldest fall off at SEEN_CAP). Returns the new list. */
export function addRung(storage, uid, rung, ids) {
  const set = new Set(Array.isArray(rung) ? rung : []);
  for (const id of Array.isArray(ids) ? ids : []) if (id) set.add(String(id));
  let list = [...set];
  if (list.length > SEEN_CAP) list = list.slice(list.length - SEEN_CAP);
  if (storage && uid) {
    try { storage.setItem(rungKey(uid), JSON.stringify({ v: 1, ids: list })); } catch { /* private mode: this page still remembers */ }
  }
  return list;
}

/** Mark one item seen by id. Pure: returns the new set. */
export function markIdSeen(seen, id) {
  const ids = new Set((seen && seen.ids) || []);
  if (id) ids.add(String(id));
  const list = [...ids];
  return { v: 1, ids: list.length > SEEN_CAP ? list.slice(list.length - SEEN_CAP) : list };
}

// A tapped arrival that has no screen of its own to mark it. A new service
// lands on Church, which is the church door's FIRST screen: marking on open
// would silence the notice before anyone read it, and the bell marks nothing
// by rule (a glance at the list never silences what it lists). So the tap
// leaves the item's id for this tab, and the watcher marks that one item seen
// once it holds it (the page reloads between the tap and the landing).
export const OPENED_KEY = 'poetech:arrival-opened';

/** Note which arrival was tapped. Only kinds with no marking screen are noted. */
export function noteArrivalOpened(item, storage) {
  if (!item || item.kind !== 'service-new' || !item.id || !storage) return false;
  try { storage.setItem(OPENED_KEY, String(item.id)); return true; } catch { return false; }
}

/** The tapped arrival's id, if one is waiting; it stays until cleared. */
export function peekArrivalOpened(storage) {
  try { return (storage && storage.getItem(OPENED_KEY)) || null; } catch { return null; }
}

export function clearArrivalOpened(storage) {
  try { if (storage) storage.removeItem(OPENED_KEY); } catch { /* noop */ }
}

/** Is this one item still unseen? Messages carry their own read state. */
export function isUnseen(item, seen) {
  if (!item) return false;
  if (item.kind === 'message') return (Number(item.count) || 0) > 0;
  return !((seen && seen.ids) || []).includes(item.id);
}

/** Mark these ids seen, newest kept past the cap. Pure: returns the new set. */
export function markIdsSeen(seen, ids) {
  const list = [...new Set([...((seen && seen.ids) || []), ...(Array.isArray(ids) ? ids : []).filter(Boolean).map(String)])];
  return { v: 1, ids: list.slice(-SEEN_CAP) };
}

/** Somebody is waiting on this person: said first, and listed until they are answered (DR-2278). */
export const PEOPLE_KINDS = Object.freeze(['tenant-wrote', 'application-new', 'tenant-form-new', 'job-new', 'message', 'grace-help', 'church-new', 'shop-new', 'claim-new', 'review-queue']);
export const isPeople = (item) => !!item && PEOPLE_KINDS.includes(item.kind);

/** Seen already, and still waiting for an answer: listed, no longer counted. */
export function stillWaiting(items, seen) {
  return (Array.isArray(items) ? items : []).filter((it) => it && it.waiting && !isUnseen(it, seen));
}

/** The items not yet seen, in the order given. */
export function unseenArrivals(items, seen) {
  return (Array.isArray(items) ? items : []).filter((it) => isUnseen(it, seen));
}

// Rental business is Poe Properties' (DR-2329). The database already gives it only to the
// people who run it; this keeps it off a church screen somebody else may be looking at.
export const RENTAL_KINDS = Object.freeze(['tenant-wrote', 'application-new', 'tenant-form-new', 'job-new']);
const RENTAL_DOORS = ['poetech', 'properties'];

/** What this door lists and counts, and how many rental items wait at Poe Properties instead. */
export function arrivalsAtDoor(items, { pathname = '', search = '' } = {}) {
  const door = currentDoor(pathname, search).key;
  // Who came to the church is told in the church's app and PoeTech, never in another app (DR-2508).
  const own = { 'church-new': 'lovecorner', 'shop-new': 'moore', 'claim-new': 'poetech' }; // the shop's customers, and a family's invites, likewise (DR-2514, DR-2515)
  const list = (Array.isArray(items) ? items : []).filter((it) => (it?.kind !== 'church-word' || door === 'lovecorner') && (!own[it?.kind] || door === own[it.kind] || door === 'poetech'));
  const rental = (it) => !!it && RENTAL_KINDS.includes(it.kind);
  if (door === 'properties') return { here: list.filter((it) => rental(it) || it?.kind === 'message'), rentals: 0 };
  if (RENTAL_DOORS.includes(door)) return { here: list, rentals: 0 };
  return { here: list.filter((it) => !rental(it)), rentals: list.filter(rental).length };
}

/** The number on the icon and the bell: unread messages plus every other unseen item. */
export function arrivalCount(items, seen) {
  let n = 0;
  for (const it of unseenArrivals(items, seen)) n += it.kind === 'message' ? (Number(it.count) || 0) : 1;
  return n;
}

/** The ids of items of the kinds a local notification may ring for (never messages: dm-notify rings those). */
export function ringableIds(items) {
  return (Array.isArray(items) ? items : []).filter((it) => it && it.kind !== 'message').map((it) => it.id);
}

/** The items that are new since the last look, by id. */
export function newSince(items, knownIds) {
  const known = new Set(Array.isArray(knownIds) ? knownIds : []);
  return (Array.isArray(items) ? items : []).filter((it) => it && it.kind !== 'message' && !known.has(it.id));
}

// ── where a tap lands ────────────────────────────────────────────────────────

/**
 * The URL a tap on an arrival opens, IN THE DOOR THE PERSON IS ALREADY IN
 * (app-doors.js, DR-0444): a message opens its thread; a lesson that is
 * written or answered opens Your lessons; a lesson that is PUBLISHED opens the
 * lesson itself in Learn (DR-1253); the Governor's queue opens Lessons to
 * decide; a new recording opens Church, where it plays. Feedback has no
 * URL: its replies live in the Feedback sheet the footer button opens, so the
 * bell presses that button instead (null here).
 */
export function arrivalLanding({ pathname = '', search = '', item } = {}) {
  if (!item) return null;
  if (item.kind === 'message') return messageLandingHere({ pathname, search, peerUserId: item.peerUserId });
  if (item.kind === 'grace-help') return messageLandingHere({ pathname, search });
  if (item.kind === 'application-new' || item.kind === 'tenant-form-new') return '/properties/app/?p=applications'; // the landlord's list (DR-2214)
  if (item.kind === 'tenant-wrote') return item.href; // that home's Messages (DR-2705)
  if (item.kind === 'claim-new') return '/poetech-app/?view=admin&open=invites'; // where the yes is given (DR-2515)
  if (item.kind === 'shop-new') return '/moore/app/'; // the shop's own board (DR-2514)
  if (item.kind === 'church-word') return item.href; // the flyer, on its day (DR-2640)
  if (item.kind === 'church-new') return '/lovecorner/app/?view=church&sub=members'; // the church's own app (DR-2508)
  if (item.kind === 'job-new') return jobLanding(item); // the Poe Properties door, whichever door he is in (DR-1594)
  const door = currentDoor(pathname, search).path;
  if (item.screen === 'your-lessons') return `${door}?view=create&panel=your-lessons`;
  if (item.screen === 'decide') return `${door}?view=create&panel=decide`;
  if (item.screen === 'church') return `${door}?view=church`;
  if (item.screen === 'learn' && item.courseKey) return `${door}${lessonQuery({ courseKey: item.courseKey, lessonId: item.lessonId })}`;
  return null;
}

/** The words a local notification carries for a non-message arrival. */
export function arrivalNotification(item) {
  if (!item) return null;
  // A lock screen is public: an applicant's or a tenant's name never goes on one (DR-2329).
  if (item.kind === 'application-new' || item.kind === 'tenant-form-new') {
    return { title: 'Poe Properties', body: 'Something is waiting for you in Applications.', tag: `poetech-arrival:${item.id}` };
  }
  if (item.kind === 'tenant-wrote') return { title: 'Poe Properties', body: 'A tenant wrote. Tap to read it and answer.', tag: `poetech-arrival:${item.id}` };
  if (item.kind === 'claim-new') return { title: 'PoeTech', body: `${item.title}.`, tag: `poetech-arrival:${item.id}` };
  if (item.kind === 'shop-new') return { title: 'Moore Divahs', body: `${item.title}.`, tag: `poetech-arrival:${item.id}` };
  if (item.kind === 'church-new') return { title: 'The Love Corner', body: 'Somebody is waiting for you in Members.', tag: `poetech-arrival:${item.id}` };
  return {
    title: String(item.title || 'Something new arrived'),
    body: String(item.detail || 'Open the app to see it.').slice(0, 160),
    tag: `poetech-arrival:${item.id}`,
  };
}

/** The "(N) " title prefix; '' at zero. */
export function badgeText(count) {
  const n = Number(count) || 0;
  return n > 0 ? `(${n}) ` : '';
}

/** Tell the watcher these very items were looked at (a tapped row, a list that was closed). */
export function markItemsSeen(items, win = typeof window !== 'undefined' ? window : undefined) {
  const ids = (Array.isArray(items) ? items : [items]).filter((it) => it && it.id && it.kind !== 'message').map((it) => it.id);
  if (!ids.length || !win || typeof win.dispatchEvent !== 'function' || typeof win.CustomEvent !== 'function') return false;
  try {
    win.dispatchEvent(new win.CustomEvent(ARRIVALS_SEEN_EVENT, { detail: { kinds: [], ids } }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Tell the watcher a screen opened: every item of these kinds is seen. Pure
 * except for the one dispatch; a page with no watcher simply hears nothing.
 */
export function markArrivalsSeen(kinds, win = typeof window !== 'undefined' ? window : undefined) {
  if (!win || typeof win.dispatchEvent !== 'function' || typeof win.CustomEvent !== 'function') return false;
  try {
    win.dispatchEvent(new win.CustomEvent(ARRIVALS_SEEN_EVENT, { detail: { kinds: Array.isArray(kinds) ? kinds : [kinds] } }));
    return true;
  } catch {
    return false;
  }
}
