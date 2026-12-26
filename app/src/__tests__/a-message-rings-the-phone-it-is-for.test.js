// A message to a tenant, the office or the team rings the phone it is for (DR-2400)
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { onRequestPost, messageWords } from '../../functions/api/rental-alert.js';
import { tellEveryone, tellTheTeam, tellPeople } from '../modules/properties/every-property-cloud.js';
import { howTheyHear, needsAText, quickPicks } from '../modules/properties/say-it-to.js';
import { postMessage } from '../modules/properties/cloud.js';

const HOME = '11111111-1111-4111-8111-111111111111';
const LAND = '22222222-2222-4222-8222-222222222222';
const b64 = (buf) => Buffer.from(buf).toString('base64url');
async function keys() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const sign = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const jwk = await crypto.subtle.exportKey('jwk', sign.privateKey);
  return {
    phone: { p256dh: b64(await crypto.subtle.exportKey('raw', pair.publicKey)), auth: b64(crypto.getRandomValues(new Uint8Array(16))) },
    vapid: { VAPID_PUBLIC_KEY: b64(await crypto.subtle.exportKey('raw', sign.publicKey)), VAPID_PRIVATE_KEY: jwk.d, VAPID_SUBJECT: 'mailto:a@b.c' },
  };
}
afterEach(() => vi.unstubAllGlobals());

async function ring({ waiting, already = [], ask = { kind: 'message', key: LAND } }) {
  const { phone, vapid } = await keys();
  const seen = { rang: [], sends: [], asked: [] };
  vi.stubGlobal('fetch', async (url, init = {}) => {
    const u = String(url);
    if (u.startsWith('https://push.test/')) {
      seen.rang.push(u.split('/').pop());
      return new Response('', { status: 201 });
    }
    if (u.includes('phones_to_ring')) {
      seen.asked.push(JSON.parse(init.body));
      return Response.json(waiting);
    }
    if (u.includes('push_sends') && init.method === 'POST') {
      const rows = JSON.parse(init.body);
      seen.sends.push(...rows);
      return Response.json(
        rows.filter((r) => !already.includes(r.dedupe_key)).map((r, i) => ({ id: `s${i}`, dedupe_key: r.dedupe_key })),
        { status: 201 }
      );
    }
    if (u.includes('person_links')) return Response.json([{ primary_user: 'dee', door_user: 'dee-phone' }]);
    if (u.includes('push_subscriptions'))
      return Response.json(['dee', 'dee-phone', 'eve', 'stranger'].map((who) => ({ id: who, user_id: who, endpoint: `https://push.test/${who}`, ...phone })));
    return new Response('[]');
  });
  const res = await onRequestPost({
    request: new Request('https://x.test/api/rental-alert', { method: 'POST', body: JSON.stringify(ask) }),
    env: { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_KEY: 'k', ...vapid },
  });
  return { ...seen, status: res.status, body: await res.json() };
}
const to = (who, id, side = 'tenant') => ({ instance_id: LAND, once: `home:${id}:${side}`, side, home_id: HOME, user_ids: who });

describe('the phones', () => {
  it('two late tenants ring, each on their own phones, and nobody else', async () => {
    const r = await ring({ waiting: [to(['dee'], 'm1'), to(['eve'], 'm2')] });
    expect(r.status).toBe(200);
    expect(r.rang.sort()).toEqual(['dee', 'dee-phone', 'eve']);
  });
  it('a message that already rang does not ring again', async () => {
    const r = await ring({ waiting: [to(['dee'], 'm1'), to(['eve'], 'm2')], already: ['home:m1:tenant'] });
    expect(r.rang).toEqual(['eve']);
  });
  it('the caller learns nothing, whether anybody was told or not', async () => {
    expect((await ring({ waiting: [] })).body).toEqual((await ring({ waiting: [to(['eve'], 'm2')] })).body);
  });
  it('the house clock rings for what the app sent by itself, with no key to name (DR-2402)', async () => {
    const r = await ring({ waiting: [to(['eve'], 'm3')], ask: { kind: 'reminders', key: LAND } });
    expect(r.asked).toEqual([{ p_key: null }]);
    expect(r.rang).toEqual(['eve']);
  });
  it('a lock screen says there is a message, never what it says or who', () => {
    for (const side of ['tenant', 'office', 'team']) {
      const w = messageWords({ side, home_id: HOME, body: 'late fee', who: 'Dee' });
      expect(JSON.stringify(w)).not.toMatch(/late|Dee/);
      expect(w.url).toMatch(/^\/properties\/app\//);
    }
    expect(messageWords({ side: 'tenant', home_id: HOME }).url).toBe(`/properties/app/?p=thread&door=${HOME}`);
  });
});

describe('every place a message is written asks for the ring, after it is saved', () => {
  const calls = () => {
    const asked = [];
    vi.stubGlobal('fetch', async (u, i) => (asked.push([u, JSON.parse(i.body)]), new Response('{}')));
    return asked;
  };
  const rpc = (error = null) => ({ rpc: async () => ({ data: 1, error }) });
  it('to picked tenants, the team, and one person', async () => {
    const asked = calls();
    await tellEveryone(LAND, 'x', [HOME], rpc());
    await tellTheTeam(LAND, 'x', 'team', rpc());
    await tellPeople(LAND, 'x', ['p'], rpc());
    await new Promise((r) => setTimeout(r, 5));
    expect(asked).toEqual(Array(3).fill(['/api/rental-alert', { kind: 'message', key: LAND }]));
  });
  it('from one home, either side; and never when it was not saved', async () => {
    const asked = calls();
    const c = (error) => ({
      auth: { getUser: async () => ({ data: { user: { id: 'u' } } }), getSession: async () => ({ data: { session: { user: { id: 'u' } } } }) },
      from: () => ({ insert: async () => ({ error }) }),
    });
    await postMessage({ instanceId: LAND, tenancyId: HOME, body: 'x', fromRole: 'tenant' }, c(null));
    await postMessage({ instanceId: LAND, tenancyId: HOME, body: 'x', fromRole: 'tenant' }, c({ message: 'no' }));
    await tellEveryone(LAND, 'x', [HOME], rpc({ message: 'no' }));
    await new Promise((r) => setTimeout(r, 5));
    expect(asked).toEqual([['/api/rental-alert', { kind: 'message', key: HOME }]]);
  });
  it('the PoeTech side rings too', () => {
    expect(readFileSync('src/lib/relationships-sync.js', 'utf8')).toMatch(/if \(res\.ok\) ringForMessages\(tenancyId\)/);
  });
});

describe('the one who writes sees who will hear it (DR-2402)', () => {
  const whys = [
    { tenancy_id: 'a', why: 'rings' },
    { tenancy_id: 'b', why: 'no-ring' },
    { tenancy_id: 'b', why: 'late' },
  ];
  const homes = [{ id: 'a', signedIn: true }, { id: 'b', signedIn: true }, { id: 'c', signedIn: false }, { id: 'd', signedIn: true }];
  it('says it beside each home, offers a text where no phone rings, and claims nothing it was not told', () => {
    expect(homes.map((h) => howTheyHear(h, whys))).toEqual(['phone will ring', 'phone will not ring', 'has not signed in', '']);
    expect(homes.filter((h) => needsAText(h, whys)).map((h) => h.id)).toEqual(['b', 'c']);
    expect(quickPicks(whys, homes).find((q) => q.key === 'no-ring').ids).toEqual(['b']);
  });
});
