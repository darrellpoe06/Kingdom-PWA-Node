// DR-2108: a sign-in alone is not permission to buzz someone's phone.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { senderProof, jwtSubject } from '../lib/push-send-policy.js';

const jwt = (sub) => `x.${Buffer.from(JSON.stringify({ sub })).toString('base64url')}.y`;
const ME = '11111111-1111-4111-8111-111111111111';
const YOU = '22222222-2222-4222-8222-222222222222';
const ROW = { id: 'm1', instance_id: 'i1', sender_user_id: ME, recipient_user_id: YOU };

describe('who may send what', () => {
  it('reads the subject out of a sign-in, and nothing out of rubbish', () => {
    expect(jwtSubject(jwt(ME))).toBe(ME);
    expect(jwtSubject('not-a-jwt')).toBe('');
    expect(jwtSubject('')).toBe('');
  });

  it('the house, carrying the machine token, may send any topic', () => {
    for (const topic of ['message', 'fault', 'lesson']) expect(senderProof({ topic, machineOk: true }).ok).toBe(true);
  });

  it('a person may not send a fault or a lesson notice, signed in or not', () => {
    for (const topic of ['fault', 'lesson']) {
      const r = senderProof({ topic, machineOk: false, userJwt: jwt(ME) });
      expect(r).toMatchObject({ ok: false, status: 403 });
    }
  });

  it('a person may announce a message they sent, to the recipient on the row', () => {
    const r = senderProof({ topic: 'message', machineOk: false, userJwt: jwt(ME), row: ROW });
    expect(r).toEqual({ ok: true, instanceId: 'i1', userIds: [YOU] });
  });

  it('PROVEN TO CATCH: a message someone else sent, a row the database withheld, a forged header', () => {
    expect(senderProof({ topic: 'message', userJwt: jwt(YOU), row: ROW })).toMatchObject({ ok: false, status: 403 });
    expect(senderProof({ topic: 'message', userJwt: jwt(ME), row: null })).toMatchObject({ ok: false, status: 403 });
    expect(senderProof({ topic: 'message', userJwt: 'anything', row: ROW })).toMatchObject({ ok: false, status: 403 });
    expect(senderProof({ topic: 'message', userJwt: jwt(ME), row: { ...ROW, recipient_user_id: null } }).ok).toBe(false);
  });
});

describe('the endpoint uses the proof', () => {
  const SRC = readFileSync(join(__dirname, '../../functions/api/push-send.js'), 'utf8');
  it('reads the message row as the caller and takes the audience from it', () => {
    expect(SRC).toMatch(/direct_messages/);
    expect(SRC).toMatch(/Authorization: `Bearer \$\{userJwt\}`/);
    expect(SRC).toMatch(/senderProof\(\{ topic: req\.topic, machineOk, userJwt, row \}\)/);
    expect(SRC).toMatch(/req\.userIds = proof\.userIds/);
  });
  it('no longer lets a bare sign-in header through for the other topics', () => {
    expect(SRC).not.toMatch(/else if \(!machineOk && !userJwt\)/);
  });
});

describe('the endpoint, run', () => {
  const env = {
    SUPABASE_URL: 'https://db.test',
    SUPABASE_SERVICE_KEY: 'svc',
    SUPABASE_ANON_KEY: 'anon',
    VAPID_SUBJECT: 'mailto:a@b.test',
    VAPID_PUBLIC_KEY: 'p',
    VAPID_PRIVATE_KEY: 'k',
  };
  const call = async (body, headers, rows) => {
    const { onRequestPost } = await import('../../functions/api/push-send.js');
    const seen = [];
    const real = globalThis.fetch;
    globalThis.fetch = async (url) => {
      seen.push(String(url));
      if (String(url).includes('direct_messages')) return new Response(JSON.stringify(rows), { status: 200 });
      return new Response('[]', { status: 500 });
    };
    try {
      const res = await onRequestPost({ env, request: new Request('https://x.test/api/push-send', { method: 'POST', headers, body: JSON.stringify(body) }) });
      return { status: res.status, seen };
    } finally {
      globalThis.fetch = real;
    }
  };
  it('refuses a signed-in stranger naming someone else and a lesson notice, before any ledger write', async () => {
    const lesson = await call(
      { topic: 'lesson', instanceId: 'i1', userIds: [YOU], title: 't', body: 'b', url: '/poetech-app/', dedupeKey: 'k1' },
      { authorization: `Bearer ${jwt(ME)}` },
      []
    );
    expect(lesson.status).toBe(403);
    expect(lesson.seen.some((u) => u.includes('push_sends'))).toBe(false);
    const msg = await call(
      { topic: 'message', instanceId: 'i1', messageId: 'm1', userIds: [YOU], title: 't', body: 'b', url: '/poetech-app/' },
      { authorization: `Bearer ${jwt(ME)}` },
      []
    );
    expect(msg.status).toBe(403);
    expect(msg.seen.some((u) => u.includes('push_sends'))).toBe(false);
  });
  it('lets the real sender past the proof, on to the ledger', async () => {
    const msg = await call(
      { topic: 'message', instanceId: 'i1', messageId: 'm1', userIds: [YOU], title: 't', body: 'b', url: '/poetech-app/' },
      { authorization: `Bearer ${jwt(ME)}` },
      [ROW]
    );
    expect(msg.seen.some((u) => u.includes('push_sends'))).toBe(true);
  });
});
