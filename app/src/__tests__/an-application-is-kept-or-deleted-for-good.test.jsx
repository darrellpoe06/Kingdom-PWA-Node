// @vitest-environment jsdom
// Darrell 2026-12-25: "Past applications should hold them like the other one did", and "how
// the data is saved or not in each situation?... how to permanently delete test" (DR-2392).
import { afterEach, describe, expect, it } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ApplicationsTab from '../modules/properties/ApplicationsTab.jsx';
import { DeleteForGood, Marks } from '../modules/properties/ApplicationRecord.jsx';
import { BACKUPS_KEPT, WHAT_IS_KEPT, keepUntil } from '../modules/properties/application-record.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let box;
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
});
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
};
const press = async (words) => act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words).click());
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const app = (id, status, more) => ({ id, instance_id: 'i', applicant_name: `Sample ${id}`, status, answers: {}, created_at: '2026-12-20T13:30:00Z', ...more });

describe('Past applications', () => {
  const rows = [
    app('new', 'submitted'),
    app('yes', 'approved'),
    app('no', 'declined'),
    app('left', 'withdrawn'),
    app('old', 'submitted', { imported_from: 'past-form' }),
  ];
  const io = { loadApplications: async () => ({ ok: true, applications: rows }) };
  it('hold the declined and the withdrawn with the old ones; what still needs work stays above', async () => {
    await show(<ApplicationsTab io={io} canBringIn />);
    const past = at('past-applications');
    expect(past.querySelector('summary').textContent).toBe('Past applications (3)');
    for (const id of ['no', 'left', 'old']) expect(past.contains(at(`application-${id}`)), id).toBe(true);
    for (const id of ['new', 'yes']) expect(past.contains(at(`application-${id}`)), id).toBe(false);
  });
  it('the owner may delete one; a manager is not offered it', async () => {
    await show(<ApplicationsTab io={io} canBringIn />);
    await act(async () => at('application-open-left').click());
    expect(at('application-delete-left')).toBeTruthy();
    act(() => root.unmount());
    box.remove();
    await show(<ApplicationsTab io={io} />);
    await act(async () => at('application-open-left').click());
    expect(at('application-delete-left')).toBeNull();
  });
});

describe('Delete for good', () => {
  const setup = async (one, answer = { ok: true, data: {} }) => {
    const asked = [];
    const gone = [];
    const ops = { deleteApplication: async (...a) => (asked.push(a), answer) };
    await show(<DeleteForGood app={one} ops={ops} onGone={(w) => gone.push(w)} />);
    await press('Delete for good');
    return { asked, gone };
  };
  it('a test takes two answers, and one press by mistake deletes nothing', async () => {
    const { asked, gone } = await setup(app('t', 'withdrawn'));
    expect(asked).toEqual([]);
    await press('It was a test');
    expect(asked).toEqual([]);
    await press('Yes, delete it for good');
    expect(asked).toEqual([['t', { test: true, name: '' }]]);
    expect(gone).toEqual(['Sample t: deleted for good.']);
  });
  it('a real person needs their name, and is told about the two years', async () => {
    const { asked } = await setup(app('r', 'declined', { decided_at: new Date().toISOString() }));
    await press('It was a real person');
    expect(at('application-keep-until').textContent).toMatch(/two years.*yours to decide/);
    const yes = () => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Yes, delete it for good');
    expect(yes().disabled).toBe(true);
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box.querySelector('input'), 'sample  R');
      box.querySelector('input').dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(yes().disabled).toBe(false);
    await press('Yes, delete it for good');
    expect(asked[0][1].test).toBe(false);
  });
  it('a refusal says so and keeps it', async () => {
    const { gone } = await setup(app('t', 'withdrawn'), { ok: false, reason: 'only the owner deletes an application' });
    await press('It was a test');
    await press('Yes, delete it for good');
    expect(gone).toEqual([]);
    expect(box.querySelector('[role=alert]').textContent).toMatch(/^Not deleted: only the owner/);
  });
  it('two years from the decision, and nothing after', () => {
    const now = Date.parse('2026-12-25T00:00:00Z');
    expect(keepUntil({ decided_at: '2026-12-24T00:00:00Z' }, now).getFullYear()).toBe(2028);
    expect(keepUntil({ created_at: '2020-01-01T00:00:00Z' }, now)).toBeNull();
  });
});

it('every change is listed with who and why', async () => {
  const data = [
    { status: 'declined', reason: 'first reason', by_name: 'Mo', at: '2026-12-24T10:00:00Z' },
    { status: 'approved', reason: 'second reason', by_name: 'Olive', at: '2026-12-25T10:00:00Z' },
  ];
  await show(<Marks app={app('m', 'approved')} ops={{ loadMarks: async () => ({ ok: true, data }) }} />);
  expect(box.textContent).toMatch(/Declined, by Mo\. first reason.*Approved, by Olive\. second reason/);
});

it('what the screen says is kept is what the house does', () => {
  const read = (p) => readFileSync(resolve(process.cwd(), '..', p), 'utf8');
  expect(read('infra/nas-db-backup/db_backup.sh')).toContain(`KEEP="\${BACKUP_KEEP:-${BACKUPS_KEPT}}"`);
  const sql = read('infra/supabase/migrations-auto/0402-an-application-can-be-deleted-for-good.sql');
  expect(sql).toMatch(/DELETE FROM form_signatures[\s\S]*DELETE FROM rental_applications/);
  expect(WHAT_IS_KEPT).toHaveLength(9);
});
