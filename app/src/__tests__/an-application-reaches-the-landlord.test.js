// =============================================================================
// AN APPLICATION REACHES THE LANDLORD (DR-2214)
// =============================================================================
// Darrell 2026-12-22: "can a tenant or future tenants apply and get through to
// us yet?!!!!!" Measured that night: no. Send asked for its row back and was
// refused whole; the row named no owner, so the landlord could not have read
// it; and on a dark screen every box was black with black words. The database
// half is proven on a real PostgreSQL (0355-application-reaches-landlord-smoke).
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { submitApplication } from '../modules/properties/cloud.js';
import { newId } from '../modules/properties/new-id.js';
import { applicationArrivals, arrivalLanding, combineArrivals, unseenArrivals, SCREEN_KINDS, ARRIVAL_KINDS } from '../lib/arrivals.js';
import { APPLICATION_KINDS } from '../modules/properties/ApplicationsTab.jsx';
import { TENANT_FORM_KINDS } from '../modules/properties/TenantForms.jsx';
import { KIND_WORDS } from '../components/ArrivalsBell.jsx';
import { addressFromSearch } from '../modules/properties/addressing.js';

const read = (p) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** A stranger's database: it takes the insert, and refuses any row asked back. */
function strangersCloud() {
  const sent = [];
  const refused = { data: null, error: { message: 'new row violates row-level security policy' } };
  return {
    sent,
    from: (table) => ({
      insert: (row) => {
        const answer = Promise.resolve({ data: null, error: null }).then((r) => {
          sent.push({ table, row });
          return r;
        });
        answer.select = () => ({ single: async () => refused });
        return answer;
      },
    }),
  };
}

describe('Send', () => {
  it('is taken from someone signed out, who is told their application is in', async () => {
    const cloud = strangersCloud();
    const res = await submitApplication(
      { rentalId: 'door-1', name: ' Sample Applicant ', phone: '2175550100', email: '', answers: { 'unit.startDate': '2027-01-01', 'applicant.ssn': '000' } },
      cloud
    );
    expect(res.ok).toBe(true);
    expect(cloud.sent).toHaveLength(1);
    const { table, row } = cloud.sent[0];
    expect(table).toBe('rental_applications');
    expect(row).toMatchObject({ rental_id: 'door-1', applicant_name: 'Sample Applicant', applicant_phone: '2175550100', applicant_email: null });
    expect(row.answers).toEqual({ 'unit.startDate': '2027-01-01' });
    expect(row.id).toMatch(UUID);
    expect(res.applicationId, 'the id that unlocks the street is the one saved').toBe(row.id);
    expect(row, 'whose it is, the database says').not.toHaveProperty('instance_id');
  });

  it('makes a proper id on a phone without randomUUID too', () => {
    const old = { getRandomValues: (b) => b.map((_, i) => (b[i] = i * 13)) && b };
    expect(newId(old)).toMatch(UUID);
    expect(newId()).toMatch(UUID);
  });
});

describe('the landlord hears about it', () => {
  const rows = [
    { id: 'a1', status: 'submitted', applicant_name: 'Sample Applicant', created_at: '2026-12-22T22:00:00Z' },
    { id: 'a2', status: 'reviewing', applicant_name: 'Already Seen', created_at: '2026-12-20T22:00:00Z' },
  ];
  it('a new application is one arrival on the bell and the badge, and opens Applications', () => {
    const [item, ...rest] = applicationArrivals(rows);
    expect(rest).toHaveLength(0);
    expect(item).toMatchObject({ kind: 'application-new', title: 'Someone applied to rent' });
    expect(item.detail).toContain('Sample Applicant');
    expect(ARRIVAL_KINDS).toContain(item.kind);
    expect(SCREEN_KINDS['properties-applications']).toContain('application-new');
    expect(unseenArrivals(combineArrivals({ applications: [item] }), { ids: [] })).toHaveLength(1);
    const url = arrivalLanding({ pathname: '/poetech-app/', search: '', item });
    expect(url).toBe('/properties/app/?p=applications');
    expect(addressFromSearch(url.slice(url.indexOf('?'))).tab).toBe('applications');
  });
});

describe('the properties app stays light', () => {
  it('the tab clears its own kind, has a word on the bell, and never loads the bell itself', () => {
    expect([...APPLICATION_KINDS, ...TENANT_FORM_KINDS]).toEqual(SCREEN_KINDS['properties-applications']);
    expect(KIND_WORDS['application-new']).toBe('Rental application');
    for (const f of ['TenantForms.jsx', 'TenantForm.jsx', 'ApplicationsTab.jsx', 'PropertiesApp.jsx', 'MyWorkOrders.jsx', 'cloud.js']) {
      expect(read(`modules/properties/${f}`), `${f} would bring the whole lesson library with it`).not.toMatch(/from '[^']*lib\/arrivals(-watch)?\.js'/);
    }
  });
});

describe('the form can be read on every theme', () => {
  it('its boxes keep the form’s own paper and ink, whatever the theme paints on inputs', () => {
    const theme = read('lib/theme-css.js');
    // What broke it: the theme repaints every input's background, and wins.
    expect(theme).toMatch(/\[data-theme="night"\] input[^{]*\{[^}]*background-color:[^;}]*!important/);
    const css = read('components/PoePropertiesWelcome.jsx');
    const rule = css.match(/\.pp-form input,\.pp-form select,\.pp-form textarea\{([^}]*)\}/)[1];
    expect(rule).toContain('background:var(--pp-card)!important');
    expect(rule).toContain('color:var(--pp-ink)!important');
  });
});
