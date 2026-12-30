// @vitest-environment jsdom
// With Grace (DR-2328): two people and the church office, on the screens they use.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ calls: [], rows: {}, refuse: null }));
vi.mock('../lib/supabase.js', () => ({
  supabase: {
    rpc: async (name, args) => {
      db.calls.push([name, args]);
      if (name === 'is_church') return { data: args.p_instance === 'colg' };
      if (db.refuse) return { error: { message: db.refuse } };
      return { data: name === 'with_grace_say' ? { user_id: 'me', instance_id: 'colg', agreed_at: 'now' } : true };
    },
    from: (t) => {
      const r = Promise.resolve({ data: db.rows[t] || [] });
      return { select: () => Object.assign(r, { order: () => r }) };
    },
  },
}));
const { GraceConversation, GraceInbox } = await import('../components/WithGrace.jsx');
const { spaceOf, loadCutOffs } = await import('../lib/with-grace.js');
const { graceArrivals, arrivalLanding } = await import('../lib/arrivals.js');
const { CHURCH_MEMBER_SECTIONS, IN_THE_APP } = await import('../lib/church-member-intake.js');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let el;
const show = async (node) => {
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  await act(async () => root.render(node));
  await act(async () => {});
};
const button = (t) => [...el.querySelectorAll('button')].find((b) => b.textContent.includes(t));
const press = async (t) => {
  await act(async () => button(t).click());
  await act(async () => {});
};
const type = async (box, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, v);
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
const sent = (n) => db.calls.filter(([x]) => x === n).map(([, a]) => a);
beforeEach(() => {
  db.calls = [];
  db.rows = {};
  db.refuse = null;
});
afterEach(async () => {
  await act(async () => root?.unmount());
  el?.remove();
  root = null;
});

const convo = [
  { id: 'm1', mine: false, body: 'You people never listen', instanceId: 'colg' },
  { id: 'm2', mine: true, body: 'Please speak kindly', instanceId: 'colg' },
  { id: 'm3', mine: false, body: 'sealed', locked: true, instanceId: 'colg' },
];
const talk = (p) => <GraceConversation me="me" other="him" name="Sam" instanceId="colg" convo={convo} cut={false} {...p} />;

it('the app is the first way to be reached, and every way that was there is still there', () => {
  const f = CHURCH_MEMBER_SECTIONS[0].fields.find((x) => x.key === 'contactPreference');
  expect(f.options).toEqual([IN_THE_APP, 'Text', 'Phone call', 'Email', 'In person on Sunday']);
});

it('everybody reads how we speak here, once, and says yes to it', async () => {
  await show(talk());
  expect(el.querySelector('[data-testid="grace-promise"]').textContent).toContain('Let your speech be alway with grace');
  await press('I will speak this way');
  expect(sent('with_grace_say')).toEqual([{ p_instance: 'colg', p_agree: true }]);
  expect(el.querySelector('[data-testid="grace-promise"]')).toBeNull();
});

it('cuts somebody off in two taps, and lets them back in one', async () => {
  const onCut = vi.fn();
  await show(talk({ onCut }));
  await press('Cut off Sam');
  expect(sent('cut_off')).toEqual([]);
  await press('Yes, cut off Sam');
  expect(sent('cut_off')).toEqual([{ p_other: 'him', p_yes: true }]);
  expect(onCut).toHaveBeenCalledWith(true);
  await act(async () => root.render(talk({ cut: true, onCut })));
  await press('Let Sam write to me again');
  expect(sent('cut_off')[1]).toEqual({ p_other: 'him', p_yes: false });
});

it('hands over only the messages that were checked', async () => {
  await show(talk());
  await press('Ask for help');
  const boxes = [...el.querySelectorAll('input[type=checkbox]')];
  expect(boxes).toHaveLength(2); // one this phone cannot open is not offered
  expect(boxes.some((b) => b.checked)).toBe(false);
  await act(async () => boxes[0].click());
  await type(el.querySelector('textarea'), 'He talks down to me');
  await act(async () => el.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(sent('ask_for_help')).toEqual([
    { p_instance: 'colg', p_about: 'him', p_what: 'He talks down to me', p_messages: [{ id: 'm1', text: 'You people never listen' }] },
  ]);
});

it('a refusal is said, and what was written stays', async () => {
  await show(talk());
  await press('Ask for help');
  await type(el.querySelector('textarea'), 'He talks down to me');
  db.refuse = 'nobody else in the church office can take this yet; speak to a leader you trust';
  await act(async () => el.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(el.querySelector('[role=status]').textContent).toBe('Nobody else in the church office can take this yet; speak to a leader you trust.');
  expect(el.querySelector('textarea').value).toBe('He talks down to me');
});

it('a family space can cut off, and has no church office to ask', async () => {
  await show(talk({ instanceId: 'family' }));
  expect(button('Cut off Sam')).toBeTruthy();
  expect(button('Ask for help')).toBeUndefined();
});

it('the office answers, and the one who asked reads it', async () => {
  const names = { her: 'Dee', him: 'Sam', me: 'Me' };
  db.rows.dm_help = [
    {
      id: 'h1',
      instance_id: 'colg',
      asked_by: 'her',
      about_user: 'him',
      what: 'He talks down to me',
      messages: [{ id: 'm1', from: 'him', text: 'You people never listen' }],
      status: 'asked',
      note: '',
    },
  ];
  await show(<GraceInbox me="me" instanceId="colg" nameFor={(i) => names[i]} />);
  expect(el.textContent).toContain('Dee asked for help with Sam');
  await type(el.querySelector('[data-testid="grace-help"] textarea'), 'We will sit down Sunday');
  await press('I will help');
  expect(sent('help_moves')).toEqual([{ p_id: 'h1', p_status: 'with-someone', p_note: 'We will sit down Sunday' }]);
  const row = db.rows.dm_help[0];
  expect(graceArrivals([row], 'me')).toHaveLength(1);
  expect(graceArrivals([row], 'her')).toHaveLength(0);
  const [heard] = graceArrivals([{ ...row, status: 'with-someone' }], 'her');
  expect(heard.title + heard.detail).not.toMatch(/Sam|Dee/);
  expect(arrivalLanding({ pathname: '/lovecorner/app/', item: heard })).toBe('/lovecorner/app/?view=messages');
});

it('other members only after saying they are an adult', async () => {
  await show(<GraceInbox me="me" instanceId="colg" nameFor={() => 'x'} />);
  expect(button('Let other adult members').disabled).toBe(true);
  await act(async () => el.querySelector('input[type=checkbox]').click());
  await press('Let other adult members');
  expect(sent('with_grace_say')).toEqual([{ p_instance: 'colg', p_open: true, p_adult: true }]);
});

it('a reply goes to the space the conversation is in', async () => {
  expect(spaceOf(null, convo)).toBe('colg');
  expect(spaceOf({ instanceId: 'a' }, convo)).toBe('a');
  expect(await loadCutOffs(null)).toEqual(null);
});

it('shows for the church even when the first person on the list is family', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync('src/components/DirectMessages.jsx', 'utf8');
  expect(src).toMatch(/new Set\(\[\.\.\.\(roster \|\| \[\]\), \.\.\.rows\]\.map\(\(x\) => x && x\.instanceId\)/);
  await show(<><GraceInbox me="me" instanceId="family" nameFor={() => 'x'} /><GraceInbox me="me" instanceId="colg" nameFor={() => 'x'} /></>);
  expect(el.querySelectorAll('[data-testid="grace-inbox"]')).toHaveLength(1);
});
