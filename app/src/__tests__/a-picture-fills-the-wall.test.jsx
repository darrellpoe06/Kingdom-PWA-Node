// DR-2525, DR-2527: a flyer on the wall is what the person at the wall wants it to be, and the controls are not on it.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { FullPicture } from '../components/lovecorner/ChurchOfficeBoard.jsx';
import Lightbox from '../components/Lightbox.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root, asked, mouse;
const at = (id) => document.querySelector(`[data-testid="${id}"]`);
const press = (el) => act(async () => el.click());
const key = (on, k) => act(async () => at(on).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })));
const fits = () => [...at('wall-picture-fits').querySelectorAll('button')];
const show = (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() => root.render(el));
};
const flyer = (onClose = vi.fn()) => show(<FullPicture open={{ src: '/f.jpg', alt: 'Night of Praise flyer' }} onClose={onClose} closeRef={{ current: null }} />);
beforeEach(() => {
  localStorage.clear();
  mouse = true;
  window.matchMedia = (q) => ({ matches: /hover: hover/.test(q) && mouse, addEventListener() {}, removeEventListener() {} });
  asked = vi.fn(() => Promise.resolve());
  HTMLElement.prototype.requestFullscreen = asked;
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  delete HTMLElement.prototype.requestFullscreen;
  vi.useRealTimers();
});

it('opens in the window as it always has, wide and scrolling, with every other choice on it', async () => {
  flyer();
  expect(asked).not.toHaveBeenCalled();
  expect(at('church-office-full').dataset.fit).toBe('scroll');
  expect(at('church-office-full-img').style.width).toBe('100%');
  expect(fits().map((b) => b.textContent)).toEqual(['Wide, scroll', 'Whole, soft sides', 'Whole, black sides', 'Fill, no sides', 'Fill and move', 'Stretch']);
  for (const [i, k] of ['scroll', 'soft', 'black', 'fill', 'move', 'stretch'].entries()) {
    await press(fits()[i]);
    expect(at('church-office-full').dataset.fit).toBe(k);
  }
  expect(asked).not.toHaveBeenCalled(); // any of them without the whole screen
});
it('full screen goes on and off with whatever is chosen, and Escape leaves it before it closes the picture', async () => {
  const onClose = vi.fn();
  flyer(onClose);
  await press(fits()[3]);
  await press(at('picture-full-screen'));
  expect(asked).toHaveBeenCalledTimes(1);
  expect(at('church-office-full').dataset.full).toBe('true');
  expect(at('church-office-full').dataset.fit).toBe('fill');
  await key('church-office-full', 'ArrowDown');
  expect(at('church-office-full-img').style.objectPosition).toBe('5% 5%');
  await key('church-office-full', 'Escape');
  expect(at('church-office-full').dataset.full).toBe('false');
  expect(onClose).not.toHaveBeenCalled();
  await key('church-office-full', 'Escape');
  expect(onClose).toHaveBeenCalledTimes(1);
});
it('the choice is kept for the next picture', async () => {
  flyer();
  await key('church-office-full', '5');
  act(() => root.unmount());
  box.remove();
  flyer();
  expect(at('church-office-full').dataset.fit).toBe('move');
});
it('the controls leave when the mouse is still, stay while it moves, and come back when it moves again', () => {
  vi.useFakeTimers();
  flyer();
  const still = () => /wall-pic-still/.test(at('church-office-full').className);
  const nudge = () => act(() => at('church-office-full').dispatchEvent(new MouseEvent('pointermove', { bubbles: true })));
  const wait = (ms) => act(() => vi.advanceTimersByTime(ms));
  wait(2000);
  nudge();
  wait(2000);
  expect(still()).toBe(false); // still moving: not taken away in the middle
  wait(1000);
  expect(still()).toBe(true);
  nudge();
  expect(still()).toBe(false);
});
it('on a phone in the window there is no mouse, so they stay', () => {
  vi.useFakeTimers();
  mouse = false;
  flyer();
  act(() => vi.advanceTimersByTime(9000));
  expect(at('church-office-full').className).not.toMatch(/wall-pic-still/);
});
it('a photo set goes straight to the whole screen, and still covers the page where the browser refuses', async () => {
  delete HTMLElement.prototype.requestFullscreen;
  show(<Lightbox items={[{ src: '/a.jpg', alt: 'Kitchen' }]} index={0} onClose={vi.fn()} />);
  await press(at('picture-full-screen'));
  expect(at('wall-picture').parentElement).toBe(document.body);
  expect(at('wall-picture').dataset.fit).toBe('soft');
  expect(at('wall-picture-img').getAttribute('alt')).toBe('Kitchen');
  await press(at('wall-picture-close'));
  expect(at('wall-picture')).toBeNull();
});
