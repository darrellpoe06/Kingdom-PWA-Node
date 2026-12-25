// The people a lesson came from: what they said that matters, the inside detail, the Word
// around it, how their trade runs, and where they meet or go against someone we heard before
// (DR-2341). Darrell, 2026-12-24: "Let them say what they're saying and then just literally
// explain it with the word." One record to a lesson, written beside it by the lesson builder
// (infra/nas-lesson-builder/lesson_people.py), so redoing it never touches the lesson's text.
import { lessonQuery } from './lesson-links.js';

const FOUND = import.meta.env ? import.meta.glob('./lesson-people/*.json', { eager: true, import: 'default' }) : {};
const KEPT = new Map(Object.values(FOUND).map((r) => [r.lesson, r]));

export const peopleOf = (lesson) => (lesson && KEPT.get(lesson.id)) || null;
export const allPeople = () => [...KEPT.values()];

/** "Lesson 612", from its id. */
export const lessonName = (id) => {
  const m = /^(ll|sov)(\d+)-/.exec(String(id || ''));
  return m ? `${m[1] === 'll' ? 'Lesson' : 'Sovereign A.I. week'} ${Number(m[2])}` : 'an earlier lesson';
};
export const lessonLink = (id) => lessonQuery({ courseKey: String(id).startsWith('sov') ? 'sovereign-ai' : 'living-lessons', lessonId: id });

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
export const saidOf = (s) => [stop(s.point), s.detail && stop(s.detail), s.words && `In their own words: ‘${s.words}’.`].filter(Boolean).join(' ');
export const HOW = { 'adds to': 'This adds to', 'agrees with': 'This agrees with', 'goes against': 'This goes against' };

/** The same part as reading paragraphs. A child's telling already carries the teaching in a child's words. */
export function peopleReading(lesson, level = 'adult') {
  const r = peopleOf(lesson);
  if (!r || level === 'child') return '';
  const out = ['WHAT THE PEOPLE SAID. They know this from living it. Each one is heard first, and then the Word is read around it.'];
  for (const p of r.people) {
    p.said.forEach((s, i) => {
      out.push(`${i === 0 ? `${caps(p.name) || 'THE SPEAKER'}. ${p.who ? `${stop(p.who[0].toUpperCase() + p.who.slice(1))} ` : ''}` : ''}${saidOf(s)}`);
      if (s.word) out.push(s.word);
    });
  }
  if (r.works) {
    const w = r.works;
    out.push(`HOW IT WORKS: ${caps(w.subject)}. ${w.how}`);
    if (w.crooked) out.push(`Where it goes crooked. ${w.crooked}`);
    if (w.straight) out.push(`Doing it right. ${w.straight}`);
    out.push(w.word);
  }
  for (const [i, m] of (r.meets || []).entries())
    out.push(`${i === 0 ? 'WHAT WE ALREADY HEARD. ' : ''}${HOW[m.how]} what ${m.name} said in ${lessonName(m.lesson)}. ${m.why}`);
  return out.join('\n\n');
}

const VERSE = /"[^"]+"\s*\([^)]+\d+:\d+[^)]*\)/;
/** The Word first, then the people, then the rest of the teaching. Not one word of the lesson changes. */
export function withPeople(text, lesson, level) {
  const part = peopleReading(lesson, level);
  if (!part) return text;
  const paras = String(text || '').split(/\n\n+/);
  const word = paras.slice(0, 5).findIndex((p) => VERSE.test(p));
  const at = Math.max(1, word + 1);
  return [...paras.slice(0, at), part, ...paras.slice(at)].join('\n\n');
}
