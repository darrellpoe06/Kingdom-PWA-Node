// @vitest-environment jsdom
// Darrell, 2026-12-28: managers are not able to delete anyone's information at all. Only he and his wife (0428). The database
// holds it; here a manager is not handed the button either, and is told why if one is ever pressed.
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { FilesTab, RoomsTab } from '../modules/properties/DoorTabs.jsx';
import { patchDocument } from '../modules/properties/cloud.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
const show = async (el) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(el));
};
afterEach(() => {
  act(() => root && root.unmount());
  root = null;
  document.body.innerHTML = '';
});
const door = { id: 'r1', instance_id: 'i1' };
const files = (over) => (
  <FilesTab door={door} documents={[{ id: 'd1', title: 'Lease', kind: 'lease', rental_ref: 'r1' }]} canManage onPatch={() => {}} onAdd={() => {}} {...over} />
);
const rooms = (over) => (
  <RoomsTab door={door} rooms={[{ id: 'k', name: 'Kitchen', kind: 'kitchen', rental_ref: 'r1' }]} canManage onPatch={() => {}} onAdd={() => {}} {...over} />
);
const removes = () => [...box.querySelectorAll('button')].filter((b) => /^Remove$/.test(b.textContent.trim())).length;

describe('a manager removes nothing', () => {
  it.each([
    ['papers', files],
    ['rooms', rooms],
  ])('%s: the owner has Remove, a manager does not', async (_n, el) => {
    await show(el({ canRemove: true }));
    expect(removes()).toBe(1);
    act(() => root.unmount());
    root = null;
    document.body.innerHTML = '';
    await show(el({}));
    expect(removes()).toBe(0);
  });
  it('and a refusal says who may, in plain words', async () => {
    const said = 'Only an owner removes this. You can correct it.';
    const refused = {
      from: () => ({ update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: null, error: { message: said } }) }) }) }) }),
    };
    expect((await patchDocument('d1', { archived_at: 'now' }, refused)).reason).toBe(said);
  });
});
