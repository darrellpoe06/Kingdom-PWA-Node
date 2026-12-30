// @vitest-environment jsdom
// Darrell, 2026-12-30: "No matter what the text size is, it still shows the size being large... I need that to be adjusted also on the
// screen, so when I'm on the screen I can actually adjust it and see that it works" (DR-2547).
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { SLIDE_SIZE_STEPS, pressSize, sizeSays } from '../lib/slide-size.js';
import { CleanControls } from '../components/ScreenSides.jsx';
import WallPreview, { PictureFit } from '../components/wall/WallPreview.jsx';
import { sceneOfSlide } from '../components/wall/wall-look.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SCALES = SLIDE_SIZE_STEPS.map((s) => s.scale);
let box;
let root;
beforeEach(() => {
  window.localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const press = (name) => act(() => [...box.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent.trim()) === name).click());

it('goes well under the size he was stuck at', () => {
  expect(SCALES[0]).toBeLessThanOrEqual(0.3);
  expect(sizeSays(0.55)).toBe('55%');
});
it('a press for smaller is always smaller to look at, though a long passage was already shrunk to fit', () => {
  for (const now of SCALES)
    for (const fit of [1, 0.9, 0.7, 0.5]) {
      const to = pressSize(SCALES, now, fit, -1);
      if (now * fit > SCALES[0] / 0.96) expect(to, `${now} at ${fit}`).toBeLessThan(now * fit);
    }
});
it('bigger is one step, and nothing bigger than fits is promised', () => {
  expect(pressSize(SCALES, 1, 1, 1)).toBe(1.25);
  expect(pressSize(SCALES, 1, 0.6, 1)).toBe(1);
  expect(pressSize(SCALES, 2, 1, 1)).toBe(2);
});
it('the clean screen has both, and the + and - keys', () => {
  const onSize = vi.fn();
  act(() => root.render(createElement(CleanControls, { onStep: () => {}, onShow: () => {}, onSize, size: '70%' })));
  press('Smaller words');
  press('Bigger words');
  act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '-' })));
  expect(onSize.mock.calls.map((c) => c[0])).toEqual([-1, 1, -1]);
});
it('on the wall every kind of words can be made smaller, and the next verse stays as this one was', () => {
  const slide = { kind: 'word', title: 'John 3:16', verses: [] };
  let scene = { kind: 'word', slide };
  const draw = () =>
    act(() =>
      root.render(createElement(WallPreview, { scene, label: 'x' }, createElement(PictureFit, { scene, onFit: (s) => (scene = s), onSlide: () => {} })))
    );
  draw();
  press('Smaller words');
  expect(scene.size).toBe(0.8);
  draw();
  press('Whole screen');
  expect(sceneOfSlide({ ...slide, title: 'John 3:17' })).toMatchObject({ kind: 'word', size: 0.8, whole: true });
});
