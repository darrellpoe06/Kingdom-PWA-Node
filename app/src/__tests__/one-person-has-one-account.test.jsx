// @vitest-environment jsdom
// Darrell, 2026-12-28: his manager had two accounts, one made with her phone and one with her email, and so had he. Signing up
// takes the name, cell phone and email together, and two that exist are made one from the sign-ups list (DR-2473, 0424).
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import SamePerson, { TwoAccountsList, likelySame, withFacts } from '../components/SamePerson.jsx';
import PeopleTab from '../modules/properties/PeopleTab.jsx';
import PasswordAuth from '../components/PasswordAuth.jsx';
import { ALREADY, signUpTogether, unseenPassword, whyNotYet } from '../lib/one-sign-up.js';
import { signupRowView } from '../lib/signup-metrics.js';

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
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
});
const press = (words) =>
  act(async () => {
    [...box.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(words)).click();
    await new Promise((r) => setTimeout(r, 10));
  });
const phoneRow = { user_id: 'p', email: '15550100424@phone.poetech.us', display_name: null, category: 'unprovisioned', created_at: '2026-12-20T00:00:00Z' };
const mailRow = { user_id: 'm', email: 'naomi.reed74@example.com', display_name: 'Naomi Reed', category: 'unprovisioned', created_at: '2026-12-20T00:00:00Z' };
const other = { user_id: 'o', email: 'someone@example.com', display_name: 'Someone Else', category: 'self-serve' };

describe('signing up', () => {
  const who = { name: 'Naomi Reed', phone: '(555) 010-0424', email: 'n@example.com', pin: '246810', pinConfirm: '246810' };
  const io = (over = {}) => ({
    signInWithPhonePin: vi.fn(async () => ({ error: { message: 'no' } })),
    signUpWithPassword: vi.fn(async () => ({ data: { session: { x: 1 }, user: { identities: [{}] } }, error: null })),
    signUpWithPhonePin: vi.fn(async () => ({ data: { session: { x: 2 } }, error: null })),
    addEmail: vi.fn(async () => ({ ok: true })),
    addPhone: vi.fn(async () => ({ ok: true })),
    saveContactEmail: vi.fn(async () => ({})),
    ...over,
  });
  it('asks for the name, the cell phone and the email on one screen, by either door', async () => {
    for (const startWith of ['phone', 'email']) {
      await show(<PasswordAuth mode="signup" startWith={startWith} />);
      const boxes = [...box.querySelectorAll('form input')].map((i) => i.id);
      expect(boxes).toEqual(['pa-name', 'pa-last', 'pa-phone', 'pa-email', 'pa-pin', 'pa-pinconfirm']);
      act(() => root.unmount());
      root = null;
    }
  });
  it('does not shut out a person who has only one of the two', async () => {
    await show(<PasswordAuth mode="signup" />);
    await press('I don’t have an email');
    expect(box.querySelector('#pa-email')).toBeNull();
    expect(box.querySelector('#pa-phone')).toBeTruthy();
    await press('I have both');
    await press('I don’t have a cell phone');
    expect(box.querySelector('#pa-phone')).toBeNull();
    expect(box.querySelector('#pa-password')).toBeTruthy();
  });
  it('says what is missing', () => {
    expect(whyNotYet({ ...who, email: '' })).toMatch(/email/);
    expect(whyNotYet({ ...who, phone: '' })).toMatch(/phone/);
    expect(whyNotYet({ ...who, pinConfirm: '1' })).toMatch(/match/);
    expect(whyNotYet(who)).toBe('');
  });
  it('makes one account and puts the phone on it', async () => {
    const x = io();
    const r = await signUpTogether(who, x);
    expect(r.data.session).toBeTruthy();
    expect(x.addPhone).toHaveBeenCalledTimes(1);
    expect(x.signUpWithPhonePin).not.toHaveBeenCalled();
    expect(x.signUpWithPassword.mock.calls[0][1]).not.toBe(who.pin);
    expect(unseenPassword()).toHaveLength(48);
  });
  it('opens the account they already have by phone, and adds the email to it', async () => {
    const x = io({ signInWithPhonePin: vi.fn(async () => ({ data: { session: {} }, error: null })) });
    expect((await signUpTogether(who, x)).had).toBe(true);
    expect(x.addEmail).toHaveBeenCalledTimes(1);
    expect(x.signUpWithPassword).not.toHaveBeenCalled();
  });
  it('never makes a second one for an email that has an account', async () => {
    for (const answer of [
      { data: {}, error: { message: 'User already registered' } },
      { data: { session: null, user: { identities: [] } }, error: null },
    ]) {
      const x = io({ signUpWithPassword: vi.fn(async () => answer) });
      expect((await signUpTogether(who, x)).error.message).toBe(ALREADY);
      expect(x.signUpWithPhonePin).not.toHaveBeenCalled();
    }
  });
});

describe('two that already exist', () => {
  it('are offered as one when the name, the email or the number agrees, two emails included', () => {
    expect(likelySame(mailRow, [phoneRow, other])).toEqual([]);
    expect(likelySame(mailRow, [{ ...phoneRow, display_name: 'naomi reed' }, other]).map((r) => r.user_id)).toEqual(['p']);
    expect(likelySame(mailRow, [{ ...phoneRow, told_email: 'Naomi.Reed74@example.com' }]).map((r) => r.user_id)).toEqual(['p']);
    expect(likelySame({ ...mailRow, told_phone: '5550100424' }, [phoneRow]).map((r) => r.user_id)).toEqual(['p']);
    expect(likelySame(mailRow, [{ ...other, display_name: 'Naomi Reed' }]).map((r) => r.user_id)).toEqual(['o']);
  });
  it('are asked about, made one, and can be undone', async () => {
    const ask = vi.fn(async (fn) => ({ data: fn === 'admin_same_person' ? { joined: 'j1' } : true }));
    await show(<SamePerson row={mailRow} rows={[mailRow, phoneRow, other]} label={(r) => r.display_name || r.email} ask={ask} />);
    await press('Same person as');
    const pick = box.querySelector('select');
    act(() => {
      pick.value = 'p';
      pick.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(box.textContent).toContain('one account?');
    expect(ask).not.toHaveBeenCalled();
    await press('Yes, make them one');
    expect(ask.mock.calls[0].slice(0, 2)).toEqual(['admin_same_person', { p_one: 'm', p_two: 'p' }]);
    await press('Undo');
    expect(ask.mock.calls[1].slice(0, 2)).toEqual(['admin_not_same_person', { p_join: 'j1' }]);
    expect(box.textContent).toContain('two accounts again');
  });
  it('are listed together with why, across every account, two emails included', async () => {
    const found = [
      { one: 'm', two: 'p', why: ['name', 'phone-in-hand', 'days'], two_emails: false },
      { one: 'm', two: 'o', why: ['name'], two_emails: true },
    ];
    await show(<TwoAccountsList rows={[mailRow, phoneRow, other]} found={found} label={(r) => r.display_name || r.email} onDone={() => {}} />);
    expect(box.textContent).toContain('2 pairs of accounts');
    expect(box.textContent).toContain('Why: the same name, opened on the same phone, made in the same days.');
    expect(box.querySelectorAll('[data-testid="same-person-open"]')).toHaveLength(2);
  });
});

describe('the People tab in Poe Properties', () => {
  const door = { id: 'd1', instance_id: 'i1', rental_ref: 'r1', property_label: 'A house' };
  const invites = [
    { id: 'a', instance_id: 'i1', scope_ref: '*', role_label: 'manager', email: phoneRow.email, invited_phone: '5550100424', capabilities: ['request.manage'] },
    {
      id: 'b',
      instance_id: 'i1',
      scope_ref: '*',
      role_label: 'manager',
      email: mailRow.email,
      capabilities: ['notice.post'],
      claimed_at: '2026-12-28T13:30:00Z',
      claimed_by: 'm',
    },
  ];
  const known = [
    { user_id: 'p', name: null, email: null, phones: ['5550100424'] },
    { user_id: 'm', name: 'Naomi Reed', email: mailRow.email, phones: [] },
  ];
  const type = (el, v) =>
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  it('says one person has two accounts, on their row, and makes them one there', async () => {
    const onSame = vi.fn();
    await show(
      <PeopleTab door={door} place={door} invites={invites} known={known} same={[{ one: 'm', two: 'p', why: ['days'] }]} onSame={onSame} onInvite={() => {}} />
    );
    await press('Yes, make them one');
    expect(onSame.mock.calls[0][0].one.user_id).toBe('m');
  });
  it('is one row with the name, the number and the email once they are one', async () => {
    const one = [{ user_id: 'm', name: 'Naomi Reed', email: mailRow.email, phones: ['5550100424'] }];
    await show(<PeopleTab door={door} place={door} invites={invites} known={one} onInvite={() => {}} />);
    const rows = box.querySelectorAll('[data-testid="person-who"]');
    expect(rows).toHaveLength(1);
    expect(rows[0].textContent).toBe('Naomi Reed(555) 010-0424naomi.reed74@example.com');
  });
  it('makes a manager of every rental here: type the name, tap the account, press once', async () => {
    const onInvite = vi.fn();
    const one = [{ user_id: 'm', name: 'Naomi Reed', email: mailRow.email, phones: ['5550100424'] }];
    await show(<PeopleTab door={door} place={door} invites={[]} known={one} onInvite={onInvite} />);
    type(box.querySelector('[data-testid="invite-name"]'), 'naomi');
    await act(async () => box.querySelector('[data-testid="already-here"] button').click());
    const what = box.querySelector('[aria-label="What they are"]');
    act(() => {
      what.value = 'manager';
      what.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await press('Make them a manager');
    expect(onInvite.mock.calls[0][0]).toMatchObject({
      displayName: 'Naomi Reed',
      phone: '(555) 010-0424',
      email: mailRow.email,
      everywhere: true,
      roleLabel: 'manager',
    });
  });
});

describe('the sign-ups list', () => {
  const now = Date.parse('2026-12-28T13:30:00Z');
  it('shows the name a person gave when they signed up, and keeps the one on their seat', () => {
    const facts = { p: { name: 'Naomi Reed', rental_roles: ['manager'] }, o: { name: 'Another Name' } };
    expect(withFacts(phoneRow, facts)).toMatchObject({ display_name: 'Naomi Reed', rental_roles: ['manager'] });
    expect(withFacts(other, facts).display_name).toBe('Someone Else');
  });
  it('says the rental role instead of "No space yet"', () => {
    expect(signupRowView({ ...mailRow, rental_roles: ['manager'] }, now).categoryLabel).toBe('Poe Properties manager');
    expect(signupRowView({ ...mailRow, known_as: 'Poe Properties tenant' }, now).categoryLabel).toBe('Poe Properties tenant');
    expect(signupRowView(mailRow, now).categoryLabel).toBe('No space yet');
  });
  it('counts an app opened today as active today', () => {
    const doors = { doors: new Map([['properties', { lastAt: '2026-12-28T13:28:00Z' }]]) };
    expect(signupRowView({ ...mailRow, last_active_at: '2026-12-21T00:00:00Z' }, now, false, doors).activeNow).toBe(true);
  });
});
