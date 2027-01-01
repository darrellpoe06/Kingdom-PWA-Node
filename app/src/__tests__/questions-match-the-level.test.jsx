// @vitest-environment jsdom
// DR-2562. Darrell 2026-12-30, on a child's lesson asked about a federal comment period: "How could a kid answer that when it's not even
// in a lesson? ... every level has to have questions that match."
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { ASKS, answeredBy, quizAtLevel, withLevelQuiz } from '../lib/quiz-at-level.js';
import { QuizBlock } from '../components/ChurchLearn.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const BANDS = ['child', 'youth', 'teen', 'senior'];
const LETTER = LIVING_LESSONS_MODULES.find((m) => m.id.startsWith('ll327-'));
const flat = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ');

describe('the questions after a lesson are answered by the lesson that was read', () => {
  it('every lesson, at every level, has questions, and each has one right answer that is in that level’s own words', () => {
    const faults = [];
    let asked = 0;
    for (const m of LIVING_LESSONS_MODULES)
      for (const band of BANDS) {
        const text = m.levels?.[band];
        if (!text || !m.quiz) continue;
        const { questions } = quizAtLevel(m, band);
        if (questions.length < 4 || questions.length > ASKS[band]) faults.push(`${m.id} ${band}: ${questions.length} questions`);
        for (const q of questions) {
          asked += 1;
          if (new Set(q.options.map((o) => o.toLowerCase())).size !== q.options.length) faults.push(`${m.id} ${band}: two choices are the same`);
          const right = q.options[q.answer];
          const verse = (/^"([^"]+)"/.exec(right) || [])[1] || right; // a verse is shown with its place beside it
          if (q.fromLevel || q.allTrue ? !flat(text).includes(flat(verse).trim()) : !answeredBy(q, text)) faults.push(`${m.id} ${band}: ${q.q}`);
        }
      }
    expect(faults).toEqual([]);
    expect(asked).toBeGreaterThan(14000);
  }, 60000);
  it('PROVEN TO CATCH: the child is not asked about the federal comment period, and the grown-up still is', () => {
    const child = quizAtLevel(LETTER, 'child').questions.map((q) => q.q);
    expect(LETTER.quiz.questions[0].q).toMatch(/federal comment period/);
    expect(child.join(' ')).not.toMatch(/federal|bulletin|Achmetha|Caesar|Jeremiah/);
    expect(child).toContain('What did the builders do while the letter was on its way to the king?');
    const grown = quizAtLevel(LETTER, 'adult');
    expect(new Set(grown.sittings.flat().filter((q) => !q.allTrue))).toEqual(new Set(LETTER.quiz.questions)); // all of them, over the sittings (DR-2659)
  });
  it('questions written for a level come first', () => {
    const own = [{ q: 'What did they do?', options: ['a', 'b'], answer: 0 }];
    expect(quizAtLevel({ ...LETTER, quiz: { ...LETTER.quiz, levels: { child: own } } }, 'child').questions).toBe(own);
  });
  it('a lie the lesson is answering is never made into a question', () => {
    const lies = LIVING_LESSONS_MODULES.flatMap((m) => (m.quiz && m.levels?.child ? quizAtLevel(m, 'child').questions : [])).filter(
      (q) => /not good enough|nobody loves you/i.test(`${q.q} ${q.options[q.answer]}`) && q.fromLevel
    );
    expect(lies).toEqual([]);
  });
  it('the child sees them, answers from the lesson, and passes', () => {
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    let kept = null;
    const module = withLevelQuiz(LETTER, 'child');
    act(() => root.render(createElement(QuizBlock, { module, onRecord: (id, r) => (kept = r) })));
    expect(box.textContent).not.toMatch(/federal/);
    const sets = [...box.querySelectorAll('fieldset')];
    expect(sets).toHaveLength(5);
    act(() => sets.forEach((f, i) => f.querySelectorAll('input[type="radio"]')[module.quiz.questions[i].answer].click()));
    act(() => [...box.querySelectorAll('button')].find((b) => /check/i.test(b.textContent)).click());
    expect(kept).toMatchObject({ passed: true, pct: 100 });
    act(() => root.unmount());
    box.remove();
  });
});
