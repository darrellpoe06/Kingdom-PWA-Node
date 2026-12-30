// @vitest-environment jsdom
// Who somebody is, on their row, and the number to watch (0436).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { knownAs, loadWhoIsWho, notConnected, sayKind, whoLines } = await import('../lib/who-is-who.js');
const { default: WhoTheyAre, NotConnected } = await import('../components/WhoTheyAre.jsx');
const { WhoCameIn } = await import('../modules/properties/WhoIsIn.jsx');

let root;
let box;
const show = async (el) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(el));
  return box.textContent;
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  box?.remove();
  root = null;
});
const rec = (kind, tied, where = null) => ({ app: 'Homes', slug: 'homes', kind, name: 'Ruth Cole', where, tied });

describe('the number to watch', () => {
  it('counts people with a place they are not connected to, once each', () => {
    expect(notConnected({ a: [rec('tenant', false), rec('worker', false)], b: [rec('tenant', true)], c: [rec('applicant', false)] })).toBe(1);
    expect(notConnected({})).toBe(0);
    expect(notConnected(undefined)).toBe(0);
  });
  it('an application says who they are, and is not something broken', () => expect(whoLines([rec('applicant', false)])[0].fix).toBe(false));
  it('an invitation nobody has taken up yet waits on them, and is not counted as broken', () => {
    expect(notConnected({ a: [rec('invited manager', false)] })).toBe(0);
    expect(whoLines([rec('invited manager', false)])[0].waits).toBe(true);
  });
  it('the badge says which app they came to, and as what, the strongest first', () => {
    expect(knownAs([rec('applicant', true), rec('tenant', false)])).toBe('Homes tenant');
    expect(knownAs([rec('customer', true)])).toBe('Homes customer');
    expect(knownAs([])).toBe('');
  });
  it('what is not connected comes first', () => expect(whoLines([rec('applicant', true), rec('tenant', false)])[0].text).toBe('Tenant'));
  it('every kind the database can say has plain words', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const sql = readFileSync(join(__dirname, '../../../infra/supabase/migrations-auto/0436-who-is-who.sql'), 'utf8');
    const kinds = [...sql.matchAll(/SELECT \w\.instance_id, '([a-z ]+)'(?! \|\|)/g)].map((m) => m[1]);
    expect(kinds.length).toBeGreaterThanOrEqual(14);
    for (const k of [...kinds, 'invited manager', 'invited field_worker']) expect(sayKind(k), k).not.toBe(k);
  });
});
describe('on the screen', () => {
  it('each record says the app, what they are, and whether it is connected', async () =>
    expect(await show(<WhoTheyAre recs={[rec('tenant', false, '1 Practice')]} />)).toBe('Homes: Tenant, 1 Practice. Not connected'));
  it('the same record many times is one line, and a long list waits behind one tap (DR-2531)', async () => {
    const many = [...Array(20).fill(rec('applicant', true, '1 Practice')), ...['a', 'b', 'c', 'd', 'e'].map((x) => rec('applicant', true, x))];
    expect(await show(<WhoTheyAre recs={many} />)).toContain('1 Practice. Connected, 20 times');
    expect(box.querySelectorAll('li')).toHaveLength(4);
    await act(async () => box.querySelector('button').click());
    expect(box.querySelectorAll('li')).toHaveLength(6);
  });
  it('nothing on record adds nothing to the row', async () => expect(await show(<WhoTheyAre recs={[]} />)).toBe(''));
  it('a read that failed is never shown as "everyone is connected"', async () =>
    expect(await show(<NotConnected got={{ ok: false, reason: 'offline' }} />)).toContain('could not be read'));
  it('Poe Properties shows its own people and asks only about its own space', async () => {
    const who = vi.fn(async () => ({ ok: true, data: { u: [rec('worker', false)] } }));
    expect(await show(<WhoCameIn instanceId="i" io={{ who }} />)).toContain('1 person has signed in');
    expect(who).toHaveBeenCalledWith('i');
  });
  it('a client that throws is a failure, said', async () => expect((await loadWhoIsWho(null, {})).ok).toBe(false));
});
