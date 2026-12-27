// DR-2432 — the lessons a certificate is earned on: real, chosen once, each with its own test, and counted honestly.
// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import {
  corePath,
  coreLessonIds,
  coreProgress,
  coreStanding,
  passedLessonIds,
  FOUNDATION,
  PROGRAM_CORE,
  WHY_MINISTRY,
  WHY_THE_WORD,
  HOW_A_COURSE_IS_MADE,
} from '../lib/institute-core.js';
import { PROGRAMS } from '../lib/church-institute.js';
import { wholeCatalogWithLessons } from '../lib/whole-catalog.js';
import { lessonIndex } from '../lib/institute-record.js';
import InstitutePath from '../components/institute/InstitutePath.jsx';
import { corpusText } from './helpers/living-lesson-gate.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const catalog = wholeCatalogWithLessons();
const lessons = new Map(catalog.flatMap((c) => c.schedule.map((l) => [l.id, { ...l, courseKey: c.key || c.meta.key }])));
const titles = lessonIndex(catalog);
const keys = PROGRAMS.map((p) => p.key);

describe('the core is real', () => {
  it('every program has a path, and no path belongs to a program that does not exist', () => {
    expect(Object.keys(PROGRAM_CORE).sort()).toEqual([...keys].sort());
  });

  it('every required lesson exists, has its own test, and teaches from the Word', () => {
    for (const key of keys)
      for (const id of coreLessonIds(key)) {
        const l = lessons.get(id);
        expect(l, `${key} requires ${id}, which is not a lesson`).toBeTruthy();
        expect((l.quiz && l.quiz.questions.length) || 0, `${id} has no test to pass`).toBeGreaterThanOrEqual(3);
        expect(String((l.anchor && l.anchor.ref) || ''), `${id} names no verse`).toMatch(/\d+:\d+/);
      }
  });

  it('only lessons from the Word-and-house courses are required (DR-1628)', () => {
    for (const p of PROGRAMS) {
      const home = new Set(PROGRAMS.flatMap((q) => [...q.courseKeys, ...q.alsoKeys]));
      for (const id of coreLessonIds(p.key)) expect(home.has(lessons.get(id).courseKey), `${id} is from ${lessons.get(id).courseKey}`).toBe(true);
    }
  });

  it('no path asks for a lesson twice, and the three are the same size', () => {
    for (const key of keys) {
      const ids = coreLessonIds(key);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toHaveLength(36);
      expect(corePath(key).slice(0, FOUNDATION.length)).toEqual([...FOUNDATION]);
    }
  });

  it('a lesson name fits where the record keeps it (0409)', () => {
    for (const id of lessons.keys()) expect(id.length, id).toBeLessThanOrEqual(200);
  });
});

describe('it is measured', () => {
  it('PROVEN-TO-CATCH: one passed test does not pass a course, and a failed one passes nothing', () => {
    const [first, second] = FOUNDATION[0].lessons;
    const passed = passedLessonIds(
      [
        { lessonId: first, quizPassed: true },
        { lessonId: second, quizPassed: false, quizPct: 40 },
      ],
      {}
    );
    const p = coreProgress(keys[0], passed);
    expect(p.passed).toBe(1);
    expect(p.stages[0].done).toBe(false);
    expect(p.next).toBe(second);
  });

  it('all of them, and only all of them, finishes the path', () => {
    const ids = coreLessonIds(keys[1]);
    expect(coreProgress(keys[1], new Set(ids.slice(1))).next).toBe(ids[0]);
    const done = coreProgress(keys[1], new Set(ids));
    expect([done.passed, done.total, done.next]).toEqual([36, 36, null]);
  });

  it('the foundation done once counts toward every certificate', () => {
    const found = new Set(FOUNDATION.flatMap((s) => s.lessons));
    for (const key of keys) expect(coreProgress(key, found).passed).toBe(24);
  });

  it('is proposed until the office approves, and says when the list has moved since', () => {
    expect(coreStanding(keys[0], null)).toBe('proposed');
    expect(coreStanding(keys[0], { lesson_ids: coreLessonIds(keys[0]) })).toBe('approved');
    expect(coreStanding(keys[0], { lesson_ids: coreLessonIds(keys[0]).slice(1) })).toBe('changed');
  });
});

describe('the foundation is the Word', () => {
  it('every verse shown is the verse', () => {
    for (const { quote, ref } of [...WHY_THE_WORD, WHY_MINISTRY]) expect(corpusText(ref), ref).toContain(quote);
  });
  it('King Jesus is heard first, and the student may check us', () => {
    expect(HOW_A_COURSE_IS_MADE[1].title).toBe('Hear King Jesus first');
    expect(HOW_A_COURSE_IS_MADE.at(-1).title).toBe('Check us');
  });
});

describe('the page', () => {
  let box;
  let root;
  beforeEach(() => {
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
  });
  const show = (props) => act(() => root.render(<InstitutePath programs={PROGRAMS} titles={titles} {...props} />));

  it('shows the count, the next lesson by its title, and that it is proposed', () => {
    show({ passed: new Set([FOUNDATION[0].lessons[0]]), bishop: 'Bishop Gwin' });
    expect(box.querySelector('[data-testid="institute-path-count"]').textContent).toMatch(/1 of 36/);
    expect(box.querySelector('[data-testid="institute-path-next"]').textContent).toContain(lessons.get(FOUNDATION[0].lessons[1]).title);
    expect(box.querySelector('[data-testid="institute-path-standing"]').textContent).toBe('Proposed. It becomes the requirement when Bishop Gwin approves it.');
    expect(box.querySelector('[data-testid="institute-path-office"]')).toBeNull();
    expect(box.textContent).not.toMatch(/accredited|a degree is/i);
  });

  it('every lesson on it can be opened, and choosing a certificate changes the path', () => {
    show({});
    expect(box.querySelectorAll('.ip-stage a[href]')).toHaveLength(36);
    expect(box.textContent).not.toContain('Shepherds and the Body');
    act(() => box.querySelector('[data-testid="institute-path-pick-ministry-leadership"]').click());
    expect(box.textContent).toContain('Shepherds and the Body');
  });

  it('PROVEN-TO-CATCH: a lesson not yet passed is never drawn as a passed one', () => {
    show({ passed: new Set([FOUNDATION[0].lessons[0]]) });
    const marks = [...box.querySelectorAll('.ip-stage .is-rec-tick')];
    expect(marks.filter((m) => !m.classList.contains('ip-todo'))).toHaveLength(1);
    // Both classes together outrank the green of .is-rec-tick, wherever the rule sits in the file.
    expect(readFileSync('src/index.css', 'utf8')).toMatch(/\.is-rec-tick\.ip-todo\{background:transparent/);
  });

  it('only the office is offered the approval, and it sends exactly the lessons shown', () => {
    const onApprove = vi.fn();
    show({ isOffice: true, onApprove });
    act(() => box.querySelector('[data-testid="institute-path-office"] button').click());
    expect(onApprove.mock.calls[0][0]).toMatchObject({ programKey: PROGRAMS[0].key, lessonIds: coreLessonIds(PROGRAMS[0].key) });
  });
});
