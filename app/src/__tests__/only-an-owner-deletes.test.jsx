// @vitest-environment jsdom
// Darrell 2026-12-25: "Only people who can delete tenants and information for good is me and
// my wife, or admin... We want to log it. We want to be the ones that push out anybody." (DR-2396)
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { DeleteTenant, PutOutLog } from '../modules/properties/OwnerDeletes.jsx';
import WhoLivesHere from '../modules/properties/WhoLivesHere.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
let did;
const DEE = { id: 't1', tenant_name: 'Dee Tenant', status: 'active' };
const ops = {
  deleteTenant: async (id, o) => {
    did.push([id, o]);
    return { ok: true };
  },
};
const show = (el) => act(async () => root.render(el));
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = (el) => act(async () => el.click());
const word = (w) => [...box.querySelectorAll('button')].find((b) => b.textContent === w);
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
beforeEach(() => {
  did = [];
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

describe('delete a tenant for good', () => {
  it('a real person goes by name, and is told what stays', async () => {
    await show(<DeleteTenant tenancy={DEE} livesHere ops={ops} />);
    await press(at('delete-tenant'));
    expect(at('delete-tenant-yes')).toBeNull();
    await press(word('It was a real person'));
    expect(box.textContent).toMatch(/rent amounts and the repairs stay with the home/);
    expect(at('delete-tenant-yes').disabled).toBe(true);
    await type(at('delete-tenant-name'), 'dee  tenant');
    await press(at('delete-tenant-yes'));
    expect(did).toEqual([['t1', { test: false, name: 'dee  tenant' }]]);
    expect(box.textContent).toContain('deleted for good');
  });
  it('a test takes two taps and no name; Keep it does nothing', async () => {
    await show(<DeleteTenant tenancy={DEE} ops={ops} />);
    await press(at('delete-tenant'));
    await press(word('Keep it'));
    expect(did).toEqual([]);
    await press(at('delete-tenant'));
    await press(word('It was a test'));
    await press(at('delete-tenant-yes'));
    expect(did[0][1].test).toBe(true);
  });
  it('is not drawn for a manager, nor for one already deleted', async () => {
    const home = (owner) => <WhoLivesHere tenancy={DEE} owner={owner} io={{ leavingDay: async () => null }} />;
    await show(home(false));
    expect(at('delete-tenant')).toBeNull();
    await show(home(true));
    expect(at('delete-tenant')).toBeTruthy();
    await show(<DeleteTenant tenancy={{ ...DEE, tenant_name: 'A former tenant' }} ops={ops} />);
    expect(at('delete-tenant')).toBeNull();
  });
});

it('the log says what, who, where, by whom, and nothing it does not know', async () => {
  const rows = [{ id: 1, what: 'moved out', person: 'Dee Tenant', place: 'One', by_name: 'Wife', at: '2026-12-25T18:00:00Z' }];
  await show(<PutOutLog instanceId="i" ops={{ loadPutOutLog: async () => ({ ok: true, data: rows }) }} />);
  expect(at('put-out-log').textContent).toMatch(/Moved out · Dee Tenant · One.*by Wife/);
});

it('the database holds the wall on every table with a home, a tenant or a worker', () => {
  const sql = readFileSync('../infra/supabase/migrations-auto/0405-only-an-owner-deletes-or-puts-out.sql', 'utf8');
  for (const t of [
    'rentals',
    'rental_tenancies',
    'tenant_messages',
    'property_documents',
    'property_photos',
    'rent_records',
    'contractors_1099',
    'rental_applications',
  ])
    expect(sql, t).toContain(`('${t}',`);
  expect(sql).toContain("'A former tenant'");
  expect(sql).toMatch(/DROP POLICY IF EXISTS rentals_delete/);
});
