// The owner chooses what each person opens in the church, administrators too (DR-2455).
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import ChooseWhatTheyOpen from '../components/ChooseWhatTheyOpen.jsx';
import { churchSubTabs } from '../lib/church-tabs.jsx';
import { CHURCH_AREAS, areasOf } from '../lib/church-areas.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let box;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
});
const draw = async (over) => {
  const p = { m: { userId: 'u1', role: 'member' }, name: 'Sam', grants: [], myRole: 'owner', onRole: vi.fn(), onRight: vi.fn(), ...over };
  box = document.createElement('div');
  document.body.replaceChildren(box);
  root = createRoot(box);
  await act(async () => root.render(<ChooseWhatTheyOpen {...p} />));
  return p;
};
const tap = async (t) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(t));
  expect(b, t).toBeTruthy();
  await act(async () => b.click());
};

describe('an administrator of everything', () => {
  const admin = { m: { userId: 'u1', role: 'admin' }, grants: [{ userId: 'u1', capability: 'write:choir' }] };
  it('the owner can choose instead; it asks first, and every area starts shut', async () => {
    const p = await draw(admin);
    expect(box.textContent).toContain('opens everything in the church office');
    await tap('Choose what they open instead');
    expect(p.onRole).not.toHaveBeenCalled();
    await tap('Leave it');
    await tap('Choose what they open instead');
    await tap('Yes, let me choose');
    expect(p.onRole).toHaveBeenCalledWith('u1', 'member');
    expect(p.onRight.mock.calls).toEqual([['u1', 'write:choir', false]]);
  });
  it('another administrator is not offered it, and nobody is offered it for themselves', async () => {
    await draw({ ...admin, myRole: 'admin' });
    expect(box.textContent).toBe('');
    await draw({ ...admin, isSelf: true });
    expect(box.textContent).toBe('');
  });
});

describe('area by area', () => {
  it('each area is one check, says what it opens, and says what none of them open', async () => {
    const p = await draw({ grants: [{ userId: 'u1', capability: 'write:bus' }] });
    const boxes = [...box.querySelectorAll('input[type=checkbox]')];
    expect(boxes.map((b) => b.dataset.right)).toEqual(CHURCH_AREAS.map((a) => a.key));
    expect(boxes.filter((b) => b.checked).map((b) => b.dataset.right)).toEqual(['write:bus']);
    expect(box.textContent).toContain('Giving, the books, people’s records');
    await act(async () => boxes[1].click());
    expect(p.onRight).toHaveBeenCalledWith('u1', 'write:choir', true);
  });
  it('reads back as a sentence, for that person only', () => {
    const g = [
      { userId: 'u1', capability: 'write:classes' },
      { userId: 'u1', capability: 'write:choir' },
      { userId: 'u2', capability: 'write:bus' },
    ];
    expect(areasOf(g, 'u1')).toEqual(['Choir', 'Classes']);
  });
});

describe('the tabs', () => {
  const ids = (caps, more) => churchSubTabs({ signedIn: true, officeRole: 'member', capabilities: caps, ...more }).map(([id]) => id);
  const staff = ['harvest', 'videowall', 'devices', 'infra-plan', 'observe'];
  const seen = (caps, more) => ids(caps, more).filter((x) => staff.includes(x));
  it('one area shows its own tabs and no other staff tab', () => {
    expect(seen([])).toEqual([]);
    expect(seen(['write:media'])).toEqual(['harvest', 'videowall', 'devices']); // media runs the wall (DR-2529)
    expect(seen(['write:projects'])).toEqual(['videowall']);
    expect(seen(['write:media'], { reviewerMode: true })).toEqual([]);
    expect(seen([], { isChurchStaff: true })).toEqual(staff);
  });
  it('no area shows the Giving Book', () => {
    expect(ids(CHURCH_AREAS.map((a) => a.key))).not.toContain('giving-book');
  });
});
