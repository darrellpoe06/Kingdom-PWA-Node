// @vitest-environment jsdom
// =============================================================================
// AN APPLICATION THAT WAS SENT CAN BE FOUND AND WORKED (DR-2119)
// =============================================================================
// Darrell, 2026-12-20: "Tenant application can't be found?!!!!!" and "Already
// submitted today... we need that data and workflows to be flawless".
//
// The table was written by the public form and read by nothing. The proof
// here is the whole road: the tab is in the landlord's row, the read asks the
// table, the screen shows who applied, for which door and every answer, a
// failed read never reads as "none", and a decision is written only with a
// lawful reason and is then read back.
// =============================================================================
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ApplicationsTab from '../modules/properties/ApplicationsTab.jsx';
import { applicationBoard, answerSections, planDecision } from '../modules/properties/applications.js';
import { loadApplications, patchApplication } from '../modules/properties/applications-cloud.js';
import { MANAGER_TABS, resolveFace } from '../modules/properties/model.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const RENTALS = [{ id: 'r-805', display_name: '805 North Prospect Avenue', unit: 'Apt 2', address: '805 North Prospect Avenue' }];
const app = (over = {}) => ({
  id: 'a1',
  instance_id: 'i1',
  rental_id: 'r-805',
  applicant_name: 'Sample Applicant',
  applicant_email: 'applicant@example.com',
  applicant_phone: '2175550100',
  status: 'submitted',
  decision_reason: null,
  decided_at: null,
  created_at: '2026-12-20T13:30:00Z',
  answers: { 'unit.startDate': '2027-01-01', 'unit.payCadence': 'biweekly', 'pets.howMany': '1', 'old.question': 'kept' },
  ...over,
});

describe('the rows, in the order they are worked', () => {
  it('waiting first, newest first, each named for its door', () => {
    const b = applicationBoard(
      [
        app({ id: 'old', created_at: '2026-12-01T10:00:00Z' }),
        app({ id: 'done', status: 'declined', created_at: '2026-12-19T10:00:00Z' }),
        app({ id: 'new' }),
        app({ id: 'gone', rental_id: 'r-deleted', created_at: '2026-11-01T10:00:00Z' }),
        app({ id: 'none', rental_id: null, created_at: '2026-10-01T10:00:00Z' }),
      ],
      RENTALS
    );
    expect(b.rows.map((r) => r.id)).toEqual(['new', 'old', 'gone', 'none', 'done']);
    expect(b.rows[0].door).toMatch(/805 North Prospect/);
    expect(b.rows[2].door).toBe('A door that is not on your list');
    expect(b.rows[3].door).toBe('No door named');
    expect(b.statement).toBe('5 applications: 4 waiting on you, 1 decided or withdrawn.');
  });

  it('an answer keeps its question, a choice its label, and an unknown key is still shown', () => {
    const s = answerSections(app());
    const flat = s.flatMap((x) => x.rows.map((r) => `${x.title} | ${r.label} | ${r.value}`));
    expect(flat).toContain('The place applied for | Date you want to move in | Jan 1, 2027');
    expect(flat).toContain('The place applied for | How often you would like to pay | Every two weeks');
    expect(flat).toContain('Other answers | old.question | kept');
    expect(flat.some((l) => /pets\.howMany|\| 1$/.test(l))).toBe(true);
  });
});

describe('a decision carries its reason', () => {
  it('approve and decline are refused without a criterion, and on a protected class', () => {
    expect(() => planDecision(app(), { status: 'declined', reason: 'no' })).toThrow(/criterion/);
    expect(() => planDecision(app(), { status: 'declined', reason: 'because of their religion and church' })).toThrow(/fair housing/);
    expect(() => planDecision(app(), { status: 'sold' })).toThrow(/not a status/);
    expect(() => planDecision(app(), { status: 'submitted' })).toThrow(/already/);
  });

  it('a lawful one is the patch, stamped; a review mark needs none', () => {
    const d = planDecision(app(), { status: 'approved', reason: ' Income is three times the rent. ' }, { at: '2026-12-20T15:00:00Z' });
    expect(d.patch).toEqual({ status: 'approved', decision_reason: 'Income is three times the rent.', decided_at: '2026-12-20T15:00:00Z' });
    expect(planDecision(app(), { status: 'reviewing' }).patch).toEqual({ status: 'reviewing' });
  });
});

describe('the data layer reads the table it used only to write', () => {
  const client = (result, seen = {}) => ({
    auth: { getUser: async () => ({ data: { user: { id: 'u-me' } } }), getSession: async () => ({ data: { session: { user: { id: 'u-me' } } } }) },
    from: (t) => {
      seen.table = t;
      const q = {
        select: (c) => {
          seen.columns = c;
          return q;
        },
        order: (c, o) => {
          seen.order = [c, o];
          return q;
        },
        limit: () => Promise.resolve(result),
        update: (row) => {
          seen.row = row;
          return q;
        },
        eq: (c, v) => {
          seen.eq = [c, v];
          return q;
        },
        single: () => Promise.resolve(result),
      };
      return q;
    },
  });

  it('newest first, and a refused read is a failure, never an empty list', async () => {
    const seen = {};
    const r = await loadApplications(client({ data: [app()], error: null }, seen));
    expect(seen.table).toBe('rental_applications');
    expect(seen.order).toEqual(['created_at', { ascending: false }]);
    expect(seen.columns).toMatch(/^\*$|answers/);
    expect(r.ok).toBe(true);
    expect(r.applications).toHaveLength(1);
    const bad = await loadApplications(client({ data: null, error: { message: 'permission denied' } }));
    expect(bad.ok).toBe(false);
    expect(bad.applications).toBeUndefined();
  });

  it('a decision is stamped with who decided, from the session', async () => {
    const seen = {};
    const r = await patchApplication(
      'a1',
      { status: 'declined', decision_reason: 'Income below the stated minimum.' },
      client({ data: { id: 'a1' }, error: null }, seen)
    );
    expect(r.ok).toBe(true);
    expect(seen.eq).toEqual(['id', 'a1']);
    expect(seen.row.decided_by).toBe('u-me');
    const seen2 = {};
    await patchApplication('a1', { status: 'reviewing' }, client({ data: { id: 'a1' }, error: null }, seen2));
    expect('decided_by' in seen2.row).toBe(false);
  });
});

describe('the tab', () => {
  let host;
  let root;
  afterEach(() => {
    if (root) act(() => root.unmount());
    if (host) host.remove();
    root = host = null;
  });
  const settle = async () => {
    for (let i = 0; i < 8; i += 1)
      await act(async () => {
        await Promise.resolve();
      });
  };
  const table = (rows, { failRead = false, failWrite = false } = {}) => {
    const t = { rows: rows.map((r) => ({ ...r })), writes: [] };
    t.io = {
      loadApplications: async () =>
        failRead ? { ok: false, reason: 'read-failed', error: 'permission denied' } : { ok: true, applications: t.rows.map((r) => ({ ...r })) },
      patchApplication: async (id, patch) => {
        if (failWrite) return { ok: false, reason: 'update-failed', error: 'new row violates check constraint' };
        t.writes.push({ id, patch });
        t.rows = t.rows.map((r) => (r.id === id ? { ...r, ...patch } : r));
        return { ok: true };
      },
    };
    return t;
  };
  const mount = async (t) => {
    host = document.createElement('div');
    document.body.appendChild(host);
    await act(async () => {
      root = createRoot(host);
      root.render(createElement(ApplicationsTab, { rentals: RENTALS, io: t.io }));
    });
    await settle();
  };
  const at = (id) => host.querySelector(`[data-testid="${id}"]`);
  const tap = async (el) => {
    await act(async () => {
      el.click();
    });
    await settle();
  };
  const button = (label) => [...host.querySelectorAll('button')].find((b) => b.textContent.trim() === label);
  const type = async (el, value) => {
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };

  it('is in the landlord’s row, open to the owner, and mounted', () => {
    expect(MANAGER_TABS.map((t) => t.id)).toContain('applications');
    const tab = resolveFace('owner').tabs.find((t) => t.id === 'applications');
    expect(tab && !tab.locked).toBe(true);
    const src = readFileSync(resolve(__dirname, '../modules/properties/PropertiesApp.jsx'), 'utf8');
    expect(src).toMatch(/case 'applications': return \(<><ApplicationsTab rentals=/);
  });

  it('shows who applied, for which door, how to reach them and what they answered', async () => {
    await mount(table([app()]));
    expect(at('applications-statement').textContent).toBe('1 application: 1 waiting on you, 0 decided or withdrawn.');
    expect(at('application-a1').textContent).toMatch(/Sample Applicant.*New.*805 North Prospect/);
    await tap(at('application-open-a1'));
    const detail = at('application-detail-a1');
    expect(detail.querySelector('a[href="tel:2175550100"]')).not.toBeNull();
    expect(detail.querySelector('a[href="mailto:applicant@example.com"]')).not.toBeNull();
    expect(detail.textContent).toMatch(/Date you want to move in:Jan 1, 2027/);
    expect(detail.textContent).toMatch(/old\.question:kept/);
  });

  it('a read that fails says so and never says none', async () => {
    await mount(table([app()], { failRead: true }));
    expect(at('applications-unread').textContent).toMatch(/could not be read: permission denied/);
    expect(at('applications-statement')).toBeNull();
    expect(host.textContent).not.toMatch(/No application has been submitted/);
  });

  it('a decline without a criterion writes nothing; with one it is written and read back', async () => {
    const t = table([app()]);
    await mount(t);
    await tap(at('application-open-a1'));
    await tap(button('Decline'));
    expect(at('application-reason').value).toMatch(/^Chose from everyone/); // ready to record (DR-2290)
    await type(at('application-reason'), '');
    await tap(button('Record it'));
    expect(t.writes).toEqual([]);
    expect(at('applications-error').textContent).toMatch(/criterion/);
    await type(at('application-reason'), 'Income below the stated minimum.');
    await tap(button('Record it'));
    expect(t.writes).toHaveLength(1);
    expect(t.writes[0].patch.status).toBe('declined');
    expect(t.writes[0].patch.decision_reason).toBe('Income below the stated minimum.');
    expect(at('applications-said').textContent).toBe('Sample Applicant: declined. It is under Past applications now.');
    expect(at('application-a1').textContent).toMatch(/Declined/);
    expect(at('applications-statement').textContent).toMatch(/0 waiting on you, 1 decided/);
  });

  it('a save the database refuses is said, and the row stays as it was', async () => {
    const t = table([app()], { failWrite: true });
    await mount(t);
    await tap(at('application-open-a1'));
    await tap(button('Mark as being reviewed'));
    expect(at('applications-error').textContent).toMatch(/not saved: new row violates check constraint/);
    expect(at('applications-said')).toBeNull();
    expect(at('application-a1').textContent).toMatch(/New/);
  });
});
