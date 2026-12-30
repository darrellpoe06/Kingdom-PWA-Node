// @vitest-environment jsdom
// DR-2563. Darrell 2026-12-30: "I have 2 office staff... and I can't choose to put them in office staff. I don't know what they would get
// access to... I need to be able to look at it and see what they have access to and don't have access to, and also give it and take it away."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = { members: [], grants: [] };
vi.mock('../lib/supabase.js', () => ({ default: null, supabase: null, onAuthChange: (cb) => (cb({ user: { id: 'me' } }), () => {}) }));
vi.mock('../components/WhoCame.jsx', () => ({ default: () => null }));
vi.mock('../components/SameNames.jsx', () => ({ default: () => null }));
vi.mock('../modules/properties/PersonHistory.jsx', () => ({ default: () => null }));
vi.mock('../lib/use-profiles.js', () => ({ useProfiles: () => ({}), preferredName: (_p, n) => n }));
vi.mock('../lib/church-profile-sync.js', () => ({ amPlatformSteward: async () => ({ steward: false }) }));
vi.mock('../lib/person-name.js', async (o) => ({ ...(await o()), loadChurchNames: async () => ({}) }));
vi.mock('../lib/church-members.js', async (o) => ({
  ...(await o()),
  loadChurchGovernance: async () => ({
    governs: true,
    myRole: 'owner',
    space: { instanceId: 'c' },
    members: [...db.members],
    grants: [...db.grants],
    invites: [],
    claims: [],
  }),
}));
vi.mock('../lib/member-roles.js', async (o) => ({
  ...(await o()),
  setMemberRole: vi.fn(async (_i, id, role) => ((db.members = db.members.map((m) => (m.userId === id ? { ...m, role } : m))), { status: 'changed' })),
  setMemberCapability: vi.fn(async (_i, userId, capability, on) => {
    db.grants = db.grants.filter((g) => !(g.userId === userId && g.capability === capability)).concat(on ? [{ userId, capability }] : []);
    return { status: 'ok' };
  }),
  listMemberCapabilities: async () => [...db.grants],
}));
const { default: ChurchMembers } = await import('../components/ChurchMembers.jsx');
const { ALWAYS_SHUT, CHURCH_AREAS, CHURCH_JOBS, takeJob, whatItOpens } = await import('../lib/church-areas.js');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const office = CHURCH_JOBS.find((j) => j.key === 'office');
let box;
let root;
const settle = () =>
  act(async () => {
    for (let i = 0; i < 25; i += 1) await Promise.resolve();
  });
const button = (t) => [...box.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim() === t);
const tap = async (t) => {
  const b = button(t);
  if (!b) throw new Error(`no "${t}"`);
  await act(async () => b.click());
  await settle();
};
const choose = async (el, value) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await settle();
};
const standing = (n) => box.querySelector(`[aria-label="Standing for ${n}"]`);
beforeEach(async () => {
  db.grants = [];
  db.members = [
    { userId: 'me', role: 'owner', displayName: 'June' },
    { userId: 'a', role: 'member', displayName: 'Ray' },
    { userId: 'b', role: 'viewer', displayName: 'Ann' },
  ];
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(<ChurchMembers />));
  await settle();
  await act(async () => [...box.querySelectorAll('[role="tab"]')].find((t) => /^People/.test(t.textContent.trim())).click());
  await settle();
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
});

describe('office staff is one choice', () => {
  it('is in the box beside the name; it shows what opens and what stays shut; nothing changes before the yes', async () => {
    expect([...standing('Ray').options].map((o) => o.textContent)).toContain('Church office staff');
    await choose(standing('Ray'), 'job:office');
    const card = box.querySelector('[data-department="office"]');
    const opens = card.querySelector('[data-opens]').textContent;
    for (const n of ['Church calendar', 'Order of Service', 'Campus rentals and conferences', 'Ministries', 'Bus ministry']) expect(opens).toContain(n);
    for (const n of ['Giving and the Giving Book', 'People’s private records', 'Choir']) expect(card.querySelector('[data-shut]').textContent).toContain(n);
    expect(db.grants).toEqual([]);
    await tap('Yes, put Ray in');
    expect(db.grants.map((g) => g.capability).sort()).toEqual([...office.areas].sort());
    expect(box.textContent).toContain('Ray is in the Church office.');
  });
  it('is taken back the same way, all of it', async () => {
    await choose(standing('Ray'), 'job:office');
    await tap('Yes, put Ray in');
    await choose(standing('Ray'), 'job:office');
    expect(box.textContent).toContain('Take Ray out of the Church office?');
    await tap('Yes, take it back');
    expect(db.grants).toEqual([]);
  });
  it('a viewer is made a member by the same yes; an owner’s own row has no such choice', async () => {
    await choose(standing('Ann'), 'job:office');
    await tap('Yes, put Ann in');
    expect(db.members.find((m) => m.userId === 'b').role).toBe('member');
    expect(db.grants.filter((g) => g.userId === 'b')).toHaveLength(office.areas.length);
    expect(standing('June')).toBe(null);
  });
  it('one page says who opens each area, and gives it or takes it away', async () => {
    await act(async () => [...box.querySelectorAll('[role="tab"]')].find((t) => /Who opens what/.test(t.textContent)).click());
    await settle();
    await choose(box.querySelector('[aria-label="Give Bus ministry to"]'), 'a');
    expect(db.grants).toEqual([{ userId: 'a', capability: 'write:bus' }]);
    await tap('Take Bus ministry from Ray');
    expect(db.grants).toEqual([]);
    expect(box.querySelectorAll('[data-area]')).toHaveLength(CHURCH_AREAS.length);
  });
  it('taking one department back leaves what another one still needs', async () => {
    const it = CHURCH_JOBS.find((j) => j.key === 'it');
    const ai = CHURCH_JOBS.find((j) => j.key === 'ai');
    const grants = [...new Set([...it.areas, ...ai.areas])].map((capability) => ({ userId: 'u', capability }));
    const took = [];
    await takeJob(it, grants, 'u', async (k) => (took.push(k), {}));
    expect(took).toEqual(['write:it']);
    expect(whatItOpens(office.areas).shut).toEqual(expect.arrayContaining([...ALWAYS_SHUT]));
  });
});
