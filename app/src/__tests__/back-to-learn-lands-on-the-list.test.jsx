// =============================================================================
// Back to Learn lands on the list of lessons (DR-2034)
// =============================================================================
// Darrell 2026-12-17: Back to Learn should be back to our list of lessons, and
// the listing should be easy to get to. Closing a lesson left the reader
// wherever the page underneath happened to be.
// =============================================================================
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import LearnStudioPreview from '../components/learn-studio/LearnStudioPreview.jsx';
import { learnInventory } from '../lib/learn-presentation/integrity.js';
import { AREA_ROUTES } from '../lib/learn-discover-nav.js';
import { DEEP_LINK_AREAS } from '../lib/learn-landing.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const COURSES = learnInventory().map((c) => ({ key: c.key, meta: { ...(c.meta || {}), key: c.key }, schedule: c.lessons }));
const LIVING = COURSES.find((c) => c.key === 'living-lessons');
let container, root, scrolled;
beforeEach(() => {
  vi.useFakeTimers();
  window.speechSynthesis = { speak() {}, cancel() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} };
  window.SpeechSynthesisUtterance = class {};
  scrolled = [];
  window.HTMLElement.prototype.scrollIntoView = function () {
    scrolled.push(this.id);
  };
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});
const click = (n) => act(() => n.dispatchEvent(new MouseEvent('click', { bubbles: true })));

describe('closing a lesson', () => {
  it('lands on the home with the lesson list open and brought into view', () => {
    let opener = null;
    const tools = <div data-testid="learn-areas">the list</div>;
    act(() =>
      root.render(
        <LearnStudioPreview
          courses={COURSES}
          onOpenLesson={vi.fn()}
          onExit={vi.fn()}
          ownerDevice
          tools={tools}
          registerOpener={(fn) => (opener = fn)}
          ctx={{ places: [], progress: {} }}
        />
      )
    );
    container.querySelector('#ls-full-tools').open = false; // the reader had shut it
    act(() => {
      opener('living-lessons', LIVING.schedule[0].id, { mode: 'read' });
    });
    expect(container.querySelector('#ls-full-tools')).toBeNull(); // the lesson is the whole page
    scrolled.length = 0;
    click(container.querySelector('.le-back'));
    act(() => {
      vi.runOnlyPendingTimers();
    });
    const list = container.querySelector('#ls-full-tools');
    expect(list).toBeTruthy();
    expect(list.open).toBe(true);
    expect(scrolled).toContain('ls-full-tools');
  });
});

describe('the list is one tap from the front of Learn', () => {
  it('the front page has a door to the newest lessons, and the road it names exists', () => {
    expect(AREA_ROUTES.latest).toEqual({ hint: 'latest', show: '#ls-full-tools' });
    expect(DEEP_LINK_AREAS).toContain('latest');
    const src = readFileSync(join(process.cwd(), 'src/components/learn-discover/LearnDiscover.jsx'), 'utf8');
    expect(src).toMatch(/onOpenArea\('latest'\)[^>]*data-testid="ld-lesson-list"/);
    expect(src.indexOf('ld-lesson-list')).toBeLessThan(src.indexOf('ld-suggested'));
  });
});
