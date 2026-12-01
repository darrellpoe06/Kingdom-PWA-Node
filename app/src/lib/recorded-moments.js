// =============================================================================
// recorded-moments — a quoted recording carries the moment it was said
// =============================================================================
// Darrell 2026-11-30, over Bishop Gwin's lessons: "We need to have a quality
// standards??!!!!!!!! Why no timestamps?" and "So in the future we have a
// better outcome and way... make sense?"
//
// Then, the same day: "I don't need the timestamps inside the lessons... just
// need the quality of the lessons", and "not multiple paragraphs and pages...
// makes no sense for our readers... unless it's in the technology or business
// courses."
//
// So the moment lives in the lesson's DATA, never on its page. A source that
// quotes a person from a recording MAY name the moment of the quoted lines in
// its title ("quoted lines at 14:20") when the recording's timeline holds it,
// and then its link must open AT that moment: the record never half-says a
// time. Whether the quote is his is checked against the words the archive
// holds, timeline or not (DR-0076); no quote waits on a timeline.
// Pure functions; the gate is recorded-quotes-carry-their-moment.
// =============================================================================

// A YouTube video is a recording by what it is. An archive.org item is a recording only when the
// source says so: the same site holds book scans (Dr. Price's volumes), which carry page, not time.
const YOUTUBE_URL = /^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch|live))/i;
const ARCHIVE_URL = /^https?:\/\/(?:www\.)?archive\.org\/details\//i;
const RECORDING_WORDS = /\b(recording|recorded|broadcast|audio|captions?)\b/i;

/** "at m:ss" / "at h:mm:ss" / "at 120:07" (a long sermon counted in minutes; also "at 14:20, 31:05"). The word "at" keeps a verse reference
 *  ("John 3:16") from passing for a time. */
export const TIME_RE = /\bat (?:\d{1,2}:)?\d{1,3}:[0-5]\d\b/;

/** The link opens at the moment: YouTube ?t= / &t= / &start=; archive.org ?start= or #start/. */
const LINK_AT_TIME = /[?&](?:t|start)=\d+|#start\/\d+/i;

export function isRecordingSource(s) {
  if (!s || typeof s !== 'object') return false;
  const url = String(s.url || '');
  if (YOUTUBE_URL.test(url)) return true;
  if (!ARCHIVE_URL.test(url)) return false;
  return RECORDING_WORDS.test(`${s.title || ''} ${s.publisher || ''}`);
}

/** Seconds from "m:ss" / "h:mm:ss". */
export function toSeconds(t) {
  const p = String(t).split(':').map(Number);
  return p.reduce((acc, n) => acc * 60 + n, 0);
}

/** "754" -> "12:34"; 3725 -> "1:02:05". */
export function toClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

/** The link a reader taps to hear the line: the recording, opened at `sec`. */
export function linkAt(url, sec) {
  const u = String(url);
  const n = Math.max(0, Math.floor(sec));
  if (/archive\.org\/details\//i.test(u)) return `${u.replace(/[?#].*$/, '')}?start=${n}`;
  const base = u.replace(/([?&])t=\d+s?/i, '$1').replace(/[?&]$/, '');
  return `${base}${base.includes('?') ? '&' : '?'}t=${n}`;
}

/** The source puts words in a person's mouth: its claim carries a quoted span (12+ characters).
 *  A recording linked only so the reader can hear the whole message ("hear him") quotes nothing,
 *  and needs no time; the moment it quotes him, it does. */
const QUOTED = /["\u201c][^"\u201c\u201d]{12,}["\u201d]/;
export function quotesFrom(s) {
  return isRecordingSource(s) && QUOTED.test(String((s && s.claim) || ''));
}

/** Every way a lesson's quoted recordings fall short of their own record. [] when sound. */
export function momentProblems(lesson) {
  const out = [];
  for (const s of (lesson && lesson.sources) || []) {
    if (!quotesFrom(s)) continue;
    const name = String(s.title || s.url).slice(0, 80);
    // A named moment is a promise the link must keep; no named moment is no promise.
    if (TIME_RE.test(String(s.title || '')) && !LINK_AT_TIME.test(String(s.url || '')))
      out.push(`${name}: names the moment of the quoted lines, but the link opens at the start (${s.url})`);
  }
  return out;
}

/** A lesson built from a preacher's recorded message quotes him from it: at least one timed recording source. */
export function hearsTheSpeaker(lesson) {
  return ((lesson && lesson.sources) || []).some((s) => isRecordingSource(s) && TIME_RE.test(String(s.title || '')) && LINK_AT_TIME.test(String(s.url || '')));
}

/** The second the first quoted line starts, from a source title ("... quoted lines at 5:25, 7:15"), or null. */
export function firstMoment(title) {
  const m = String(title || '').match(/\bat ((?:\d{1,2}:)?\d{1,3}:[0-5]\d)\b/);
  return m ? toSeconds(m[1]) : null;
}

/** A source that names its moment but links the recording from the start: opened at the first quoted line. Pure. */
export function openedAtItsMoment(s) {
  if (!isRecordingSource(s) || /[?&](?:t|start)=\d+|#start\/\d+/i.test(String(s.url || ''))) return s;
  const at = firstMoment(s.title);
  return at == null ? s : { ...s, url: linkAt(s.url, at) };
}
