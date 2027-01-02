// The people a lesson came from: what they said that matters, the inside detail, the Word
// around it, how their trade runs, and where they meet or go against someone we heard before
// (DR-2341). Darrell, 2026-12-24: "Let them say what they're saying and then just literally
// explain it with the word." One record to a lesson, written beside it by the lesson builder
// (infra/nas-lesson-builder/lesson_people.py), so redoing it never touches the lesson's text.
import { lessonQuery } from './lesson-links.js';
import { makerName } from './lesson-sources.js';
import { sayOnce, saysAgain } from './say-once.js';

const FOUND = import.meta.env ? import.meta.glob('./lesson-people/*.json', { eager: true, import: 'default' }) : {};
/** The one who made the video is named, not called "The speaker" (DR-2596): only where one maker and one unnamed speaker are on the record. */
export function withTheirNames(r) {
  const nameless = r.people.filter((p) => /^the speaker$/i.test(p.name));
  const makers = [...new Set((r.sources || []).map((s) => makerName(s.maker)).filter(Boolean))];
  if (r.people.length !== 1 || nameless.length !== 1 || makers.length !== 1) return r;
  const say = (v) =>
    typeof v === 'string'
      ? v.replace(/\b[Tt]he speaker\b/g, makers[0])
      : Array.isArray(v)
        ? v.map(say)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'words' || k === 'link' || k === 'url' ? x : say(x)]))
          : v;
  return { ...say({ ...r, sources: undefined, lesson: undefined }), sources: r.sources, lesson: r.lesson };
}
const KEPT = new Map(Object.values(FOUND).map((r) => [r.lesson, withTheirNames(r)]));

export const peopleOf = (lesson) => (lesson && KEPT.get(lesson.id)) || null;
export const allPeople = () => [...KEPT.values()];

/** "Lesson 612", from its id. */
export const lessonName = (id) => {
  const m = /^(ll|sov)(\d+)-/.exec(String(id || ''));
  return m ? `${m[1] === 'll' ? 'Lesson' : 'Sovereign A.I. week'} ${Number(m[2])}` : 'an earlier lesson';
};
export const lessonLink = (id) => lessonQuery({ courseKey: String(id).startsWith('sov') ? 'sovereign-ai' : 'living-lessons', lessonId: id });

// The courses that let the people of the living lessons speak in them.
const COURSES = { mat: ['mathematics', 'Mathematics'], dev: ['development', 'Development'] };
const courseOf = (id) => COURSES[(/^([a-z]+)\d/.exec(String(id || '')) || [])[1]] || null;
/**
 * WHERE SOMEBODY'S OWN WORK IS TAUGHT (DR-2450). A person tells in a living lesson how they use mathematics, or how they
 * build; a course lesson lets them say it there. This is the way across, from either side: a course lesson leads to the
 * living lesson each person spoke in, and a living lesson leads to the course lessons that heard its people.
 */
export function heardAcross(id, records = allPeople()) {
  const own = records.find((r) => r.lesson === id);
  const from = own ? [...new Set(own.people.map((p) => p.from).filter(Boolean))] : [];
  const to = records
    .filter((r) => courseOf(r.lesson) && r.people.some((p) => p.from === id))
    .map((r) => ({ id: r.lesson, course: courseOf(r.lesson), n: Number(/\d+/.exec(r.lesson)[0]) }))
    .sort((a, b) => a.course[1].localeCompare(b.course[1]) || a.n - b.n);
  return {
    from: from.map((l) => ({ id: l, label: lessonName(l), who: own.people.filter((p) => p.from === l).map((p) => p.name), href: lessonLink(l) })),
    to: to.map((t) => ({ id: t.id, label: `${t.course[1]}, Lesson ${t.n}`, href: lessonQuery({ courseKey: t.course[0], lessonId: t.id }) })),
  };
}

const stop = (t) => (/[.!?”’"]$/.test(t) ? t : `${t}.`);
const caps = (t) =>
  String(t || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[^A-Z ,':-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
/** What they said, in our telling, then a few of their own words. */
export const saidOf = (s, who = '') =>
  [
    s.point && !(s.detail && saysAgain(s.point, s.detail)) && stop(s.point),
    s.detail && stop(s.detail),
    s.words && `In ${who && !/^the speaker$/i.test(who) ? `${who}’s` : 'their'} own words: ‘${s.words.replace(/[.]$/, '')}.’`,
  ]
    .filter(Boolean)
    .join(' ');
export const HOW = { 'adds to': 'This adds to', 'agrees with': 'This agrees with', 'goes against': 'This goes against' };

// WHAT THE RECORD SHOWS (DR-2346), told after the person and before the Word, which settles it.
export const STANDS = {
  'bears it out': 'The record bears this out.',
  'adds to it': 'The record adds to this.',
  'tells it differently': 'The record tells it differently.',
};
const sources = (r) => [...new Set((r.from || []).map((f) => f.title))].join('; ');
/**
 * Is there a record to show? Only one a person has read against the point and marked `checked` (DR-2596). Measured 2026-12-31: of 42 the
 * machine had written, 23 said the point back and called that the record, and one leaned on a shop's page for a shirt. A claim that
 * something is borne out is never shown on a machine's word alone (DR-0076).
 */
export const stoodOn = (s) => Boolean(s.real && s.real.known && s.real.checked);
export const recordOf = (s) =>
  stoodOn(s)
    ? `${STANDS[s.real.stands]} ${stop(s.real.known)}${s.real.settled ? '' : ' This is one source so far, so it is not settled.'} From: ${stop(sources(s.real))}`
    : '';
/** How many points we looked for and have not found. Said once, and as ours. */
export const notFoundIn = (r) => said(r).filter(({ s }) => s.real && !stoodOn(s)).length;
export const notFoundSays = (n) =>
  n
    ? `We looked for a second source on ${n === 1 ? 'one of these points' : `${n} of these points`} and have not found one we can stand on yet. That is our search, not a mark against the person: they told what they have lived.`
    : '';
/** The signs, the steps, and the choice, before someone walks into it. */
export function beforeText(b, level) {
  if (!b) return '';
  if (level === 'child') return `BEFORE YOU GO IN. ${stop(b.young)} ${(String(b.word).match(VERSE) || [''])[0]}`.trim();
  return [
    `BEFORE YOU WALK IN. ${level === 'youth' ? `${stop(b.young)} ` : ''}Signs to look for: ${b.signs.map(stop).join(' ')}`,
    `What to do: ${b.do.map(stop).join(' ')}`,
    `The choice you will face: ${b.choice}`,
    b.word,
  ].join('\n\n');
}
/**
 * Every voice we have heard, and what checking showed: counts only, never a grade (DR-2346).
 * What we could not find is its own count and is never held against anyone.
 */
export function voices(records = allPeople()) {
  const by = new Map();
  for (const r of records) {
    const maker = ((r.sources || []).find((s) => s.maker) || {}).maker || '';
    for (const { s, p } of said(r)) {
      const key = `${p.name}|${maker}`;
      const v = by.get(key) || { name: p.name, maker, lessons: new Set(), points: 0, borneOut: 0, differently: 0, looking: 0 };
      v.lessons.add(r.lesson);
      v.points += 1;
      if (stoodOn(s) && s.real.settled) v[s.real.stands === 'tells it differently' ? 'differently' : 'borneOut'] += 1;
      else if (s.real) v.looking += 1;
      by.set(key, v);
    }
  }
  return [...by.values()].map((v) => ({ ...v, lessons: v.lessons.size })).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
}

const VERSE = /"[^"]+"\s*\([^)]+\d+:\d+[^)]*\)/;
const words = (t) =>
  String(t || '')
    .split(/\s+/)
    .filter(Boolean).length;
const said = (r) => r.people.flatMap((p) => p.said.map((s, i) => ({ s, p, first: i === 0 })));

// NOT TOO LONG FOR THE AGE (Darrell, 2026-12-24: "we don't want to be too long for the age of
// the person etc... we may need parts"). `room` is the most words one sitting holds with the
// lesson in it, `points` the most the people add to that sitting, `part` the size of each part after.
export const SITTING = Object.freeze({
  child: { room: 2000, points: 2, part: 450 },
  youth: { room: 2600, points: 3, part: 700 },
  teen: { room: 3000, points: 3, part: 900 },
  adult: { room: 3500, points: 4, part: 1200 },
  senior: { room: 3500, points: 4, part: 1200 },
});
// ALL OF IT, OR IN PARTS: the listener's own choice, kept on this device (Darrell, 2026-12-24:
// "Give me all of it now. I like to listen to something for an hour or two... most people don't").
const LENGTH_KEY = 'poe-lesson-length';
export const wantsAll = () => {
  try {
    return window.localStorage.getItem(LENGTH_KEY) === 'all';
  } catch {
    return false;
  }
};
export const keepLength = (all) => {
  try {
    window.localStorage.setItem(LENGTH_KEY, all ? 'all' : 'parts');
  } catch {
    /* kept for this visit only */
  }
};
const sitting = (level) => SITTING[level] || SITTING.adult;

/** One point as this age reads it: a child hears a child's words and one verse. '' when it is not for them. */
function tell(s, level, who) {
  if (level === 'child') return s.young ? [s.young, (String(s.word).match(VERSE) || [''])[0]].filter(Boolean).join(' ') : '';
  return (
    [level === 'youth' && s.young ? stop(s.young) : '', saidOf(s, who)].filter(Boolean)[0] +
    (recordOf(s) ? `\n\n${recordOf(s)}` : '') +
    (s.word ? `\n\n${s.word}` : '')
  );
}
const named = (p, level) =>
  `${caps(p.name) || 'THE SPEAKER'}. ${p.who && level !== 'child' ? `${stop(p.who[0].toUpperCase() + p.who.slice(1))} ` : ''}${p.from && level !== 'child' ? `Heard in ${lessonName(p.from)}. ` : ''}`;

/** { here: the text for this sitting, parts: [the texts after it] }. Every point is in one of them. */
export function peopleByAge(lesson, level = 'adult', chosen = wantsAll()) {
  const r = peopleOf(lesson);
  if (!r) return { here: '', parts: [], now: [] };
  const all = chosen || lesson.whole === true; // one lesson he asked to be kept whole (DR-2675); every other keeps the choice
  const size = all ? { room: Infinity, points: Infinity, part: Infinity } : sitting(level);
  const points = said(r)
    .map((x, at) => ({ ...x, at, text: tell(x.s, level, x.p.name).replace(/\[\[([^\]]+)\]+/g, '($1)') }))
    .filter((x) => x.text);
  const own = level === 'adult' ? lesson.lesson : (lesson.levels && lesson.levels[level]) || lesson.lesson;
  let left = Math.max(0, size.room - words(own));
  const now = new Set();
  for (const x of [...points].sort((a, b) => (b.s.weight || 2) - (a.s.weight || 2) || a.at - b.at)) {
    if (now.size >= size.points || (now.size && words(x.text) > left)) continue;
    now.add(x.at);
    left -= words(x.text);
  }
  // A thing is said once. A sentence that only says again what this sitting, or the lesson itself, has said is left out (DR-2596).
  const print = (list) => {
    let who = null;
    const asWritten = list.map((x) => x.text);
    const texts = level === 'child' ? asWritten : sayOnce(asWritten, own); // a child's words are few, and each is kept
    return list
      .map((x, i) => {
        if (!texts[i]) return '';
        const lead = x.p === who ? '' : named(x.p, level);
        who = x.p;
        return lead + texts[i];
      })
      .filter(Boolean);
  };
  const here = print(points.filter((x) => now.has(x.at)));
  // What comes after, in blocks that are never cut, packed into parts this age can finish.
  const later = points.filter((x) => !now.has(x.at)).map((x) => ({ x, n: words(x.text) }));
  if (level === 'child' && r.before) later.push({ t: beforeText(r.before, level), n: words(beforeText(r.before, level)) });
  if (level !== 'child') {
    if (r.works) {
      const w = r.works;
      const t = [
        `HOW IT WORKS: ${caps(w.subject)}. ${w.how}`,
        w.crooked && `Where it goes crooked. ${w.crooked}`,
        w.straight && `Doing it right. ${w.straight}`,
        w.word,
      ]
        .filter(Boolean)
        .join('\n\n');
      later.push({ t, n: words(t) });
    }
    if (r.before) later.push({ t: beforeText(r.before, level), n: words(beforeText(r.before, level)) });
    if (notFoundIn(r)) later.push({ t: notFoundSays(notFoundIn(r)), n: words(notFoundSays(notFoundIn(r))) });
    (r.meets || []).forEach((m, i) => {
      const t = `${i === 0 ? 'WHAT WE ALREADY HEARD. ' : ''}${HOW[m.how]} what ${m.name} said in ${lessonName(m.lesson)}. ${m.why}`;
      later.push({ t, n: words(t) });
    });
  }
  // What stands around the points says nothing the points, or the lesson, already said. A section with little left of its own is not one.
  if (level !== 'child') {
    const extra = later.filter((b) => b.t);
    const cut = sayOnce(
      extra.map((b) => b.t),
      `${own} ${points.map((x) => x.text.replace(/"[^"]*"\s*\([^)]*\)/g, '')).join(' ')}`
    );
    extra.forEach((b, i) => {
      b.t = words(cut[i]) >= b.n / 2 ? cut[i] : '';
      b.n = words(b.t);
    });
    later.splice(0, later.length, ...later.filter((b) => b.x || b.t));
  }
  // A PART HAS TO BE WORTH OPENING (DR-2596). Darrell 2026-12-31, on a second part of two minutes: "This is not long enough to be a part 2.
  // Put it in part 1." What is left goes in this sitting unless it is at least half a part, and a short end joins the part before it.
  const enough = size.part / 2;
  const short = !all && later.reduce((t, b) => t + b.n, 0) < enough;
  if (all || short) {
    if (short) {
      later.filter((b) => b.x).forEach((b) => now.add(b.x.at));
      here.splice(0, here.length, ...print(points.filter((x) => now.has(x.at))));
    }
    here.push(...later.filter((b) => b.t).map((b) => b.t));
  }
  const parts = [];
  let n = Infinity;
  let toCome = later.reduce((t, b) => t + b.n, 0);
  for (const b of all || short ? [] : later) {
    const rest = toCome;
    toCome -= b.n;
    if (n + b.n > size.part && (n === Infinity || rest >= enough)) {
      parts.push([]);
      n = 0;
    }
    parts[parts.length - 1].push(b);
    n += b.n;
  }
  const lead =
    level === 'child'
      ? 'WHAT THEY TOLD US.'
      : 'WHAT THE PEOPLE SAID. They know this from living it. Each one is heard first, and then the Word is read around it.';
  return {
    now: points.filter((x) => now.has(x.at)).map((x) => x.s), // what is in this sitting, for the page beside it
    here: here.length ? [lead, ...here].join('\n\n') : '',
    parts: parts.map((p) => {
      const more = print(p.filter((b) => b.x).map((b) => b.x));
      return [...more, ...p.filter((b) => b.t).map((b) => b.t)].join('\n\n');
    }),
  };
}

/** The people's part of this sitting, as reading paragraphs. */
export const peopleReading = (lesson, level = 'adult', all = wantsAll()) => peopleByAge(lesson, level, all).here;
/** Everything they said, whatever the listener chose: for teachers, print, sharing, search and the tutor. */
export const everyWord = (lesson, level = 'adult') => peopleReading(lesson, level, true);

/** For the one teaching it, beside the lesson's own notes. */
export const peopleNotes = (lesson) =>
  everyWord(lesson) ? [{ kind: 'body', heading: 'What the people said, and the Word around it', body: everyWord(lesson) }] : [];

/** The Word first, then the people, then the rest of the teaching. Not one word of the lesson changes. */
export function withPeople(text, lesson, level) {
  const part = peopleReading(lesson, level);
  if (!part) return text;
  const paras = String(text || '').split(/\n\n+/);
  const word = paras.slice(0, 5).findIndex((p) => VERSE.test(p));
  const at = Math.max(1, word + 1);
  return [...paras.slice(0, at), part, ...paras.slice(at)].join('\n\n');
}

const LEVELS = ['child', 'youth', 'teen', 'senior'];
export const PART_ID = /-part\d+$/;
/** How many sittings this lesson takes at this age: 1 is the lesson itself. */
export const sittings = (lesson, level, all) => 1 + peopleByAge(lesson, level, all).parts.length;
/** Part 2, 3... as a lesson of its own, so every way of reading and hearing one works on it. */
export function partLesson(lesson, part) {
  if (part < 2) return lesson;
  const text = (level) => peopleByAge(lesson, level, false).parts[part - 2] || '';
  const levels = Object.fromEntries(LEVELS.map((l) => [l, text(l)]).filter(([, t]) => t));
  return {
    ...lesson,
    id: `${lesson.id}-part${part}`,
    title: `${lesson.title}: Part ${part}`,
    bigIdea: '',
    stories: [],
    quiz: null,
    lesson: text('adult') || Object.values(levels)[0] || '',
    levels,
  };
}
