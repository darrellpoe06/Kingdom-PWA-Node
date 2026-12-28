// =============================================================================
// lesson-links — a link to the EXACT lesson, and the copy-paste block that
// carries it
// =============================================================================
// Darrell 2026-08-10, holding the 3rd-Dimension Witness beside the new Healthy
// Living series: "copy paste options for each section... etc... links to the
// exact lessons... etc?"
//
// What existed: the URL carried only `?view=church&sub=learn` — the Learn TAB.
// A person who wanted to hand someone ONE lesson ("read the sleep one") could
// send them to the tab and nothing further; the recipient landed on the course
// picker and had to hunt. And a section a member wanted to text to their sister
// had to be selected by hand, which on a phone means losing the citation, the
// verse, or both — the two things this app refuses to let drift.
//
// So both are built here, as ONE pure module: the canonical URL for a course +
// lesson, and the copy blocks that carry the same material with its citation
// and its verbatim Scripture attached. Pure and injectable — no window, no DOM,
// no framework — so the links can be built and asserted in a plain test.
//
// WHAT A COPY BLOCK MUST ALWAYS CARRY (the reason this is not a `select all`):
//   • the Scripture VERBATIM from the verified corpus, never re-typed;
//   • the expert, credential and work — honour to whom honour is due;
//   • the care note where the material is health material;
//   • the link back to the exact lesson, so a forwarded block can be checked
//     against the room it came from.
// =============================================================================

import { everyWord } from './lesson-people.js';
import { lessonShareText } from './lesson-format.js';
import { SHARE_HOW_TO, lessonShareMessage, lessonSummary, withShareToken, isShareToken } from './lesson-share.js';
import { courseDepartment } from './learn-organize.js';
import { lessonPreviewUrl } from './learn-link-preview.js';

/** The one course whose lessons arrive every day. Kept here so a screen can name it without its books. */
export const LIVING_LESSONS_KEY = 'living-lessons';

export const LEARN_LINK_PARAMS = { course: 'course', lesson: 'lesson' };

/**
 * The query string for one lesson (or a whole course when `lessonId` is
 * omitted). Kept in the same shape parseNav already reads — view + sub — with
 * two additional params the Learn tab consumes on open.
 */
export function lessonQuery({ courseKey, lessonId } = {}) {
  const key = String(courseKey || '').trim();
  if (!key) return '';
  const parts = ['view=church', 'sub=learn', `course=${encodeURIComponent(key)}`];
  const id = String(lessonId || '').trim();
  if (id) parts.push(`lesson=${encodeURIComponent(id)}`);
  return `?${parts.join('&')}`;
}

/**
 * A LESSON LINK OPENS IN THE APP THE LESSON BELONGS TO (DR-1428).
 *
 * Darrell 2026-11-11, holding a shared L301 link that said "The Love Corner"
 * and opened /poetech-app/: "Why do links to lessons go to PoeTech and not
 * Love Corner?", then: "Or does it depend on what the lesson is about?...
 * spiritual lessons for Love Corner you need PoeTech for Business... Ai...
 * other etc... still Word first."
 *
 * The link used to take the path of whatever page the SHARER had open
 * (window.location.pathname), so the same lesson opened in PoeTech or in the
 * Love Corner depending on who sent it, while the message always named the
 * Love Corner. Now the lesson's own department chooses: the spiritual and
 * church-serving departments open in the Love Corner, everything else opens
 * in PoeTech. Both doors are on the same origin and both open a lesson to a
 * signed-out visitor (isPublicChurchRoute reads the query, never the path).
 * Price lives in learn-access-tiers.js lessonAccess (DR-1428): spiritual
 * lessons free at every level, the child level and each course's first lesson
 * free everywhere, the rigorous levels of PoeTech subjects PoeTech+. Nothing is
 * locked until a real way to pay exists. This list must equal
 * SPIRITUAL_DEPARTMENTS (pinned by a-lesson-link-opens-in-its-own-app.test.js).
 */
export const LOVE_CORNER_DEPARTMENTS = Object.freeze([
  'Living Lessons',
  'The Word & The Way',
  'Kingdom Life & Stewardship',
  'Serve the House',
  'The Eternal Algorithms',
]);

export const LESSON_DOORS = Object.freeze({
  lovecorner: Object.freeze({ key: 'lovecorner', path: '/lovecorner/app/', brand: 'The Love Corner' }),
  poetech: Object.freeze({ key: 'poetech', path: '/poetech-app/', brand: 'PoeTech' }),
});

/** The door a course's lessons open in, from its department. */
export function lessonDoorFor(course) {
  return LOVE_CORNER_DEPARTMENTS.includes(courseDepartment(course)) ? LESSON_DOORS.lovecorner : LESSON_DOORS.poetech;
}

/**
 * The full shareable URL. `origin` and `path` are injected (defaulting to the
 * live location) so a test — and a server-side render — can build links with no
 * browser at all. Pass `course` and the path is the lesson's own door
 * (lessonDoorFor); an explicit `path` still wins.
 */
export function lessonUrl({ courseKey, lessonId, origin, path, course } = {}) {
  const q = lessonQuery({ courseKey, lessonId });
  if (!q) return '';
  const o = origin !== undefined ? origin
    : (typeof window !== 'undefined' && window.location ? window.location.origin : '');
  const p = path !== undefined ? path
    : course ? lessonDoorFor(course).path
    : (typeof window !== 'undefined' && window.location ? window.location.pathname : '/');
  return `${o || ''}${p || '/'}${q}`;
}

/**
 * A LESSON THAT WAS FOLDED INTO ANOTHER STILL ANSWERS ITS OWN LINK (DR-1185).
 *
 * When one teaching turns out to have been built twice, the duplicate is folded
 * into the lesson that keeps it and removed from the catalog. Every link already
 * shared to the removed id would then land on the COURSE rather than on the
 * teaching -- not a dead screen, but not what the person was sent either. So a
 * retired id resolves to the lesson that now carries its words.
 *
 * EXACT IDS ONLY. No prefix matching and no guessing: a mapping is written here
 * when a fold happens, or the link does not redirect. `why` is the sentence a
 * surface shows the reader, because being handed a different lesson than the one
 * you tapped is something to be TOLD, never done quietly (DR-0076 section 8).
 */
export const RETIRED_LESSONS = Object.freeze({
  'll235-ten-christmases-left-and-every-knee-shall-bow': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll257-ten-christmases-left-counting-our-days-the-way-yahweh-counts-them',
    why: 'This teaching was built twice. The two lessons are now one, and it carries everything both of them had.',
  }),
  'll431-the-sovereignty-of-yahweh-in-current-events-understanding-his-judgment-and-kingdom': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll384-if-thou-sayest-behold-we-knew-it-not-when-the-cameras-turn',
    why: 'This episode was taught twice, and the second lesson put words in Yahweh\u2019s mouth about a nation today. The two are now one lesson, which weighs every voice by the Word.',
  }),
  'll423-understanding-true-biblical-prophecies-and-identity-part-one-the-original-israelites': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll390-not-after-the-flesh-the-mark-of-cain-the-painted-jesus-and',
    why: 'This teaching was built twice from the same messages. The two are now one lesson, which weighs every voice by the Word.',
  }),
  'll409-the-faith-and-community-of-black-men-part-1-belief-and-practice': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll389-not-by-might-nor-by-power-the-light-the-young-are-leaving',
    why: 'This teaching was built twice from the same research. The two are now one lesson, which weighs every voice by the Word.',
  }),
  'll426-finding-identity-and-truth-in-yahwehs-word-a-liberating-revelation': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll397-the-truth-shall-make-you-free-a-feed-of-race-claims-tested',
    why: 'This teaching was built twice from the same video. The two are now one lesson, which weighs every voice by the Word.',
  }),
  'll425-the-unfinished-struggle-for-racial-justice-a-biblical-perspective': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race',
    why: 'Folded into L383, which teaches the same sent-in clip (DR-2129).',
  }),
  'll427-the-importance-of-biblical-integrity-and-spiritual-preparedness': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll388-if-it-first-begin-at-us-two-prayers-in-the-temple-and-the',
    why: 'Folded into L388, which teaches the same sent-in video (DR-2130).',
  }),
  'll428-the-strategic-shift-in-black-communities-peace-and-autonomy': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll379-in-returning-and-rest-a-people-who-stayed-home-the-burden',
    why: 'Folded into L379, which teaches the same sent-in video (DR-2131).',
  }),
  'll430-the-return-of-christ-and-eternal-destiny': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll391-who-only-hath-immortality-where-a-prophecy-chart-came-from',
    why: 'Folded into L391, which teaches the same sent-in video (DR-2132).',
  }),
  'll433-addressing-racial-microaggressions-in-the-workplace-part-1-of-6': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll392-no-respect-of-persons-at-work-the-low-expectation-the-just',
    why: 'Folded into L392, which teaches the same sent-in video (DR-2133).',
  }),
  'll434-engaging-with-diverse-perspectives-standing-on-truth': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll396-the-ear-trieth-words-the-speaker-who-was-uninvited',
    why: 'Folded into L396, which teaches the same sent-in video (DR-2141).',
  }),
  'll436-pursuing-justice-with-unconditional-love': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll398-mercy-rejoiceth-against-judgment-the-all-season-soldier',
    why: 'Folded into L398, which teaches the same sent-in episode (DR-2142).',
  }),
  'll444-understanding-history-through-the-lens-of-scripture-part-1-the-shaping-of': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll400-liberty-proclaimed-and-taken-back-reconstruction-and-the',
    why: 'Folded into L400, which teaches the same sent-in conversation (DR-2143).',
  }),
  'll445-the-biblical-purpose-and-proper-practice-of-tongues-in-church-worship': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll378-unto-edifying-not-into-the-air',
    why: 'Folded into L378, which teaches the same sent-in study (DR-2144).',
  }),
  'll446-the-rise-and-decline-of-black-towns-part-i-foundations-in-scripture': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll381-they-shall-not-build-and-another-inhabit-the-freedom-towns',
    why: 'Folded into L381, which teaches the same sent-in documentary (DR-2145).',
  }),
  'll449-the-importance-of-accountability-and-unity-among-black-communities': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll393-he-that-answereth-a-matter-before-he-heareth-it-blame-before',
    why: 'Folded into L393 (DR-2153): one sent-in row, one lesson.',
  }),
  'll429-systemic-racism-and-its-impact-on-society': Object.freeze({
    courseKey: 'living-lessons',
    lessonId: 'll382-hatred-is-expensive-hamans-ten-thousand-talents-the-drained',
    why: 'Folded into L382 (DR-2164): one sent-in row, one lesson.',
  }),
});

/**
 * Read a lesson deep-link back out of a query string. Tolerant; never throws.
 * A link to a retired lesson comes back pointing at the lesson that absorbed
 * it, carrying `redirectedFrom` so the surface can say so. The key is absent
 * on every ordinary link, so nothing else sees a change.
 */
export function parseLessonLink(search) {
  const out = { courseKey: null, lessonId: null };
  try {
    const sp = new URLSearchParams(search || '');
    const c = (sp.get(LEARN_LINK_PARAMS.course) || '').trim();
    const l = (sp.get(LEARN_LINK_PARAMS.lesson) || '').trim();
    if (c) out.courseKey = c;
    if (l) out.lessonId = l;
    const moved = out.lessonId ? RETIRED_LESSONS[out.lessonId] : null;
    if (moved) {
      out.redirectedFrom = { lessonId: out.lessonId, courseKey: out.courseKey, why: moved.why };
      out.lessonId = moved.lessonId;
      // The course moves too, in case a fold ever crosses courses.
      out.courseKey = moved.courseKey;
    }
  } catch (_) { /* malformed query -> nothing deep-linked */ }
  return out;
}

/**
 * READ THE LINK ONCE, THEN LET IT GO (Darrell 2026-12-01, on the app reopening on the same course cover:
 * "Keeps defaulting to this page.... why not the home or the last lesson I was on even?!"). A lesson link
 * (shared, a notification, the bell's New lesson) left `?course=…&lesson=…` in the address after it was
 * used, and Learn read the address again on every mount, so every reload, every return of the app and
 * every return to the Learn tab replayed that old link. The link is parsed exactly as before, then its two
 * parameters are taken out of the address in place (history.replaceState keeps the rest of the address and
 * this history entry's state), so the next open lands on Learn's home with its own continue-reading row.
 * No window, no history, or a malformed address: the link is still returned and nothing throws.
 */
// The link this page load arrived with, held until the reader first acts. Learn can mount more than once
// while a page loads (the 2026-12-01 browser probe lesson-link-lands caught a second mount that found the
// address already clean and opened no lesson). A fifteen-second hold was tried first and failed the same
// probe on a loaded CI runner, where the second mount came later than that; a slow phone could do the
// same. So the hold is not a clock: it ends at the reader's first click or keypress (scrolling is neither).
// Every load-time mount comes before the reader touches anything; every return to Learn comes after.
export const LINK_RELEASE_EVENTS = Object.freeze(['click', 'keydown']);
let arrived = null;

// THE APP UPDATING ITSELF IS NOT THE READER LEAVING (2026-12-25, seen on the live site: a shared lesson
// opened, the new version loaded the page again, and the reader was left on Learn's home). The held link
// is also kept for this tab for two minutes, until the reader first acts, so that one reload finds it.
const HELD = 'poetech:arrived-link';
export const HELD_FOR_MS = 120000;
const tab = (win, f) => {
  try {
    return f(win.sessionStorage);
  } catch (_) {
    return null;
  }
};
function heldFromReload(win) {
  const h = tab(win, (s) => JSON.parse(s.getItem(HELD) || 'null'));
  return h && h.link && Date.now() - h.at < HELD_FOR_MS ? h.link : null;
}

function releaseOnFirstAct(win) {
  if (!win || typeof win.addEventListener !== 'function') return;
  const release = () => {
    arrived = null;
    tab(win, (s) => s.removeItem(HELD));
    for (const ev of LINK_RELEASE_EVENTS) win.removeEventListener(ev, release, true);
  };
  for (const ev of LINK_RELEASE_EVENTS) win.addEventListener(ev, release, true);
}

export function takeLessonLink(win = typeof window !== 'undefined' ? window : null) {
  const search = (win && win.location && win.location.search) || '';
  const out = parseLessonLink(search);
  if (!out.courseKey && !out.lessonId) {
    if (!arrived && (arrived = heldFromReload(win))) releaseOnFirstAct(win);
    return arrived ? { ...arrived } : out;
  }
  arrived = { ...out };
  tab(win, (s) => s.setItem(HELD, JSON.stringify({ at: Date.now(), link: out })));
  releaseOnFirstAct(win);
  try {
    const url = new URL(win.location.href);
    url.searchParams.delete(LEARN_LINK_PARAMS.course);
    url.searchParams.delete(LEARN_LINK_PARAMS.lesson);
    win.history.replaceState(win.history.state, '', url.pathname + url.search + url.hash);
  } catch (_) { /* the link still opens; only the address keeps it */ }
  return out;
}
/** Tests only: forget the held link (a fresh page load). */
// Whether this page load arrived on a lesson link that is still held. The Learn door reads it so a remount during
// the load keeps the lesson the link named, after Learn has taken the link out of the address.
export function hasHeldLessonLink(win = typeof window !== 'undefined' ? window : null) {
  if (!arrived && (arrived = heldFromReload(win))) releaseOnFirstAct(win);
  return !!(arrived && (arrived.courseKey || arrived.lessonId));
}
export function forgetArrivedLink(win = typeof window !== 'undefined' ? window : null) {
  arrived = null;
  tab(win, (s) => s.removeItem(HELD));
}

const line = (s) => String(s == null ? '' : s).trim();

/**
 * The copy-paste block for ONE witness section — the Word first, then the cited
 * claim, then the bridge, with every verse verbatim from the corpus.
 *
 * @param {object} source  a WITNESS_SOURCES entry
 * @param {object} opts
 * @param {Function} opts.verseFor  ref => verbatim text (the verified reader)
 * @param {string}  opts.url        the link back to the exact lesson
 * @param {string}  opts.care       the care note for health material
 */
export function witnessCopyBlock(source, { verseFor = () => '', url = '', care = '' } = {}) {
  if (!source) return '';
  const s = source.source || {};
  const who = [s.expert, s.credential].filter(Boolean).join(', ');
  const out = [
    line(source.topic),
    '',
    line(source.summary),
    '',
    `Source: ${[who, s.work].filter(Boolean).join(' — ')}`,
    '',
  ];
  for (const p of source.pairs || []) {
    const refs = (p.refs || []).join(' · ');
    out.push(`— ${refs}`);
    for (const r of p.refs || []) {
      const text = line(verseFor(r));
      // A verse the verified corpus does not hold is NAMED, never invented and
      // never quietly dropped: the reader is told where to read it instead.
      out.push(text ? `“${text}” (${r}, KJV)` : `${r} — read it in your Bible.`);
    }
    if (p.claim) out.push(`3rd dimension${p.cite ? ` (at ${p.cite})` : ''}: ${p.claim}`);
    if (p.bridge) out.push(`The intertwine: ${p.bridge}`);
    out.push('');
  }
  if (care) out.push(line(care), '');
  if (url) out.push(url);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * The copy-paste block for ONE Learn lesson: its Word-first big idea, the body
 * at the reader's own level, and the link back to it.
 */
export function lessonCopyBlock(module, { url = '', level = 'standard' } = {}) {
  if (!module) return '';
  const body = (module.levels && module.levels[level]) || module.lesson || '';
  // Shared text carries the same numbered-section structure as the screen
  // (Darrell 2026-08-25: "the text when sharing needs the same clean up so
  // there are breaks in the flow of words") — breaks only, never a changed word.
  const out = [
    line(module.title),
    '',
    lessonShareText(line(module.bigIdea)),
    '',
    lessonShareText(line(body)),
    ...(everyWord(module, level) ? ['', everyWord(module, level === 'standard' ? 'adult' : level)] : []),
  ];
  if (module.anchor && module.anchor.ref) out.push('', `Anchor — ${module.anchor.ref}`);
  if (url) out.push('', url);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Put text on the clipboard. Resolves true/false rather than throwing, so a
 * caller can show an honest "copied" / "couldn't copy" without a try/catch —
 * and an environment with no clipboard (an older phone browser, a locked-down
 * webview) reports false instead of pretending.
 */
export async function copyText(text, nav = (typeof navigator !== 'undefined' ? navigator : null)) {
  const s = String(text == null ? '' : text);
  if (!s || !nav || !nav.clipboard || typeof nav.clipboard.writeText !== 'function') return false;
  try { await nav.clipboard.writeText(s); return true; } catch (_) { return false; }
}

// =============================================================================
// SHARE — hand the lesson straight to whatever they already use
// =============================================================================
// Darrell 2026-08-10: "can we just share right from the lessons? not have to
// copy a link... users can but not necessary... share and it will open whatever
// they usually do."
//
// Copy-a-link is a THREE-step ask on a phone: tap copy, leave the app, find the
// thread, paste. The device already knows how this person shares — Messages,
// WhatsApp, mail, the church group — so the app should hand the link to the
// operating system and let it offer them. The copy control stays for anyone who
// wants the raw link, exactly as Darrell said; it stops being the only way.

/** Does this device offer a real share sheet? */
export function canShare(nav = (typeof navigator !== 'undefined' ? navigator : null)) {
  return !!(nav && typeof nav.share === 'function');
}

/**
 * What gets handed to the share sheet for one lesson (DR-0698).
 *
 * Darrell 2026-09-30: "the shares should be a link with a short clarification
 * of how to read the lessons like push play button to hear etc at the end and
 * a note with title and a short summary of the lesson... not the full lesson."
 *
 * The TEXT is the whole message, in his order: the title and the course, a
 * one-or-two-sentence summary cut at a sentence boundary (lib/lesson-share.js,
 * never the body), the link, and the how-to LAST. The link is inside the text
 * so the receiving app cannot move it below the how-to; `url` still rides on
 * the payload for the record and for the clipboard fallback.
 *
 * `token` (optional) is the share's record key: it is put on the link as `s=`
 * so an open of this exact link can be counted against this exact share.
 * `courseKey` / `lessonId` travel with the payload so the record names them.
 */
export function lessonSharePayload(module, {
  url = '', courseTitle = '', token = '', courseKey = '', lessonId = '', kind = 'lesson',
  door = 'church', brand = 'The Love Corner', howTo = SHARE_HOW_TO.church,
} = {}) {
  const m = module || {};
  const title = String(m.title || courseTitle || 'A lesson worth reading').trim();
  const from = String(courseTitle || '').trim();
  // The link a person sends previews as the lesson (picture + title, DR-1673) and lands in it.
  const link = lessonPreviewUrl(token ? withShareToken(url, token) : String(url || ''));
  // Short and sweet (Darrell 2026-12-01, DR-1751): the message is the short link alone; its card carries
  // the lesson's picture with its name. A share with no link falls back to the name and the old note.
  const text = link
    ? link
    : lessonShareMessage({ title, from: [from, brand].filter(Boolean).join(' · '), summary: lessonSummary(m), url: link, howTo });
  return {
    title, text, url: link,
    token: isShareToken(token) ? token : '',
    courseKey: String(courseKey || ''), lessonId: String(lessonId || m.id || ''),
    kind, door,
  };
}

/**
 * What gets handed to the share sheet for a WHOLE COURSE.
 *
 * Darrell 2026-08-10: "I want to also share the whole course... etc."
 *
 * Sharing one lesson hands someone a single sitting; sharing the course hands
 * them the series and lets them start wherever they like. The lesson COUNT
 * rides along because it is the honest measure of what is on offer -- and it is
 * counted by the caller from the live schedule, never typed here (DR-0121). A
 * course with no countable lessons simply says nothing about size rather than
 * printing a zero.
 */
export function courseSharePayload(meta, { url = '', lessonCount = 0, unitPlural = 'lessons' } = {}) {
  const m = meta || {};
  const title = String(m.title || 'A course worth reading').trim();
  const blurb = String(m.blurb || m.subtitle || m.summary || '').trim();
  const n = Number(lessonCount) || 0;
  const size = n > 0 ? `${n} ${unitPlural}, free to read` : 'Free to read';
  const text = [blurb, `${size} \u2014 The Love Corner`].filter(Boolean).join('\n');
  return { title, text, url: String(url || '') };
}

// =============================================================================
// SECTION SHARE — one part of a lesson, as the invitation itself
// =============================================================================
// Darrell 2026-08-15, reading L-series on the tablet: "we need a button to copy
// or share any section as the text... an intro to that lesson for each
// section... usually that prompts the interest of the two people... a specific
// idea or way of merging understanding so the Word is clear to them."
//
// The whole-lesson share hands someone the door; THIS hands them the sentence
// that made you think of them. The section's own text travels as the body —
// specific enough to start the conversation — and the link back to the exact
// lesson rides under it so the two of them land on the same page.

/**
 * The full copy text for ONE SECTION: the section named, its lesson named, the
 * section's text verbatim as rendered, and the link back to the exact lesson.
 */
export function sectionShareText(module, { label = '', text = '', url = '' } = {}) {
  const m = module || {};
  const head = [line(label), line(m.title) && `from ${line(m.title)}`].filter(Boolean).join(' — ');
  const out = [head, '', line(text)];
  if (url) out.push('', `Read the whole lesson: ${url}`);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * What the share sheet gets for one section. The section text IS the message
 * body (the invitation, Darrell 2026-08-15), with the course named, then the
 * exact-lesson link, then the same how-to every lesson share ends with
 * (DR-0698). `token` puts the record key on the link, as for a lesson.
 */
export function sectionSharePayload(module, { label = '', text = '', url = '', courseTitle = '', token = '', courseKey = '' } = {}) {
  const m = module || {};
  const title = [line(label) || 'A word worth sharing', line(m.title)].filter(Boolean).join(' — ');
  const from = line(courseTitle);
  const link = lessonPreviewUrl(token ? withShareToken(url, token) : String(url || ''));
  const body = [line(text), from && `— ${from}, The Love Corner`].filter(Boolean).join('\n');
  const message = [title, '', body, link ? `\n${link}` : '', `\n${SHARE_HOW_TO.church}`]
    .filter((x) => x !== '').join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return {
    title, text: message, url: link,
    token: isShareToken(token) ? token : '',
    courseKey: String(courseKey || ''), lessonId: String(m.id || ''),
    kind: 'section', door: 'church',
  };
}

/**
 * Offer the share sheet, falling back to the clipboard where there is none
 * (desktop Firefox, most non-secure contexts, older webviews).
 *
 * Returns WHAT ACTUALLY HAPPENED so the button can say it truthfully (DR-0076):
 *   'shared'    — handed to the OS sheet
 *   'dismissed' — the sheet opened and the person backed out; NOT a failure,
 *                 so the caller must not flash an error at them
 *   'copied'    — no sheet on this device, the link went to the clipboard
 *   'failed'    — neither path worked; the caller must say so plainly
 */
export async function shareLink(payload, nav = (typeof navigator !== 'undefined' ? navigator : null)) {
  const p = payload || {};
  const url = String(p.url || '');
  const text = String(p.text || '');
  // When the message already carries the link (every lesson share since
  // DR-0698), the link is NOT passed again as `url`: the receiving app would
  // print it twice, and would put its copy after the how-to that must end the
  // message. A payload whose text has no link keeps the old shape.
  const carriesLink = !!url && text.includes(url);
  if (canShare(nav)) {
    try {
      await nav.share(carriesLink ? { title: p.title || '', text } : { title: p.title || '', text, url });
      return 'shared';
    } catch (err) {
      // A cancelled sheet throws AbortError. Treating that as an error is the
      // classic bug: the user deliberately backed out and gets shouted at.
      if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) return 'dismissed';
      // Anything else (a target that refuses the payload, a webview that lies
      // about having share) falls through to the clipboard rather than dead-end.
    }
  }
  // The clipboard gets the whole message when it carries the link, so a pasted
  // share reads exactly like a sent one; otherwise the link alone, as before.
  return (await copyText(carriesLink ? text : (url || text || ''), nav)) ? 'copied' : 'failed';
}
