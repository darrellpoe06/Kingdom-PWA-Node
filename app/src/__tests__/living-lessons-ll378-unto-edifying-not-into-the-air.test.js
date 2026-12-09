// L378 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll378-unto-edifying-not-into-the-air.js';
import { describe, it, expect } from 'vitest';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { processLanguage } from '../lib/process-language.js';

livingLessonGate({
  id: 'll378-unto-edifying-not-into-the-air',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 378,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Corinthians 14:26', 'Let all things be done unto edifying'],
    ['1 Corinthians 14:9', 'for ye shall speak into the air'],
    ['1 Corinthians 14:16', 'say Amen at thy giving of thanks'],
    ['1 Corinthians 14:22', 'tongues are for a sign'],
    ['1 Corinthians 12:11', 'dividing to every man severally as he will'],
    ['1 Corinthians 14:33', 'God is not the author of confusion, but of peace'],
    ['1 Corinthians 14:28', 'let him speak to himself, and to God'],
  ],
});

// Particular to L378.

const places = { lesson: lesson.lesson, ...lesson.levels };

describe('L378 — particular to this lesson', () => {
  it('the Word comes first: 1 Corinthians 12:11 is quoted before the study is described, in every place', () => {
    for (const [place, text] of Object.entries(places)) {
      const word = text.indexOf('(1 Corinthians 12:11)');
      const study = text.search(/\b(video|study|summary)\b/i);
      expect(word, `${place} quotes 12:11`).toBeGreaterThan(-1);
      expect(study, `${place} names the study`).toBeGreaterThan(-1);
      expect(word, `${place}: the Word before the study`).toBeLessThan(study);
    }
  });

  it('every place teaches the sign from Isaiah 28:11 and keeps 14:28 and 14:39 (the Word over the summary)', () => {
    for (const [place, text] of Object.entries(places)) {
      expect(text, place).toContain('(Isaiah 28:11)');
      expect(text, place).toContain('(1 Corinthians 14:28)');
      expect(text, place).toContain('forbid not to speak with tongues');
    }
  });

  it('names the earlier lesson ll81 it builds on, in the adult lesson and the three older bands (DR-0610)', () => {
    for (const place of ['lesson', 'youth', 'teen', 'senior']) expect(places[place], place).toContain('ll81, Tongues, Weighed Word-First');
  });

  it('carries no process language in what a reader meets (DR-1689)', () => {
    expect(processLanguage(lesson)).toEqual([]);
  });

  it('PROVEN TO CATCH: a band with the study before the Word fails the first check', () => {
    const t = `The video study came first. ${places.child}`;
    expect(t.indexOf('(1 Corinthians 12:11)')).toBeGreaterThan(t.search(/\b(video|study|summary)\b/i));
  });
});
