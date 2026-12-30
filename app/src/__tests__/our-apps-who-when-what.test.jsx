// @vitest-environment jsdom
// Darrell, 2026-12-28: five apps, and for each who, when, where and what; Moore Divahs has its owner's name on it; and he began it all,
// so he is not five months old here (DR-2489).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import OurApps, { byApp, firstLine, openedLine } from '../components/OurApps.jsx';
import { usedLabel } from '../lib/used-words.js';
import { readFileSync } from 'node:fs';
import { accountFacts, withFacts } from '../components/SamePerson.jsx';
import { ORIGINATOR } from '../lib/admin-allowlist.js';
import { signupRowView, sortSignups } from '../lib/signup-metrics.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  box?.remove();
});
const now = Date.parse('2026-12-28T18:00:00Z');
const people = [
  {
    door: 'properties',
    user_id: 'a',
    name: 'Amos Reed',
    role: '1099 worker',
    first: '2026-12-01T18:00:00Z',
    last: '2026-12-28T15:00:00Z',
    opens: 4,
    days: 2,
    screens: [{ name: 'work', n: 4 }],
  },
  { door: 'tlc', user_id: 'b', name: 'Ruth Cole', role: null, first: '2026-12-01T18:00:00Z', last: '2026-12-27T15:00:00Z', opens: 1, days: 1, screens: [] },
  { door: 'moore', user_id: 'c', name: 'Naomi', role: 'owner', first: null, last: null, opens: 0, days: 0, screens: [] },
];
const show = async (ask) => {
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(createElement(OurApps, { ask, label: (x) => x.toUpperCase() })));
};

describe('our apps', () => {
  it('all five are there, whoever came', () => {
    expect(byApp({ people: [] }).map((a) => a.label)).toEqual(['PoeTech', 'The Love Corner', 'Moore Divahs', 'TLC Therapy Solutions', 'Poe Properties']);
  });
  it('who, when and what; and who has a place but has not come in', async () => {
    await show(async () => ({ data: { since: '2026-11-19T18:00:00Z', people } }));
    const at = (id) => box.querySelector(`[data-testid="${id}"]`).textContent;
    const tab = (words) => act(async () => [...box.querySelectorAll('[role="tab"]')].find((t) => t.textContent.includes(words)).click());
    expect(box.querySelectorAll('[role="tab"]')).toHaveLength(5);
    expect(at('app-poetech')).toContain('Nobody came in');
    await tab('Poe Properties (1)');
    expect(box.querySelectorAll('[data-testid^="app-"]'), 'one app at a time, nothing to scroll past (DR-2534)').toHaveLength(1);
    expect(at('app-properties')).toContain('Amos Reed, 1099 worker');
    expect(at('app-properties')).toContain('Last Dec 28, 9:00 AM · 2 days · 4 screens opened');
    expect(at('app-properties')).toContain('Opened: WORK (4)');
    await tab('Moore Divahs');
    expect(at('not-yet-moore')).toContain('Naomi (owner)');
    await tab('TLC');
    expect(at('app-tlc')).toContain('is private, so it is not shown');
  });
  it('a count nobody kept is not a zero, the day counting began is not the day a person began, and code names are said in words (DR-2534)', () => {
    expect(openedLine({ opens: 0 })).toBe('which screens was not counted');
    expect(openedLine({ opens: 1 })).toBe('1 screen opened');
    expect(firstLine({ first: '2026-11-19T20:00:00Z' }, '2026-11-19T18:00:00Z')).toMatch(/^here before we began counting on/);
    expect(firstLine({ first: '2026-12-01T18:00:00Z' }, '2026-11-19T18:00:00Z')).toMatch(/^first Dec 1/);
    expect(usedLabel('garage.header.press')).toBe('Pressed the garage button');
    expect(usedLabel('properties/work-orders')).toBe('Work orders');
    expect(usedLabel('books')).toBe('Books');
  });
  it('every app that keeps its own tabs counts them', () => {
    for (const [f, app] of [
      ['modules/properties/PropertiesApp.jsx', 'properties'],
      ['components/MooreDoor.jsx', 'moore'],
    ])
      expect(readFileSync(`${process.cwd()}/src/${f}`, 'utf8')).toContain(`recordView(\`${app}/`);
  });
  it('asks again for the time chosen, and says when it cannot be read', async () => {
    const asked = [];
    await show(async (_f, b) => (asked.push(b.p_days), { error: { message: 'function does not exist' } }));
    expect(box.textContent).toContain('still being updated');
    await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === '7 days').click());
    expect(asked).toEqual([30, 7]);
  });
});

describe('a person on the list', () => {
  it('an owner of one of our apps wears its name, never "Other"', () => {
    const r = withFacts(
      { user_id: 'c', email: 'n@example.com', category: 'other', created_at: '2026-06-20T00:00:00Z' },
      { c: { places: [{ name: 'Moore Divahs', role: 'owner' }] } }
    );
    expect(signupRowView(r, now, false).categoryLabel).toBe('Moore Divahs, owner');
    expect(signupRowView({ ...r, places: [] }, now, false).categoryLabel).toBe('Other');
  });
  it('the one who began it is the first, however new his sign-in is', () => {
    const facts = { me: { since: '2026-07-20T00:00:00Z' }, w: { since: '2026-05-20T00:00:00Z' } };
    const rows = [
      { user_id: 'me', email: ORIGINATOR.email, category: 'family', created_at: '2026-07-20T00:00:00Z' },
      { user_id: 'w', email: 'w@example.com', category: 'family', created_at: '2026-06-01T00:00:00Z' },
    ].map((r) => withFacts(r, facts));
    expect(sortSignups(rows).at(-1).user_id, 'PROVEN TO CATCH: he was listed as newer than others').toBe('me');
    expect(signupRowView(rows[0], now, false).beganIt).toBe(true);
    expect(rows[1].created_at, 'since the first thing on record').toBe('2026-05-20T00:00:00Z');
  });
  it('the list still reads when the new answer is not there yet', async () => {
    const f = await accountFacts(async (fn) => (fn === 'admin_account_facts' ? { data: { a: { name: 'A' } } } : { error: { message: 'no' } }));
    expect(f).toEqual({ a: { name: 'A' } });
  });
});
