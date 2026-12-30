// DR-2525: a flyer on the wall is the whole flyer and nothing else.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { FullPicture } from '../components/lovecorner/ChurchOfficeBoard.jsx';
import Lightbox from '../components/Lightbox.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root, asked;
const at = (id) => document.querySelector(`[data-testid="${id}"]`);
const press = (el) => act(async () => el.click());
const show = (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() => root.render(el));
};
beforeEach(() => {
  asked = vi.fn(() => Promise.resolve());
  HTMLElement.prototype.requestFullscreen = asked;
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  delete HTMLElement.prototype.requestFullscreen;
  vi.useRealTimers();
});

it('one tap: the whole picture, the browser asked for the whole screen, and Escape comes back to the viewer', async () => {
  const onClose = vi.fn();
  show(<FullPicture open={{ src: '/f.jpg', alt: 'Night of Praise flyer' }} onClose={onClose} closeRef={{ current: null }} />);
  await press(at('picture-full-screen'));
  expect(asked).toHaveBeenCalledTimes(1);
  expect(at('wall-picture').parentElement).toBe(document.body);
  expect(at('wall-picture-img').getAttribute('src')).toBe('/f.jpg');
  await act(async () => at('wall-picture').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  expect(at('wall-picture')).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
});
it('the button leaves the wall by itself, and comes back when the mouse moves', async () => {
  vi.useFakeTimers();
  show(<FullPicture open={{ src: '/f.jpg', alt: 'Flyer' }} onClose={vi.fn()} closeRef={{ current: null }} />);
  await press(at('picture-full-screen'));
  act(() => vi.advanceTimersByTime(3000));
  expect(at('wall-picture').className).toMatch(/wall-pic-still/);
  act(() => at('wall-picture').dispatchEvent(new MouseEvent('pointermove', { bubbles: true })));
  expect(at('wall-picture').className).not.toMatch(/wall-pic-still/);
});
it('still covers the page where the browser refuses, and a photo set has it too', async () => {
  delete HTMLElement.prototype.requestFullscreen;
  show(<Lightbox items={[{ src: '/a.jpg', alt: 'Kitchen' }]} index={0} onClose={vi.fn()} />);
  await press(at('picture-full-screen'));
  expect(at('wall-picture-img').getAttribute('alt')).toBe('Kitchen');
  await press(at('wall-picture-close'));
  expect(at('wall-picture')).toBeNull();
});
