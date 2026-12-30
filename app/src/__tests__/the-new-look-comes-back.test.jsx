// @vitest-environment jsdom
// Darrell, 2026-12-30: "I went out of my previous lesson; when I opened my new lesson, it was in the old reader" (DR-2542).
import { afterEach, beforeEach, expect, it } from 'vitest';
import { act, createElement, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { useReturnToNewLook } from '../lib/use-return-to-new-look.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let at; // what is on the screen, and the doors
function New({ register, open }) {
  const reg = useRef(false);
  if (!reg.current) {
    reg.current = true;
    queueMicrotask(() => act(() => register(open)));
  }
  return null;
}
function Learn({ words }) {
  const [studio, setStudio] = useState(true);
  const [older, setOlder] = useState(null);
  const [fresh, setFresh] = useState(null);
  const opener = useRef(null);
  const look = useReturnToNewLook({ on: true, studio, setStudio, lessonFocus: !studio && !!older, opener, openOlder: (k, id) => setOlder(id) });
  if (!studio) opener.current = null;
  at = { studio, older, fresh, look, back: () => setOlder(null), choose: () => setStudio(false) };
  return studio
    ? createElement(New, {
        open: (k, id) => {
          if (!words.includes(id)) return false;
          setFresh(id);
          return true;
        },
        register: (fn) => {
          opener.current = fn;
          look.arrived();
        },
      })
    : null;
}
const settle = () => act(async () => new Promise((r) => setTimeout(r, 5)));
const go = async (f) => {
  act(f);
  await settle();
};
beforeEach(async () => {
  root = createRoot(document.createElement('div'));
  act(() => root.render(createElement(Learn, { words: ['a', 'b'] })));
  await settle();
});
afterEach(() => act(() => root.unmount()));

it('the next lesson after one in the older reader opens in the new one', async () => {
  await go(() => at.look.sendOlder('c', 'no-words'));
  expect(at).toMatchObject({ studio: false, older: 'no-words' });
  let took;
  await go(() => {
    took = at.look.open('c', 'b', {});
  });
  expect(took).toBe(true);
  expect(at).toMatchObject({ studio: true, fresh: 'b' });
});

it('going back from it lands in the new look', async () => {
  await go(() => at.look.sendOlder('c', 'no-words'));
  await go(() => at.back());
  expect(at.studio).toBe(true);
});

it('one the new look cannot open after all is still opened', async () => {
  await go(() => at.look.sendOlder('c', 'no-words'));
  await go(() => at.look.open('c', 'none-here-either', {}));
  expect(at).toMatchObject({ studio: false, older: 'none-here-either' });
});

it('somebody who chooses the older look keeps it', async () => {
  await go(() => at.choose());
  let took;
  await go(() => {
    took = at.look.open('c', 'b', {});
  });
  expect(took).toBe(false);
  expect(at.studio).toBe(false);
});

it('Learn uses it on every road to a lesson', () => {
  const s = readFileSync('src/components/ChurchLearn.jsx', 'utf8');
  expect(s).toMatch(/onOpenLesson=\{newLookRef\.current\.sendOlder\}/);
  expect(s).toMatch(/newLookRef\.current\.arrived\(\); answerOpen\(\)/);
  expect(s).not.toMatch(/setStudio\(false\); openLessonClassic/);
});
