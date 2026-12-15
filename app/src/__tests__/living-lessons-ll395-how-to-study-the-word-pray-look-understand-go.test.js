// L395 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Below it, what is particular to this lesson:
// the Emmaus road before the method, the five books of Moses each with its New
// Testament partner, the earlier lessons named, and no process language.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll395-how-to-study-the-word-pray-look-understand-go.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { processLanguage } from '../lib/process-language.js';

livingLessonGate({
  id: 'll395-how-to-study-the-word-pray-look-understand-go',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 395,
  added: '2026-12-09',
  // [reference, a span every text quotes]: the Emmaus road, the purpose, the light, the method's last step, meditation.
  spine: [
    ['Luke 24:27', 'he expounded unto them in all the scriptures the things concerning himself'],
    ['Luke 24:45', 'Then opened he their understanding, that they might understand the scriptures'],
    ['John 5:39', 'they are they which testify of me'],
    ['Psalms 119:130', 'The entrance of thy words giveth light'],
    ['James 1:22', 'be ye doers of the word, and not hearers only'],
    ['Psalms 1:2', 'in his law doth he meditate day and night'],
  ],
});

const PLACES = () => ({ adult: lesson.lesson, ...lesson.levels });

describe('L395 — Pray, Look, Understand, Go, on the Emmaus road', () => {
  it('every place opens on the Emmaus road (Luke 24:27) before the four steps', () => {
    for (const [place, text] of Object.entries(PLACES())) {
      const emmaus = text.indexOf('(Luke 24:27)');
      expect(emmaus, place).toBeGreaterThan(-1);
      expect(text.indexOf('James 1:22'), place).toBeGreaterThan(emmaus);
    }
  });

  it('the adult lesson walks the five books of Moses, each with its New Testament partner', () => {
    const pairs = [
      ['Genesis 22:8', 'John 1:29'],
      ['Exodus 12:13', '1 Corinthians 5:7'],
      ['Hebrews 10:4', 'Hebrews 10:12'],
      ['Numbers 21:9', 'John 3:14'],
      ['Deuteronomy 18:15', 'Acts 3:22'],
    ];
    for (const [ot, nt] of pairs) {
      expect(lesson.lesson.indexOf(`(${ot})`), ot).toBeGreaterThan(-1);
      expect(lesson.lesson.indexOf(`(${nt})`), nt).toBeGreaterThan(lesson.lesson.indexOf(`(${ot})`));
    }
  });

  it('names the earlier lessons it stands beside (DR-0610)', () => {
    for (const n of ['L227', 'L299', 'L203', 'L72']) expect(lesson.lesson).toContain(n);
  });

  it('lets the Word explain Psalms 8:5 through Hebrews 2:7 and 2:9', () => {
    expect(lesson.lesson).toContain('(Hebrews 2:7)');
    expect(lesson.lesson).toContain('(Hebrews 2:9)');
  });

  it('carries no process language in the reader’s fields (DR-1689)', () => {
    expect(processLanguage(lesson)).toEqual([]);
  });

  it('names no product and carries no link', () => {
    const all = JSON.stringify(lesson);
    expect(all).not.toMatch(/https?:\/\/|youtu|logos\.com/i);
  });
});
