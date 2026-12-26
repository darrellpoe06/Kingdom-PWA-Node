// @vitest-environment jsdom
// A course says its name first, opens at lesson one, and shows where you left off in both looks; a picked sort is kept; the weekly series still opens on its latest (DR-2406)
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { LEARN_CATALOG } from '../lib/learn-catalog.js';
import { presentationIndex } from '../lib/learn-presentation/presentation.js';
import { defaultLessonOrder, RUNNING_SERIES } from '../lib/lesson-order.js';
import { whereLeftOff } from '../lib/where-left-off.js';
import { courseTime, minutesOf, timeLeft } from '../lib/time-left.js';
import { LessonStanding, PlaceLookupContext, ReadMarkContext } from '../components/LessonProgressBar.jsx';
import { DEPARTMENT_HUES, contrast, departmentInk, learnThemeCss, learnTokens } from '../lib/learn-theme.js';
import { THEMES } from '../lib/theme-css.js';
import { SHELVES } from '../lib/learn-presentation/presentation.js';
import { orderedLessons } from '../components/learn-studio/LessonsInOrder.jsx';
import CourseLessonsView from '../components/learn-studio/CourseLessonsView.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const found = LEARN_CATALOG.find((c) => (c.key || c.meta?.key) === 'history-truth');
const history = { ...found, schedule: found.buildScheduleRows() };
let host;
let root;
beforeEach(() => {
  localStorage.clear();
  host = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});
const open = (course, props = {}) => {
  root = createRoot(host);
  const items = orderedLessons(course, presentationIndex([]), { preview: true });
  act(() =>
    root.render(
      <CourseLessonsView
        title={course.meta.title}
        course={course}
        items={items}
        onOpen={() => {}}
        renderPictures={(rows, note) => <p data-testid="rows">{rows.map((r) => r.lesson.id).join(',')}</p>}
        {...props}
      />
    )
  );
};
const picker = () => host.querySelector('[data-testid="course-view-order"]');
const first = () => host.querySelector('[data-testid="rows"]').textContent.split(',')[0];

describe('a course begins at lesson one', () => {
  it('Historical Truth opens on its first lesson for someone who never sorted', () => {
    open(history);
    expect(picker().value).toBe('number');
    expect(first()).toBe(history.schedule[0].id);
  });
  it('their own sort is kept the next time, and only for that course', () => {
    open(history);
    act(() => {
      picker().value = 'newest';
      picker().dispatchEvent(new Event('change', { bubbles: true }));
    });
    act(() => root.unmount());
    open(history);
    expect(picker().value).toBe('newest');
    expect(first()).toBe(history.schedule[history.schedule.length - 1].id);
    expect(defaultLessonOrder('historical-research-1619')).toBe('number');
  });
  it('the weekly series still opens on its latest (DR-1808)', () => {
    expect(RUNNING_SERIES).toEqual(['living-lessons']);
    expect(defaultLessonOrder('living-lessons')).toBe('newest');
    root = createRoot(host);
  });
});

const at = (id) => host.querySelector(`[data-testid="${id}"]`);
const ids = history.schedule.map((l) => l.id);
const readSome = (n) => (l) => ids.indexOf(l.id) < n;

describe('where you left off, in Pictures and in List', () => {
  it('Pictures says how many are read, and one tap goes on at the next lesson', () => {
    const opened = [];
    open(history, { isRead: readSome(3), onResume: (x) => opened.push(x.lesson.id) });
    expect(at('course-count').textContent).toBe('8 lessons · 3 read');
    expect(at('course-left-off').textContent).toContain('Next for you: Lesson 4');
    act(() => at('course-left-off').click());
    expect(opened).toEqual([ids[3]]);
  });
  it('Pictures has the same Show choice as List, and they agree', () => {
    open(history, { isRead: readSome(3) });
    const show = [...at('course-view-show').querySelectorAll('button')];
    act(() => show.find((b) => b.textContent === 'Not read').click());
    expect(at('rows').textContent).toBe(ids.slice(3).join(','));
    act(() => show.find((b) => b.textContent === 'Read').click());
    expect(at('rows').textContent).toBe(ids.slice(0, 3).join(','));
    expect(localStorage.getItem('ls-view:lesson-show')).toBe('read');
  });
  it('someone new starts at lesson one; a lesson half read comes back first; a finished course says so', () => {
    const w = (isRead, places = []) => whereLeftOff(history.schedule, { isRead, places, courseKey: 'history-truth' });
    expect(w(() => false)).toMatchObject({ kind: 'start', index: 0 });
    const half = { lessonId: ids[5], courseKey: 'history-truth', at: 9, seen: 0.4 };
    expect(w(readSome(2), [half])).toMatchObject({ kind: 'continue', index: 5, percent: 40 });
    // read elsewhere, nothing kept on this device: the record alone finds the place
    expect(w((l) => l.id === ids[6])).toMatchObject({ kind: 'next', index: 7 });
    expect(w((l) => l.id === ids[7])).toMatchObject({ kind: 'next', index: 0 });
    expect(w(() => true)).toMatchObject({ kind: 'again', read: 8 });
    root = createRoot(host);
  });
});

describe('the course name', () => {
  it('is the first thing on the page, above Like and the description', () => {
    open(history);
    expect(at('course-name').textContent).toBe(history.meta.title);
    expect(at('course-lessons-view').querySelector('h1, button, p.ls-course-tagline').tagName).toBe('H1');
    expect(at('course-top').className).toContain('ls-interim--discover');
  });
  it('wears its department color, and reads on every view a person can choose', () => {
    expect(Object.keys(DEPARTMENT_HUES).sort()).toEqual([...SHELVES.map((s) => s.id), 'none'].sort());
    for (const th of THEMES) {
      const t = learnTokens(th);
      for (const [k, hue] of Object.entries(DEPARTMENT_HUES)) {
        const ink = departmentInk(hue, t);
        expect(contrast(ink, t.panel), `${th.key} ${k}`).toBeGreaterThanOrEqual(t.dark ? 7 : 4.5);
        expect(contrast(ink, t.bg), `${th.key} ${k}`).toBeGreaterThanOrEqual(t.dark ? 7 : 4.5);
      }
    }
    expect(learnThemeCss().match(/--ls-dept-business:/g).length).toBeGreaterThanOrEqual(THEMES.length);
    root = createRoot(host);
  });
});

describe('the yellow line: how far in, and how long is left', () => {
  it('a read lesson is full, a begun one says its share and its time, an unread one shows the empty line', () => {
    root = createRoot(host);
    const place = { lessonId: 'b', at: 1, seen: 0.4 };
    act(() =>
      root.render(
        <PlaceLookupContext.Provider value={(_c, id) => (id === 'b' ? place : null)}>
          <ReadMarkContext.Provider value={(l) => (l.id === 'a' ? '✓ READ · Adult' : '')}>
            {['a', 'b', 'c'].map((id) => (
              <LessonStanding key={id} lesson={{ id }} courseKey="x" always duration="20 min" />
            ))}
          </ReadMarkContext.Provider>
        </PlaceLookupContext.Provider>
      )
    );
    const all = [...host.querySelectorAll('[data-testid="lesson-standing"]')];
    expect(all.map((e) => e.querySelector('[data-testid="lesson-progress"]')?.getAttribute('data-progress'))).toEqual(['1', '0.4', undefined]);
    expect(all.map((e) => e.textContent)).toEqual(['✓ READ · Adult', '40% read · 60% left · about 12 min left', 'Not read yet']);
  });
  it('the arithmetic, and a course as a whole', () => {
    expect(['18 min', '1.5 hours', '1 hour', ''].map(minutesOf)).toEqual([18, 90, 60, 0]);
    expect(timeLeft('18 min', 1)).toBe('');
    expect(courseTime([{ duration: '30 min', fraction: 1 }, { duration: '20 min', fraction: 0.5 }, { duration: '50 min' }])).toMatchObject({
      percent: 40,
      words: '40% read · 60% left · about 1 hour left',
    });
    expect(courseTime([])).toBeNull();
    root = createRoot(host);
  });
  it('the course heading carries it', () => {
    open(history, { isRead: () => true });
    expect(at('course-time').textContent).toBe('all read');
  });
});

describe('best from both: Pictures and List offer the same choices', () => {
  it('Pictures has Show and Who is reading, and a card opens straight in that version', () => {
    const got = [];
    open(history, { onVersion: (x, v) => got.push(v), renderPictures: (rows, note, openAs) => <button data-testid="card" onClick={() => openAs(rows[0])} /> });
    act(() => [...at('course-view-read-as').querySelectorAll('button')].find((b) => b.textContent === 'Teen').click());
    act(() => at('card').click());
    expect(got).toEqual(['teen']);
    expect(localStorage.getItem('ls-view:lesson-read-as')).toBe('teen');
  });
  it('a course whose lessons carry no number of their own still has every sort', () => {
    const c = LEARN_CATALOG.find((x) => (x.key || x.meta?.key) === 'healthy-living');
    open({ ...c, schedule: c.buildScheduleRows() });
    expect([...picker().options].map((o) => o.value)).toEqual(['course', 'newest', 'title', 'title-desc', 'liked']);
    expect(picker().value).toBe('course');
  });
});
