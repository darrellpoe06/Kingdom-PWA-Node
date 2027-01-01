// Everybody sees who is on a team, and anybody may ask to join one (DR-2593).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const db = { signed: true, teams: [], asks: [], calls: [], answer: { id: 'a1' } };
vi.mock('../lib/supabase.js', () => {
  const client = {
    auth: {
      getSession: async () => ({ data: { session: db.signed ? { user: { id: 'me' } } : null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    rpc: async (fn, args) => {
      db.calls.push([fn, args]);
      if (fn === 'ministry_teams') return { data: db.teams, error: null };
      if (fn === 'join_asks') return { data: db.asks, error: null };
      if (/^join_(ask|say|answer)$/.test(fn)) return { data: db.answer, error: null };
      return { data: null, error: null };
    },
    from: () => new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : () => ({ data: [], error: null })) }),
  };
  return { default: client, supabase: client };
});
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church', churchInstanceResolve: async () => ({ ok: true, value: 'church' }) }));
vi.mock('../components/AuthModal.jsx', () => ({ default: () => <div data-testid="sign-in-window" /> }));
const { teamTree } = await import('../lib/ministry-join.js');
const { ChurchMinistries } = await import('../components/ChurchMinistries.jsx');
const { messageWords } = await import('../../functions/api/rental-alert.js');

const who = (id, ministry, name, job = 'member', more = {}) => ({
  id,
  ministry,
  name,
  job,
  part: null,
  picture: null,
  serves_with: null,
  mine: false,
  ...more,
});
let box, root;
beforeEach(() => {
  Object.assign(db, { signed: true, teams: [], asks: [], calls: [], answer: { id: 'a1' } });
  globalThis.fetch = vi.fn(async () => new Response('{}'));
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const draw = async () => {
  await act(async () => root.render(<ChurchMinistries />));
  await act(async () => new Promise((r) => setTimeout(r, 20)));
};
const button = (re, within = box) => [...within.querySelectorAll('button')].find((b) => re.test(b.textContent));
const tap = (el) => act(async () => el.click());
const write = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const card = (name) => [...box.querySelectorAll('div.space-y-1\\.5')].find((d) => d.textContent.startsWith(name));

describe('the team stands under whoever leads it', () => {
  const two = [
    who('1', 'media', 'Lead Bo', 'leader'),
    who('2', 'media', 'Lead Vi', 'leader'),
    who('3', 'media', 'Cam Reed', 'member', { serves_with: '2' }),
    who('4', 'media', 'Lee Park'),
  ];
  it('one leader has the whole team; with two, each has their own and the rest are the team’s', () => {
    expect(teamTree([two[0], two[2], two[3]]).led[0].people.map((p) => p.name)).toEqual(['Cam Reed', 'Lee Park']);
    const t = teamTree(two);
    expect(t.led.map((l) => l.people.map((p) => p.name))).toEqual([[], ['Cam Reed']]);
    expect(t.rest.map((p) => p.name)).toEqual(['Lee Park']);
  });
  it('the card shows names and pictures, with singers and musicians each in their group on one Music Ministry card', async () => {
    db.teams = [...two, who('5', 'choir', 'Sol Alto', 'leader'), who('6', 'band', 'Kay Keys', 'member', { picture: 'data:image/jpeg;base64,AAAA' })];
    await draw();
    expect(card('Media').querySelector('ul[aria-label="On Lead Vi’s team"]').textContent).toContain('Cam Reed');
    expect(card('Media').textContent).toContain('Lead Bo · Leader');
    const music = card('Music Ministry');
    expect(music.textContent).toMatch(/Choir.*Sol Alto.*Musicians.*Kay Keys/);
    expect(music.querySelector('img')).toBeTruthy();
    expect(card('Choir')).toBeUndefined();
  });
});

describe('asking to join', () => {
  it('signed out, the first step is signing in or making an account', async () => {
    db.signed = false;
    await draw();
    await tap(button(/^Ask to join$/, card('Ushers')));
    expect(card('Ushers').querySelector('textarea')).toBeNull();
    await tap(button(/Sign in or make an account/));
    expect(box.querySelector('[data-testid=sign-in-window]')).toBeTruthy();
  });
  it('sends what was written, rings the other side with nothing but which ask, and says who has it', async () => {
    await draw();
    await tap(button(/^Ask to join$/, card('Music Ministry')));
    const form = box.querySelector('form[aria-label="Ask to join Music Ministry"]');
    await write(form.querySelector('textarea'), 'I play bass.');
    await act(async () => form.requestSubmit());
    expect(form.textContent).toContain('Choose which one first.');
    await tap(button(/^Musicians$/, form));
    await act(async () => form.requestSubmit());
    expect(db.calls.find((c) => c[0] === 'join_ask')[1]).toEqual({ p_instance: 'church', p_ministry: 'band', p_words: 'I play bass.' });
    expect(JSON.parse(globalThis.fetch.mock.calls.find(([, o]) => o?.body)[1].body)).toEqual({ kind: 'join', key: 'a1' });
    expect(card('Music Ministry').textContent).toContain('Sent. The team, whoever leads it, and the church office have it.');
  });
  it('a send that fails keeps the words', async () => {
    db.answer = { why: 'many' };
    await draw();
    await tap(button(/^Ask to join$/, card('Ushers')));
    const form = box.querySelector('form[aria-label="Ask to join Ushers"]');
    await write(form.querySelector('textarea'), 'Sundays.');
    await act(async () => form.requestSubmit());
    expect(form.querySelector('[role=alert]').textContent).toMatch(/Try again later/);
    expect(form.querySelector('textarea').value).toBe('Sundays.');
  });
  it('somebody already on a team is not asked to join it', async () => {
    db.teams = [who('1', 'ushers', 'Me', 'member', { mine: true })];
    await draw();
    expect(button(/^Ask to join$/, card('Ushers'))).toBeUndefined();
  });
});

describe('the board at the top', () => {
  const ask = (more) => ({
    id: 'a1',
    ministry: 'band',
    status: 'asked',
    asked_at: '2026-12-31T15:00:00Z',
    name: 'Pat Example',
    mine: false,
    answers: false,
    member: true,
    picture: null,
    words: [{ id: 'w1', mine: false, from_asker: true, name: 'Pat Example', body: 'I play bass.', at: '2026-12-31T15:00:00Z' }],
    ...more,
  });
  it('the team reads and writes back; only whoever answers for it is offered the answer', async () => {
    db.asks = [ask()];
    await draw();
    const board = box.querySelector('[data-testid=join-board]');
    expect(board.textContent).toContain('Asking to join a team (1)');
    expect(board.textContent).toContain('Pat Example · Music Ministry, Musicians');
    await tap(board.querySelector('li button'));
    expect(button(/on the team$/, board)).toBeUndefined();
    await write(board.querySelector('textarea'), 'Come Thursday.');
    await tap(button(/^Send$/, board));
    expect(db.calls.find((c) => c[0] === 'join_say')[1]).toEqual({ p_ask: 'a1', p_words: 'Come Thursday.' });
  });
  it('a leader puts them on the team in one tap, and says not right now in two', async () => {
    db.asks = [ask({ answers: true })];
    db.answer = { status: 'on-the-team' };
    await draw();
    const board = box.querySelector('[data-testid=join-board]');
    await tap(board.querySelector('li button'));
    await tap(button(/^Not right now$/, board));
    expect(db.calls.some((c) => c[0] === 'join_answer')).toBe(false);
    await tap(button(/Put Pat Example on the team/, board));
    expect(db.calls.find((c) => c[0] === 'join_answer')[1]).toEqual({ p_ask: 'a1', p_answer: 'on-the-team' });
  });
  it('a phone is told there is one, and never a name or a word of it', () => {
    for (const side of ['join', 'joiner']) expect(messageWords({ side })).toMatchObject({ url: '/lovecorner/app/?view=church&sub=ministries' });
  });
});
