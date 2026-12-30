// DR-2288, DR-2289, DR-2290. Darrell, 2026-12-24: "One house is mine and should
// not be showing for others", "the ability to give and take that responsibility
// from our manager and even a 1099 worker", "Why don't apt 4 show up", and "we
// just say another applicant was selected... that's it". Made-up people.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { homeName } from '../modules/properties/homes.js';
import { homesBoard, openHomes } from '../modules/properties/tenant-form.js';
import { resolveFace, wayOf, defaultInviteCapabilities } from '../modules/properties/model.js';
import { workerRoster } from '../modules/properties/dispatch-roster.js';
import { whyNotReady } from '../modules/properties/people.js';
import { inviteToProperties } from '../modules/properties/cloud.js';
import { setPropertyRole } from '../modules/properties/people-cloud.js';
import { ANOTHER_SELECTED, NOT_SELECTED, STANDS_AS, someoneElseChosen, statusText } from '../modules/properties/application-status.js';
import { planDecision } from '../modules/properties/applications.js';
import { APPLICATION_SECTIONS } from '../modules/properties/intake.js';
import { THE_WAY, affordability } from '../modules/properties/application-review.js';
import PeopleTab from '../modules/properties/PeopleTab.jsx';
import PortfolioTab from '../modules/properties/PortfolioTab.jsx';
import TenantForms from '../modules/properties/TenantForms.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  await act(async () => new Promise((r) => setTimeout(r, 0)));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
});
const button = (words) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(words));
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const at = (id) => host.querySelector(`[data-testid="${id}"]`);

const flat = (id, unit, x = {}) => ({
  id,
  slug: id,
  instance_id: 'i',
  address: '9 Elm Street',
  unit,
  status: 'paying',
  property_type: 'apartment',
  monthly_rent: 1,
  ...x,
});

describe('every apartment says which one it is', () => {
  it('adds the unit only when the name does not say it', () => {
    expect(homeName(flat('a', 'Apt 4'))).toBe('9 Elm Street Apt 4');
    expect(homeName(flat('a', '4'))).toBe('9 Elm Street Apt 4');
    expect(homeName(flat('a', 'Apt 3', { display_name: '9 Elm Street Apt. 3' }))).toBe('9 Elm Street Apt. 3');
    expect(homeName({ address: '1 Oak' })).toBe('1 Oak');
    expect(homeName(null, 'This home')).toBe('This home');
  });
  it('so two homes at one address are never the same line', () => {
    const rentals = [flat('two', 'Apt 2', { status: 'unrented', listed_at: 'x' }), flat('four', 'Apt 4', { tenant_name: 'Sam Doe' })];
    expect(homesBoard({ rentals })[0].place).toBe('9 Elm Street Apt 4');
    expect(openHomes(rentals)[0].place).toBe('9 Elm Street Apt 2');
  });
});

describe('the family home', () => {
  it('is on the owner’s Overview apart from the doors, and in no count', async () => {
    const rentals = [flat('four', 'Apt 4'), { id: 'ours', slug: 'ours', address: '1 Our Way', status: 'owner-occupied', property_type: 'primary-home' }];
    await show(<PortfolioTab rentals={rentals} load={async () => ({ ok: true, requests: [], messages: [], rent: [] })} />);
    expect(at('portfolio-kpis').textContent).toMatch(/Doors11 rented/);
    expect(at('portfolio-own-home').textContent).toMatch(/1 Our Way · our home, not a rental/);
    expect(host.querySelectorAll('[data-testid="portfolio-row"]')).toHaveLength(1);
  });
  it('is closed to "every door" in the database, and cut from any face but the owner’s', () => {
    const sql = readFileSync(join(__dirname, '../../../infra/supabase/migrations-auto/0365-our-home-is-ours-and-a-worker-can-manage.sql'), 'utf8');
    expect(sql.match(/scope_ref = '\*' AND NOT public\.rental_is_own_home/g).length).toBeGreaterThanOrEqual(3);
    const app = readFileSync(join(__dirname, '../modules/properties/PropertiesApp.jsx'), 'utf8');
    expect(app).toMatch(/PortfolioTab rentals=\{role === 'owner' \? rentals : rentals\.filter\(\(r\) => !isOwnHome\(r\)\)\}/);
  });
});

const invite = (over) => ({
  id: 'inv1',
  instance_id: 'i1',
  tenancy_id: null,
  scope_ref: '*',
  email: 'c@example.com',
  role_label: 'field_worker',
  display_name: 'Coby Sample',
  capabilities: ['property.history', 'docs.add'],
  claimed_at: '2026-12-01T00:00:00Z',
  ...over,
});
const people = (onCapabilities, over) =>
  show(
    <PeopleTab
      door={{ id: 't1', instance_id: 'i1', rental_ref: 'D1' }}
      place={{}}
      onInvite={() => {}}
      onRevoke={() => {}}
      onCapabilities={onCapabilities}
      invites={[invite(over)]}
    />
  );

describe('a responsibility is given and taken back', () => {
  it('a 1099 worker is made a manager, keeps their own work, and can review applications', async () => {
    const save = vi.fn(async () => ({ ok: true }));
    await people(save);
    await press(button('Change what they may do'));
    await press(at('person-way-manager'));
    await press(button('Save'));
    const [, caps, how] = save.mock.calls[0];
    expect(how.role).toBe('manager');
    expect(caps).toEqual(expect.arrayContaining(['application.review', 'docs.add', 'property.history']));
    expect(caps).not.toContain('rent.adjust');
  });
  it('and set back to on call: no check mark, only the jobs sent', async () => {
    const save = vi.fn(async () => ({ ok: true }));
    await people(save, { role_label: 'manager', capabilities: ['application.review'], display_name: '' });
    await press(button('Change what they may do'));
    expect(host.textContent).toContain('Their name');
    await press(at('person-way-on-call'));
    await press(button('Save'));
    expect(save.mock.calls[0].slice(1)).toEqual([[], { role: 'field_worker', name: '' }]);
  });
  it('the write names the role, cuts what it may not hold, and says when nobody changed', async () => {
    const rpc = vi.fn(async () => ({ data: 0, error: null }));
    const r = await setPropertyRole(['a'], 'field_worker', ['docs.add', 'application.review'], ' Coby ', { rpc });
    expect(rpc.mock.calls[0]).toEqual(['set_property_role', { p_invites: ['a'], p_role: 'field_worker', p_capabilities: ['docs.add'], p_name: 'Coby' }]);
    expect(r.ok).toBe(false);
  });
  it('on call is invited on purpose; an empty worker by accident is still refused', async () => {
    const written = [];
    const c = {
      auth: { getUser: async () => ({ data: { user: { id: 'me' } } }) },
      from: () => ({ insert: (row) => (written.push(row), { select: () => ({ single: async () => ({ data: row, error: null }) }) }) }),
    };
    const base = { instanceId: 'i', phone: '2175550100', roleLabel: 'field_worker', capabilities: [] };
    expect((await inviteToProperties(base, c)).reason).toBe('no-capabilities');
    expect((await inviteToProperties({ ...base, onCall: true }, c)).ok).toBe(true);
    expect((await inviteToProperties({ ...base, roleLabel: 'manager', onCall: true }, c)).ok).toBe(false);
    expect(written).toHaveLength(1);
    expect(whyNotReady({ name: 'C', identified: true, role: 'field_worker', caps: [], onCall: true })).toBeNull();
  });
  it('a manager who does the work has their jobs, and can be sent one', () => {
    const ids = (caps) => resolveFace('manager', caps).tabs.map((t) => t.id);
    expect(ids(defaultInviteCapabilities('manager'))).not.toContain('jobs');
    expect(ids(['request.manage', 'docs.add'])).toEqual(expect.arrayContaining(['jobs', 'document']));
    const m = invite({ role_label: 'manager', capabilities: ['request.manage'] });
    expect(workerRoster([m])).toHaveLength(0);
    expect(workerRoster([{ ...m, capabilities: ['docs.add'] }])).toHaveLength(1);
    expect([wayOf('manager', []), wayOf('field_worker', []), wayOf('field_worker', ['docs.add']), wayOf('tenant', [])]).toEqual([
      'manager',
      'on-call',
      'field_worker',
      null,
    ]);
  });
});

describe('who lives here, from the applications we already have', () => {
  const rentals = [flat('four', 'Apt 4')];
  const applications = [
    {
      id: 'a1',
      applicant_name: 'Ann First',
      rental_id: 'four',
      created_at: '2025-06-07T12:00:00Z',
      answers: { 'emergency.name': 'Bo' },
      imported_from: 'past-form',
    },
    { id: 'a2', applicant_name: 'Cy Else', rental_id: null, created_at: '2023-09-11T12:00:00Z', answers: {}, imported_from: 'past-form' },
  ];
  it('names whoever applied for the home, one tap each; everyone else is in the list; and a tap is not offered twice', async () => {
    const fill = vi.fn(async () => ({ ok: true }));
    const io = {
      loadTenantForms: async () => ({ ok: true, requests: [], details: [] }),
      loadApplications: async () => ({ ok: true, applications }),
      fillFromApplication: fill,
    };
    await show(<TenantForms rentals={rentals} io={io} />);
    expect(at('who-lives-here-four').textContent).toContain('Ann First, June 2025');
    expect(at('who-lives-here-four').textContent).not.toContain('Cy Else');
    expect(at('from-application-four').textContent).toContain('Cy Else');
    await press(button('Ann First'));
    expect(fill).toHaveBeenCalledTimes(1);
    expect(at('tenant-home-four').textContent).toMatch(/Filled in.*Ann First/s);
    expect(at('who-lives-here-four')).toBeNull();
  });
});

describe('an applicant who was not chosen hears one thing', () => {
  const app = { id: 'x', applicant_name: 'Dee Moss', status: 'declined', rental_id: 'four', decision_reason: 'Income did not cover it' };
  it('no page, text or step offers a reason', () => {
    const all = [STANDS_AS.declined.body, statusText(app), statusText(app, { chosen: true })].join(' ');
    expect(all).not.toMatch(/why|income|because of|reason/i);
    expect(STANDS_AS.declined.body).toContain(NOT_SELECTED);
    expect(THE_WAY.join(' ')).toMatch(/another applicant was selected\. Never give a reason/);
  });
  it('no page an applicant reads says whether we run a credit check', () => {
    const shown = APPLICATION_SECTIONS.flatMap((x) => [
      x.title,
      x.note,
      ...x.fields.filter((f) => f.collect !== 'out-of-band').flatMap((f) => [f.label, f.help]),
    ]).join(' ');
    expect(shown).not.toMatch(/credit (check|report|score)|background (check|report)/i);
    expect(THE_WAY.join(' ')).toMatch(/do not run credit checks, and we do not bring it up/);
  });
  it('"another applicant was selected" is said once it is so', () => {
    expect(someoneElseChosen(app, [app], [{ ...flat('four', 'Apt 4'), listed_at: 'x' }])).toBe(false);
    expect(someoneElseChosen(app, [app, { id: 'y', rental_id: 'four', status: 'approved' }], [])).toBe(true);
    expect(statusText(app, { chosen: true })).toContain(ANOTHER_SELECTED);
  });
  it('the note already written for our own record is one the record accepts', () => {
    const src = readFileSync(join(__dirname, '../modules/properties/ApplicationsTab.jsx'), 'utf8');
    const note = /setReason\('(Chose from[^']+)'\)/.exec(src)[1];
    expect(planDecision({ id: 'x', status: 'reviewing' }, { status: 'declined', reason: note }).patch.decision_reason).toBe(note);
  });
});

describe('can they keep the home', () => {
  const app = { id: 'x', answers: { 'income.monthlySalary': '$2,400.00', 'income.otherIncomeMonthly': '600' } };
  it('is the rent against what they wrote, and says whether anyone confirmed it', () => {
    expect(affordability(app, 900)).toMatchObject({ income: 3000, share: 30 });
    expect(affordability(app, 900).line).toMatch(/\$3,000.*30% of it\. Not confirmed yet/);
    const call = (agrees) => [{ application_id: 'x', contact: 'work', outcome: 'spoke', answers: { pay: { agrees } } }];
    expect(affordability(app, 900, call('same')).line).toMatch(/Their work confirmed it/);
    expect(affordability(app, 900, call('differs')).line).toMatch(/did not confirm it\. Ask them/);
  });
  it('nothing written is said as that, never as zero, and no share is judged', () => {
    expect(affordability({ id: 'x', answers: {} }, 900).line).toMatch(/did not write down/);
    expect(affordability(app, 2900).line).not.toMatch(/too high|cannot|deny|decline/i);
  });
});
