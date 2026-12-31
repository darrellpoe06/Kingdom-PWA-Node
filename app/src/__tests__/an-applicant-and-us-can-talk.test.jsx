// An applicant and us can talk in the app before anybody moves in (DR-2578).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MyTalk, TheirTalk } from '../modules/properties/ApplicationTalk.jsx';
import YourApplications from '../modules/properties/YourApplications.jsx';
import Inbox from '../modules/properties/Inbox.jsx';
import { keepMyApplication, keepMyProof, myKeptApplications, myProof } from '../modules/properties/application-status.js';
import { answerThem, sayIt } from '../modules/properties/application-talk-cloud.js';
import { loadApplications } from '../modules/properties/applications-cloud.js';
import { applicationArrivals, arrivalNotification } from '../lib/arrivals.js';
import { ANSWERED, messageWords, onRequestPost } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ID = '11111111-1111-4111-8111-111111111111';
let root;
let box;
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
};
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = (el) => act(async () => el.click());
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });

beforeEach(() => window.localStorage.clear());
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

/** The database's own rule, in small: the words come only with the right number. */
const cloud = () => {
  const words = [{ id: 'w1', mine: false, body: 'Friday at 4 works.', at: '2026-12-30T20:00:00Z' }];
  return {
    words,
    myTalk: vi.fn(async (id, proof) => ({ ok: true, data: proof === '2175550100' ? { who: 'yes', open: true, words: [...words] } : { who: 'no' } })),
    sayIt: vi.fn(async (id, proof, body) => {
      words.push({ id: `w${words.length + 1}`, mine: true, body, at: '2026-12-30T21:00:00Z' });
      return { ok: true, data: { who: 'yes', sent: true } };
    }),
  };
};

describe('the applicant', () => {
  it('with only the link sees no words; the number they applied with opens them, and this phone remembers', async () => {
    const io = cloud();
    await show(<MyTalk id={ID} io={io} />);
    expect(box.textContent).not.toMatch(/Friday/);
    await type(at('talk-proof'), '2170000000');
    await press(at('talk-open'));
    expect(box.textContent).toMatch(/not the number or email/);
    expect(myProof(ID)).toBe('');
    await type(at('talk-proof'), '2175550100');
    await press(at('talk-open'));
    expect(box.textContent).toMatch(/Friday at 4 works/);
    expect(myProof(ID)).toBe('2175550100');
    expect(myKeptApplications().map((k) => k.id)).toEqual([ID]);
  });
  it('on the phone that applied it opens by itself, and they write back', async () => {
    keepMyProof(ID, '2175550100');
    const io = cloud();
    await show(<MyTalk id={ID} io={io} />);
    expect(at('talk-proof')).toBe(null);
    await type(at('talk-body'), 'Thank you, see you then');
    await press(at('talk-send'));
    expect(io.sayIt).toHaveBeenCalledWith(ID, '2175550100', 'Thank you, see you then');
    expect(box.textContent).toMatch(/Thank you, see you then/);
    expect(at('talk-body').value).toBe('');
  });
  it('what did not send is still in the box', async () => {
    keepMyProof(ID, '2175550100');
    await show(<MyTalk id={ID} io={{ ...cloud(), sayIt: async () => ({ ok: false, reason: 'no signal' }) }} />);
    await type(at('talk-body'), 'Is it still open?');
    await press(at('talk-send'));
    expect(at('talk-body').value).toBe('Is it still open?');
    expect(box.textContent).toMatch(/did not send: no signal/);
  });
  it('a failed read never says there is nothing, and too many tries says so', async () => {
    await show(<MyTalk id={ID} io={{ ...cloud(), myTalk: async () => ({ ok: false, reason: 'x' }) }} />);
    expect(box.textContent).toMatch(/could not be read/);
    await act(async () => root.unmount());
    await show(<MyTalk id={ID} io={{ ...cloud(), myTalk: async () => ({ ok: true, data: { who: 'rest' } }) }} />);
    expect(box.textContent).toMatch(/wait an hour/);
  });
});

describe('the way back to it', () => {
  it('shows nothing to somebody who has sent none', async () => {
    await show(<YourApplications />);
    expect(at('your-applications')).toBe(null);
  });
  it('signed in on another phone, theirs is listed once with where it stands', async () => {
    keepMyApplication(ID, 'Oak House');
    await show(<YourApplications signedIn load={async () => ({ ok: true, data: [{ id: ID, place: 'Oak House', status: 'reviewing' }] })} />);
    const links = [...box.querySelectorAll('a')];
    expect(links).toHaveLength(1);
    expect(links[0].href).toMatch(new RegExp(`application=${ID}$`));
    expect(links[0].textContent).toMatch(/Oak House: Being reviewed/);
  });
});

describe('our side', () => {
  const app = { id: ID, applicant_name: 'Ada Sample' };
  it('reads it, answers it, and can say no answer is needed', async () => {
    const rows = [
      { id: 'm1', from_role: 'applicant', sender_name: 'Ada Sample', body: 'Can I see it Friday?', sent_at: '2026-12-30T20:00:00Z', settled_at: null },
    ];
    const io = {
      theirTalk: async () => ({ ok: true, data: [...rows] }),
      answerThem: vi.fn(
        async (id, body) => (rows.push({ id: 'm2', from_role: 'landlord', sender_name: 'Darrell', body, sent_at: '2026-12-30T21:00:00Z' }), { ok: true })
      ),
      noAnswerNeeded: vi.fn(async () => ((rows[0].settled_at = 'now'), { ok: true })),
    };
    const onChange = vi.fn();
    await show(<TheirTalk app={app} io={io} onChange={onChange} />);
    expect(box.textContent).toMatch(/Can I see it Friday/);
    await press(at('no-answer'));
    expect(at('no-answer')).toBe(null);
    await type(at('answer-body'), 'Friday at 4');
    await press(at('answer-send'));
    expect(io.answerThem).toHaveBeenCalledWith(ID, 'Friday at 4');
    expect(at('answer-body').value).toBe('');
    expect(onChange).toHaveBeenCalledTimes(2);
  });
  it('an application whose last word is theirs waits on us, and stops when we answer or settle it', async () => {
    const say = (from_role, sent_at, settled_at = null) => ({ id: sent_at, application_id: ID, from_role, sent_at, settled_at });
    const client = (messages, error = null) => ({
      from: (t) => {
        const q = {
          select: () => q,
          order: () => q,
          limit: async () =>
            t === 'rental_applications' ? { data: [{ id: ID, applicant_name: 'Ada', status: 'reviewing', created_at: 'x' }] } : { data: messages, error },
        };
        return q;
      },
    });
    const read = async (...a) => loadApplications(client(...a));
    const waits = await read([say('applicant', '2'), say('landlord', '1')]);
    const [arrival] = applicationArrivals(waits.applications);
    expect(arrival).toMatchObject({ waiting: true, title: 'An applicant wrote to you' });
    expect(JSON.stringify(arrivalNotification(arrival))).not.toMatch(/Ada/);
    expect(applicationArrivals((await read([say('landlord', '2'), say('applicant', '1')])).applications)).toEqual([]);
    expect(applicationArrivals((await read([say('applicant', '2', 'done')])).applications)).toEqual([]);
    const failed = await read(null, { code: 'XX000', message: 'down' });
    expect(failed).toMatchObject({ ok: true, talkUnread: true });
    expect(failed.applications).toHaveLength(1);
  });
  it('the owner reads it in the one inbox; somebody the owner chose for the inbox does not get it there', async () => {
    const ops = {
      loadInbox: async () => ({ ok: true, data: [], more: false, part: false }),
      loadApplicantTalk: vi.fn(async () => ({
        ok: true,
        data: [{ id: 'm1', way: 'in', from: 'Ada Sample, who applied', to: '', body: 'Can I see it?', at: '2026-12-30T20:00:00Z' }],
      })),
      whoSeesIt: async () => ({ ok: true, data: [] }),
    };
    await show(<Inbox instanceId="i" ops={ops} owner />);
    expect(box.textContent).toMatch(/Ada Sample, who applied/);
    await act(async () => root.unmount());
    ops.loadApplicantTalk.mockClear();
    await show(<Inbox instanceId="i" ops={ops} />);
    expect(ops.loadApplicantTalk).not.toHaveBeenCalled();
  });
});

describe('the phones', () => {
  it('ring only after it saved, and never for a refused one', async () => {
    const ring = vi.fn();
    const rpc = (data, error = null) => ({ rpc: async () => ({ data, error }) });
    await sayIt(ID, 'p', 'hi', rpc({ who: 'yes', sent: true }), ring);
    await answerThem(ID, 'hi', rpc('m1'), ring);
    expect(ring).toHaveBeenCalledTimes(2);
    await sayIt(ID, 'p', 'hi', rpc({ who: 'no' }), ring);
    await answerThem(ID, 'hi', rpc(null, { message: 'refused' }), ring);
    expect(ring).toHaveBeenCalledTimes(2);
  });
  it('a lock screen never says who or what', () => {
    const w = messageWords({ side: 'applicant', body: 'secret', who: 'Ada' });
    expect(JSON.stringify([w, ANSWERED])).not.toMatch(/secret|Ada/);
    expect(w.url).toBe('/properties/app/?p=applications');
  });
  it('the sender asks both sides, and the database decides which was written to', async () => {
    const asked = [];
    vi.stubGlobal('fetch', async (u) => (asked.push(String(u).split('/').pop()), Response.json([])));
    const env = { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_KEY: 'k', VAPID_PUBLIC_KEY: 'a', VAPID_PRIVATE_KEY: 'b', VAPID_SUBJECT: 'mailto:a@b.c' };
    const r = await onRequestPost({
      request: new Request('https://x.test/', { method: 'POST', body: JSON.stringify({ kind: 'application-message', key: ID }) }),
      env,
    });
    expect(await r.json()).toEqual({ ok: true });
    expect(asked).toEqual(['application_talk_to_ring', 'application_answered_for']);
  });
});
