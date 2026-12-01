// L358 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. His own quoted lines are his voice, not
// ours (voiceAllowFor, DR-1713). Below it, what is particular to this lesson:
// Bishop Gwin's teaching on Ezekiel 37, Sunday and Wednesday, in his order.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED, HIS_LINES } from '../lib/living-lessons/ll358-breathe-on-me.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll358-breathe-on-me',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 358,
  added: '2026-12-01',
  // Richly Scriptural: the whole of Ezekiel 37:1-14 read in the KJV across the bands.
  minQuoted: 85,
  // His lines are his voice; the church's own name is a name, not our voice.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
  // [reference, a span every text quotes]: the question and the answer, then one span for each movement of the valley.
  spine: [
    ['Ezekiel 37:3', 'Son of man, can these bones live?'],
    ['Ezekiel 37:3', 'O Lord GOD, thou knowest'],
    ['Ezekiel 37:4', 'O ye dry bones, hear the word of the LORD'],
    ['Ezekiel 37:7', 'there was a noise'],
    ['Ezekiel 37:8', 'but there was no breath in them'],
    ['Ezekiel 37:9', 'breathe upon these slain, that they may live'],
    ['Ezekiel 37:14', 'And shall put my spirit in you, and ye shall live'],
  ],
});

describe('L358 — Bishop Gwin’s teaching, in his order', () => {
  it('the adult lesson walks his opening and his five points in his order', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'WHO IS SPEAKING',
      'WE ALL HAVE A STORY',
      'ONE: YAHWEH MAKES US LOOK AT WHAT WE WANT TO AVOID',
      'TWO: YAHWEH NEEDED A MESSAGE, NOT A MIRACLE',
      'THREE: THE MIRACLE BEGINS WITH A NOISE',
      'FOUR: WE NEED THE SPIRIT',
      'FIVE: EZEKIEL SAW BONES, YAHWEH SAW PEOPLE',
      'BREATHE ON ME. On the Sunday he closed',
      'THE WORD WEIGHS IT',
      'WHAT TO DO THIS WEEK',
      'TALK ABOUT IT TOGETHER',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('his Wednesday trivia is one quiz item, answered from John 14:16', () => {
    const q = lesson.quiz.questions.find((x) => /trivia of the day/.test(x.q));
    expect(q.explain).toContain('(John 14:16)');
  });

  it('quotes him from both services', () => {
    expect(lesson.sources.map((s) => s.url)).toEqual(['https://youtu.be/1ItbeV5Ey08', 'https://youtu.be/5JuI-6uS3VU']);
  });
});
