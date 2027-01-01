// @vitest-environment jsdom
// DR-2659. Darrell 2027-01-01: "I like these kind of lessons where all the answers are really true, but one is the most true ... I think
// you need both ... I don't want to be confusing either."
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import StudyQuiz from '../components/learn-studio/StudyQuiz.jsx';
import { ALL_THE_WORD, ALL_TRUE, ASKED, askedAs, trueQuestions } from '../lib/quiz-all-true.js';
import { quizAtLevel } from '../lib/quiz-at-level.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const flat = (t) =>
  String(t)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const WITH = LIVING_LESSONS_MODULES.find((m) => m.id.startsWith('ll692-'));
const sets = (m) => quizAtLevel(m, 'adult').sittings || [quizAtLevel(m, 'adult').questions];

describe('five where every choice is true, and five of the usual kind', () => {
  it('ten are asked, half of each, and every question written for the lesson is still asked at some sitting', () => {
    const faults = [];
    let five = 0;
    for (const m of LIVING_LESSONS_MODULES) {
      const quiz = quizAtLevel(m, 'adult');
      const t = quiz.questions.filter((q) => q.allTrue);
      if (t.length === 5) five += 1;
      if (quiz.sittings && quiz.questions.length > ASKED) faults.push(`${m.id}: ${quiz.questions.length} at once`);
      if (quiz.questions.length < Math.min(ASKED, m.quiz.questions.length)) faults.push(`${m.id}: fewer than it had`);
      const asked = new Set(
        sets(m)
          .flat()
          .map((q) => q.q.replace(/^Which verse answers this\? /, ''))
      );
      for (const q of m.quiz.questions) if (!asked.has(q.q)) faults.push(`${m.id}: never asks ${q.q}`);
    }
    expect(faults).toEqual([]);
    expect(five).toBeGreaterThan(250);
  }, 60000);
  it('every choice is the lesson’s own verse, no two are alike, and the explanation says all of them', () => {
    const faults = [];
    for (const m of LIVING_LESSONS_MODULES) {
      const own = flat([m.lesson, ...m.benefits, ...m.quiz.questions.map((q) => q.explain)].join(' '));
      for (const q of trueQuestions(m, 5, undefined, m.quiz.questions)) {
        const said = q.options.map((o) => (/^"([^"]+)"/.exec(o) || [])[1] || o);
        if (q.options.length !== 3 || new Set(said).size !== 3) faults.push(`${m.id}: ${q.q}`);
        for (const s of said) if (!own.includes(flat(s))) faults.push(`${m.id}: not in the lesson: ${s}`);
        if (q.allTrue === ALL_TRUE && /surely die|if thou be the son of god/i.test(q.options.join(' '))) faults.push(`${m.id}: a lie called true`);
        if (q.allTrue !== ALL_TRUE && q.allTrue !== ALL_THE_WORD) faults.push(`${m.id}: not marked`);
        if (!/just as true/.test(q.explain)) faults.push(`${m.id}: does not say the others`);
      }
    }
    expect(faults).toEqual([]);
  }, 60000);
  it('a Gospels pattern, which has always asked this way, now says so', () => {
    const quiz = { questions: [{ q: 'What is the IF?', options: ['a', 'b', 'c'], answer: 1 }] };
    const got = quizAtLevel({ id: 'ea-x', quiz }, 'adult').questions[0];
    expect(got).toEqual({ ...quiz.questions[0], allTrue: true });
    expect(quiz.questions[0].allTrue).toBeUndefined(); // the lesson itself is not changed
  });
  it('a point becomes a plain question, or is left alone', () => {
    expect(askedAs('You learn whose needs love looks at:')).toBe('Which one shows whose needs love looks at?');
    expect(askedAs('You learn that children follow what they see')).toBe('Which one tells us that children follow what they see?');
    expect(askedAs('You learn to test what you hear')).toBe('Which one teaches us to test what you hear?');
    expect(askedAs('You leave with a practice for the week')).toBe('');
    expect(askedAs('You learn what a network loop is and why one cable can quiet a building')).toBe('');
    expect(askedAs('The manna was a lesson, not only a meal')).toBe('');
  });
});

describe('on the screen', () => {
  let box;
  let root;
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
  });
  it('says all are true before he picks, does not call a true one wrong, and asks the others the next time', () => {
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    const lesson = { ...WITH, quiz: quizAtLevel(WITH, 'adult') };
    act(() => root.render(createElement(StudyQuiz, { lesson })));
    const first = [...box.querySelectorAll('.le-quiz-prompt')].map((p) => p.textContent);
    expect(box.querySelectorAll('[data-testid="le-quiz-all-true"]')).toHaveLength(5);
    const at = lesson.quiz.questions.findIndex((q) => q.allTrue);
    const other = (lesson.quiz.questions[at].answer + 1) % 3;
    act(() => box.querySelector(`[data-testid="le-quiz-${at}-${other}"]`).click());
    expect(box.textContent).toContain('your answer: true, and it answers another question');
    expect(box.textContent).toContain('The others are just as true');
    lesson.quiz.questions.forEach((q, i) => act(() => box.querySelector(`[data-testid="le-quiz-${i}-${q.answer}"]`).click()));
    expect(box.querySelector('[data-testid="le-quiz-result"]').textContent).toMatch(/9 of 10 correct \(90%\): passed/);
    act(() => box.querySelector('[data-testid="le-quiz-again"]').click());
    const second = [...box.querySelectorAll('.le-quiz-prompt')].map((p) => p.textContent);
    expect(second.filter((q) => !first.includes(q)).length).toBeGreaterThan(2);
  });
});
