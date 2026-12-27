// Deacon Anderson runs the bus ministry, and nothing else (DR-2451). Darrell 2026-12-27.
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { deriveAccess } from '../lib/bus-ministry.js';
import BusRoster, { connectWords } from '../components/BusRoster.jsx';
import BusInviteBanner from '../components/BusInviteBanner.jsx';
import { BUS_JOINED, busInviteLink, waitingBusInvite, letGoOfInvite } from '../lib/bus-invite.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const TOKEN = 'a1'.repeat(32);
let root;
let box;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
});
const draw = async (over = {}) => {
  const p = {
    drivers: [],
    canEdit: true,
    office: true,
    reportSkip: vi.fn(),
    save: vi.fn(async () => ({ saved: true, id: 'd1' })),
    remove: vi.fn(async () => ({ deleted: true })),
    connect: vi.fn(),
    invite: vi.fn(async () => ({ token: TOKEN })),
    ...over,
  };
  box = document.createElement('div');
  document.body.replaceChildren(box);
  root = createRoot(box);
  await act(async () => root.render(<BusRoster {...p} />));
  return p;
};
const tap = async (t) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(t));
  expect(b, `a button: ${t}`).toBeTruthy();
  await act(async () => b.click());
};
const has = (t) => [...box.querySelectorAll('button')].some((x) => x.textContent.trim().startsWith(t));
const deacon = { id: 'd1', displayName: 'Deacon', phone: '217-555-0100', role: 'coordinator', userId: null };
const driver = { id: 'd2', displayName: 'Driver', phone: '217-555-0101', role: 'driver', userId: null };

describe('who may do what', () => {
  it('a coordinator edits and is not the office', () => {
    expect(deriveAccess('member', true, true)).toEqual({ office: false, canEdit: true, canSee: true });
    expect(deriveAccess('member', true, false)).toEqual({ office: false, canEdit: false, canSee: true });
    expect(deriveAccess('owner', false)).toEqual({ office: true, canEdit: true, canSee: true });
  });
});

describe('the list', () => {
  it('the office adds a coordinator by phone', async () => {
    const p = await draw();
    expect(box.textContent).toContain('No coordinator yet');
    await tap('Add a driver or a coordinator');
    const put = async (el, v) =>
      act(async () => {
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
      });
    const [first, last, phone] = box.querySelectorAll('input');
    const [title, job] = box.querySelectorAll('select');
    await put(title, 'Deacon');
    await put(first, 'Sam');
    await put(last, 'Hill');
    await put(phone, '217-555-0100');
    await put(job, 'coordinator');
    expect(box.textContent).toContain('answers every ride request');
    expect(box.textContent).toContain('cannot make another coordinator or an admin');
    await tap('Save and make the invite');
    expect(p.save).toHaveBeenCalledWith({ displayName: 'Deacon Sam Hill', phone: '217-555-0100', email: '', role: 'coordinator', userId: null });
    // The list comes back with them on it, and the invite is already there: to scan, to send, to copy.
    await act(async () => root.render(<BusRoster {...p} drivers={[deacon]} />));
    expect(p.invite).toHaveBeenCalledTimes(1);
    expect(box.querySelector('[data-testid="bus-invite"] svg')).toBeTruthy();
    expect(has('Copy it')).toBe(true);
    const text = decodeURIComponent([...box.querySelectorAll('a')].find((x) => x.textContent === 'Text it').getAttribute('href'));
    expect(text).toContain('You are set to run the bus ministry');
    expect(text).toContain(`/lovecorner/app/?view=church&sub=bus&join=bus-${TOKEN}`);
  });
  // 1:35 PM, 2026-12-27: the name was saved and nothing came up after it.
  const addSam = async () => {
    await tap('Add a driver or a coordinator');
    const first = box.querySelector('input');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(first, 'Sam');
      first.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await tap('Save and make the invite');
  };
  it('the invite shows when the list hears of the name before the save answers', async () => {
    let answer;
    const p = await draw({ save: vi.fn(() => new Promise((r) => (answer = r))) });
    await addSam();
    expect(box.textContent).toContain('Saving…');
    await act(async () => root.render(<BusRoster {...p} drivers={[{ ...deacon, displayName: 'Sam' }]} />));
    expect(p.invite).not.toHaveBeenCalled();
    await act(async () => answer({ saved: true, id: 'd1' }));
    expect(p.invite).toHaveBeenCalledTimes(1);
    expect(box.querySelector('[data-testid="bus-invite"] svg')).toBeTruthy();
    expect(box.textContent).toContain('Sam is on the list. Nothing has been sent yet.');
  });
  it('the invite shows when the live list never catches up, and only once when it does', async () => {
    const p = await draw();
    await addSam();
    expect(box.querySelector('[data-testid="bus-invite"] svg')).toBeTruthy();
    await act(async () => root.render(<BusRoster {...p} drivers={[{ ...deacon, displayName: 'Sam' }]} />));
    expect(box.querySelectorAll('[data-testid="bus-roster"] li')).toHaveLength(1);
    expect(p.invite).toHaveBeenCalledTimes(1);
    await tap('Remove');
    await tap('Yes, take off');
    await act(async () => root.render(<BusRoster {...p} drivers={[]} />));
    expect(box.querySelectorAll('[data-testid="bus-roster"] li')).toHaveLength(0);
  });
  it('no phone number is needed: a code to scan, and any app can carry it', async () => {
    const share = vi.fn(async () => {});
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    await draw({ drivers: [{ ...deacon, phone: null }] });
    await tap('Invite them');
    expect(box.querySelector('[data-testid="bus-invite"] svg')).toBeTruthy();
    expect([...box.querySelectorAll('a')].some((x) => /^sms:/.test(x.getAttribute('href')))).toBe(false);
    await tap('Send it');
    expect(share.mock.calls[0][0].text).toContain(`join=bus-${TOKEN}`);
    delete navigator.share;
  });
  it('someone already in the church is picked by name, and nothing is sent', async () => {
    const p = await draw({ people: [{ userId: 'u7', name: 'Deacon' }] });
    await tap('Add a driver or a coordinator');
    const pick = box.querySelector('select');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(pick, 'u7');
      pick.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await tap('Save and open it for them');
    expect(p.save.mock.calls[0][0]).toMatchObject({ userId: 'u7', displayName: 'Deacon' });
    expect(p.invite).not.toHaveBeenCalled();
  });
  it('says who it found, and opens nothing until somebody says yes', async () => {
    const connect = vi.fn(async (_, yes) => (yes ? { connected: true } : { found: 'u9', name: 'Somebody', since: '2026-12-27' }));
    await draw({ drivers: [deacon], connect });
    await tap('They already signed in');
    expect(box.textContent).toContain('named “Somebody”');
    expect(connect).toHaveBeenCalledTimes(1);
    await tap('No');
    expect(connect).toHaveBeenCalledTimes(1);
    await tap('They already signed in');
    await tap('Yes, connect');
    expect(connect).toHaveBeenLastCalledWith('d1', 'u9');
    expect(box.textContent).toContain('can run the bus ministry now');
  });
  it('a coordinator is not offered the office’s choices', async () => {
    await draw({ office: false, drivers: [{ ...deacon, userId: 'u1' }, driver] });
    expect(box.querySelectorAll('[data-testid="bus-roster"] li')).toHaveLength(2);
    expect([...box.querySelectorAll('li')][0].textContent).not.toContain('Remove');
    await tap('Add a driver');
    expect([...box.querySelectorAll('option')].map((o) => o.value)).not.toContain('coordinator');
  });
  it('the coordinator names his own assistant or dispatch', async () => {
    const setRole = vi.fn(async () => ({ saved: true }));
    await draw({ office: false, drivers: [{ ...deacon, userId: 'u1' }, driver], setRole });
    const jobs = [...box.querySelectorAll('select')];
    expect(jobs).toHaveLength(1);
    expect([...jobs[0].options].map((o) => o.value)).toEqual(['driver', 'assistant', 'dispatch']);
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(jobs[0], 'dispatch');
      jobs[0].dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(setRole).toHaveBeenCalledWith('d2', 'dispatch');
  });
  it('a driver sees the list and changes nothing', async () => {
    await draw({ canEdit: false, office: false, drivers: [driver] });
    expect(has('They already') || has('Text') || has('Remove') || has('Add')).toBe(false);
  });
  it('every answer says what to do next', () => {
    for (const r of ['no-sign-in', 'no-number', 'two-sign-ins', 'ask-office', 'connected', 'not-yours', 'unreachable'])
      expect(connectWords(r, 'Deacon').length, r).toBeGreaterThan(20);
    expect(connectWords('no-sign-in', 'Deacon')).toContain('same number');
  });
});

describe('the one who was invited', () => {
  const banner = async (ask, signedIn = true) => {
    let tell;
    box = document.createElement('div');
    document.body.replaceChildren(box);
    root = createRoot(box);
    await act(async () =>
      root.render(
        <BusInviteBanner
          token={TOKEN}
          ask={ask}
          watch={(f) => {
            tell = f;
            f(signedIn ? { user: {} } : null);
            return () => {};
          }}
        />
      )
    );
    return (s) => act(async () => tell(s));
  };
  it('the link is kept while they sign in, and let go of when it is done', () => {
    window.history.replaceState({}, '', busInviteLink(TOKEN));
    expect(waitingBusInvite()).toBe(TOKEN);
    window.history.replaceState({}, '', '/lovecorner/app/');
    expect(waitingBusInvite()).toBe(TOKEN);
    letGoOfInvite();
    expect(waitingBusInvite()).toBe('');
    expect(waitingBusInvite('https://x/?join=family-token')).toBe('');
  });
  it('signs in, and it opens by itself, once', async () => {
    const ask = vi.fn(async () => ({ connected: true, role: 'coordinator' }));
    const heard = vi.fn();
    window.addEventListener(BUS_JOINED, heard);
    const tell = await banner(ask, false);
    expect(box.textContent).toContain('Sign in to open it');
    expect(ask).not.toHaveBeenCalled();
    await tell({ user: {} });
    await tell({ user: {} });
    expect(ask).toHaveBeenCalledTimes(1);
    expect(ask).toHaveBeenCalledWith(TOKEN);
    expect(box.textContent).toContain('You can run the bus ministry now');
    expect(heard).toHaveBeenCalledTimes(1);
    window.removeEventListener(BUS_JOINED, heard);
  });
  it('a dropped signal keeps the invite and offers to try again', async () => {
    window.localStorage.setItem('poetech.bus-invite', TOKEN);
    await banner(vi.fn(async () => Promise.reject(new Error('no signal'))));
    expect(box.textContent).toContain('safe on this phone');
    expect(has('Try again')).toBe(true);
    expect(waitingBusInvite('https://x/')).toBe(TOKEN);
  });
  it('the office trying the link is told it is not theirs', async () => {
    await banner(vi.fn(async () => ({ reason: 'office' })));
    expect(box.textContent).toContain('not used up');
  });
});
