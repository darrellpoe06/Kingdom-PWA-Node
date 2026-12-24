// @vitest-environment jsdom
// A yes is a signature (DR-2318); an applicant is told, and we see what they see (DR-2319).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sendSigned, signatureLines, signingWords, storedWords } from '../modules/properties/sign-form.js';
import { knowsLine, phoneCanBeTold, tellThisPhone } from '../modules/properties/application-news.js';
import { STANDS_AS, keepMyApplication, myKeptApplications } from '../modules/properties/application-status.js';
import { submitApplication } from '../modules/properties/cloud.js';
import ApplicationStatus from '../modules/properties/ApplicationStatus.jsx';
import TheirSide from '../modules/properties/TheirSide.jsx';
import { NEWS, onRequestPost } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
let root;
let host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  await act(async () => {});
};
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
beforeEach(() => window.localStorage.clear());
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('the words', () => {
  it('say it is a signature, name the signer, and say it can be shown in court', () => {
    const w = storedWords(signingWords('this rental application', ' Ann  Lee '));
    expect(w).toMatch(/^I, Ann Lee, sign this rental application\. Checking this box and pressing Send is my electronic signature/);
    for (const part of [/same as my name signed by hand/, /true as far as I know/, /I agree to it/, /exact copy/, /in court/, /only for yourself/, /on paper/])
      expect(w).toMatch(part);
  });
  it('go with the form in one step, and a database not updated yet still takes the form', async () => {
    const rpc = vi.fn(async (name) => (name.endsWith('_signed') ? { error: { message: 'Could not find the function' } } : { data: 'in' }));
    expect(await sendSigned({ rpc }, 'submit_tenant_form', { a: 1 }, 'words')).toEqual({ data: 'in' });
    expect(rpc.mock.calls.map((c) => c[0])).toEqual(['submit_tenant_form_signed', 'submit_tenant_form']);
    const refused = vi.fn(async () => ({ error: { message: 'that home is not taking forms' } }));
    await sendSigned({ rpc: refused }, 'x', {}, 'words');
    expect(refused, 'a real no is never sent again unsigned').toHaveBeenCalledTimes(1);
  });
  it('ride with an application, and are not sent when our own people fill it in', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: true }));
    const rows = [];
    const client = { from: () => ({ insert: async (r) => (rows.push(r), { error: null }) }) };
    await submitApplication({ rentalId: null, name: 'Ann', answers: { 'income.employer': 'Acme' }, signed: 'I sign' }, client);
    await submitApplication({ rentalId: null, name: 'Ann', answers: {} }, client);
    expect(rows[0].answers).toMatchObject({ 'income.employer': 'Acme', 'signed.words': 'I sign' });
    expect(rows[1].answers).toEqual({});
  });
  it('print whole, with the fingerprint', () => {
    const text = signatureLines(
      {
        id: 'r1',
        form: 'application',
        signer_name: 'Ann',
        signed_at: '2026-12-24T18:00:00Z',
        words: 'W',
        sent_hash: 'abc',
        sent: { answers: { 'income.employer': 'Acme' } },
      },
      { 'income.employer': 'Employer' }
    ).join('\n');
    expect(text).toMatch(/Signed by: Ann[\s\S]*Employer: Acme[\s\S]*abc/);
  });
});

describe('the applicant', () => {
  const io = (status = 'submitted') => ({
    myApplicationStatus: vi.fn(async () => ({ ok: true, status, sentAt: '2026-12-23T20:00:00Z' })),
    iLooked: vi.fn(),
    tellThisPhone: vi.fn(async () => ({ ok: true })),
  });
  it('keeps every application sent from the phone, not only the last', () => {
    window.localStorage.setItem('poe-properties:my-application', A); // kept the old way
    keepMyApplication(B, '709 Commercial St');
    expect(myKeptApplications().map((k) => k.id)).toEqual([B, A]);
    expect(myKeptApplications()[0].place).toBe('709 Commercial St');
  });
  it('is told on this phone with one press and no account', async () => {
    vi.stubGlobal('PushManager', function P() {});
    vi.stubGlobal('Notification', { permission: 'default' });
    Object.defineProperty(window.navigator, 'serviceWorker', { value: {}, configurable: true });
    const cloud = io();
    await show(<ApplicationStatus id={A} io={cloud} />);
    expect(cloud.iLooked).toHaveBeenCalledWith(A);
    await act(async () => at('tell-me').click());
    expect(cloud.tellThisPhone).toHaveBeenCalledWith(A);
    expect(at('tell-on').textContent).toMatch(/will be told/);
  });
  it('the page changes by itself while it is open', async () => {
    vi.useFakeTimers();
    const cloud = io();
    await show(<ApplicationStatus id={A} io={cloud} />);
    cloud.myApplicationStatus.mockResolvedValue({ ok: true, status: 'reviewing' });
    await act(async () => vi.advanceTimersByTimeAsync(61000));
    expect(host.textContent).toContain('Being reviewed');
  });
  it('an iPhone is told how, and a phone that says no is not saved', async () => {
    expect(phoneCanBeTold({ navigator: { userAgent: 'iPhone' } })).toBe('home-screen');
    const rpc = vi.fn();
    const r = await tellThisPhone(A, {
      win: { Notification: { permission: 'default', requestPermission: async () => 'denied' } },
      client: { rpc },
      key: async () => 'k',
    });
    expect(r).toEqual({ ok: false, reason: 'not-allowed' });
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe('our side', () => {
  it('opens their real page, takes no action on it, and is not counted as them', async () => {
    const cloud = { myApplicationStatus: async () => ({ ok: true, status: 'submitted' }), iLooked: vi.fn(), myApplicationAnswered: vi.fn() };
    await show(
      <TheirSide app={{ id: A, status: 'submitted' }} load={async () => ({ ok: true, knows: { last_looked: null, will_be_told: false } })} statusIo={cloud} />
    );
    expect(host.textContent).toContain('have not opened their page yet');
    await act(async () => at('see-what-they-see').click());
    expect(host.textContent).toContain(STANDS_AS.submitted.body);
    expect(cloud.iLooked).not.toHaveBeenCalled();
    expect(at('tell-me')).toBeNull();
  });
  it('says when they do not know yet', () => {
    const k = { last_looked: '2026-12-24T18:00:00Z', it_showed: 'submitted', will_be_told: true };
    expect(knowsLine(k, 'reviewing', STANDS_AS)).toMatch(/do not know yet.*“We have it”.*now says “Being reviewed”.*Their phone is told/);
    expect(knowsLine(k, 'submitted', STANDS_AS)).toMatch(/^They know/);
  });
});

describe('the alert', () => {
  const env = { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_KEY: 'k', VAPID_SUBJECT: 's', VAPID_PUBLIC_KEY: 'p', VAPID_PRIVATE_KEY: 'q' };
  const post = (phones, lock = 201) => {
    const calls = [];
    vi.stubGlobal('fetch', async (url, init) => {
      calls.push(String(url));
      if (String(url).includes('application_news_for')) return { ok: true, json: async () => phones };
      return { ok: lock < 300, status: lock, json: async () => [] };
    });
    return onRequestPost({ request: { json: async () => ({ kind: 'application-moved', key: A }) }, env }).then((r) => ({ r, calls }));
  };
  it('names no outcome, tells nobody when nothing moved, and rings once', async () => {
    expect(`${NEWS.title} ${NEWS.body}`).not.toMatch(/approv|declin|select|review/i);
    const none = await post([]);
    expect(none.calls).toHaveLength(1);
    const again = await post([{ instance_id: 'i', status: 'approved', moved_at: 't', endpoint: 'https://fcm.googleapis.com/x', p256dh: 'p', auth: 'a' }], 409);
    expect(again.r.status).toBe(200);
    expect(again.calls.some((u) => u.includes('googleapis'))).toBe(false);
  });
});
