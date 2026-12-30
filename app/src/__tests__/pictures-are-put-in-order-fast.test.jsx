// @vitest-environment jsdom
// Darrell, 2026-12-24: "Why does it take so long to move a listing picture in the
// order you want? Can we just drag and move these? Is there an easier way than
// just a left or right arrow?... keep that, and also add others." (DR-2308)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.mock('../lib/nas-photos.js', async (orig) => ({ ...(await orig()), hasBridgeToken: () => false }));
import { GalleryTab } from '../modules/properties/DoorTabs.jsx';
import { moveTo, startOf } from '../modules/properties/PictureOrder.jsx';
import { arrangePhotos } from '../modules/properties/picture-order-cloud.js';

const pic = (id, kind = 'listing', sort_order = null) => ({
  id,
  rental_ref: 'd',
  kind,
  caption: id,
  thumb_path: 'data:image/jpeg;base64,T',
  sort_order,
  taken_at: null,
});
const FOUR = ['a', 'b', 'c', 'd'].map((x) => pic(x));
let box;
let root;
let saves;
let answer;
beforeEach(() => {
  vi.useFakeTimers();
  saves = [];
  answer = { ok: true };
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.useRealTimers();
});
const draw = async (photos) => {
  await act(async () => {
    root.render(
      createElement(GalleryTab, {
        door: { id: 'd', instance_id: 'i' },
        photos,
        canManage: true,
        canAdd: false,
        namesOps: null,
        onPatch: () => {
          throw new Error('one picture at a time is what was slow');
        },
        onArrangePhotos: async (ids, start) => {
          saves.push([ids.join(''), start]);
          return answer;
        },
      })
    );
  });
};
const mount = async (photos = FOUR) => {
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await draw(photos);
};
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const order = () => [...box.querySelectorAll('[data-testid^="gallery-choose-"][type="checkbox"]')].map((e) => e.dataset.testid.slice(-1)).join('');
const small = () => [...box.querySelectorAll('[data-order-id]')].map((e) => e.dataset.orderId).join('');
const click = async (el) => {
  await act(async () => {
    el.click();
  });
};
const later = async (ms) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};
const pointer = async (el, type, o = {}) => {
  const e = new Event(type, { bubbles: true });
  Object.assign(e, { clientX: 0, clientY: 0, button: 0, pointerType: 'touch', ...o });
  await act(async () => {
    el.dispatchEvent(e);
  });
};

describe('moving a picture is instant and saved once', () => {
  it('PROVEN TO CATCH: three quick arrow taps move it three places with one save', async () => {
    await mount();
    for (let i = 0; i < 3; i += 1)
      await click([...box.querySelectorAll('li')].find((l) => l.querySelector('[data-testid="gallery-choose-a"]')).querySelector('[aria-label="Move later"]'));
    expect(order(), 'on screen before anything is saved').toBe('bcda');
    expect(saves).toEqual([]);
    await later(1000);
    expect(saves).toEqual([['bcda', 10]]);
    expect(at('order-said').textContent).toBe('Order saved.');
  });

  it('a place number takes it straight there', async () => {
    await mount();
    const sel = at('place-d');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(sel, '0');
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(order()).toBe('dabc');
  });

  it('a save that is refused puts them back and says why', async () => {
    answer = { ok: false, reason: 'no signal' };
    await mount();
    await click(box.querySelector('[aria-label="Move later"]:not(:disabled)'));
    await later(1000);
    expect(order()).toBe('abcd');
    expect(at('order-said').textContent).toContain('no signal');
  });
});

describe('the whole order on one screen', () => {
  it('tap 1, 2: those lead, the rest follow, one save', async () => {
    await mount();
    await click(at('set-the-order'));
    await click(at('order-c'));
    await click(at('order-a'));
    await click(at('picture-order-save'));
    expect(order()).toBe('cabd');
    await later(10);
    expect(saves).toEqual([['cabd', 10]]);
  });

  it('press, hold and drag moves it; a quick slide scrolls and moves nothing', async () => {
    await mount();
    await click(at('set-the-order'));
    const tile = (id) => box.querySelector(`[data-order-id="${id}"]`);
    document.elementFromPoint = () => tile('a');
    await pointer(at('order-d'), 'pointerdown');
    await pointer(at('order-d'), 'pointermove', { clientY: 60 });
    await later(500);
    expect(small(), 'PROVEN TO CATCH: scrolling the page must not move a picture').toBe('abcd');
    await pointer(at('order-d'), 'pointerup');
    await pointer(at('order-d'), 'pointerdown');
    await later(300);
    await pointer(at('order-d'), 'pointermove', { clientY: 60 });
    await pointer(at('order-d'), 'pointerup');
    expect(small()).toBe('dabc');
    await click(at('order-d')); // the click a browser sends after letting go is not a tap
    await click(at('picture-order-save'));
    expect(order()).toBe('dabc');
    delete document.elementFromPoint;
  });
});

describe('where the numbers go', () => {
  it('the listing leads the home; ordering records never changes its cover', () => {
    const all = [pic('l1', 'listing', 10), pic('l2', 'listing', 20), pic('r1', 'turn', 5), pic('r2', 'turn')];
    expect(startOf(['l2', 'l1'], all, true)).toBeLessThan(5 - 10);
    expect(startOf(['r2', 'r1'], all, false)).toBe(30);
    expect(moveTo(['a', 'b', 'c'], 'a', 99)).toEqual(['b', 'c', 'a']);
  });

  it('the cloud says when only some could be moved, and still works before 0374 lands', async () => {
    expect(await arrangePhotos('d', ['a', 'b'], 10, { rpc: async () => ({ data: 1 }) })).toMatchObject({ ok: false });
    const wrote = [];
    const old = {
      rpc: async () => ({ error: { message: 'Could not find the function public.arrange_photos' } }),
      from: () => ({
        update: (p) => ({
          eq: async (_k, id) => {
            wrote.push([id, p.sort_order]);
            return {};
          },
        }),
      }),
    };
    expect(await arrangePhotos('d', ['a', 'b'], 10, old)).toEqual({ ok: true });
    expect(wrote).toEqual([
      ['a', 10],
      ['b', 20],
    ]);
  });
});
