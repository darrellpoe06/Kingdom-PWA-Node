// A speaker's own lesson, written or uploaded, becomes slides with its scriptures lined up (DR-2549).
// Darrell 2026-12-30: "for any and everybody that sends us their lesson plan... we can upload it and be ready to go... or for those who
// want to create it inside the Love Corner app." Nothing is added to what the speaker wrote. The rules are plain ones, not a model's.
import { bookMeta, verseCount } from './bible-kjv.js';
import { extractRefs } from './prep-outline.js';
import { unzipEntries } from './tv-time-import-zip.js';
import { documentKind, loadPdfjs, readDocx } from './document-viewer.js';
import { ocrRoute, readPdf } from './books-intake-read.js';
import { bridgeToken } from './nas-photos.js';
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
const onlyRefs = (t) => t.length <= 120 && extractRefs(t).length > 0 && !/[a-z]{4,}\s+[a-z]{3,}/.test(t.replace(/[A-Z][a-z]+/g, ''));
/** A line that opens a part: "# Title", "1. Title", or a short line by itself above the words it is about. */
function opens(line, before, after) {
  const t = line.trim();
  if (/^#{1,3}\s+\S/.test(t)) return t.replace(/^#+\s+/, '');
  if (onlyRefs(t)) return null;
  const n = NUMBER.exec(t);
  if (n && n[3].length <= 120) return n[3].trim();
  if (t.length > 90 || BULLET.test(line) || /[,;]$/.test(t)) return null;
  if (shout(t)) return t;
  const many = t.split(/\s+/).length;
  if (!after.trim() || many > 12) return null;
  if (!before.trim() && !/[.:!?]$/.test(t)) return t;
  // A Word file often has no empty lines: "Why Was It Created?" under a finished sentence is the next heading.
  return titled(t) && /[.!?)"\u201D]$/.test(before.trim()) && after.trim().length > t.length ? t : null;
}
const SMALL = /^(?:a|an|and|as|at|but|by|for|from|in|is|it|of|on|or|the|to|vs|with)$/i;
/** Written the way a title is: a capital on every word that carries it. */
function titled(t) {
  const w = t
    .replace(/\([^)]*\)/g, '')
    .split(/\s+/)
    .filter((x) => /^[A-Za-z]/.test(x) && !SMALL.test(x));
  return w.length >= 2 && !/[.,;]$/.test(t) && w.every((x) => /^[A-Z]/.test(x));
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
  const has = (p) => p.lines.some((l) => l.trim());
  // A heading with nothing under it but another heading: the first names the slide, and the second is what it says.
  const out = [];
  for (const p of parts.filter((x) => x.title || has(x))) {
    const last = out.at(-1);
    if (out.length > 1 && last.title && p.title && !has(last)) last.lines = [p.title, '', ...p.lines];
    else out.push(p);
  }
  return out;
}
/** A title standing alone at the top is the lesson's own name, not a part with nothing in it. */
export function lessonOf(words) {
  const parts = partsOf(words);
  const alone = parts.length > 1 && parts[0].title && !parts[0].lines.some((l) => l.trim());
  return { theme: alone ? parts[0].title : '', parts: alone ? parts.slice(1) : parts };
}

const sentences = (t) => (t.match(/[^.!?]+[.!?]*["\u201D]?\s*/g) || [t]).map((s) => s.trim()).filter(Boolean);
const PICTURE = /^\s*\[picture (\d{1,2})(?::\s*(.*?))?\]\s*$/i;
const FILM = /^\s*\[(?:video|sound) (\d{1,2})(?::\s*(.*?))?\]\s*$/i;
const THING = (l) => PICTURE.test(l) || FILM.test(l);
/** The line that stands for a picture in the words. Moving the line moves the picture. */
export const pictureLine = (n, says = '') => `[Picture ${n}${says ? `: ${says}` : ''}]`;
/** The line that stands for a video or a sound, and how it plays. */
export const filmLine = (n, { sound = false, loop = false, silent = false, behind = false } = {}) => {
  const how = behind ? ['behind the words'] : [loop && 'over and over', silent && 'no sound'].filter(Boolean);
  return `[${sound ? 'Sound' : 'Video'} ${n}${how.length ? `: ${how.join(', ')}` : ''}]`;
};
export const filmsIn = (words) =>
  String(words || '')
    .split('\n')
    .map((l) => FILM.exec(l))
    .filter(Boolean)
    .map((m) => ({ n: Number(m[1]), loop: /over and over/i.test(m[2] || ''), silent: /no sound/i.test(m[2] || ''), behind: /behind/i.test(m[2] || '') }));
/** The same words with how one of them plays changed. */
export const playsLike = (words, n, sound, how) =>
  words
    .split('\n')
    .map((l) => (Number((FILM.exec(l) || [])[1]) === n ? filmLine(n, { sound, ...how }) : l))
    .join('\n');
/** The words with one of them gone, and the ones after it moved up by one. */
export const withoutFilm = (words, n) =>
  words
    .split('\n')
    .filter((l) => Number((FILM.exec(l) || [])[1]) !== n)
    .map((l) => (Number((FILM.exec(l) || [])[1]) > n ? l.replace(/\d+/, (d) => d - 1) : l))
    .join('\n');
const MANY = 5; // sentences on one slide, when every word is shown

const inGroups = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));
/** A line that goes on from the one before it is one with it; a line that stands by itself is not run into the next. */
const together = (lines) =>
  lines.reduce((out, l) => {
    if (out.length && /^[a-z(]/.test(l) && !/[.!?:]$/.test(out.at(-1))) out.push(`${out.pop()} ${l}`);
    else out.push(l);
    return out;
  }, []);
/** The blank-line paragraphs of some lines, and a paragraph that never stops, cut every few sentences. */
function thoughts(lines) {
  const out = [[]];
  for (const l of lines)
    if (!l.trim()) out.push([]);
    else if (!onlyRefs(l.trim())) out[out.length - 1].push(l.trim());
  return out.filter((p) => p.length).flatMap((p) => inGroups(together(p).flatMap(sentences), MANY));
}

/**
 * What the room reads of one part, as one slide or as many as it takes (DR-2660). Every point is shown, however many there are. Long
 * writing becomes a slide to a thought, and `kept` counts the sentences that stay on the speaker's own screen, so the page can say so.
 * With `every`, the room is shown every word.
 */
function forTheRoom(lines, every = false) {
  const said = lines.filter((l) => !THING(l));
  const bullets = said.filter((l) => BULLET.test(l)).map((l) => BULLET.exec(l)[1].trim());
  const ideas = thoughts(said.filter((l) => !BULLET.test(l)));
  const all = ideas.flat();
  const slides = [];
  let kept = 0;
  if (every) {
    for (const t of ideas) slides.push({ lead: t[0], points: t.slice(1), says: t.join(' ') });
    for (const g of inGroups(bullets, POINTS_ON_A_SLIDE)) slides.push({ lead: '', points: g, says: g.join('\n') });
    if (ideas.length === 1 && bullets.length && ideas[0].length === 1)
      slides.splice(0, 2, { ...slides[1], lead: ideas[0][0], says: `${ideas[0][0]}\n${slides[1].says}` });
  } else if (bullets.length) {
    inGroups(bullets, POINTS_ON_A_SLIDE).forEach((g, i) => slides.push({ lead: i ? '' : all[0] || '', points: g, says: g.join('\n') }));
    kept = Math.max(0, all.length - 1);
  } else if (all.length <= POINTS_ON_A_SLIDE + 1) {
    const rest = all.slice(1);
    const short = rest.filter((p) => p.length <= LONGEST_POINT);
    if (all.length) slides.push({ lead: all[0], points: short, says: all.join(' ') });
    kept = rest.length - short.length;
  } else {
    for (const t of ideas) slides.push({ lead: t[0], points: [], says: t.join(' ') });
    kept = all.length - ideas.length;
  }
  return { slides: slides.length ? slides : [{ lead: '', points: [], says: '' }], kept };
}

/** Slides for the presenter: the title, each part, and at the end every scripture stood on. The speaker's own words are the notes. */
export function planPresentable({ id = 'new', title = '', speaker = '', words = '', pictures = [], films = [], every = false } = {}) {
  const { theme, parts } = lessonOf(words);
  const name = title.trim() || theme || 'My lesson';
  const all = scripturesIn(words);
  let kept = 0;
  let shown = 0;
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
    const room = forTheRoom(p.lines, every);
    kept += room.kept;
    const brought = p.lines
      .map((l) => PICTURE.exec(l))
      .filter((m) => m && pictures[m[1] - 1])
      .map((m) => ({ src: pictures[m[1] - 1], says: m[2] || '' }));
    shown += brought.length;
    const own = p.lines
      .filter((l) => !THING(l))
      .join('\n')
      .trim();
    const play = filmsIn(p.lines.join('\n')).filter((f) => films[f.n - 1]);
    shown += play.length;
    const filmOf = (f) => ({ ...films[f.n - 1], loop: f.loop, silent: f.silent, behind: f.behind });
    const along = play.find((f) => f.behind || films[f.n - 1].sound); // it plays with the words, and not on a slide of its own
    const oneSlide = brought.length === 1 && room.slides.length === 1;
    const slides = [
      ...room.slides.filter((s) => s.lead || s.points.length || !(brought.length || play.some((f) => f !== along))),
      ...(oneSlide ? [] : brought.map((b) => ({ lead: b.says, points: [], says: b.says, picture: b.src }))),
      ...play.filter((f) => f !== along).map((f) => ({ lead: '', points: [], says: '', film: filmOf(f) })),
    ];
    if (oneSlide) {
      if (slides.length) slides[0] = { ...slides[0], picture: brought[0].src };
      else slides.push({ lead: brought[0].says, points: [], says: brought[0].says, picture: brought[0].src });
    }
    if (along) slides.forEach((s, k) => !s.film && (along.behind || k === 0) && (s.film = filmOf(along)));
    slides.forEach((s, k) => {
      const mine = slides.length === 1 ? refs : scripturesIn(s.says);
      const late = k === slides.length - 1 && slides.length > 1 ? refs.filter((r) => !slides.some((x) => scripturesIn(x.says).includes(r))) : [];
      const here = [...mine, ...late];
      const notes = k === 0 ? own : s.says;
      scenes.push({
        id: k ? `part-${i + 1}-${k + 1}` : `part-${i + 1}`,
        indexLabel: `Part ${i + 1} of ${parts.length}${slides.length > 1 ? `, slide ${k + 1} of ${slides.length}` : ''}`,
        audience: {
          title: p.title || name,
          lead: s.lead,
          points: s.points.length ? s.points : null,
          citedRefs: here.length ? here.slice(0, 2) : null,
          railRefs: here,
          ...(s.picture ? { picture: s.picture } : {}),
          ...(s.film ? { film: s.film } : {}),
          ...(s.picture && !own && /^(page|slide) \d+$/i.test(p.title) ? { bare: true } : {}), // their own page, and nothing of ours around it
        },
        notes: notes ? [{ kind: 'body', heading: 'Your words', body: notes }] : [],
      });
    });
  });
  if (all.length) scenes.push({ id: 'plan-recap', indexLabel: 'Closing', audience: { title: 'The Word we stood on', lead: '', refList: all }, notes: [] });
  return {
    id: `speaker:${id}`,
    title: name,
    kicker: 'The Love Corner',
    targetMin: 30,
    kept, // sentences the room is not shown
    shown, // pictures and videos the room is shown
    scenes: backfillTiming(scenes.map((s) => ({ ...s, dateLabel: null }))),
  };
}

/** A picture made ready for the screen: no wider than a wall needs, and small enough to keep. '' when this device cannot open it. */
export async function forTheScreen(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    if (bmp.width < 48 || bmp.height < 48) return ''; // a dot or a line from a template, not a picture
    let wide = Math.min(1600, bmp.width);
    for (let tries = 0; tries < 5; tries += 1) {
      const c = document.createElement('canvas');
      c.width = Math.round(wide);
      c.height = Math.round((bmp.height * wide) / bmp.width);
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(bmp, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.84);
      if (url.length <= PICTURE_CHARS) return url;
      wide *= 0.75;
    }
  } catch {
    /* an old kind of drawing a browser does not open */
  }
  return '';
}
export const PICTURE_CHARS = 400000;
export const MOST_PICTURES = 30;
const KIND = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', svg: 'image/svg+xml' };
/** The pictures a Word or PowerPoint file holds, by the name each page calls them: { [page]: { [rId]: blob } }. */
async function picturesIn(buffer, rels, folder) {
  const maps = await unzipEntries(buffer, (n) => rels.test(n));
  const want = new Map();
  for (const [name, xml] of Object.entries(maps))
    for (const m of xml.matchAll(/<Relationship\b[^>]*>/g)) {
      const id = /\bId="([^"]+)"/.exec(m[0])?.[1];
      const to = /\bTarget="([^"]+)"/.exec(m[0])?.[1] || '';
      if (id && /\/image"/.test(m[0]) && !/TargetMode="External"/.test(m[0]))
        want.set(`${name}|${id}`, `${folder}/${to.replace(/^(\.\.\/|\/(?:ppt|word)\/)/, '')}`);
    }
  const names = new Set(want.values());
  const files = names.size ? await unzipEntries(buffer, names, { raw: true }) : {};
  return (page, id) => {
    const at = want.get(`${page}|${id}`);
    const type = KIND[(/\.([a-z]+)$/i.exec(at || '') || [])[1]?.toLowerCase()];
    return at ? { blob: type && files[at] ? new Blob([files[at]], { type }) : null } : null;
  };
}
/** Keeps each picture once, in order, and gives back the line that stands for it. */
function gathering(ready) {
  const got = [];
  let missed = 0;
  return {
    got,
    missed: () => missed,
    async add(found) {
      if (!found) return '';
      const url = found.blob && got.length < MOST_PICTURES ? await ready(found.blob) : '';
      if (!url) {
        if (!found.blob || got.length >= MOST_PICTURES) missed += 1;
        return '';
      }
      got.push(url);
      return pictureLine(got.length);
    },
  };
}
const blips = (node) => [...node.getElementsByTagNameNS('*', 'blip')].map((b) => [...b.attributes].find((a) => a.localName === 'embed')?.value).filter(Boolean);

const slideNumber = (n) => Number(/slide(\d+)\.xml$/.exec(n)[1]);
/** The words and pictures of a PowerPoint, a slide to a part. */
export async function readPptx(buffer, Parser = typeof DOMParser === 'function' ? DOMParser : null, ready = forTheScreen) {
  const files = await unzipEntries(buffer, (n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const find = await picturesIn(buffer, /^ppt\/slides\/_rels\/slide\d+\.xml\.rels$/, 'ppt');
  const pics = gathering(ready);
  const parts = [];
  for (const n of Object.keys(files).sort((a, b) => slideNumber(a) - slideNumber(b))) {
    const doc = new Parser().parseFromString(files[n], 'application/xml');
    const lines = [...doc.getElementsByTagNameNS('*', 'p')]
      .map((p) =>
        [...p.getElementsByTagNameNS('*', 't')]
          .map((t) => t.textContent)
          .join('')
          .trim()
      )
      .filter(Boolean);
    const shows = [];
    for (const id of new Set(blips(doc))) shows.push(await pics.add(find(n.replace('slides/', 'slides/_rels/') + '.rels', id)));
    const said = lines.length
      ? [`# ${lines[0]}`, ...lines.slice(1).map((l) => (extractRefs(l).length ? l : `- ${l}`))]
      : shows.some(Boolean)
        ? [`# Slide ${slideNumber(n)}`]
        : [];
    parts.push([...said, ...shows.filter(Boolean)].join('\n'));
  }
  return { words: parts.filter(Boolean).join('\n\n'), pictures: pics.got, missed: pics.missed() };
}

/** The words and pictures of a Word file, with its headings. */
export async function readDocxPlan(buffer, { docx = readDocx, Parser = typeof DOMParser === 'function' ? DOMParser : null, ready = forTheScreen } = {}) {
  const words = (await docx(buffer)).map((b) => (b.kind === 'h' && b.text.trim() ? `# ${b.text.trim()}` : b.text));
  const pics = gathering(ready);
  const xml = (await unzipEntries(buffer, new Set(['word/document.xml'])))['word/document.xml'];
  if (xml && Parser) {
    const find = await picturesIn(buffer, /^word\/_rels\/document\.xml\.rels$/, 'word');
    const doc = new Parser().parseFromString(xml, 'application/xml');
    let after = 0; // the next line of words to look from, so a picture follows the words it stood under
    for (const p of doc.getElementsByTagNameNS('*', 'p')) {
      const t = [...p.getElementsByTagNameNS('*', 't')]
        .map((x) => x.textContent)
        .join('')
        .trim();
      const at = t ? words.findIndex((w, i) => i >= after && w.replace(/^# /, '').trim() === t) : -1;
      if (at >= 0) after = at + 1;
      for (const id of blips(p)) {
        const line = await pics.add(find('word/_rels/document.xml.rels', id));
        if (line) words.splice(after++, 0, line);
      }
    }
  }
  return { words: words.join('\n'), pictures: pics.got, missed: pics.missed() };
}

/** A lesson plan somebody was sent or wrote elsewhere → its words. Never a guess: a file with no words in it says so. */
export async function readPlanFile(
  file,
  { docx = readDocxPlan, pdf = readPdf, pptx = readPptx, photo = ocrRoute, ready = forTheScreen, token = bridgeToken } = {}
) {
  const name = file.name || '';
  const kind = /\.pptx$/i.test(name)
    ? 'pptx'
    : /\.(txt|md)$/i.test(name)
      ? 'text'
      : /^image\//.test(file.type || '') || /\.(jpe?g|png|webp|heic)$/i.test(name)
        ? 'photo'
        : documentKind({ contentType: file.type || '', name });
  const older = /\.(doc|ppt)$/i.exec(name);
  if (older) {
    const what = older[1].toLowerCase() === 'doc' ? ['Word', '.docx'] : ['PowerPoint', '.pptx'];
    return {
      ok: false,
      reason: `That is the older kind of ${what[0]} file. Open it, tap Save As, choose ${what[1]} or PDF, and upload that. Or paste the words in.`,
    };
  }
  try {
    let got = { words: '' };
    let note = '';
    let pages = null;
    if (kind === 'pptx') got = await pptx(await file.arrayBuffer());
    else if (kind === 'docx') got = await docx(await file.arrayBuffer());
    else if (kind === 'pdf') {
      const r = await pdf(file, { maxPages: 80 });
      got = { words: r.text };
      pages = (most) => pdfPages(file, Math.min(most, MOST_PICTURES));
      if (r.truncated) note = `Only the first 80 of its ${r.pages} pages were read.`;
    } else if (kind === 'text') got = { words: await file.text() };
    else if (kind === 'photo') {
      const r = await photo(file, { token: token() || null, name });
      if (r.ok && r.text.trim()) {
        got = { words: r.text };
        note = 'The words were read from a photo. Check them against the page.';
      } else {
        const url = await ready(file);
        if (!url) return { ok: false, reason: 'No words could be read from that photo. Take it again in good light, or paste the words in.' };
        return { ok: true, words: pictureLine(1), pictures: [url], title: '', note: 'No words were found in it, so it was added as a picture.' };
      }
    } else
      return {
        ok: false,
        reason: `${name || 'That file'} has nothing in it the app can show. It takes Word, PowerPoint, PDF, plain text, pictures, videos and sound. Save it as one of those, or paste the words in.`,
      };
    const words = got.words || '';
    const pictures = got.pictures || [];
    if (got.missed)
      note = `${got.missed === 1 ? 'One picture' : `${got.missed} pictures`} could not be brought in. Add ${got.missed === 1 ? 'it' : 'them'} with “Add a picture”.`;
    if (!words.trim()) return { ok: false, reason: 'No words were found in that file. Paste them in instead.' };
    if (words.length > MAX_WORDS) return { ok: false, reason: 'That file is too long for one lesson. Paste in the part you will teach.' };
    return {
      ok: true,
      words: words.trim(),
      title:
        lessonOf(words).theme ||
        (kind === 'photo' ? '' : name)
          .replace(/\.[a-z]+$/i, '')
          .replace(/[_-]+/g, ' ')
          .trim(),
      ...(pictures.length ? { pictures } : {}),
      ...(note ? { note } : {}),
      ...(pages ? { pages } : {}),
    };
  } catch {
    return { ok: false, reason: 'That file did not open. Paste the words in instead.' };
  }
}
/** Each page of a PDF just as it was made, for a speaker who wants their own look. */
async function pdfPages(file, most) {
  try {
    const lib = await loadPdfjs();
    const pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
    const out = [];
    for (let i = 1; i <= Math.min(pdf.numPages, most); i += 1) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: Math.min(3, 1600 / page.getViewport({ scale: 1 }).width) });
      const c = document.createElement('canvas');
      c.width = viewport.width;
      c.height = viewport.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport }).promise;
      const url = await forTheScreen(await new Promise((r) => c.toBlob(r, 'image/png')));
      if (url) out.push(url);
    }
    return out;
  } catch {
    return [];
  }
}

/** What was just read, set under what is already there, with its pictures numbered after the ones already there. */
export function addTo(plan, got) {
  const have = plan.pictures || [];
  const words = got.pictures?.length ? got.words.replace(/^(\s*\[picture )(\d{1,2})/gim, (_, a, n) => `${a}${Number(n) + have.length}`) : got.words;
  return {
    ...plan,
    title: plan.title || got.title || '',
    words: plan.words.trim() ? `${plan.words.trim()}\n\n${words}` : words,
    pictures: [...have, ...(got.pictures || [])].slice(0, MOST_PICTURES),
  };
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
    // Pictures can be more than a phone holds this way: the words are never lost for them.
    try {
      if (plan) store.setItem(HELD, JSON.stringify({ ...plan, pictures: [] }));
    } catch {
      /* a private window keeps it until it is closed */
    }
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
