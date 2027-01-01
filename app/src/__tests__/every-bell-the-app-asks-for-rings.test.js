// Every kind of news the app asks the site to ring is one the site rings (DR-2611). The clothes bell was not, and nothing said so.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { RINGS, onRequestPost } from '../../functions/api/rental-alert.js';

const LIB = join(process.cwd(), 'src/lib');
const asked = new Set(
  readdirSync(LIB)
    .filter((f) => /\.jsx?$/.test(f))
    .flatMap((f) => [...readFileSync(join(LIB, f), 'utf8').matchAll(/ringFor\('([a-z-]+)'/g)].map((m) => m[1]))
);
const env = { SUPABASE_URL: 'https://x.test', SUPABASE_SERVICE_KEY: 'k', VAPID_SUBJECT: 'mailto:a@b.c', VAPID_PUBLIC_KEY: 'p', VAPID_PRIVATE_KEY: 'q' };
const send = (kind) =>
  onRequestPost({
    request: new Request('https://x.test/api/rental-alert', { method: 'POST', body: JSON.stringify({ kind, key: '00000000-0000-4000-a000-000000000001' }) }),
    env,
  });
afterEach(() => vi.unstubAllGlobals());

describe('every bell', () => {
  it('the app asks for some, and each is on the one list', () => {
    expect(asked.size).toBeGreaterThanOrEqual(4);
    for (const kind of asked) expect(Object.keys(RINGS), kind).toContain(kind);
  });
  it('goes through the gate and asks the database who hears it', async () => {
    for (const [kind, question] of Object.entries(RINGS)) {
      const went = [];
      vi.stubGlobal('fetch', async (u) => (went.push(String(u)), new Response('[]', { status: 200 })));
      expect((await send(kind)).status, kind).toBe(200);
      expect(went, kind).toEqual([`https://x.test/rest/v1/rpc/${question}`]);
    }
  });
  it('CATCHES one that is not: it is refused', async () => {
    vi.stubGlobal('fetch', async () => new Response('[]'));
    for (const kind of ['not-a-kind', 'toString', undefined]) expect((await send(kind)).status).toBe(400);
  });
});
