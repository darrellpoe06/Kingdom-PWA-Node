// EVERYTHING A PICTURE CAN DO, WHEREVER IT IS OPENED (DR-2311). Darrell,
// 2026-12-24: "Not a lot of options once you click on it... options and
// opportunities of stuff that's literally sitting in there". Mounted and tapped.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.mock('../lib/brand-stamp.js', async (real) => ({ ...(await real()), stampImage: async () => 'data:image/jpeg;base64,BBBB' }));
const { GalleryTab } = await import('../modules/properties/DoorTabs.jsx');
const { sendPicture } = await import('../modules/properties/PictureChoices.jsx');
const { homesForPicture, openJobsAt, putOnJob } = await import('../modules/properties/picture-choices-cloud.js');

const pic = (id, ref, caption, kind = 'listing') => ({
  id,
  rental_ref: ref,
  kind,
  caption,
  thumb_path: 'data:image/jpeg;base64,AAAA',
  storage_path: 'data:image/jpeg;base64,CCCC',
  sort_order: 10,
  archived_at: null,
  room_id: null,
});
const APT4 = { id: 'apt-4', slug: 's4', display_name: 'Apt 4', instance_id: 'i', address: '805 North Prospect Avenue', unit: 'Apt 4' };
const APT2 = { ...APT4, id: 'apt-2', slug: 's2', display_name: 'Apt 2', unit: 'Apt 2' };
const APT1 = { ...APT4, id: 'apt-1', slug: 's1', display_name: 'Apt 1', unit: 'Apt 1' };

let box;
let root;
const wait = async (n = 10) => {
  for (let i = 0; i < n; i += 1)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1));
    });
};
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const tap = async (el) => {
  expect(el, 'nothing to tap').toBeTruthy();
  await act(async () => {
    el.click();
  });
  await wait();
};
const type = async (el, v) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
};
afterEach(() => {
  if (root) act(() => root.unmount());
  box?.remove();
  root = box = null;
});
const ops = () => ({
  homes: vi.fn(async () => ({
    ok: true,
    homes: [
      { ...APT4, lives: true, on: false },
      { ...APT2, on: false },
      { ...APT1, on: true },
    ],
  })),
  putOnHome: vi.fn(async () => ({ ok: true })),
  jobs: vi.fn(async () => ({ ok: true, jobs: [{ id: 'j1', title: 'Paint the hall' }], tenanted: true })),
  putOnJob: vi.fn(async ({ job, title }) => ({ ok: true, job: job || { id: 'new', title } })),
});
const mount = async (props) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  await act(async () => {
    root = createRoot(box);
    root.render(
      createElement(GalleryTab, {
        door: { id: 'apt-2', instance_id: 'i' },
        doorLabel: '805 Apt 2',
        rooms: [],
        photos: [],
        canManage: true,
        canAdd: true,
        onPatch: vi.fn(),
        onPlaceBuilding: vi.fn(async () => ({ ok: true })),
        ...props,
      })
    );
  });
  await wait();
};
const EVERY = ['pic-full', 'pic-send', 'pic-save', 'pic-job', 'pic-homes', 'pic-words', 'pic-remove'];

describe('the same choices on every picture', () => {
  it('PROVEN TO CATCH: a picture of the building, opened large, offers all of them and not two buttons', async () => {
    const o = ops();
    const onPatch = vi.fn();
    await mount({ openOn: 'building', buildingPhotos: [pic('b', 'apt-4', 'Kitchen')], buildingDoors: [APT4], pictureOps: o, onPatch });
    expect(o.homes, 'nothing is read until asked for').not.toHaveBeenCalled();
    await tap(at('building-pool').querySelector('li button'));
    for (const id of EVERY) expect(at(id), id).toBeTruthy();
    // Any home of the building, from here.
    await tap(at('pic-homes'));
    expect(at('pic-home-apt-4').disabled, 'where it lives is a fact, not a switch').toBe(true);
    expect(at('pic-home-apt-1').checked).toBe(true);
    await tap(at('pic-home-apt-2'));
    expect(o.putOnHome.mock.calls[0].slice(1)).toEqual(['b', true]);
    expect(at('pic-said').textContent).toContain('Apt 2');
    // What it says, corrected where it is seen.
    await tap(at('pic-words'));
    await type(box.querySelector('input[placeholder="Caption"]'), 'Kitchen and living room');
    await tap(at('photo-edit-save'));
    expect(onPatch).toHaveBeenCalledWith('b', { caption: 'Kitchen and living room' });
    // Large.
    await tap(at('pic-full'));
    expect(box.querySelector('[role="dialog"]')).toBeTruthy();
  });
  it('a picture of this home and a shared one have the same set, under More', async () => {
    await mount({ photos: [pic('a', 'apt-2', 'Front')], sharedPhotos: [pic('s', 'apt-9', 'Hall')], sharedDoors: [APT1], pictureOps: ops() });
    await tap(at('more-a'));
    for (const id of EVERY) expect(at(id), id).toBeTruthy();
    await tap(at('gallery-place-shared'));
    await tap(at('more-s'));
    for (const id of EVERY) expect(at(id), id).toBeTruthy();
  });
  it('goes on an open job, or starts one, and says a tenant sees it', async () => {
    const o = ops();
    await mount({ photos: [pic('a', 'apt-2', 'Front')], pictureOps: o, actAs: 'manager' });
    await tap(at('more-a'));
    await tap(at('pic-job'));
    expect(at('pic-job-form').textContent).toContain('tenant here sees');
    expect(at('pic-job-save').disabled, 'a job with no name is not started').toBe(true);
    await type(at('pic-job-title'), 'Fix the step');
    await tap(at('pic-job-save'));
    expect(o.putOnJob.mock.calls[0][0]).toMatchObject({
      rentalId: 'apt-2',
      job: null,
      title: 'Fix the step',
      role: 'manager',
      image: 'data:image/jpeg;base64,CCCC',
    });
    await type(at('pic-job-pick'), 'j1');
    await tap(at('pic-job-save'));
    expect(o.putOnJob.mock.calls[1][0].job.id).toBe('j1');
  });
  it('a worker who only adds pictures is not offered changes', async () => {
    await mount({ photos: [pic('a', 'apt-2', 'Front')], canManage: false, pictureOps: ops() });
    expect(at('more-a')).toBeNull();
  });
});

describe('sending', () => {
  it('uses the phone’s own Send with the picture itself; false where there is none', async () => {
    const nav = { canShare: () => true, share: vi.fn(async () => {}) };
    expect(await sendPicture('data:image/jpeg;base64,BBBB', 'poe.jpg', 'Kitchen', nav)).toBe(true);
    expect(nav.share.mock.calls[0][0].files[0].name).toBe('poe.jpg');
    expect(await sendPicture('data:image/jpeg;base64,BBBB', 'poe.jpg', '', {})).toBe(false);
  });
});

// A small stand-in for the database: answers by table, records what is written.
function db(tables, wrote = []) {
  return {
    wrote,
    auth: { getUser: async () => ({ data: { user: { id: 'u' } } }) },
    from: (t) => {
      const a = { data: tables[t] ?? [], error: null };
      const b = {};
      for (const m of ['select', 'eq', 'in', 'or', 'order']) b[m] = () => b;
      b.single = async () => ({ data: Array.isArray(a.data) ? a.data[0] : a.data, error: null });
      b.insert = (row) => {
        wrote.push([t, row]);
        const w = { select: () => ({ single: async () => ({ data: { id: 'made', ...row }, error: null }) }) };
        w.then = (r) => r({ error: tables[`${t}!`] || null });
        return w;
      };
      b.then = (r) => r(a);
      return b;
    },
  };
}
describe('what is read and written', () => {
  it('the homes are this building’s and no other family’s', async () => {
    const far = { ...APT1, id: 'far', address: '709 Commercial St' };
    const other = { ...APT1, id: 'other', instance_id: 'x' };
    const r = await homesForPicture(pic('p', 'apt-4', ''), db({ rentals: [APT4, APT2, far, other], door_photo_order: [{ rental_id: 'apt-2' }] }));
    expect(r.homes.map((h) => [h.id, h.lives, h.on])).toEqual([
      ['apt-4', true, false],
      ['apt-2', false, true],
    ]);
  });
  it('finished jobs are not offered', async () => {
    const r = await openJobsAt(
      'apt-2',
      db({
        rentals: [APT2],
        tenant_maintenance_requests: [
          { id: 1, status: 'resolved' },
          { id: 2, status: 'submitted' },
          { id: 3, status: 'declined' },
        ],
      })
    );
    expect(r.jobs.map((j) => j.id)).toEqual([2]);
  });
  it('a new job is filed on this home with the picture; a picture that fails says the job was still started', async () => {
    const good = db({ rentals: [APT2], rental_tenancies: [{ id: 't1' }] });
    expect((await putOnJob({ rentalId: 'apt-2', title: 'Fix the step', image: 'data:x' }, good)).ok).toBe(true);
    expect(good.wrote[0][1]).toMatchObject({ rental_id: 'apt-2', tenancy_id: 't1', title: 'Fix the step', created_by_role: 'landlord' });
    expect(good.wrote[1]).toEqual(['request_documentation', expect.objectContaining({ request_id: 'made', image_data: 'data:x', author_user_id: 'u' })]);
    const bad = db({ rentals: [APT2], 'request_documentation!': { message: 'too large' } });
    const r = await putOnJob({ rentalId: 'apt-2', title: 'Fix the step', image: 'data:x' }, bad);
    expect(r).toMatchObject({ ok: false, job: { id: 'made' } });
    expect(r.reason).toContain('the job was started');
  });
});
