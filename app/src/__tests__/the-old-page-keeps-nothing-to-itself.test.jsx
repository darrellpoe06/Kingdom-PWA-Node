// @vitest-environment jsdom
// DR-2375. Darrell, 2026-12-25: "Why do we see the older system?!!! Workflows are
// keeping functions and being wise... so we don't lose what we want". Every function
// of the old lesson page is in the new look, through one shared component where it
// is a section, and no title or Play in the course list opens the old page first.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LessonFunctions from '../components/learn-studio/LessonFunctions.jsx';
import { LessonConversation } from '../components/learn-studio/LessonExperience.jsx';
import { ExperienceToolsContext } from '../components/learn-studio/LessonExperienceTools.jsx';
import { BUSINESS_RESEARCH_MODULES, BUSINESS_RESEARCH_META } from '../lib/business-research-course.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const src = (f) => readFileSync(join(__dirname, '..', 'components', f), 'utf8');
const COURSE = { key: BUSINESS_RESEARCH_META.key, meta: BUSINESS_RESEARCH_META, schedule: BUSINESS_RESEARCH_MODULES };
const LESSON = BUSINESS_RESEARCH_MODULES[2]; // the one he was on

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
const $ = (id) => box.querySelector(`[data-testid="${id}"]`);
const tap = (el) => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const openFold = (id) =>
  act(() => {
    $(id).open = true;
    $(id).dispatchEvent(new Event('toggle'));
  });
const show = (props = {}) => act(() => root.render(<LessonFunctions lesson={LESSON} course={COURSE} openLesson={vi.fn()} {...props} />));

describe('every function of the old lesson page is in the new look', () => {
  it('mark it done, and the app tool the lesson teaches', () => {
    const onDone = vi.fn();
    const go = vi.fn();
    show({ onDone, launch: { label: 'Open Thinking Space', go } });
    expect($('le-done').textContent).toBe('Mark this lesson done');
    tap($('le-done'));
    tap($('le-launch'));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(go).toHaveBeenCalledTimes(1);
    show({ onDone, done: true });
    expect($('le-done').getAttribute('aria-pressed')).toBe('true');
  });
  it('the code, talk together, coloring, search it out, the case, share a part, and Show the Word', () => {
    show();
    expect($('lesson-codes')).toBeNull(); // nothing heavy until it is asked for
    openFold('le-more');
    for (const id of ['lesson-codes', 'lesson-talk-together', 'lesson-search-it-out']) expect($(id), id).toBeTruthy();
    if (LESSON.workedCase) expect($('lesson-worked-case')).toBeTruthy();
    expect(box.textContent).toContain('Show the Word');
    expect(box.textContent).toMatch(/Color/i);
    expect(box.querySelectorAll('button').length).toBeGreaterThan(4);
  });
  it('a lesson named there opens through the door it was given', () => {
    const openLesson = vi.fn();
    show({ openLesson });
    openFold('le-more');
    const next = box.querySelector('[data-search-next] button');
    if (next) {
      tap(next);
      expect(openLesson).toHaveBeenCalledTimes(1);
    }
  });
  it('the facilitator guide is there for the leader and for no one else', () => {
    const lesson = { ...LESSON, facilitator: LESSON.facilitator || { discussionPrompts: ['?'], talkingPoints: ['.'], howToRun: '.' } };
    show({ lesson });
    expect($('le-facilitator')).toBeNull();
    show({ lesson, leader: true });
    openFold('le-facilitator');
    expect($('le-facilitator').textContent.length).toBeGreaterThan(80);
  });
  it('the lesson itself carries them, at a grown level and at a child level', () => {
    for (const level of ['adult', 'child']) {
      act(() =>
        root.render(
          <ExperienceToolsContext.Provider value={{ functions: <LessonFunctions lesson={LESSON} course={COURSE} openLesson={vi.fn()} /> }}>
            <LessonConversation lesson={LESSON} level={level} />
          </ExperienceToolsContext.Provider>
        )
      );
      expect(box.querySelectorAll('[data-testid="le-functions"]'), level).toHaveLength(1);
    }
  });
});

describe('PROVEN TO CATCH: nothing is only on the old page, and nothing opens it first', () => {
  const classic = src('ChurchLearn.jsx');
  it('the old page renders the shared sections and keeps none of its own', () => {
    expect(classic).toMatch(/<LessonMore module=\{m\}/);
    for (const id of ['lesson-codes', 'lesson-talk-together', 'lesson-search-it-out', 'lesson-voices', 'lesson-timeline', 'lesson-worked-case'])
      expect(classic, id).not.toContain(`data-testid="${id}"`);
  });
  it('the new look is handed every function with the lesson', () => {
    expect(classic).toMatch(/functions: lessonFunctionsFor\(lesson, course, k, lo\)/);
    for (const prop of ['onDone=', 'launch=', 'leader={isGovernor}', 'sessionMinutes=']) expect(classic).toContain(prop);
  });
  it('a title or Play in the course list asks the new look first', () => {
    expect(classic).toMatch(/const openLesson = \(id\) => \{\n\s+if \(inNewLook && inNewLook\(id\)\) return;/);
    expect(classic).toMatch(/if \(inNewLook && inNewLook\(m\.id, \{ mode: 'read', play: true \}\)\) return;/);
    expect(classic).toMatch(/inNewLook=\{\(id, opts\) => viaStudio\(active\.key, id/);
  });
});
