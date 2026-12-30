// =============================================================================
// Papers are signed in the app, filed where they belong, and tenants share
// their own (DR-0936, 0263)
// =============================================================================
// Darrell, 2026-10-10: "Documents should be able to work integrated with the
// options to digitally sign... so all necessary documents are populated into
// their respective places... also have paper documents we can upload to keep
// as records for tenants", "Make sure tenants can upload receipts etc to share
// with us... pictures for documentation", "For workorders... etc...".
//
// Pure: the fingerprint is the SHA-256 the database computes; a state reads in
// words; a generated draft files as text. Mounted: a tenant signs what waits
// for them with the fingerprint of what was shown, and files a receipt; the
// family sends a paper for signature, and a generated draft cannot be sent
// without counsel's review being recorded. The database walls:
// infra/supabase/tests/0263-document-signing-smoke.sql.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { sha256Hex, signingState, canSign, dataUrlText, textDataUrl, kindForGenerated } from '../modules/properties/doc-signing.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const H = vi.hoisted(() => ({ docs: [], sigs: [], signed: [], requested: [], added: [], patched: [], opened: [], progress: [], reads: [], offline: false, readsDown: false }));
vi.mock('../modules/properties/cloud.js', () => ({
  loadDoorPapers: async () => ({ ok: true, documents: H.docs }),
  loadSignatures: async () => ({ ok: true, signatures: H.sigs }),
  requestSignatures: async (id, signers, counsel) => { H.requested.push({ id, signers, counsel }); return { ok: true, version: 'v' }; },
  signDocument: async (row) => { H.signed.push(row); return { ok: true, state: 'awaiting' }; },
  addDocument: async (row) => { H.added.push(row); return { ok: true, document: { id: 'new', ...row } }; },
  patchDocument: async (id, patch) => { H.patched.push([id, patch]); return { ok: true, document: { id, ...patch } }; },
}));
vi.mock('../modules/properties/doc-reading.js', async (real) => ({
  ...(await real()),
  openedDocument: async (id, version) => (H.offline ? { ok: false, reason: 'offline' } : (H.opened.push({ id, version }), { ok: true, id: `read-${H.opened.length}` })),
  readSoFar: async (id, x) => { H.progress.push({ id, ...x }); return { ok: true }; },
  loadReads: async () => ({ ok: !H.readsDown, reads: H.reads }),
}));
import { PapersPanel } from '../modules/properties/DocSigning.jsx';

let container, root;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (container) container.remove();
  root = container = null;
  Object.assign(H, { docs: [], sigs: [], signed: [], requested: [], added: [], patched: [], opened: [], progress: [], reads: [], offline: false, readsDown: false });
});
async function mount(el) {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => { root = createRoot(container); root.render(el); });
  for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); });
}
const text = () => container.textContent || '';
const btn = (re) => [...container.querySelectorAll('button')].find((b) => re.test((b.textContent || '').trim()));
async function click(re) {
  const b = btn(re);
  if (!b) throw new Error(`no button ${re}; saw ${[...container.querySelectorAll('button')].map((x) => x.textContent).join(' | ')}`);
  await act(async () => { b.click(); });
  for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); });
}
async function check(label) {
  const el = container.querySelector(`input[aria-label="${label}"]`);
  await act(async () => { el.click(); });
}
async function type(label, value) {
  const el = container.querySelector(`input[aria-label="${label}"]`);
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  await act(async () => { setter.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}

const LEASE_BODY = 'data:text/plain;charset=utf-8,RESIDENTIAL%20LEASE%20Door%20A';
const LEASE = { id: 'd1', title: 'Lease, Door A', kind: 'lease', tenancy_id: 't1', source: 'upload', storage_path: LEASE_BODY, sign_status: 'awaiting', signers_required: ['landlord', 'tenant'], uploaded_at: '2026-10-10T12:00:00Z', sign_requested_at: '2026-10-10T12:01:00Z' };

describe('the fingerprint and the words (pure)', () => {
  it('the fingerprint is the SHA-256 the database computes over the stored bytes', async () => {
    // Measured on PostgreSQL 16: encode(sha256(convert_to(<this>,'UTF8')),'hex').
    expect(await sha256Hex(LEASE_BODY)).toBe('63134db4f89ebe9ea2d1b0806e895588f1eb4562b8508884d4a13ac3a7ff27bf');
  });
  it('a state reads in words, and says whose signature is still owed', () => {
    const s = signingState(LEASE, [{ document_id: 'd1', signer_role: 'tenant', signature: 'Ana Tenant', signed_at: '2026-10-10T12:05:00Z' }]);
    expect(s.line).toBe('Waiting for the landlord to sign');
    expect(canSign(LEASE, [], 'tenant')).toBe(true);
    expect(canSign(LEASE, [{ document_id: 'd1', signer_role: 'tenant' }], 'tenant')).toBe(false);
    expect(canSign({ ...LEASE, sign_status: 'none' }, [], 'tenant')).toBe(false);
  });
  it('a generated draft files as UTF-8 text and reads back exactly', () => {
    const url = textDataUrl(['RESIDENTIAL LEASE', 'Rent — $680, due the first']);
    expect(dataUrlText(url)).toBe('RESIDENTIAL LEASE\nRent — $680, due the first');
    expect(kindForGenerated('lease-whole-unit')).toBe('lease');
    expect(kindForGenerated('notice-entry')).toBe('notice');
  });
});

// Wait with the screen free to draw. A wait INSIDE one act() holds every redraw until it ends, so a
// paper that loaded a moment late could never show, however long the wait (blocked three merges, 2026-12-25).
const until = async (check) => {
  const end = Date.now() + 15000;
  for (;;) {
    try { check(); return; } catch (e) { if (Date.now() > end) throw e; }
    await act(async () => { await new Promise((r) => { setTimeout(r, 10); }); });
  }
};

describe('the tenant\'s papers', () => {
  it('signs what waits for them with the fingerprint of what the screen showed, after both agreements and a name', async () => {
    H.docs = [LEASE];
    await mount(createElement(PapersPanel, { seat: 'tenant', tenancyId: 't1', instanceId: 'i1' }));
    expect(text()).toContain('1 waiting for you to sign');
    await click(/^Sign it$/);
    await until(() => expect(H.progress.some((x) => x.end)).toBe(true));
    expect(H.opened[0]).toEqual({ id: 'd1', version: '63134db4f89ebe9ea2d1b0806e895588f1eb4562b8508884d4a13ac3a7ff27bf' });
    expect(container.querySelector('[data-testid="doc-text"]').textContent).toBe('RESIDENTIAL LEASE Door A');
    expect(btn(/^Sign as tenant$/).disabled).toBe(true);
    await check('I have read it');
    await check('I agree to sign electronically');
    await type('Your full legal name', 'Ana Maria Tenant');
    await click(/^Sign as tenant$/);
    // Signing first fingerprints the text (crypto.subtle, async): wait for the
    // signature itself, never a fixed number of ticks (CI shard 2, dd4bf8ae5).
    await until(() => expect(H.signed).toHaveLength(1));
    expect(H.signed[0]).toMatchObject({
      documentId: 'd1', role: 'tenant', signature: 'Ana Maria Tenant',
      version: '63134db4f89ebe9ea2d1b0806e895588f1eb4562b8508884d4a13ac3a7ff27bf',
      attestation: 'By checking this box, I acknowledge that I have read the Lease, Door A in full and I agree to be bound by it.',
    });
    expect(H.signed[0].consent).toMatch(/sign this document electronically/);
    expect(H.signed[0].deviceAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  }, 40_000);
  it('files a receipt of their own to their tenancy, marked as theirs', async () => {
    await mount(createElement(PapersPanel, { seat: 'tenant', tenancyId: 't1', instanceId: 'i1' }));
    expect(text()).toContain('Share a receipt, a picture for the record');
    const input = container.querySelector('input[aria-label="Choose a file"]');
    const file = new File([new Uint8Array([1, 2, 3])], 'hardware-store.png', { type: 'image/png' });
    await act(async () => { Object.defineProperty(input, 'files', { value: [file] }); input.dispatchEvent(new Event('change', { bubbles: true })); });
    for (let i = 0; i < 20 && !btn(/^File it with my papers$/); i += 1) await act(async () => { await new Promise((r) => setTimeout(r, 5)); });
    await click(/^File it with my papers$/);
    expect(H.added[0]).toMatchObject({ instance_id: 'i1', tenancy_id: 't1', kind: 'receipt', title: 'hardware-store', mime_type: 'image/png', source: 'upload', author_label: 'tenant' });
    expect(H.added[0].storage_path).toMatch(/^data:image\/png;base64,/);
  }, 20000);
});

describe('the family\'s papers', () => {
  it('sends an uploaded paper for the tenant and the landlord to sign', async () => {
    H.docs = [{ ...LEASE, sign_status: 'none', signers_required: [], sign_requested_at: null }];
    await mount(createElement(PapersPanel, { seat: 'landlord', rentalId: 'r1', tenancyIds: ['t1'], instanceId: 'i1' }));
    await click(/^Send for signature$/);
    const send = [...container.querySelectorAll('[data-testid="request-form"] button')].find((b) => /Send for signature/.test(b.textContent));
    await act(async () => { send.click(); });
    for (let i = 0; i < 6; i += 1) await act(async () => { await Promise.resolve(); });
    expect(H.requested).toEqual([{ id: 'd1', signers: ['tenant', 'landlord'], counsel: false }]);
  });
  it('what a tenant signs is the final copy: no draft notes, nothing blank (DR-2276)', async () => {
    const draft = (lines) => ({ ...LEASE, source: 'generated', sign_status: 'none', signers_required: [], storage_path: textDataUrl(lines) });
    const press = async () => {
      await click(/^Send for signature$/);
      await check('Counsel has reviewed this document');
      return [...container.querySelectorAll('[data-testid="request-form"] button')].find((b) => /Send for signature/.test(b.textContent));
    };
    H.docs = [draft(['DRAFT \u2014 a starting point', '', 'NOTICE', 'For: [which month]'])];
    await mount(createElement(PapersPanel, { seat: 'landlord', rentalId: 'r1', tenancyIds: ['t1'], instanceId: 'i1' }));
    expect((await press()).disabled).toBe(true);
    expect(text()).toMatch(/still has blanks: which month/);
    act(() => root.unmount()); container.remove();
    H.docs = [draft(['DRAFT \u2014 a starting point', '', 'NOTICE', 'For: December'])];
    await mount(createElement(PapersPanel, { seat: 'landlord', rentalId: 'r1', tenancyIds: ['t1'], instanceId: 'i1' }));
    const send = await press();
    await act(async () => { send.click(); });
    for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); });
    expect(dataUrlText(H.added[0].storage_path)).toBe('NOTICE\nFor: December');
    expect(H.requested[0].id).toBe('new');
    expect(H.patched[0][0]).toBe('d1');
  });
  it('PROVEN-TO-CATCH: a generated draft cannot be sent until counsel\'s review is recorded', async () => {
    H.docs = [{ ...LEASE, source: 'generated', sign_status: 'none', signers_required: [] }];
    await mount(createElement(PapersPanel, { seat: 'landlord', rentalId: 'r1', tenancyIds: ['t1'], instanceId: 'i1' }));
    await click(/^Send for signature$/);
    const send = [...container.querySelectorAll('[data-testid="request-form"] button')].find((b) => /Send for signature/.test(b.textContent));
    expect(send.disabled).toBe(true);
    await check('Counsel has reviewed this document');
    await act(async () => { send.click(); });
    for (let i = 0; i < 6; i += 1) await act(async () => { await Promise.resolve(); });
    expect(H.requested).toEqual([{ id: 'd1', signers: ['tenant', 'landlord'], counsel: true }]);
  });
});

// Darrell, 2026-10-21: "Also... documents and renewal dates on a calendar with
// reminders etc..." (DR-1163). The DR-1084 surface meets the door's own papers.
describe("a door's paper says when it stops being true, and proposes itself to the calendar", () => {
  const POLICY = { id: 'p1', title: 'State Farm, 805 North Prospect', kind: 'insurance', tenancy_id: null, rental_ref: 'r1', source: 'upload', storage_path: LEASE_BODY, effective_on: '2026-01-01', expires_on: null, uploaded_at: '2026-01-02T12:00:00Z' };
  const TODAY = '2026-10-21';

  it('the family reads the expiry off the paper and writes it on the row; the kind is watched', async () => {
    H.docs = [POLICY];
    await mount(createElement(PapersPanel, { seat: 'landlord', rentalId: 'r1', tenancyIds: [], instanceId: 'i1', today: TODAY }));
    expect(container.querySelector('[data-testid="paper-validity"]').textContent, 'the usual term is a proposal, said as one').toMatch(/12 months from 2026-01-01, which is this kind.s usual term/);
    const input = container.querySelector('input[aria-label="Expires on: State Farm, 805 North Prospect"]');
    expect(input).toBeTruthy();
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => { setter.call(input, '2026-11-15'); input.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); });
    for (let i = 0; i < 8; i += 1) await act(async () => { await Promise.resolve(); });
    expect(H.patched).toEqual([['p1', { expires_on: '2026-11-15' }]]);
    expect(text()).toMatch(/Expiry written: State Farm, 805 North Prospect stops being true on 2026-11-15/);
  });

  it('with the calendar in reach, the papers propose their renewals and a confirmed one is added as an event with reminders', async () => {
    H.docs = [{ ...POLICY, expires_on: '2026-11-15' }];
    const events = [];
    await mount(createElement(PapersPanel, { seat: 'landlord', rentalId: 'r1', tenancyIds: [], instanceId: 'i1', today: TODAY, addEvent: (e) => events.push(e) }));
    const section = container.querySelector('[data-testid="papers-renewals"]');
    expect(section, 'the DR-1084 surface over the door\'s own papers').toBeTruthy();
    expect(section.textContent).toMatch(/What the papers say is coming/);
    expect(section.querySelector('[data-testid="renewal-state"]').textContent).toMatch(/Runs out soon · 2026-11-15/);
    await act(async () => { section.querySelector('[data-testid="renewal-open"]').click(); });
    await act(async () => { section.querySelector('[data-testid="renewal-confirm"]').click(); });
    expect(events).toHaveLength(1);
    expect(events[0].date).toBe('2026-11-15');
    expect(events[0].reminders.length).toBeGreaterThan(0);
    expect(events[0].title).toMatch(/State Farm/);
  });

  it('PROVEN TO CATCH: a tenant never edits a date and is proposed nothing; without the calendar the family sees the dates but no proposals', async () => {
    H.docs = [{ ...POLICY, tenancy_id: 't1' }];
    await mount(createElement(PapersPanel, { seat: 'tenant', tenancyId: 't1', instanceId: 'i1', today: TODAY, addEvent: () => {} }));
    expect(container.querySelector('[data-testid="paper-expiry"]')).toBeNull();
    expect(container.querySelector('[data-testid="papers-renewals"]')).toBeNull();
    await act(async () => root.unmount()); root = null; container.remove();
    H.docs = [POLICY];
    await mount(createElement(PapersPanel, { seat: 'landlord', rentalId: 'r1', tenancyIds: [], instanceId: 'i1', today: TODAY }));
    expect(container.querySelector('[data-testid="paper-expiry"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="papers-renewals"]')).toBeNull();
  });
});
