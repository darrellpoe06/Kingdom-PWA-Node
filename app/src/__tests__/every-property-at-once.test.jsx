// @vitest-environment jsdom
// Darrell, 2026-12-24: "a property-wide location where we can discuss things about
// whatever... a blanketed whatever across all properties... send every tenant this
// message... make sure that each tenant can't talk to each other... automatically
// trigger things if we don't show any money that came in." (DR-2310)
import { afterEach, describe, expect, it } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import EveryProperty from '../modules/properties/EveryProperty.jsx';
import { REMINDERS, withSaved } from '../modules/properties/reminders.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = async (el) => {
  await act(async () => {
    el.click();
  });
};
const type = async (el, value) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
};
const HOMES = [
  { tenancy_id: 't1', home: 'One', who: 'Dee', signed_in: true, phone: '217-555-0001' },
  { tenancy_id: 't2', home: 'Two', who: 'Eve', signed_in: false, phone: '217-555-0002' },
  { tenancy_id: 't3', home: 'Three', who: 'Fay', signed_in: false, phone: null },
];
const open = async (props = {}, more = {}) => {
  const did = [];
  const ops = {
    homesICanTell: async () => ({ ok: true, data: HOMES }),
    tellEveryone: async (_i, body, homes) => {
      did.push(['tenants', body, homes]);
      return { ok: true, data: homes.length };
    },
    tellTheTeam: async (_i, body, audience) => {
      did.push(['team', body, audience]);
      return { ok: true, data: 'x' };
    },
    loadTeamTalk: async () => ({
      ok: true,
      data: [{ id: 'm1', from_role: 'app', sender_name: 'The app', audience: 'managers', body: 'Two is waiting', sent_at: '2026-12-24T16:00:00Z' }],
    }),
    loadReminders: async () => ({ ok: true, rules: [], log: [] }),
    remindersDue: async (_i, kind) => ({ ok: true, data: kind === 'rent-not-seen' ? [{ home: 'Two', who: 'Eve', detail: 'December' }] : [] }),
    homesToPick: async () => ({
      ok: true,
      data: [
        { tenancy_id: 't2', why: 'late' },
        { tenancy_id: 't3', why: 'late' },
        { tenancy_id: 'gone', why: 'late' },
      ],
    }),
    teamICanTell: async () => ({
      ok: true,
      data: [
        { person: 'o', name: 'Olive', seat: 'owner' },
        { person: 'm', name: 'Mae', seat: 'manager' },
        { person: 'w', name: 'Will', seat: 'worker', phone: '2175550009', in_app: false },
      ],
    }),
    tellPeople: async (_i, body, people) => {
      did.push(['people', body, people]);
      return { ok: true, data: people.length };
    },
    saveReminder: async (_i, r) => {
      did.push(['reminder', r.kind, r.on, r.days, ...(r.leaveOut.length ? [r.leaveOut] : [])]);
      return { ok: true };
    },
    ...more,
  };
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => {
    root.render(
      createElement(EveryProperty, {
        instanceId: 'i',
        role: 'owner',
        homes: [
          { id: 'r1', home: 'One' },
          { id: 'r2', home: 'Two' },
        ],
        onJob: async () => ({ ok: true }),
        onNote: async () => ({ ok: true }),
        ops,
        ...props,
      })
    );
  });
  return did;
};

describe('tell everyone', () => {
  it('one message, each home chosen, and a text apiece for who has not signed in', async () => {
    const did = await open();
    await type(at('every-body'), 'Water is off Tuesday.');
    await press(at('pick-some-homes'));
    expect(at('every-send').textContent, 'PROVEN TO CATCH: picking starts with nobody').toBe('Choose who to tell');
    await press(at('pick-homes-t2'));
    await press(at('pick-homes-t3'));
    expect(at('every-send').textContent).toBe('Send to Eve, Fay');
    await press(at('every-send'));
    expect(did).toEqual([['tenants', 'Water is off Tuesday.', ['t2', 't3']]]);
    expect(at('every-said').textContent).toBe('Sent to 2 of 2 homes. Each has its own copy.');
    const texts = [...at('every-text-them').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(texts, 'PROVEN TO CATCH: never one text to two tenants').toEqual(['sms:2175550002?&body=Water%20is%20off%20Tuesday.']);
    expect(at('every-text-them').textContent).toContain('Fay: no phone number yet');
  });
  it('says who will see it before it goes, by name', async () => {
    await open();
    expect(at('who-will-see').textContent).toContain('Dee, Eve, Fay: each gets a private copy');
    expect(at('who-will-see').textContent).toContain('Text button for the ones the app will not reach by itself: Eve, Fay');
    await press(at('every-to-managers'));
    expect(at('who-will-see').textContent).toContain('Mae: in Team talk');
    expect(at('who-will-see').textContent).toContain('The owners, always.');
  });
  it('each box is its own: the workers alone, and one who has not opened the app is texted', async () => {
    const did = await open();
    await type(at('every-body'), 'Bring gloves');
    await press(at('every-to-tenants'));
    await press(at('every-to-workers'));
    expect([at('every-to-managers').checked, at('every-to-managers').disabled]).toEqual([false, false]);
    expect(at('every-send').textContent).toBe('Send to Will');
    await press(at('every-send'));
    expect(did, 'PROVEN TO CATCH: not to the managers').toEqual([['people', 'Bring gloves', ['w']]]);
    expect(at('every-text-them').querySelector('a').getAttribute('href')).toBe('sms:2175550009?&body=Bring%20gloves');
  });
  it('tenants and the whole team in one send', async () => {
    const did = await open();
    await type(at('every-body'), 'We are closed Friday.');
    await press(at('every-to-workers'));
    await press(at('every-to-managers'));
    expect(at('every-send').textContent).toBe('Send to 3 homes and everyone who works with us');
    await press(at('every-send'));
    expect(did.map((d) => d[0])).toEqual(['tenants', 'team']);
    expect(did[1][2]).toBe('team');
  });
  it('a refusal is said and the words are kept', async () => {
    await open({}, { tellEveryone: async () => ({ ok: false, reason: 'no signal' }) });
    await type(at('every-body'), 'Hello');
    await press(at('every-send'));
    expect(at('every-said').textContent).toContain('not told: no signal');
    expect(at('every-body').value).toBe('Hello');
  });
});

// Darrell 2026-12-25: "a notification for a late fee... to, say, 2 tenants who are late and
// not to everybody else... however we want to do it." (DR-2395)
describe('only the ones you pick', () => {
  it('a late fee starts with the ones who are late, and waits for the amount', async () => {
    const did = await open();
    await press(at('start-late-fee'));
    expect(at('pick-homes-t1').checked).toBe(false);
    expect([at('pick-homes-t2').checked, at('pick-homes-t3').checked]).toEqual([true, true]);
    expect(at('every-send').textContent).toBe('Fill in the ____ first');
    expect(at('every-send').disabled).toBe(true);
    await type(at('every-body'), at('every-body').value.replace('____', '50'));
    expect(at('every-look').textContent).toContain('Eve will read: Hi Eve, this month’s rent for Two is late');
    await press(at('pick-homes-t3'));
    await press(at('every-send'));
    expect(did).toHaveLength(1);
    expect(did[0][2]).toEqual(['t2']);
    expect(at('every-text-them').querySelector('a').getAttribute('href')).toContain(encodeURIComponent('Hi Eve, this month’s rent for Two'));
  });
  it('one worker by name, and no tenant', async () => {
    const did = await open();
    await type(at('every-body'), 'Bring the ladder');
    await press(at('every-to-tenants'));
    await press(at('every-to-workers'));
    await press(at('pick-some-team'));
    await press(at('pick-team-w'));
    expect(at('every-send').textContent).toBe('Send to Will');
    await press(at('every-send'));
    expect(did).toEqual([['people', 'Bring the ladder', ['w']]]);
  });
  it('team talk to one person', async () => {
    const did = await open();
    await press(at('every-tab-team'));
    await type(at('team-body'), 'Call me');
    await press(at('pick-some-talk'));
    expect(at('team-send').disabled).toBe(true);
    await press(at('pick-talk-m'));
    await press(at('team-send'));
    expect(did).toEqual([['people', 'Call me', ['m']]]);
  });
  it('a note on one home', async () => {
    const wrote = [];
    await open({
      onNote: async (id) => {
        wrote.push(id);
        return { ok: true };
      },
    });
    await press(at('every-tab-note'));
    await type(at('every-detail'), 'New roof in May');
    await press(at('pick-some-each'));
    expect(at('every-go').disabled).toBe(true);
    await press(at('pick-each-r2'));
    await press(at('every-go'));
    expect(wrote).toEqual(['r2']);
  });
  it('a reminder the app sends by itself can leave a tenant out', async () => {
    const did = await open();
    await press(at('every-tab-auto'));
    await press(at('pick-some-auto-rent-soon'));
    await press(at('pick-auto-rent-soon-t1'));
    await press([...at('reminder-rent-soon').querySelectorAll('button')].find((b) => b.textContent === 'Save this'));
    expect(did).toEqual([['reminder', 'rent-soon', false, 3, ['t2', 't3']]]);
  });
});

describe('the team, a job, a note', () => {
  it('a worker has team talk and nothing that writes to tenants', async () => {
    const did = await open({ role: 'field_worker' });
    expect([...box.querySelectorAll('[role="tab"]')].map((t) => t.textContent)).toEqual(['Team talk']);
    await type(at('team-body'), 'The roof at Two leaks');
    expect(at('team-send').textContent).toBe('Send to the owners and managers');
    await press(at('team-send'));
    expect(did).toEqual([['team', 'The roof at Two leaks', 'managers']]);
  });
  it('a job lands on each home; the ones that failed are the only ones left to press again', async () => {
    const wrote = [];
    let bad = true;
    await open({
      onJob: async (id, f) => {
        if (id === 'r2' && bad) return { ok: false, reason: 'no signal' };
        wrote.push([id, f.title]);
        return { ok: true };
      },
    });
    await press(at('every-tab-job'));
    await type(at('every-title'), 'Change the furnace filter');
    await press(at('every-go'));
    expect(at('every-said').textContent).toContain('Not on Two: no signal');
    bad = false;
    await press(at('every-go'));
    expect(wrote, 'PROVEN TO CATCH: One is not given the job twice').toEqual([
      ['r1', 'Change the furnace filter'],
      ['r2', 'Change the furnace filter'],
    ]);
  });
});

describe('what the app sends by itself', () => {
  it('starts off, says who it would reach today, and only an owner turns it on', async () => {
    const did = await open();
    await press(at('every-tab-auto'));
    expect(at('reminder-switch-rent-not-seen').getAttribute('aria-checked')).toBe('false');
    expect(at('reminder-due-rent-not-seen').textContent).toBe('Today it would reach: Two, Eve.');
    await press(at('reminder-switch-rent-not-seen'));
    expect(did).toEqual([['reminder', 'rent-not-seen', true, 4]]);
    await act(async () => root.unmount());
    box.remove();
    await open({ role: 'manager' });
    await press(at('every-tab-auto'));
    expect(at('reminder-switch-rent-not-seen').disabled).toBe(true);
  });
  it('nothing about money says they did not pay', () => {
    const rent = REMINDERS.find((r) => r.kind === 'rent-not-seen').words;
    expect(rent).toMatch(/we do not show/);
    expect(rent).toMatch(/If you already paid, thank you/);
    expect(rent).not.toMatch(/did not pay|have not paid|late fee|evict|court/i);
    expect(withSaved([{ kind: 'rent-soon', is_on: true, days: 5, words: 'Ours' }])[0]).toMatchObject({ on: true, days: 5, words: 'Ours' });
  });
  it('the words, the database and the screen know the same reminders', () => {
    const sql = readFileSync('../infra/supabase/migrations-auto/0375-tell-everyone-at-once-and-remind-by-itself.sql', 'utf8');
    const kinds = sql.match(/kind IN \(([^)]+)\)/)[1].match(/[a-z-]+(?=')/g);
    expect(kinds.sort()).toEqual(REMINDERS.map((r) => r.kind).sort());
    for (const k of kinds) expect(sql, k).toContain(`p_kind = '${k}'`);
    expect(sql).toMatch(/is_on\s+boolean NOT NULL DEFAULT false/);
  });
});
