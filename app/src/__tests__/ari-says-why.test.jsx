// @vitest-environment jsdom
// Ari's lines say what went wrong and hold the buttons for a change (DR-2339).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AriGaps, { REPORT, reasonsOf, whyThis } from '../components/AriGaps.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let el;
let root;
let io;
const gap = (key, waiting = 2) => ({ key, says: key, waiting, oldest: '2026-11-12T00:00:00Z', last_seen: '2026-12-24T00:00:00Z', settled_at: null });
const LIST = {
  'lessons-not-built': [
    { id: 'l1', kind: 'lesson', at: '2026-11-12', words: 'Teach on patience', mine: true, tags: ['lesson', 'build-reason:rate-limited'] },
    { id: 'l2', kind: 'lesson', at: '2026-11-13', words: 'Teach on giving', mine: true, tags: ['lesson', 'build-reason:no seat was free on the tower'] },
  ],
  'feedback-not-read': [
    { id: 'n1', kind: 'note', at: '2026-05-27', who: 'Dee', status: 'new', words: 'The choir page is blank', mine: true },
    { id: 'n2', kind: 'note', at: '2026-05-28', who: 'Al', words: null, mine: false },
  ],
};
const button = (t) => [...el.querySelectorAll('button')].find((b) => b.textContent.includes(t));
const press = async (t) => {
  await act(async () => button(t).click());
  await act(async () => {});
};
const show = async (...keys) => {
  const load = vi.fn(async () => ({ ok: true, gaps: keys.map((k) => gap(k)) }));
  await act(async () => root.render(<AriGaps load={load} io={io} />));
};
beforeEach(() => {
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  const ok = vi.fn(async () => ({ ok: true }));
  io = { items: vi.fn(async (k) => ({ ok: true, data: LIST[k] })), say: vi.fn(ok), note: vi.fn(ok), look: vi.fn(ok) };
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});

it('says they go back by themselves, and opens to the reason', async () => {
  await show('lessons-not-built');
  expect(el.textContent).toContain('They go back through by themselves');
  await press('See why');
  expect(el.textContent).toContain('What went wrong:');
  expect(el.textContent).toContain('What happens now:');
  expect(el.querySelector('[data-testid=ari-reasons]').textContent).toContain('1: The house writer was over its limit.');
  expect(el.textContent).toContain('The builder said: no seat was free on the tower');
});

it('a lesson can be next, or not a lesson, and that can be undone', async () => {
  await show('lessons-not-built');
  await press('See why');
  await press('Build this one next');
  expect(io.say).toHaveBeenLastCalledWith('l1', 'first');
  await press('Not a lesson');
  expect(io.say).toHaveBeenLastCalledWith('l2', 'not-a-lesson');
  await press('Undo');
  expect(io.say).toHaveBeenLastCalledWith('l2', 'undo');
  expect(io.look).toHaveBeenCalledTimes(3);
});

it('a no is said with its reason, and another house’s note has no words and no buttons', async () => {
  await show('feedback-not-read');
  await press('See why');
  const [mine, theirs] = el.querySelectorAll('[data-testid=ari-item]');
  expect(theirs.textContent).toContain('kept in the place they were sent from');
  expect(theirs.querySelectorAll('button')).toHaveLength(0);
  await act(async () => [...mine.querySelectorAll('button')].find((b) => b.textContent === 'No').click());
  expect(io.note).not.toHaveBeenCalled();
  const box = mine.querySelector('textarea');
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, 'It is on the new page');
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () => mine.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(io.note).toHaveBeenCalledWith('n1', 'declined', 'It is on the new page');
});

it('a refusal is said, and the buttons stay', async () => {
  io.say = vi.fn(async () => ({ ok: false, reason: 'this one is already being built, or built' }));
  await show('lessons-not-built');
  await press('See why');
  await press('Build this one next');
  expect(el.textContent).toContain('That did not go through: this one is already being built');
  expect(io.look).not.toHaveBeenCalled();
  expect(el.querySelectorAll('[data-testid=ari-item]')[0].textContent).toContain('Build this one next');
});

it('every line the database can name has its report', async () => {
  const { readFileSync } = await import('node:fs');
  const sql = readFileSync('../infra/supabase/migrations-auto/0388-open-what-waits-and-answer-it-there.sql', 'utf8');
  const keys = [...sql.split('$$')[1].matchAll(/SELECT '([a-z-]+)', '/g)].map((m) => m[1]);
  expect(keys).toHaveLength(6);
  for (const k of keys) expect(REPORT[k], k).toHaveLength(2);
  expect(whyThis({ kind: 'note' })).toBe('');
  expect(reasonsOf([])).toEqual([]);
});

it('everyone else’s notes are information, and an owner chooses who goes first (DR-2343)', async () => {
  const first = vi.fn(async () => ({ ok: true }));
  const who = vi.fn(async () => ({ ok: true, data: [{ id: 'a', name: 'Darrell', sent: 9, first: true, always: true }, { id: 'c', name: 'Dee', sent: 3, first: false, always: false }] }));
  await act(async () => root.render(<AriGaps load={async () => ({ ok: true, gaps: [gap('from-everyone-else', 41)] })} io={{ ...io, who, first, look: async () => ({ ok: true }) }} />));
  expect(el.textContent).toContain('Ari found nothing waiting too long');
  expect(el.querySelector('[data-testid="ari-info"]').textContent).toContain('41');
  const box = el.querySelector('[data-testid="who-goes-first"]');
  await act(async () => { box.open = true; box.dispatchEvent(new Event('toggle')); });
  expect(box.textContent).toContain('Always first');
  await press('Put first');
  expect(first).toHaveBeenCalledWith('c', true);
});
