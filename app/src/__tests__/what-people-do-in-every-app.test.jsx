// @vitest-environment jsdom
// Darrell, 2026-12-29: tap a count and see just those, latest at the top; click each one and go there; what tenants and managers open
// most, when, and where they get stuck; and which app each person signed up in (DR-2536).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import AppPattern from '../components/AppPattern.jsx';
import PersonVisits from '../components/PersonVisits.jsx';
import { busyLine, notOpened, whereItIs } from '../lib/app-patterns.js';
import { recordedLessonTitle } from '../lib/recorded-lesson-title.js';
import { signupApp } from '../lib/app-doors.js';
import { withFacts } from '../components/SamePerson.jsx';
import { badgeOf, signupRowView, whatItIs } from '../lib/signup-metrics.js';
import { forgetTroubleForTests, noteTrouble, recordView } from '../lib/usage-events.js';
import { MANAGER_TABS } from '../modules/properties/model.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  box?.remove();
});
const show = async (el) => {
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(el));
};
const LOC = { pathname: '/lovecorner/app/', search: '', origin: 'https://poetech.us' };

describe('when they come', () => {
  it('names the day and the hours', () => {
    const hours = [
      { dow: 2, hour: 18, n: 9 },
      { dow: 2, hour: 19, n: 6 },
      { dow: 5, hour: 9, n: 3 },
    ];
    expect(busyLine(hours)).toBe('Busiest on Tuesdays, and from 5 PM to 8 PM.');
  });
  it('never calls a busy time on too few', () => {
    expect(busyLine([{ dow: 2, hour: 18, n: 4 }])).toBe('4 visits: too few to call a busy time yet.');
    expect(busyLine([])).toBe('No visits in this time.');
  });
});

describe('where each one opens', () => {
  it('a lesson opens in the app you are in, a page in its own', () => {
    expect(whereItIs({ name: 'lesson/living-lessons/ll347-he-is', kind: 'lesson' }, LOC)).toMatch(/^https:\/\/poetech\.us\/lovecorner\/app\/.*ll347-he-is/);
    expect(whereItIs({ name: 'properties/rent' })).toBe('/properties/app/?p=rent');
    expect(whereItIs({ name: 'church', door: 'lovecorner' })).toBe('/lovecorner/app/?view=church');
    expect(whereItIs({ name: 'books', door: 'poetech' })).toMatch(/\?view=books$/);
  });
  it('something done, not a page, opens nothing', () => expect(whereItIs({ name: 'garage.header.press', kind: 'use' })).toBe(''));
  it('a lesson is said by its title or in words, never its code', () => {
    expect(recordedLessonTitle('ea-gh-obedience-blessing', 'nowhere')).not.toMatch(/ea-gh|-/);
  });
});

describe('the visits behind a count', () => {
  it('newest first as they came, each a link, with when and which app', async () => {
    const visits = [
      { name: 'properties/rent', kind: 'view', at: '2026-12-30T01:00:00Z', door: 'properties' },
      { name: 'garage.header.press', kind: 'use', at: '2026-12-29T01:00:00Z', door: 'poetech' },
    ];
    const asked = [];
    await show(createElement(PersonVisits, { userId: 'u', name: null, ask: async (...a) => (asked.push(a), { total: 9, visits }) }));
    const items = [...box.querySelectorAll('li')];
    expect(items[0].textContent).toBe('RentTue, Dec 29, 7:00 PM, in Poe Properties');
    expect(items[0].querySelector('a').getAttribute('href')).toBe('/properties/app/?p=rent');
    expect(items[1].querySelector('a')).toBeNull();
    expect(box.textContent).toContain('The latest 2 of 9');
    await act(async () => box.querySelector('button').click());
    expect(asked.at(-1)[2]).toBe(500);
  });
  it('says when it could not be read, which is not nothing', async () => {
    await show(createElement(PersonVisits, { userId: 'u', ask: async () => null }));
    expect(box.textContent).toContain('could not be read');
  });
});

describe('one app, one kind of person at a time', () => {
  const groups = [
    { role: 'owner', people: 1, visits: 40, hours: [], opened: [{ name: 'properties/doors', n: 30, people: 1 }], trouble: [] },
    {
      role: 'manager',
      people: 2,
      visits: 5,
      hours: [{ dow: 1, hour: 9, n: 5 }],
      opened: [{ name: 'properties/board', n: 4, people: 2 }],
      trouble: [{ name: 'properties/rent', n: 1, people: 1 }],
    },
  ];
  it('opens on the people who are not the owner, with what they open and where it broke', async () => {
    await show(
      createElement(AppPattern, { door: 'properties', days: 30, token: 't', ask: async () => ({ data: { groups, trouble_since: '2026-12-30T12:00:00Z' } }) })
    );
    const said = box.querySelector('[data-testid="group-manager"]').textContent;
    expect(said).toContain('Work board, 4 times by 2 people');
    expect(said).toMatch(/Where it broke for them.*Rent, 1 time by 1 person/);
    expect(box.querySelector('[data-testid="nobody-opened"]').textContent).toContain('Dispatch');
  });
  it('the therapy app says that they came and not what they opened', async () => {
    await show(createElement(AppPattern, { door: 'tlc', days: 30, token: 't', ask: async () => ({ data: { groups: [{ ...groups[1], role: 'none' }] } }) }));
    expect(box.textContent).toContain('private');
    expect(box.textContent).not.toContain('Work board');
  });
  it('every page a manager has is opened or named as not opened', () => {
    expect(notOpened('properties', 'manager', [{ name: 'properties/board' }])).toHaveLength(MANAGER_TABS.length - 1);
    expect(notOpened('lovecorner', 'member', [])).toEqual([]);
  });
});

describe('where it broke', () => {
  it('is told once a screen, and never the words of the error', async () => {
    forgetTroubleForTests();
    await recordView('books');
    expect(noteTrouble({ message: 'x is undefined' })).toBe(true);
    expect(noteTrouble({ message: 'y is undefined' })).toBe(false);
    await recordView('church');
    expect(noteTrouble({ message: 'ResizeObserver loop limit exceeded' })).toBe(false);
    expect(noteTrouble({ message: 'reloaded', kind: 'heal' })).toBe(false);
    expect(noteTrouble({ message: 'z' })).toBe(true);
  });
});

describe('which app they signed up in', () => {
  it('is kept on the account from the first moment', () => {
    expect(signupApp({ pathname: '/lovecorner/app/', search: '' })).toEqual({ signup_door: 'lovecorner' });
    expect(signupApp({ pathname: '/properties/app/', search: '' })).toEqual({ signup_door: 'properties' });
    expect(signupApp(null)).toEqual({});
  });
  it('is on the badge', () => {
    expect(badgeOf({ category: 'self-serve', signed_up_in: 'lovecorner' })).toBe('The Love Corner signup');
    expect(badgeOf({ category: 'self-serve' })).toBe('Public signup');
  });
});

describe('a joined person is shown whole', () => {
  const facts = { u: { name: 'Naomi Reed', other_emails: ['naomi@work.local'] } };
  it('by their name, not the front of their email', () => {
    expect(withFacts({ user_id: 'u', email: 'nreed77@mail.local', display_name: 'nreed77' }, facts).display_name).toBe('Naomi Reed');
    expect(withFacts({ user_id: 'u', email: 'nreed77@mail.local', display_name: 'Sister Reed' }, facts).display_name).toBe('Sister Reed');
    expect(withFacts({ user_id: 'x', email: 'nreed77@mail.local', display_name: 'nreed77' }, facts).display_name).toBe('nreed77');
  });
  it('with every email and cell they have, and the end of each when hidden', () => {
    const row = withFacts({ user_id: 'u', email: '15550100321@phone.poetech.us', told: 1 }, { u: { name: 'Naomi Reed', told_email: 'naomi@home.local' } });
    expect(signupRowView(row, Date.now()).emails).toEqual(['naomi@home.local']);
    expect(signupRowView(row, Date.now(), true).emails[0]).toMatch(/^n…?\.*…?@home\.local$/);
    expect(signupRowView(withFacts({ user_id: 'u', email: 'nreed77@mail.local', phones: ['5550100321'] }, facts), Date.now())).toMatchObject({
      cells: ['(555) 010-0321'],
      emails: ['naomi@work.local'],
    });
  });
});

it('our own check says so when it has stopped', () => {
  const nowMs = Date.parse('2026-12-30T00:00:00Z');
  expect(whatItIs('our-probe', { lastAt: '2026-10-29T00:00:00Z', nowMs })).toContain('It has stopped signing in');
  expect(whatItIs('our-probe', { lastAt: '2026-12-29T20:00:00Z', nowMs })).not.toContain('stopped');
});
