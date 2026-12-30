// @vitest-environment jsdom
// Darrell, 2026-12-30: "a human's going to be walking in front of the screen... The top half of the screen needs to be the content."
// And, when nobody is in front, the whole screen (DR-2537).
import { afterEach, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import WallStage, { WORDS_END } from '../components/wall/WallStage.jsx';
import { PictureFit } from '../components/wall/WallPreview.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
const show = (el) => {
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  act(() => root.render(el));
};
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const words = () => box.querySelector('[data-testid="wall-words"]');
const seal = () => box.querySelector('[data-testid="wall-seal"]');
const scenes = {
  welcome: { kind: 'welcome' },
  words: { kind: 'words', title: 'Praise Him', body: 'All day long' },
  countdown: { kind: 'countdown', title: 'We begin in', until: '2099-01-01T00:00:00Z' },
  word: { kind: 'word', slide: { title: 'John 1', verses: [{ v: 1, parts: [{ text: 'In the beginning was the Word' }] }] } },
};

for (const [kind, scene] of Object.entries(scenes)) {
  it(`${kind}: what is read is in the top half and the seal is under it`, () => {
    show(createElement(WallStage, { scene }));
    expect(WORDS_END).toBeLessThanOrEqual(55);
    expect(words().textContent.length).toBeGreaterThan(5);
    expect(words().getAttribute('style')).toContain(`${100 - WORDS_END}cqh`);
    expect(seal()).not.toBeNull();
    expect(words().contains(seal())).toBe(false);
  });
  it(`${kind}: the whole screen when it is asked for`, () => {
    show(createElement(WallStage, { scene: { ...scene, whole: true } }));
    expect(words().getAttribute('style')).toContain('6cqh 6cqw');
    expect(seal()).toBeNull();
  });
}

it('a picture is lifted above the people, whole, and goes back', () => {
  const picks = [];
  const pic = { kind: 'picture', piece: 'p', fit: 'fill' };
  show(createElement(PictureFit, { scene: pic, onFit: (s) => picks.push(s), onSlide: () => {} }));
  const press = (t) => act(() => [...box.querySelectorAll('button')].find((b) => b.textContent.includes(t)).click());
  press('Top half');
  expect(picks.at(-1)).toMatchObject({ high: true, fit: 'fill' });
  act(() => root.render(createElement(WallStage, { scene: picks.at(-1), picture: 'x.jpg' })));
  expect(box.querySelector('[data-testid="wall-stage-picture"]').style).toMatchObject({ height: `${WORDS_END + 6}%`, objectFit: 'contain' });
});

it('bigger words may run past the top half and are never cut there; a tap brings them back to it (DR-2559)', () => {
  let scene = { kind: 'word', slide: scenes.word.slide };
  const draw = () => {
    const el = createElement('div', null, createElement(WallStage, { scene }), createElement(PictureFit, { scene, onFit: (s) => (scene = s), onSlide: () => {} }));
    if (box?.isConnected) act(() => root.render(el));
    else show(el);
  };
  const press = (t) => act(() => [...box.querySelectorAll('button')].find((b) => b.textContent.includes(t)).click());
  const room = () => words().getAttribute('style');
  draw();
  expect(room()).toContain(`${100 - WORDS_END}cqh`);
  press('Bigger words');
  draw();
  expect(scene).toMatchObject({ past: true, size: 1.25 });
  expect(room()).not.toContain(`${100 - WORDS_END}cqh`);
  expect(words().style.overflow).toBe('');
  expect(words().firstChild.style.minHeight).toBe(`${WORDS_END - 5}cqh`); // small enough, they still stand in the top half
  press('Top half');
  draw();
  expect(room()).toContain(`${100 - WORDS_END}cqh`);
});
it('a countdown of days keeps its time in one piece and lets the days take their own line', () => {
  show(createElement(WallStage, { clock: () => 0, scene: { kind: 'countdown', title: 'Happy New Year in', size: 1.8, until: new Date(133615000).toISOString() } }));
  const timer = box.querySelector('[role="timer"]');
  expect(timer.textContent).toBe('1 day 13:06:55');
  expect(timer.style.whiteSpace).toBe('');
  expect(timer.querySelector('span')).toMatchObject({ textContent: '13:06:55', style: { whiteSpace: 'nowrap' } });
});
