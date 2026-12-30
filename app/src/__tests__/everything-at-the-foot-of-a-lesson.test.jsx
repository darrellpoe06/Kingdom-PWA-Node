// DR-2438 — the heart, every reaction, Share, Present and the four ways are where the lesson ends, and no blank strip follows.
// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import LessonNav from '../components/learn-studio/LessonNav.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const read = (f) => readFileSync(`src/${f}`, 'utf8');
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

describe('the foot of a lesson', () => {
  it('shows the tools last, under the name of what was just read', () => {
    act(() => root.render(<LessonNav title="The Name" onAllLessons={() => {}} tools={<button type="button">Share</button>} />));
    const foot = box.querySelector('[data-testid="le-foot-tools"]');
    expect(foot.textContent).toBe('Share');
    expect(box.querySelector('[data-testid="le-just-read"]').compareDocumentPosition(foot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(box.lastElementChild).toBe(foot);
  });

  it('they are shown even in a course with no other lesson and no list', () => {
    act(() => root.render(<LessonNav tools={<button type="button">Like</button>} />));
    expect(box.textContent).toBe('Like');
  });

  it('PROVEN-TO-CATCH: the foot is given the very row the top has, not a shorter one', () => {
    const src = read('components/learn-studio/LessonExperience.jsx');
    const foot = src.slice(src.indexOf('<LessonNav '), src.indexOf('</ExperienceToolsContext.Provider>'));
    expect(foot).toMatch(/tools=\{<ModePills [^>]*mode=\{mode\}/);
    for (const part of ['onPresent={presentThis}', 'likeId={likeId}']) expect(foot).toContain(part);
    expect(foot, 'a way chosen at the foot opens at the top').toMatch(/setMode\(m\); scrollToPara/);
  });

  it('PROVEN-TO-CATCH: no blank strip is kept for a bar that already keeps its own', () => {
    const css = read('components/learn-studio/lesson-experience.css');
    const pad = /\.le-root \{[^}]*padding: 12px 16px (\d+)px/.exec(css);
    expect(Number(pad[1])).toBeLessThanOrEqual(16);
    expect(read('poe-financial-mvp-v28.jsx')).not.toMatch(/<main className="[^"]*pb-24/);
    expect(read('components/ChromeDock.jsx')).toContain('chrome-dock-spacer');
  });
});
