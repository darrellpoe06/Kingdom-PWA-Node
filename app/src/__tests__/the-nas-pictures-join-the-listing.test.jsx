// =============================================================================
// FROM THE NAS: a family picture joins a door, picked, never twice (DR-1002)
// =============================================================================
// Darrell, 2026-10-13: "Most of the properties have pictures already on the
// nas... why don't they show up", "The nas has all pictures period!!!... why
// not just pull from there?" The shelf is pinned here with the NAS stubbed
// (the real server is walked in scripts/e2e/door-journeys.mjs G2).
import { readFileSync } from 'node:fs';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const H = vi.hoisted(() => ({
  reachable: true,
  archivePhotos: [{ id: '9001', name: '20240123_144917.jpg', date: '2024-01-22', text: 'the porch, winter', thumb: 'data:image/jpeg;base64,THUMB' }],
  libraryPhotos: [{ id: '20240123_144917.jpg', name: '20240123_144917.jpg', date: '2024-01-23', text: '', thumb: null }],
  calls: [],
}));
vi.mock('../lib/nas-photos.js', async (orig) => {
  const real = await orig();
  return {
    ...real,
    hasBridgeToken: () => true,
    nasRoad: () => 'same-origin',
    fetchChannelMonths: async () => H.months || null,
    fetchChannelPhotos: async (channel, opts) => {
      H.calls.push(['archive', channel, opts]);
      if (H.failAt && H.failAt(opts)) return null;
      const all = H.archivePhotos.filter((p) => (!opts.month || p.date.startsWith(opts.month)) && (!opts.word || p.text.includes(opts.word)));
      return H.reachable ? { photos: all.slice(opts.offset, opts.offset + opts.limit), total: all.length } : null;
    },
    fetchLibrary: async (opts) => { H.calls.push(['library', opts]); return H.reachable ? { photos: H.libraryPhotos, total: H.libraryPhotos.length, month: opts.month } : null; },
    fetchListingPhoto: async (channel, id) => { H.calls.push(['listing', channel, id]); return { ok: true, id, name: '20240123_144917.jpg', date: '2024-01-22', width: 1920, height: 1280, bytes: 10, image: 'data:image/jpeg;base64,FULL' }; },
    fetchLibraryPhoto: async (name, opts) => { H.calls.push(['library-photo', name, opts]); return { ok: true, id: name, name, date: '2024-01-23', width: opts?.max === 480 ? 480 : 1920, image: `data:image/jpeg;base64,${opts?.max === 480 ? 'SMALL' : 'FULL'}` }; },
  };
});

import { NasShelf, GalleryTab } from '../modules/properties/DoorTabs.jsx';
import { archiveOf } from '../modules/properties/apartment.js';
import { nasSource, nasLibrarySource, thisMonth, SOURCE_RE } from '../lib/nas-photos.js';

let container, root;
afterEach(() => { if (root) act(() => root.unmount()); if (container) container.remove(); root = container = null; H.calls = []; H.reachable = true; H.months = null; H.failAt = null; });

async function mount(props) {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => { root = createRoot(container); root.render(createElement(NasShelf, props)); });
  for (let i = 0; i < 8; i++) await act(async () => { await Promise.resolve(); });
}
async function tap(el) { await act(async () => { el.click(); }); for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); }); }
const noteSaid = () => (container.querySelector('[data-testid="nas-shelf-note"]') || container.querySelector('[data-testid="nas-big-note"]')).textContent;
const door = { id: 'door-1', instance_id: 'inst-1' };

describe('the source of a NAS picture', () => {
  it('is a NAS shape or nothing', () => {
    expect(nasSource('805NProspect', '9001')).toBe('nas:805NProspect:9001');
    expect(nasSource('bad name', '9001')).toBe('');
    expect(nasLibrarySource('20240123_144917.jpg')).toBe('nas:library:20240123_144917.jpg');
    expect(nasLibrarySource('../etc/passwd')).toBe('');
    expect(SOURCE_RE.test('http://elsewhere/x.jpg')).toBe(false);
    expect(thisMonth(new Date(2026, 9, 13))).toBe('2026-10');
  });
});

describe('the From the NAS shelf', () => {
  it('lists the door\'s archive with the read timed, and USE ON THE LISTING files it as advertising with its source', async () => {
    const adds = [];
    let done = 0;
    await mount({ door, archive: '805NProspect', nasFiled: {}, recordKind: 'move-in-condition', onAdd: async (row) => { adds.push(row); return { ok: true }; }, onDone: () => { done += 1; } });
    expect(container.querySelector('[data-testid="nas-shelf-timing"]').textContent).toMatch(/1 picture · read in \d+\.\d s over the same-origin road/);
    expect(H.calls[0]).toEqual(['archive', '805NProspect', { limit: 48, offset: 0 }]);
    await tap(container.querySelector('[data-testid="nas-open-9001"]'));
    await tap(container.querySelector('[data-testid="nas-use-9001"]'));
    expect(adds).toHaveLength(1);
    expect(adds[0]).toMatchObject({ instance_id: 'inst-1', rental_ref: 'door-1', kind: 'listing', caption: 'the porch, winter', storage_path: 'data:image/jpeg;base64,FULL', thumb_path: 'data:image/jpeg;base64,THUMB', source: 'nas:805NProspect:9001', taken_at: '2024-01-22T12:00:00Z' });
    expect(noteSaid()).toBe('On the listing.');
    expect(done).toBe(1);
  });

  it('KEEP AS A RECORD files it under the record kind the form holds, never as advertising', async () => {
    const adds = [];
    await mount({ door, archive: '805NProspect', nasFiled: {}, recordKind: 'move-out-condition', onAdd: async (row) => { adds.push(row); return { ok: true }; } });
    await tap(container.querySelector('[data-testid="nas-open-9001"]'));
    expect(container.querySelector('[data-testid="nas-keep-9001"]').textContent).toContain('Keep as a record (move out condition)');
    await tap(container.querySelector('[data-testid="nas-keep-9001"]'));
    expect(adds[0].kind).toBe('move-out-condition');
    expect(noteSaid()).toBe('Kept as move out condition.');
  });

  it('a picture already on this door says so and offers no second copy', async () => {
    await mount({ door, archive: '805NProspect', nasFiled: { 'nas:805NProspect:9001': 'ph-1' }, recordKind: 'turn', onAdd: async () => ({ ok: true }) });
    await tap(container.querySelector('[data-testid="nas-open-9001"]'));
    expect(container.querySelector('[data-testid="nas-tile-9001-filed"]').textContent).toBe('On this door already.');
    expect(container.querySelector('[data-testid="nas-use-9001"]')).toBeNull();
  });

  it('the whole library by month is read as folders, and a picture with no thumbnail is given a small one', async () => {
    const adds = [];
    await mount({ door: { ...door, id: 'door-lib' }, archive: '', nasFiled: null, recordKind: 'turn', onAdd: async (row) => { adds.push(row); return { ok: true }; } });
    expect(container.querySelector('[data-testid="nas-shelf-pick"]').value).toBe('library');
    expect(H.calls[0][0]).toBe('library');
    expect(H.calls[0][1].month).toMatch(/^20\d{2}-\d{2}$/);
    const monthInput = container.querySelector('[data-testid="nas-month"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => { setter.call(monthInput, '2024-01'); monthInput.dispatchEvent(new Event('input', { bubbles: true })); });
    for (let i = 0; i < 6; i++) await act(async () => { await Promise.resolve(); });
    expect(H.calls.some((c) => c[0] === 'library' && c[1].month === '2024-01')).toBe(true);
    await tap(container.querySelector('[data-testid="nas-open-20240123_144917.jpg"]'));
    await tap(container.querySelector('[data-testid="nas-use-20240123_144917.jpg"]'));
    expect(adds[0]).toMatchObject({ kind: 'listing', source: 'nas:library:20240123_144917.jpg', storage_path: 'data:image/jpeg;base64,FULL', thumb_path: 'data:image/jpeg;base64,SMALL', taken_at: '2024-01-23T12:00:00Z' });
  });

  it('PROVEN-TO-CATCH: an unreachable NAS is said, never "none"; a refused copy is said with its reason', async () => {
    H.reachable = false;
    await mount({ door, archive: '805NProspect', nasFiled: {}, recordKind: 'turn', onAdd: async () => ({ ok: true }) });
    expect(container.querySelector('[data-testid="nas-shelf-unreachable"]').textContent).toContain('could not be reached');
    expect(container.querySelectorAll('[data-testid^="nas-tile-"]')).toHaveLength(0);
    await act(async () => root.unmount()); root = null; container.remove();
    H.reachable = true;
    await mount({ door, archive: '805NProspect', nasFiled: {}, recordKind: 'turn', onAdd: async () => ({ ok: false, reason: 'insert-failed', error: 'column "source" of relation "property_photos" does not exist' }) });
    await tap(container.querySelector('[data-testid="nas-open-9001"]'));
    await tap(container.querySelector('[data-testid="nas-use-9001"]'));
    expect(noteSaid()).toContain('the database is still being updated');
  });
});

// Darrell, 2026-10-21, the worker's Pictures tab on 709 Commercial St reading
// "No pictures on this property yet" while this shelf held 121: "1099 worker
// won't see pictures of the property?... Yes it does on the other edit side...
// my point." Then: "Landlord chooses what to show some or all?" (DR-1162).
describe('the landlord files some or all of the archive to the door\'s record', () => {
  const THREE = [
    { id: '9001', name: 'a.jpg', date: '2024-11-04', text: 'front room', thumb: 'data:image/jpeg;base64,T1' },
    { id: '9002', name: 'b.jpg', date: '2024-11-04', text: 'hall', thumb: 'data:image/jpeg;base64,T2' },
    { id: '9003', name: 'c.jpg', date: '2024-11-04', text: 'kitchen', thumb: 'data:image/jpeg;base64,T3' },
  ];
  it('ticked pictures are filed as records in one move, each once, the gallery refreshed once', async () => {
    H.archivePhotos = THREE;
    const adds = []; let done = 0;
    await mount({ door, archive: '709CommercialSt', nasFiled: {}, recordKind: 'move-in-condition', onAdd: async (row) => { adds.push(row); return { ok: true }; }, onDone: () => { done += 1; } });
    expect(container.querySelector('[data-testid="nas-file-ticked"]'), 'nothing ticked, nothing to press').toBeNull();
    await tap(container.querySelector('[data-testid="nas-tick-9001"]'));
    await tap(container.querySelector('[data-testid="nas-tick-9003"]'));
    expect(container.querySelector('[data-testid="nas-file-ticked"]').textContent).toBe('Keep 2 ticked as records');
    await tap(container.querySelector('[data-testid="nas-file-ticked"]'));
    for (let i = 0; i < 12; i += 1) await act(async () => { await Promise.resolve(); });
    expect(adds.map((a) => a.source)).toEqual(['nas:709CommercialSt:9001', 'nas:709CommercialSt:9003']);
    expect(adds.every((a) => a.kind === 'move-in-condition')).toBe(true);
    expect(noteSaid()).toBe('2 of 2 filed as move in condition.');
    expect(done, 'PROVEN TO CATCH: one refresh for the batch, never one per picture (DR-0947)').toBe(1);
    H.archivePhotos = [{ id: '9001', name: '20240123_144917.jpg', date: '2024-01-22', text: 'the porch, winter', thumb: 'data:image/jpeg;base64,THUMB' }];
  });

  it('FILE ALL walks the whole archive, skips what is on the door already, counts what landed and what did not', async () => {
    H.archivePhotos = THREE;
    const adds = []; let done = 0;
    const onAdd = async (row) => { adds.push(row); return row.source.endsWith('9003') ? { ok: false, reason: 'insert-failed', error: 'duplicate' } : { ok: true }; };
    await mount({ door, archive: '709CommercialSt', nasFiled: { 'nas:709CommercialSt:9002': 'already' }, recordKind: 'work-order-before', onAdd, onDone: () => { done += 1; } });
    const all = container.querySelector('[data-testid="nas-file-all"]');
    expect(all.textContent).toBe('Copy all 3 as records');
    await tap(all);
    for (let i = 0; i < 16; i += 1) await act(async () => { await Promise.resolve(); });
    expect(H.calls.filter((c) => c[0] === 'archive').length, 'the archive is paged from the NAS for the whole, not the 24 on screen').toBeGreaterThanOrEqual(2);
    expect(adds.map((a) => a.source), 'the picture already on the door is not sent twice').toEqual(['nas:709CommercialSt:9001', 'nas:709CommercialSt:9003']);
    expect(noteSaid()).toBe('1 of 2 filed as work order before; 1 did not land.');
    expect(done).toBe(1);
    H.archivePhotos = [{ id: '9001', name: '20240123_144917.jpg', date: '2024-01-22', text: 'the porch, winter', thumb: 'data:image/jpeg;base64,THUMB' }];
  });

  it('a tile already on the door offers no tick, and nothing to file says so instead of a dead button', async () => {
    H.archivePhotos = THREE;
    await mount({ door, archive: '709CommercialSt', nasFiled: { 'nas:709CommercialSt:9001': 'a', 'nas:709CommercialSt:9002': 'b', 'nas:709CommercialSt:9003': 'c' }, recordKind: 'move-in-condition', onAdd: async () => ({ ok: true }) });
    expect(container.querySelector('[data-testid="nas-tick-9001"]')).toBeNull();
    expect(container.querySelector('[data-testid="nas-batch"]'), 'every picture is filed, so there is no batch to offer').toBeNull();
    H.archivePhotos = [{ id: '9001', name: '20240123_144917.jpg', date: '2024-01-22', text: 'the porch, winter', thumb: 'data:image/jpeg;base64,THUMB' }];
  });
});

// Darrell, 2026-12-24, over 1,571 pictures of 805 with 24 on the screen: "Can't
// find the front door view of 805... we have a nas full of images... why can't
// I get them?! This red button does not help or bring in the pictures or even
// let me see what is available?! Fix it!" (DR-2304)
describe('every picture on the NAS can be looked at and used', () => {
  const MANY = Array.from({ length: 1571 }, (_, i) => ({ id: String(20000 + i), name: `p${i}.jpg`, date: i < 900 ? '2024-12-06' : '2023-05-02', text: i === 1500 ? 'front door' : '', thumb: 'data:image/jpeg;base64,T' }));
  const one = H.archivePhotos;
  afterEach(() => { H.archivePhotos = one; });
  const pick = async (id, value) => {
    const el = container.querySelector(`[data-testid="${id}"]`);
    const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
    await act(async () => { set.call(el, value); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); });
    for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); });
  };
  const newDoor = (n) => ({ id: `door-many-${n}`, instance_id: 'inst-1' });

  it('the last of 1,571 is as reachable as the first', async () => {
    H.archivePhotos = MANY;
    await mount({ door: newDoor(1), archive: '805NProspect', nasFiled: {}, onAdd: async () => ({ ok: true }) });
    expect(container.querySelectorAll('[data-testid^="nas-open-"]')).toHaveLength(48);
    expect(container.querySelector('[data-testid="nas-page-top"]').options).toHaveLength(33);
    await pick('nas-page-top', '32');
    expect(container.querySelector('[data-testid="nas-open-21570"]'), 'PROVEN TO CATCH: the oldest picture').not.toBeNull();
    expect(container.querySelector('[data-testid="nas-shelf-timing"]').textContent).toContain('1537 to 1571 of 1571');
  });

  // Darrell, 2026-12-24, "97 to 96 of 66 pictures. Nothing here.": "What is happening?!!!!"
  it('PROVEN TO CATCH: a page that is not there goes to the last one that is, and a new home starts fresh', async () => {
    H.archivePhotos = MANY;
    const d = newDoor('shrank');
    await mount({ door: d, archive: '709CommercialSt', nasFiled: {}, onAdd: async () => ({ ok: true }) });
    await pick('nas-page-top', '2');
    await act(async () => root.unmount()); container.remove();
    H.archivePhotos = MANY.slice(0, 66);
    await mount({ door: d, archive: '709CommercialSt', nasFiled: {}, onAdd: async () => ({ ok: true }) });
    expect(container.querySelector('[data-testid="nas-shelf-timing"]').textContent).toContain('49 to 66 of 66');
    expect(container.querySelectorAll('[data-testid^="nas-open-"]')).toHaveLength(18);
    expect(readFileSync('src/modules/properties/PropertiesApp.jsx', 'utf8')).toMatch(/<GalleryTab\s+(\/\/[^\n]*\s+)*key=\{rentalId/);
  });

  it('pictures the NAS cannot find are one line, not a wall of file names', async () => {
    H.archivePhotos = [{ ...MANY[0] }, { ...MANY[1], thumb: null, name: '1000012002.jpg' }];
    await mount({ door: newDoor('gone'), archive: '709CommercialSt', nasFiled: {}, onAdd: async () => ({ ok: true }) });
    expect(container.textContent).not.toContain('1000012002');
    expect(container.querySelector('[data-testid="nas-missing"]').textContent).toContain('1 of the 2 on this page cannot be shown yet');
    await tap(container.querySelector('[data-testid="nas-missing"] button'));
    expect(container.textContent).toContain('1000012002');
  });

  it('a month and a word find the front door', async () => {
    H.archivePhotos = MANY; H.months = [{ month: '2024-12', count: 900 }, { month: '2023-05', count: 671 }];
    await mount({ door: newDoor(2), archive: '805NProspect', nasFiled: {}, onAdd: async () => ({ ok: true }) });
    await pick('nas-archive-month', '2023-05');
    await pick('nas-word', 'front');
    await act(async () => { container.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); });
    expect([...container.querySelectorAll('[data-testid^="nas-open-"]')].map((e) => e.dataset.testid)).toEqual(['nas-open-21500']);
  });

  it('a server that cannot find by month offers no month and no word box', async () => {
    await mount({ door: newDoor(3), archive: '805NProspect', nasFiled: {}, onAdd: async () => ({ ok: true }) });
    expect(container.querySelector('[data-testid="nas-archive-month"]')).toBeNull();
    expect(container.querySelector('[data-testid="nas-word"]')).toBeNull();
  });

  it('a tap opens it large where it was tapped, Next goes on, and one tap makes it the front picture', async () => {
    H.archivePhotos = MANY;
    const adds = [];
    await mount({ door: newDoor(4), archive: '805NProspect', nasFiled: {}, frontOrder: 0, onAdd: async (row) => { adds.push(row); return { ok: true, photo: { id: 'ph-9' } }; } });
    await tap(container.querySelector('[data-testid="nas-open-20004"]'));
    const tile = container.querySelector('[data-testid="nas-tile-20004"]');
    expect(tile.nextElementSibling.dataset.testid, 'right after the tile that was tapped').toBe('nas-big');
    expect(container.querySelector('[data-testid="nas-big"] img').src).toContain('FULL');
    await tap(container.querySelector('[data-testid="nas-big-next"]'));
    expect(tile.nextElementSibling.dataset.testid, 'the large picture stays put').toBe('nas-big');
    await tap(container.querySelector('[data-testid="nas-front-20005"]'));
    expect(adds[0]).toMatchObject({ kind: 'listing', source: 'nas:805NProspect:20005', sort_order: 0 });
    expect(noteSaid()).toMatch(/^This is the front picture of this home now\./);
    expect(container.querySelector('[data-testid="nas-tile-20005-filed"]')).not.toBeNull();
  });

  it('one that is here already is moved to the front, not copied, and a refusal is said', async () => {
    const adds = []; const fronts = [];
    const p = { archive: '805NProspect', nasFiled: { 'nas:805NProspect:9001': 'ph-1' }, frontOrder: -10, onAdd: async (r) => { adds.push(r); return { ok: true }; } };
    await mount({ ...p, door: newDoor(5), onFront: async (id, n) => { fronts.push([id, n]); return { ok: true }; } });
    await tap(container.querySelector('[data-testid="nas-open-9001"]'));
    await tap(container.querySelector('[data-testid="nas-front-9001"]'));
    expect(fronts).toEqual([['ph-1', -10]]); expect(adds).toEqual([]);
    await act(async () => root.unmount()); container.remove();
    await mount({ ...p, door: newDoor(6), onFront: async () => ({ ok: false, reason: 'update-failed' }) });
    await tap(container.querySelector('[data-testid="nas-open-9001"]'));
    await tap(container.querySelector('[data-testid="nas-front-9001"]'));
    expect(noteSaid()).toBe('Not saved: update-failed.');
  });

  it('copying all saves as it reads: a slow page is asked again, and a lost one keeps what landed', async () => {
    H.archivePhotos = MANY.slice(0, 120);
    let slow = 1;
    H.failAt = (o) => (o.offset === 48 && slow-- > 0) || o.offset === 96;
    const adds = [];
    await mount({ door: newDoor(7), archive: '805NProspect', nasFiled: {}, recordKind: 'turn', pauseMs: 0, onAdd: async (row) => { adds.push(row); return { ok: true }; } });
    await act(async () => { container.querySelector('[data-testid="nas-file-all"]').click(); await new Promise((r) => { setTimeout(r, 400); }); });
    expect(adds, 'PROVEN TO CATCH: the old one saved nothing when any page failed').toHaveLength(96);
    expect(noteSaid()).toBe('96 of 120 filed as turn. The NAS stopped answering; press it again and it goes on from here.');
  });

  it('copying all is folded away, never the first or the loudest thing', () => {
    const src = readFileSync('src/modules/properties/NasShelf.jsx', 'utf8');
    expect(src.indexOf('nas-file-all')).toBeGreaterThan(src.indexOf('nas-tile-'));
    expect(src).toMatch(/<details[\s\S]*nas-file-all/);
    expect(src, 'nothing here moves the screen (DR-0274)').not.toMatch(/scrollIntoView|scrollTo/);
  });
});

// Darrell, 2026-12-24, on the Pictures tab: "From the NAS shows up ... before
// you see the listing pictures and the pictures that you're working with. That
// section should obviously show up first." (DR-2304)
describe('one row of tabs inside Pictures', () => {
  const pic = (i, kind) => ({ id: `ph-${i}`, rental_ref: 'door-g', kind, caption: `pic ${i}`, thumb_path: 'data:image/jpeg;base64,T', taken_at: '2024-12-06' });
  async function gallery(photos) {
    container = document.createElement('div');
    document.body.appendChild(container);
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(GalleryTab, { door: { id: 'door-g', instance_id: 'inst-1' }, photos, canManage: true, canAdd: true, archive: '805NProspect', nasFiled: {}, onAdd: async () => ({ ok: true }), namesOps: null }));
    });
    for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); });
  }

  it('PROVEN TO CATCH: a home with nothing listed opens on Listing, first, with its pictures there to tick and move', async () => {
    await gallery([pic(1, 'turn'), pic(2, 'turn'), pic(3, 'document-scan')]);
    const first = container.querySelector('[data-testid="gallery-kinds"] [role="tab"]');
    expect([first.textContent, first.getAttribute('aria-selected')]).toEqual(['listing (0)', 'true']);
    expect(container.querySelector('[data-testid="gallery-choose-ph-1"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="gallery-choose-ph-3"]'), 'a paper is not a picture of the home').toBeNull();
    await tap(container.querySelector('[data-testid="gallery-choose-ph-1"]'));
    expect(container.querySelector('[data-testid="gallery-move-to-listing"]').textContent).toBe('Move 1 to listing');
  });
  it('PROVEN TO CATCH: one row of tabs, one thing under it; the NAS is not read until Archive is opened (DR-2309)', async () => {
    H.calls.length = 0;
    await gallery([pic(1, 'turn'), pic(2, 'listing')]);
    const tabs = () => [...container.querySelectorAll('[data-testid="gallery-kinds"] [role="tab"]')];
    const on = () => tabs().filter((t) => t.getAttribute('aria-selected') === 'true').map((t) => t.textContent);
    expect(tabs()[0].textContent, 'Listing is first').toBe('listing (1)');
    expect(tabs().at(-1).textContent, 'PROVEN TO CATCH: the raw archive is last, always (DR-2309)').toBe('Archive');
    expect(on()).toEqual(['listing (1)']);
    expect(container.querySelectorAll('section')).toHaveLength(1);
    expect(H.calls).toEqual([]);
    await tap(container.querySelector('[data-testid="gallery-place-archive"]'));
    expect(on()).toEqual(['Archive']);
    expect(container.querySelector('[data-testid="nas-shelf"]')).not.toBeNull();
    expect(container.querySelectorAll('section')).toHaveLength(1);
    await tap(container.querySelector('[data-testid="gallery-place-add"]'));
    expect(container.querySelector('[data-testid="nas-shelf"]')).toBeNull();
    expect(container.textContent).toContain('Take a photo');
  });

  it('Pictures opens on Listing for every home, and on every kind only where there is none', async () => {
    await gallery([pic(1, 'turn'), pic(2, 'listing')]);
    expect(container.querySelector('[data-testid="gallery-choose-ph-2"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="gallery-choose-ph-1"]')).toBeNull();
    await act(async () => root.unmount()); container.remove();
    await gallery([pic(1, 'turn'), pic(3, 'inspection')]);
    expect(container.querySelectorAll('[data-testid^="gallery-choose-ph-"]')).toHaveLength(2);
  });

  it('564 records never bury the listing pictures, and are paged when asked for', async () => {
    await gallery([...Array.from({ length: 564 }, (_, i) => pic(i, 'turn')), pic('front', 'listing')]);
    const own = () => container.querySelectorAll('[data-testid^="gallery-choose-ph-"]');
    expect([...own()].map((e) => e.dataset.testid)).toEqual(['gallery-choose-ph-front']);
    await tap(container.querySelector('[data-testid="gallery-kind-all"]'));
    expect(own()).toHaveLength(48);
    expect(container.querySelector('[data-testid="nas-page-own-top"]').options).toHaveLength(12);
  });
});

// Darrell, 2026-12-24: "All the images at 805 should be available for all the
// apartments", and "Each door can have a different look from the archive picture".
describe('one archive for the building, each apartment its own look', () => {
  const at = (id, unit, extra = {}) => ({ id, slug: id, instance_id: 'i1', address: '805 North Prospect Avenue', unit, ...extra });
  const doors = [at('a1', 'Apt 1'), at('a2', 'Apt 2'), { ...at('k', ''), address: '1003 Koehn Drive' }, at('x', 'Apt 9', { instance_id: 'i2' })];
  const names = (m) => (r) => m[r.id] || '';
  it('an apartment with no archive on its record reads its building\'s', () => {
    expect(archiveOf(doors[1], doors, names({ a1: '805NProspect' }))).toBe('805NProspect');
    expect(archiveOf(doors[1], doors, names({ a1: '805NProspect', a2: 'Apt2Only' })), 'its own comes first').toBe('Apt2Only');
  });
  it('PROVEN TO CATCH: never another building, another family, or a guess between two', () => {
    expect(archiveOf(doors[2], doors, names({ a1: '805NProspect' }))).toBe('');
    expect(archiveOf(doors[3], doors, names({ a1: '805NProspect' }))).toBe('');
    expect(archiveOf(at('a3', 'Apt 3'), [...doors, at('a4', 'Apt 4')], names({ a1: 'One', a4: 'Two' }))).toBe('');
  });
  it('a picture made the front is a listing picture on this door alone', () => {
    expect(readFileSync('src/modules/properties/DoorTabs.jsx', 'utf8')).toContain("onPatch(id, { sort_order, kind: 'listing' })");
  });
});
