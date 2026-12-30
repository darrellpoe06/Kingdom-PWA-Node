// @vitest-environment jsdom
// Darrell, 2026-12-28, on a door's people: he saw only a sign-in address where his manager's name goes. Her name and her
// number belong together, she can put her own name in to the account she has (DR-2473, 0424).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const profile = vi.hoisted(() => ({ now: null, saved: [] }));
const ways = vi.hoisted(() => ({ now: null }));
vi.mock('../lib/supabase.js', async (orig) => ({
  ...(await orig()),
  default: { from: () => ({ select: () => ({ eq: async () => ({ data: [] }) }) }) },
  onAuthChange: (cb) => {
    cb({ user: { id: 'u1' } });
    return () => {};
  },
}));
vi.mock('../lib/profiles-sync.js', async (orig) => ({
  ...(await orig()),
  loadMyProfile: async () => profile.now,
  saveMyProfile: async (f) => {
    profile.saved.push(f);
    return { saved: true };
  },
}));
vi.mock('../lib/one-account.js', async (orig) => ({ ...(await orig()), myWaysIn: async () => ways.now, comeHome: async () => false }));
vi.mock('../lib/person-name.js', async (orig) => ({
  ...(await orig()),
  saveMyName: async (first, last) => {
    profile.now = { ...(profile.now || { ministries: [] }), firstName: first, lastName: last };
    return true;
  },
}));

import PeopleTab from '../modules/properties/PeopleTab.jsx';
import FinishDetails from '../components/FinishDetails.jsx';
import '../components/FinishDetailsForm.jsx';
import { givenName, peopleOnDoor } from '../modules/properties/people.js';
import { addWords, hasName, missingDetails } from '../lib/my-details.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const door = { id: 'd1', instance_id: 'i1', rental_ref: 'r1', property_label: 'A house' };
const row = (over) => ({
  id: 'p1',
  instance_id: 'i1',
  scope_ref: '*',
  role_label: 'manager',
  email: '12175550123@phone.poetech.us',
  invited_phone: '2175550123',
  capabilities: ['request.manage'],
  revoked: false,
  ...over,
});
let box;
let root;
beforeEach(() => {
  localStorage.clear();
  profile.now = null;
  profile.saved = [];
  ways.now = { email: '', phones: ['2175550123'], joinedInto: null };
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const show = async (el) => {
  await act(async () => root.render(el));
  await act(async () => new Promise((r) => setTimeout(r, 60)));
};
const type = (el, v) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const press = (words) =>
  act(async () => {
    [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words).click();
    await new Promise((r) => setTimeout(r, 30));
  });

describe('a sign-in address is not a name', () => {
  it('is refused as one, and so are a number and the digits at the front of an email', () => {
    expect(givenName('12175550123@phone.poetech.us')).toBe('');
    expect(givenName('(217) 555-0123')).toBe('');
    expect(givenName('rworker740', 'rworker740@example.com')).toBe('');
    expect(givenName('Marcus', 'marcus@example.com')).toBe('Marcus');
    expect(givenName('José Hill')).toBe('José Hill');
    expect(peopleOnDoor([row({ display_name: '12175550123@phone.poetech.us' })], { instanceId: 'i1', tenancyId: 'd1' }).people[0].named).toBe(false);
  });
});

describe('the people on a door', () => {
  it('shows the name and the number together', async () => {
    await show(<PeopleTab door={door} place={door} invites={[row({ display_name: 'Ruth Hill' })]} onInvite={() => {}} />);
    expect(box.querySelector('[data-testid="person-who"]').textContent).toBe('Ruth Hill(217) 555-0123');
  });
  it('never prints the sign-in address, says there is no name, and gives the owner the boxes', async () => {
    const onName = vi.fn(async () => ({ ok: true }));
    await show(<PeopleTab door={door} place={door} invites={[row({ display_name: '12175550123@phone.poetech.us' })]} onInvite={() => {}} onName={onName} />);
    expect(box.textContent).not.toContain('phone.poetech.us');
    expect(box.querySelector('[data-testid="person-who"]').textContent).toBe('No name yet(217) 555-0123');
    const [first, last] = box.querySelectorAll('[data-testid="person-name-form"] input');
    type(first, 'Ruth');
    type(last, 'Hill');
    await press('Save');
    expect(onName.mock.calls[0][1]).toBe('Ruth Hill');
  });
  it('lets the owner fix a name that is there, and nobody else', async () => {
    await show(<PeopleTab door={door} place={door} invites={[row({ display_name: 'Ruth' })]} onInvite={() => {}} onName={async () => ({ ok: true })} />);
    await press('Change name, cell or email');
    expect(box.querySelector('[data-testid="person-name-form"] input').value).toBe('Ruth');
    await show(<PeopleTab door={door} place={door} invites={[row({ display_name: 'Ruth' })]} onInvite={() => {}} />);
    expect(box.textContent).not.toContain('Change name');
  });
});

describe('the owner writes the cell and the email too (DR-2482)', () => {
  const byEmail = row({ email: 'amos@example.com', invited_phone: null, display_name: 'Amos Reed' });
  it('shows all four boxes every time, filled with what is known', async () => {
    await show(<PeopleTab door={door} place={door} invites={[byEmail]} onInvite={() => {}} onName={async () => ({ ok: true })} />);
    await press('Change name, cell or email');
    const form = box.querySelector('[data-testid="person-name-form"]');
    expect([...form.querySelectorAll('label')].map((l) => l.textContent)).toEqual(['First name', 'Last name', 'Cell phone', 'Email']);
    expect([...form.querySelectorAll('input')].map((i) => i.value)).toEqual(['Amos', 'Reed', '', 'amos@example.com']);
  });
  it('sends only what changed, and says when a number is short', async () => {
    const onName = vi.fn(async () => ({ ok: true }));
    await show(<PeopleTab door={door} place={door} invites={[byEmail]} onInvite={() => {}} onName={onName} />);
    await press('Change name, cell or email');
    const cell = box.querySelector('[data-testid="person-name-form"] input[type="tel"]');
    type(cell, '555010');
    await press('Save');
    expect(onName).not.toHaveBeenCalled();
    expect(box.querySelector('[role="alert"]').textContent).toContain('missing digits');
    type(cell, '(217) 555-0188');
    await press('Save');
    expect(onName.mock.calls[0].slice(1)).toEqual(['Amos Reed', { phone: '(217) 555-0188' }]);
  });
  it('shows a number kept beside an email, whichever came first, and offers to text them the link', async () => {
    const both = [
      { ...byEmail, invited_phone: '12175550188', other_email: '12175550188@phone.poetech.us' },
      row({ id: 'p2', display_name: 'Ruth Hill', other_email: 'ruth@example.com', claimed_at: '2026-12-28', claimed_by: 'u9' }),
    ];
    const { people } = peopleOnDoor(both, { instanceId: 'i1', tenancyId: 'd1' });
    expect(people.map((p) => [p.name, p.phones, p.email])).toEqual([
      ['Ruth Hill', ['2175550123'], 'ruth@example.com'],
      ['Amos Reed', ['2175550188'], 'amos@example.com'],
    ]);
    await show(<PeopleTab door={door} place={door} invites={both} onInvite={() => {}} onName={async () => ({ ok: true })} />);
    const text = [...box.querySelectorAll('[data-testid="door-person"] a')].filter((a) => a.textContent === 'Text them the link');
    expect(text).toHaveLength(1);
    expect(text[0].getAttribute('href')).toMatch(/^sms:.*2175550188/);
  });
});

describe('a person adds to the account they have', () => {
  it('knows the five', () => {
    expect(missingDetails(null, null).map((m) => m.key)).toEqual(['first', 'last', 'photo', 'phone', 'email']);
    expect(missingDetails({ firstName: 'R', lastName: 'H', photoThumb: 'x' }, { email: 'a@b.c', phones: ['1'] })).toEqual([]);
  });
  it('never asks for a name we already hold', () => {
    const old = { firstName: '', lastName: '', displayName: 'Ruth Hill' };
    expect(missingDetails(old, { email: 'a@b.c', phones: ['1'] }).map((m) => m.key)).toEqual(['photo']);
    expect(hasName({ displayName: 'Member' }, { email: 'a@b.c', user_metadata: { full_name: 'Ruth Hill' } })).toBe(true);
    expect(hasName(null, null, ['Ruth Hill'])).toBe(true);
    expect(hasName({ displayName: '2175550123' }, { email: '12175550123@phone.poetech.us' })).toBe(false);
    expect(hasName({ displayName: 'ruth.h' }, { email: 'ruth.h@b.c' })).toBe(false);
    expect(addWords(missingDetails(old, null))).toBe('Add my cell phone, my email or my picture');
  });
  it('never opens by itself: one quiet button, and only what is missing behind it', async () => {
    await show(<FinishDetails />);
    expect(box.textContent).toBe('Add my name, my email or my picture');
    await press('Add my name, my email or my picture');
    expect(box.textContent).toContain('the person signed in');
    const [first, last] = box.querySelectorAll('[data-testid="finish-details-form"] input');
    type(first, 'Ruth');
    type(last, 'Hill');
    await press('Save');
    expect(box.textContent).toContain('Add my email or my picture');
    await press('Close');
    expect(box.textContent).toBe('Add my email or my picture');
  });
  it('is not there when nothing is missing, or when it could not be read', async () => {
    ways.now = null;
    await show(<FinishDetails />);
    expect(box.textContent).toBe('');
  });
});
