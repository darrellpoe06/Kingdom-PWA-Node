// DR-2277. Darrell, 2026-12-23: "PoeTech should be also perpetually reviewing laws
// for tenants and landlords etc... built in... make sense?"
import { describe, it, expect } from 'vitest';
import { lawLine, parseLawWatch, fetchLawWatch } from '../lib/law-watch.js';
import { newestAct, readPage } from '../../../scripts/law-watch.mjs';
import { JURISDICTIONS, LAW_PAGES } from '../modules/properties/jurisdictions.js';
import { DEFAULT_LEASE } from '../modules/properties/lease-template.js';

const NOW = Date.parse('2026-12-24T00:00:00Z');
const body = (rows, checkedAt = '2026-12-23T12:00:00Z') => `Read.\n\n\`\`\`json\n${JSON.stringify({ checkedAt, rows })}\n\`\`\``;

describe('reading a law again', () => {
  it('finds the newest act in the source lines only', () => {
    expect(newestAct('See 199-999. (Source: P.A. 95-1, eff. x; 104&#8209;479, eff. 1-1-27.)')).toBe('104-479');
  });
  it('every page we rest on can be compared', () => {
    for (const [id, p] of Object.entries(LAW_PAGES)) {
      expect(p.says.length, id).toBeGreaterThan(0);
      expect(readPage(p, '').state).toBe('unread');
      expect(readPage(p, `<p>${'x '.repeat(400)}${p.says.join(' ')} (Source: P.A. 199-1, eff.)</p>`).state, id).toBe(
        p.actAt.startsWith('Pub.') ? 'same' : 'changed'
      );
    }
    for (const r of Object.values(JURISDICTIONS.IL.requirements)) if (r.source) expect(LAW_PAGES[r.source.page]).toBeTruthy();
  });
});

describe('what the Documents page says', () => {
  it('unchanged, changed, unread, old and unknown are five different sentences', () => {
    const row = (state) => ({ id: state, name: 'The Act', state, why: 'why' });
    expect(lawLine(parseLawWatch(body([row('same')]), NOW))).toMatch(/have not changed/);
    expect(lawLine(parseLawWatch(body([row('changed')]), NOW))).toMatch(/The law has changed: The Act/);
    expect(lawLine(parseLawWatch(body([row('unread'), row('same')]), NOW))).toMatch(/1 of 2 law pages did not open/);
    expect(lawLine(parseLawWatch(body([row('same')], '2026-10-01T00:00:00Z'), NOW))).toMatch(/too long ago/);
    expect(lawLine(parseLawWatch('nothing here', NOW))).toMatch(/could not be shown/);
  });
  it('a failed read never says unchanged', async () => {
    const w = await fetchLawWatch({
      fetch: async () => {
        throw new Error('offline');
      },
    });
    expect(lawLine(w)).not.toMatch(/not changed/);
  });
});

it('the lease lists what a tenant pays before anything else (765 ILCS 705/35)', () => {
  expect(DEFAULT_LEASE[0].heading).toBe('What Tenant pays');
  const t = DEFAULT_LEASE[0].clauses.join(' ');
  for (const w of ['{{rent}}', '{{deposit}}', '{{lateFee}}', '{{pets}}', '{{tenantUtilities}}', '{{landlordUtilities}}', 'not listed here is not owed'])
    expect(t).toContain(w);
});
