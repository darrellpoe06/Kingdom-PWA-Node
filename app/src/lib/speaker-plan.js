// A speaker's own lesson, written or uploaded, becomes slides with its scriptures lined up (DR-2549).
// Darrell 2026-12-30: "for any and everybody that sends us their lesson plan... we can upload it and be ready to go... or for those who
// want to create it inside the Love Corner app." Nothing is added to what the speaker wrote. The rules are plain ones, not a model's.
import { bookMeta, verseCount } from './bible-kjv.js';
import { extractRefs } from './prep-outline.js';
import { unzipEntries } from './tv-time-import-zip.js';
import { documentKind, readDocx } from './document-viewer.js';
import { readPdf } from './books-intake-read.js';
import { backfillTiming } from './presentable.js';

export const MAX_WORDS = 80000;
const POINTS_ON_A_SLIDE = 6;
const LONGEST_POINT = 160;
const NUMBER = /^\s*(?:(\d{1,2})|([IVX]{1,5}))[.)]\s+(\S.*)$/;
const BULLET = /^\s*(?:[-*\u2022\u25CF\u25AA]|[A-Ha-h][.)])\s+(\S.*)$/;
const WHOLE = /\b((?:[1-3]\s)?[A-Z][a-z]+(?:\s(?:of\s)?[A-Z][a-z]+)?)\s(\d{1,3})(?![\d:.]*\d*:|\.\d|\d)/g;

/** Every scripture in the words, in the order they are said. "Psalm 23" with no verse is the whole of it. */
export function scripturesIn(words) {
  const text = String(words || '');
  const found = [];
  for (const line of text.split('\n')) {
    const some = extractRefs(line);
    for (const m of line.matchAll(WHOLE)) {
      const book = bookMeta(m[1]);
      const verses = book ? verseCount(book.name, Number(m[2])) : 0;
      // "Acts 2 people" is not a scripture; only what stands by itself, ends the line, or is followed by a stop is one.
      if (verses && /^\s*($|[.,;)!?\u2013\u2014-])/.test(line.slice(m.index + m[0].length)) && !some.some((r) => r.startsWith(`${book.name} ${m[2]}:`)))
        some.push(`${book.name} ${m[2]}:1-${verses}`);
    }
    found.push(...some);
  }
  return [...new Set(found)];
}

const shout = (t) => t === t.toUpperCase() && /[A-Z]{3}/.test(t);
const onlyRefs = (t) => extractRefs(t).length > 0 && !/[a-z]{4,}\s+[a-z]{3,}/.test(t.replace(/[A-Z][a-z]+/g, ''));
/** A line that opens a part: "# Title", "1. Title", or a short line by itself above the words it is about. */
function opens(line, before, after) {
  const t = line.trim();
  if (/^#{1,3}\s+\S/.test(t)) return t.replace(/^#+\s+/, '');
  if (onlyRefs(t)) return null;
  const n = NUMBER.exec(t);
  if (n && n[3].length <= 120) return n[3].trim();
  if (t.length > 90 || BULLET.test(line) || /[,;]$/.test(t)) return null;
  if (shout(t)) return t;
  return !before.trim() && after.trim() && !/[.:!?]$/.test(t) && t.split(/\s+/).length <= 12 ? t : null;
}
export function partsOf(words) {
  const lines = String(words || '')
    .replace(/\r/g, '')
    .split('\n');
  const parts = [];
  let cur = { title: '', lines: [] };
  lines.forEach((line, i) => {
    const title = line.trim() ? opens(line, lines[i - 1] || '', lines[i + 1] || '') : null;
    if (title) {
      parts.push(cur);
      cur = { title: title.replace(/[\s:]+$/, ''), lines: [] };
    } else cur.lines.push(line);
  });
  parts.push(cur);
  return parts.filter((p) => p.title || p.lines.some((l) => l.trim()));
}
/** A title standing alone at the top is the lesson's own name, not a part with nothing in it. */
export function lessonOf(words) {
  const parts = partsOf(words);
  const alone = parts.length > 1 && parts[0].title && !parts[0].lines.some((l) => l.trim());
  return { theme: alone ? parts[0].title : '', parts: alone ? parts.slice(1) : parts };
}

const sentences = (t) => (t.match(/[^.!?]+[.!?]*["\u201D]?\s*/g) || [t]).map((s) => s.trim()).filter(Boolean);
/** What the room reads of one part: a line to stand on, then short points. The rest stays with the speaker. */
function forTheRoom(lines) {
  const said = lines.map((l) => l.trim()).filter((l) => l && !onlyRefs(l));
  const bullets = said.filter((l) => BULLET.test(l)).map((l) => BULLET.exec(l)[1]);
  const prose = said.filter((l) => !BULLET.test(l));
  const first = prose.length ? sentences(prose.join(' ')) : [];
  const rest = bullets.length ? bullets : first.slice(1);
  return { lead: first[0] || '', points: rest.filter((p) => p.length <= LONGEST_POINT).slice(0, POINTS_ON_A_SLIDE) };
}

/** Slides for the presenter: the title, each part, and at the end every scripture stood on. The speaker's own words are the notes. */
export function planPresentable({ id = 'new', title = '', speaker = '', words = '' } = {}) {
  const { theme, parts } = lessonOf(words);
  const name = title.trim() || theme || 'My lesson';
  const all = scripturesIn(words);
  const scenes = [
    {
      id: 'open',
      indexLabel: 'Opening',
      audience: { title: name, lead: theme.toLowerCase() === name.toLowerCase() ? '' : theme, anchorTheme: speaker.trim() || null },
      notes: [],
    },
  ];
  parts.forEach((p, i) => {
    const refs = scripturesIn([p.title, ...p.lines].join('\n'));
    const { lead, points } = forTheRoom(p.lines);
    scenes.push({
      id: `part-${i + 1}`,
      indexLabel: `Part ${i + 1} of ${parts.length}`,
      audience: { title: p.title || name, lead, points: points.length ? points : null, citedRefs: refs.length ? refs.slice(0, 2) : null, railRefs: refs },
      notes: p.lines.some((l) => l.trim()) ? [{ kind: 'body', heading: 'Your words', body: p.lines.join('\n').trim() }] : [],
    });
  });
  if (all.length) scenes.push({ id: 'plan-recap', indexLabel: 'Closing', audience: { title: 'The Word we stood on', lead: '', refList: all }, notes: [] });
  return { id: `speaker:${id}`, title: name, kicker: 'The Love Corner', targetMin: 30, scenes: backfillTiming(scenes.map((s) => ({ ...s, dateLabel: null }))) };
}

const slideNumber = (n) => Number(/slide(\d+)\.xml$/.exec(n)[1]);
/** The words of a PowerPoint, a slide to a part. */
export async function readPptx(buffer, Parser = typeof DOMParser === 'function' ? DOMParser : null) {
  const files = await unzipEntries(buffer, (n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const slides = Object.keys(files).sort((a, b) => slideNumber(a) - slideNumber(b));
  return slides
    .map((n) => {
      const doc = new Parser().parseFromString(files[n], 'application/xml');
      const lines = [...doc.getElementsByTagNameNS('*', 'p')]
        .map((p) =>
          [...p.getElementsByTagNameNS('*', 't')]
            .map((t) => t.textContent)
            .join('')
            .trim()
        )
        .filter(Boolean);
      return lines.length ? [`# ${lines[0]}`, ...lines.slice(1).map((l) => (extractRefs(l).length ? l : `- ${l}`))].join('\n') : '';
    })
    .filter(Boolean)
    .join('\n\n');
}

/** A lesson plan somebody was sent or wrote elsewhere → its words. Never a guess: a file with no words in it says so. */
export async function readPlanFile(file, { docx = readDocx, pdf = readPdf, pptx = readPptx } = {}) {
  const kind = /\.pptx$/i.test(file.name || '')
    ? 'pptx'
    : /\.(txt|md)$/i.test(file.name || '')
      ? 'text'
      : documentKind({ contentType: file.type || '', name: file.name || '' });
  try {
    let words = '';
    if (kind === 'pptx') words = await pptx(await file.arrayBuffer());
    else if (kind === 'docx')
      words = (await docx(await file.arrayBuffer())).map((b) => (b.kind === 'h' && b.text.trim() ? `# ${b.text.trim()}` : b.text)).join('\n');
    else if (kind === 'pdf') words = (await pdf(file)).text;
    else if (kind === 'text') words = await file.text();
    else return { ok: false, reason: 'The app reads Word (.docx), PowerPoint (.pptx), PDF and plain text. Save it as one of those, or paste the words in.' };
    if (!words.trim()) return { ok: false, reason: 'No words were found in that file. Paste them in instead.' };
    if (words.length > MAX_WORDS) return { ok: false, reason: 'That file is too long for one lesson. Paste in the part you will teach.' };
    return {
      ok: true,
      words: words.trim(),
      title:
        lessonOf(words).theme ||
        (file.name || '')
          .replace(/\.[a-z]+$/i, '')
          .replace(/[_-]+/g, ' ')
          .trim(),
    };
  } catch {
    return { ok: false, reason: 'That file did not open. Paste the words in instead.' };
  }
}

const HELD = 'poetech.speaker-plan.held';
/** What is being written, held on this phone until it is kept, so signing in or a closed tab loses nothing. */
export const heldPlan = (store = window.localStorage) => {
  try {
    const p = JSON.parse(store.getItem(HELD) || 'null');
    return p && typeof p.words === 'string' ? p : null;
  } catch {
    return null;
  }
};
export const holdPlan = (plan, store = window.localStorage) => {
  try {
    if (plan) store.setItem(HELD, JSON.stringify(plan));
    else store.removeItem(HELD);
  } catch {
    /* a private window keeps it until it is closed */
  }
};
const ASKED = 'poetech.speaker-link';
export const speakerLink = (origin = window.location.origin) => `${origin}/lovecorner/app/?view=church&sub=pulpit&speak=1`;
/** Opened from a speaker's link: remembered through signing in, let go of once they have a lesson kept. */
export function cameToSpeak(href = window.location.href, store = window.localStorage) {
  try {
    if (new URL(href).searchParams.get('speak') === '1') store.setItem(ASKED, '1');
    return store.getItem(ASKED) === '1';
  } catch {
    return /[?&]speak=1/.test(href);
  }
}
export const doneComing = (store = window.localStorage) => {
  try {
    store.removeItem(ASKED);
  } catch {
    /* nothing kept */
  }
};
