// @vitest-environment jsdom
// What Ari found waiting, and the road a checked box takes (DR-2326).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import AriGaps, { loadGaps } from '../components/AriGaps.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const NOW = Date.parse('2026-12-24T20:00:00Z');
let root;
const show = async (answer) => {
  const host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(<AriGaps load={async () => answer} now={NOW} />));
  return host;
};
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});
const gap = (more) => ({ key: 'k', says: 'Features asked for', waiting: 3, oldest: '2026-12-01T15:00:00Z', settled_at: null, ...more });

it('says what waits, how many, and since when', async () => {
  const el = await show({ ok: true, gaps: [gap()] });
  expect(el.textContent).toMatch(/Ari found these waiting/);
  expect(el.textContent).toMatch(/Features asked for: 3, the oldest since Dec 1/);
});
it('says what settled this week, and lets an old one go', async () => {
  const el = await show({
    ok: true,
    gaps: [gap({ key: 'a', settled_at: '2026-12-22T15:00:00Z' }), gap({ key: 'b', says: 'Old', settled_at: '2026-11-01T15:00:00Z' })],
  });
  expect(el.textContent).toMatch(/nothing waiting too long.*Settled Dec 22: features asked for/);
  expect(el.textContent).not.toMatch(/old$/i);
});
it('a list that was not read claims nothing', async () => {
  expect((await show({ ok: false })).textContent).toBe('');
  const refused = { from: () => ({ select: () => ({ order: async () => ({ data: null, error: { message: 'no' } }) }) }) };
  expect(await loadGaps(refused)).toEqual({ ok: false });
});
it('the tag the research lane files is the tag the database listens for', () => {
  const read = (p) => readFileSync(resolve(__dirname, '../../..', p), 'utf8');
  expect(read('scripts/research-create.sh')).toMatch(/\\"tell-poetech\\",\\"poetech-app\\",\\"from-research\\"/);
  expect(read('infra/supabase/migrations-auto/0384-what-was-checked-is-never-lost.sql')).toMatch(
    /NEW\.tags \? 'tell-poetech' AND NEW\.tags \? 'from-research'/
  );
  expect(read('infra/nas-loops/lesson-queue-census.py')).toMatch(/rpc\/find_workflow_gaps/);
});
