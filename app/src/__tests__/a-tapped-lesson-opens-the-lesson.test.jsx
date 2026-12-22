// A tapped lesson opens THAT lesson, never Learn's home (Darrell 2026-12-01: "When I click one of the lessons it doesn't
// go to the lesson!!!!!" ... "All individual lessons are going here first then we have to find what we wanted to
// read!!!!!!!"). Pins the two gaps lib/use-open-lesson-request.js closes.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { requestOpenLesson, takeOpenLessonRequest } from '../lib/learn-open.js';
import { useOpenLessonRequest, courseForRequest } from '../lib/use-open-lesson-request.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const LOVE = { key: 'living-lessons', schedule: [{ id: 'll1' }, { id: 'll2' }] };
const WORD = { key: 'eternal-gospels', schedule: [{ id: 'g1' }] };

let host;
let root;
afterEach(() => {
  act(() => root && root.unmount());
  host && host.remove();
  takeOpenLessonRequest(); // never leave a request for the next test
});

function Harness(props) {
  useOpenLessonRequest(props);
  return null;
}
const render = (props) =>
  act(() => {
    if (!root) {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);
    }
    root.render(createElement(Harness, props));
  });

describe('a tapped lesson opens the lesson', () => {
  it('finds the course the request names, or any course that holds the lesson', () => {
    expect(courseForRequest([LOVE, WORD], { lessonId: 'g1', courseKey: 'eternal-gospels' })).toBe(WORD);
    expect(courseForRequest([LOVE, WORD], { lessonId: 'll2', courseKey: 'wrong' })).toBe(LOVE);
    expect(courseForRequest([LOVE, WORD], { lessonId: 'nope' })).toBeNull();
  });

  it("opens through the new look first, so the reader sees the lesson, not Learn's home", () => {
    root = null;
    const viaStudio = vi.fn(() => true);
    const resumeNow = vi.fn();
    requestOpenLesson({ lessonId: 'll2', courseKey: 'living-lessons' });
    render({ courses: [LOVE], viaStudio, resumeNow });
    // DR-2184: a tapped card opens Read at the top (DR-1808 opened it in the last mode used).
    expect(viaStudio).toHaveBeenCalledWith('living-lessons', 'll2', { mode: 'read', top: true });
    expect(resumeNow).not.toHaveBeenCalled();
  });

  it('falls back to the classic path only when the new look cannot open it', () => {
    root = null;
    const resumeNow = vi.fn();
    requestOpenLesson({ lessonId: 'll1', courseKey: 'living-lessons' });
    render({ courses: [LOVE], viaStudio: () => false, resumeNow });
    expect(resumeNow).toHaveBeenCalledWith({ courseKey: 'living-lessons', lessonId: 'll1' });
  });

  it('keeps a request that came before the catalog, and opens it when the catalog arrives', () => {
    root = null;
    const viaStudio = vi.fn(() => true);
    requestOpenLesson({ lessonId: 'g1', courseKey: 'eternal-gospels' });
    render({ courses: [], viaStudio, resumeNow: () => {} });
    expect(viaStudio).not.toHaveBeenCalled();
    render({ courses: [LOVE, WORD], viaStudio, resumeNow: () => {} });
    expect(viaStudio).toHaveBeenCalledWith('eternal-gospels', 'g1', { mode: 'read', top: true });
  });

  it('answers a request made while Learn is already on screen', () => {
    root = null;
    const viaStudio = vi.fn(() => true);
    render({ courses: [LOVE], viaStudio, resumeNow: () => {} });
    act(() => {
      requestOpenLesson({ lessonId: 'll1', courseKey: 'living-lessons' });
    });
    expect(viaStudio).toHaveBeenCalledWith('living-lessons', 'll1', { mode: 'read', top: true });
  });
});
