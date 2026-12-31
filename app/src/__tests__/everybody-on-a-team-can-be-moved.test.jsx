// Everybody on every team can be slid where they belong (DR-2603). Darrell 2026-12-31: "I want to be able to make sure we can move it around."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ calls: [], ok: true, mine: ['*'], teams: [] }));
vi.mock('../lib/supabase.js', () => ({
  default: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    rpc: async (fn, args) => {
      db.calls.push([fn, args]);
      if (fn === 'ministry_arrange') return { data: db.ok, error: null };
      if (fn === 'teams_i_arrange') return db.mine ? { data: db.mine, error: null } : { data: null, error: { message: 'no' } };
      return { data: db.teams, error: null };
    },
  },
}));
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church' }));
import TeamFaces from '../components/ministry/TeamFaces.jsx';
import { loadArranges, readSlid, slid, slideRows, teamTree } from '../lib/ministry-join.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const who = (id, name, job = 'member', serves_with = null, part = null) => ({ id, name, job, part, serves_with, picture: null });
const media = [who('a', 'Ann', 'leader'), who('b', 'Bo', 'leader'), who('c', 'Cy', 'member', 'b'), who('d', 'Di')];
const list = (rows) => slideRows(rows).map((r) => `${r.depth ? '  ' : ''}${r.name}`);

describe('what the page draws and what is slid are the same', () => {
  it('each leader with their people, then the whole team', () => {
    expect(list(media)).toEqual(['Ann', 'Bo', '  Cy', 'With the whole team', 'Di']);
  });
  it('reads back exactly what it was given, so opening it changes nothing', () => {
    expect(readSlid(slideRows(media))).toEqual({ ids: ['a', 'b', 'c', 'd'], under: [null, null, 'b', null] });
  });
  it('puts whoever stands beneath a leader with that leader', () => {
    const rows = slideRows(media);
    expect(readSlid([rows[0], rows[4], rows[1], rows[2], rows[3]])).toEqual({ ids: ['a', 'd', 'b', 'c'], under: [null, 'a', null, 'b'] });
  });
  it('a leader takes their people along, passes a whole team at a time, and never passes the whole-team line', () => {
    const rows = slideRows([...media.slice(0, 3), who('e', 'Eve', 'member', 'a'), who('d', 'Di')]);
    const say = (l) => l.map((r) => r.id).join(' ');
    expect(say(rows)).toBe('a e b c rest d');
    expect(say(slid(rows, 0, 3))).toBe('b c a e rest d');
    expect(say(slid(rows, 2, 0))).toBe('b c a e rest d');
    for (const [from, to] of [
      [0, 1],
      [0, 2],
      [2, 1],
      [2, 4],
      [2, 5],
    ])
      expect(slid(rows, from, to)).toBe(rows);
    expect(say(slid(rows, 5, 1))).toBe('a d e b c rest');
  });
  it('somebody slid above the leader stays above them on the page', () => {
    const { top, led } = teamTree([who('d', 'Di'), who('a', 'Ann', 'leader'), who('c', 'Cy')]);
    expect([top.map((p) => p.name), led[0].people.map((p) => p.name)]).toEqual([['Di'], ['Cy']]);
  });
  it('a leader who left takes nobody off the page', () => {
    expect(teamTree([who('a', 'Ann', 'leader'), who('b', 'Bo', 'leader'), who('c', 'Cy', 'member', 'gone')]).rest.map((p) => p.name)).toEqual(['Cy']);
  });
});

describe('the card', () => {
  let el;
  let root;
  beforeEach(() => {
    Object.assign(db, { calls: [], ok: true, mine: ['*'] });
    el = document.body.appendChild(document.createElement('div'));
    root = createRoot(el);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    el.remove();
  });
  const show = (props) => act(async () => root.render(<TeamFaces rows={media} name="Media" ministry="media" {...props} />));
  const tap = (b) => act(async () => b.click());
  const open = () => [...el.querySelectorAll('button')].find((b) => /Move people/.test(b.textContent));
  const names = () => [...el.querySelectorAll('ol li')].map((li) => li.textContent.replace(/[⠿↑↓]/g, '').trim());

  it('moves anybody on any team, tells the page, and saves who they now serve with', async () => {
    const moved = vi.fn();
    await show({ mayMove: true, onMoved: moved });
    await tap(open());
    expect(el.textContent).toContain('The leader at the top is in the lead right now, and every leader is still a leader.');
    await tap(el.querySelector('[aria-label="Move Di up"]'));
    expect(db.calls.at(-1)).toEqual([
      'ministry_arrange',
      { p_instance: 'church', p_ministry: 'media', p_ids: ['a', 'b', 'c', 'd'], p_with: [null, null, 'b', 'b'] },
    ]);
    expect(moved).toHaveBeenCalledTimes(1);
    expect(el.querySelector('[role=status]').textContent).toContain('Saved');
  });
  it('goes back when it did not save', async () => {
    db.ok = false;
    await show({ mayMove: true });
    await tap(open());
    const before = names();
    await tap(el.querySelector('[aria-label="Move Ann down"]'));
    expect(db.calls.at(-1)[1].p_ids).toEqual(['b', 'c', 'a', 'd']);
    expect(names()).toEqual(before);
    expect(el.querySelector('[role=status]').textContent).toContain('did not save');
  });
  it('is not offered to somebody who may not, or before the house has answered', async () => {
    await show({});
    expect(open()).toBeUndefined();
    db.mine = null;
    expect((await loadArranges())('media')).toBe(false);
    db.mine = ['media'];
    const may = await loadArranges();
    expect([may('media'), may('choir')]).toEqual([true, false]);
  });
});
