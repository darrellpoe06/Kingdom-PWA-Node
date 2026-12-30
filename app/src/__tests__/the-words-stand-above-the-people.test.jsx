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
