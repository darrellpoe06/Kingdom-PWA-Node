// Every ministry has its own space, and people are told (DR-2607). Darrell 2026-12-31: "just create the spaces and make sure that we have the
// ability to do it... Take the workflows and understand them and make sure that those work."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ calls: [], space: null, ok: true }));
vi.mock('../lib/supabase.js', () => ({
  default: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    from: () => {
      const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: null, error: null }) };
      return q;
    },
    rpc: async (fn, args) => {
      if (fn === 'serving_board') return { data: [], error: null };
      if (fn === 'team_space') return { data: db.space, error: null };
      db.calls.push([fn, args]);
      return { data: db.ok ? (fn === 'shift_put' ? { ok: true } : fn === 'team_say' ? 'n9' : true) : null, error: null };
    },
  },
}));
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church' }));
import MinistrySpace from '../components/ministry/MinistrySpace.jsx';
import { putOn, sayYesOrNo } from '../lib/serving.js';
import { messageWords } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let el;
let root;
let rang;
beforeEach(() => {
  rang = [];
  Object.assign(db, {
    calls: [],
    ok: true,
    space: {
      runs: false,
      on_team: true,
      guidelines: 'Arrive at ten.',
      notes: [{ id: 'n1', name: 'Pat Example', mine: false, body: 'Tables are up.', at: '2027-01-01T18:00:00Z' }],
    },
  });
  vi.stubGlobal('fetch', async (u, i) => (rang.push(JSON.parse(i.body)), new Response('{}')));
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
  vi.unstubAllGlobals();
});
const show = () =>
  act(async () =>
    root.render(
      <MinistrySpace m={{ id: 'men', name: 'Men' }} sections={[['men', '']]} teams={{}} plans={[]} nameOf={(x) => x} onBack={() => {}}>
        <p>the card</p>
      </MinistrySpace>
    )
  );
const write = async (words) => {
  const box = el.querySelector('textarea');
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, words);
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () => el.querySelector('form').requestSubmit());
};

describe('the space', () => {
  it('holds the card, how it works and what the team wrote; a send saves, then rings the team', async () => {
    await show();
    for (const w of ['the card', 'Arrive at ten.', 'Tables are up.']) expect(el.textContent).toContain(w);
    await write('I can bring chairs.');
    expect(db.calls).toEqual([['team_say', { p_instance: 'church', p_ministry: 'men', p_words: 'I can bring chairs.' }]]);
    expect(rang).toEqual([{ kind: 'team-note', key: 'n9' }]);
  });
  it('a send that fails keeps the words and rings nobody', async () => {
    await show();
    db.ok = false;
    await write('Keep me.');
    expect(el.querySelector('textarea').value).toBe('Keep me.');
    expect(el.querySelector('[role=status]').textContent).toContain('did not go through');
    expect(rang).toEqual([]);
  });
  it('shows no notes to somebody who is not on that team', async () => {
    db.space = { runs: false, on_team: false, guidelines: null, notes: null };
    await show();
    expect(el.querySelector('[data-testid=team-notes]')).toBeNull();
    expect(el.textContent).toContain('the card');
  });
});

describe('who is told', () => {
  it('whoever is asked is rung, and a person putting themselves on rings nobody', async () => {
    await putOn('s1', 'row1');
    await putOn('s1');
    await new Promise((r) => setTimeout(r, 0));
    expect(rang).toEqual([{ kind: 'serve', key: 's1' }]);
  });
  it('a cannot rings whoever leads; a yes does not', async () => {
    await sayYesOrNo('r1', 'yes', 's1');
    await sayYesOrNo('r1', 'no', 's1');
    await new Promise((r) => setTimeout(r, 0));
    expect(rang).toEqual([{ kind: 'serve', key: 's1' }]);
  });
  it('a lock screen says no name and no ministry, and opens the Ministries page', () => {
    for (const side of ['serve', 'servenot', 'servesoon', 'teamnote']) {
      const w = messageWords({ side });
      expect(w.url).toBe('/lovecorner/app/?view=church&sub=ministries');
      expect(`${w.title} ${w.body}`).not.toMatch(/undefined|\{/);
    }
  });
});
