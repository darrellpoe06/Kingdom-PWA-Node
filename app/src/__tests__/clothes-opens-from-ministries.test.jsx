// Clothes Ministry opens from the Ministries page for whoever may open it, and nobody is told it has no page (DR-2586).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let access = { role: null, capabilities: [] };
vi.mock('../lib/church-access-store.js', async (real) => ({ ...(await real()), useChurchAccess: () => access }));
vi.mock('../lib/ministry-roster.js', async (real) => ({ ...(await real()), loadMinistryLeaders: async () => ({}) }));
const { ChurchMinistries } = await import('../components/ChurchMinistries.jsx');
let box, root;
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const show = async (who, onOpen) => {
  access = who;
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(<ChurchMinistries onOpen={onOpen} />));
};
it.each([
  ['the deacon given it', { role: 'member', capabilities: ['write:clothes'] }],
  ['the church office', { role: 'owner', capabilities: [] }],
])('opens for %s', async (_, who) => {
  const open = vi.fn();
  await show(who, open);
  await act(async () => box.querySelector('[data-testid="ministry-door-clothes"]').click());
  expect(open).toHaveBeenCalledWith({ view: 'church', sub: 'clothes' });
});
it('says whose it is to everybody else, with no door that is locked: its name opens its space, never the page of who was helped', async () => {
  const open = vi.fn();
  await show({ role: 'member', capabilities: ['write:bus'] }, open);
  expect([...box.querySelectorAll('button')].some((b) => /Open Clothes/.test(b.textContent))).toBe(false);
  await act(async () => box.querySelector('[data-testid="ministry-door-clothes"]').click());
  expect(open).not.toHaveBeenCalled();
  expect(box.querySelector('[data-testid="ministry-space-clothes"]').textContent).toContain('whoever serves there');
});
