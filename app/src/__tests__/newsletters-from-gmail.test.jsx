// @vitest-environment jsdom
// Newsletters come straight from Gmail (DR-2345): what a steward sees and can do, and what nobody else can.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import Newsletters from '../components/Newsletters.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SENDERS = [
  { address: 'techbrew@morningbrew.com', name: 'Tech Brew', is_on: true },
  { address: 'ruben@substack.com', name: 'Ruben Hassid', is_on: false },
];
const ISSUES = [
  { id: 'i1', address: 'techbrew@morningbrew.com', subject: 'Chips', sent_at: '2026-12-24T18:00:00Z', lesson_row: null },
  { id: 'i2', address: 'techbrew@morningbrew.com', subject: 'Already on its way', sent_at: '2026-12-23T18:00:00Z', lesson_row: 'r1' },
];
function fake({ senders = SENDERS, error = null, rpcError = null } = {}) {
  const rpc = vi.fn(async () => ({ data: true, error: rpcError }));
  const from = (t) => ({
    select: () => ({
      order: () =>
        t === 'newsletter_senders' ? Promise.resolve({ data: error ? null : senders, error }) : { limit: async () => ({ data: ISSUES, error: null }) },
      eq: () => ({ maybeSingle: async () => ({ data: { words: 'The chip makers met.' }, error: null }) }),
    }),
  });
  return { from, rpc };
}
let root, box;
async function mount(client) {
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(createElement(Newsletters, { client })));
}
const press = (el) => act(async () => el.click());
const button = (text) => [...box.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).includes(text));
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
});

describe('newsletters from Gmail', () => {
  it('shows each issue, who sent it, and which already became a lesson', async () => {
    await mount(fake());
    expect(box.textContent).toContain('Chips');
    expect(box.textContent).toContain('Sent to become a lesson');
    expect([...box.querySelectorAll('button')].filter((b) => b.textContent.includes('Make a lesson')).length).toBe(1);
  });
  it('opens an issue to read it', async () => {
    await mount(fake());
    const d = box.querySelector('details');
    await act(async () => {
      d.open = true;
      d.dispatchEvent(new Event('toggle'));
    });
    expect(box.textContent).toContain('The chip makers met.');
  });
  it('turns one on, and starts a lesson from an issue', async () => {
    const c = fake();
    await mount(c);
    await press(button('Ruben Hassid: off'));
    expect(c.rpc).toHaveBeenCalledWith('newsletter_say', { p_address: 'ruben@substack.com', p_on: true, p_name: null });
    await press(button('Make a lesson'));
    expect(c.rpc).toHaveBeenCalledWith('newsletter_to_lesson', { p_issue: 'i1' });
  });
  it('says plainly when a choice did not save', async () => {
    await mount(fake({ rpcError: { message: 'no signal' } }));
    await press(button('Tech Brew: on'));
    expect(box.querySelector('[role=status]').textContent).toContain('did not save: no signal');
  });
  it('shows nothing at all to anyone who is not a lesson steward', async () => {
    await mount(fake({ senders: [] }));
    expect(box.innerHTML).toBe('');
  });
});
