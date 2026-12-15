// THE FUNNEL HAS A SECOND DOOR (DR-1863).
//
// On 2026-12-08 at 7:33 PM Central the Funnel went dark and its name stopped
// resolving. Cameras, photos, the bell, research, the voices and Scribe went
// dark with it while the house was up. The NAS now runs one loopback door
// (infra/nas-roads/roads_router.py) carrying the same mounts by the same
// prefixes, published by the Cloudflare Tunnel; the Pages proxy asks it when
// the Funnel does not answer. These cases pin when it may, and when it may not.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeFunnelProxy, mayAskSecond, SECOND_ORIGIN, SECOND_VIA, ROAD_HEADER } from '../../functions/_lib/funnel-proxy.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const FUNNEL = 'https://poetech.tail5a2f35.ts.net';

/** A road whose two doors answer as told; returns the Response and the URLs asked. */
async function road({ funnel, second, method = 'GET', path = ['health'], prefix = '/cams', env = {} }) {
  const asked = [];
  const fetchImpl = async (url, init) => {
    asked.push({ url, method: init.method, body: init.body });
    const door = url.startsWith(FUNNEL) ? funnel : second;
    if (door instanceof Error) throw door;
    return door();
  };
  const onRequest = makeFunnelProxy({ upstreamPrefix: prefix, label: 'cams', fetchImpl });
  const init = { method };
  if (method !== 'GET' && method !== 'HEAD') init.body = '{"a":1}';
  const res = await onRequest({ request: new Request(`https://poetech.us${prefix}/${path.join('/')}?t=1`, init), params: { path }, env });
  return { res, asked };
}
const ok =
  (body = '{"ok":true}') =>
  () =>
    new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
const status =
  (n, ctype = 'application/json') =>
  () =>
    new Response(ctype.includes('html') ? '<title>Error 1016</title>' : '{}', { status: n, headers: { 'content-type': ctype } });
const noRoad = () =>
  new Response('{"reason":"no road is mounted at this path","code":"no-road"}', {
    status: 404,
    headers: { 'content-type': 'application/json', 'x-poetech-road-second': 'nas-roads-router' },
  });

describe('the Pages proxy asks the second door when the Funnel does not answer', () => {
  it('a Funnel that answers is the only door asked', async () => {
    const { res, asked } = await road({ funnel: ok(), second: ok('{"second":true}') });
    expect(asked).toHaveLength(1);
    expect(res.status).toBe(200);
    expect(res.headers.get(SECOND_VIA)).toBeNull();
  });

  it('PROVEN TO CATCH 2026-12-08: a Funnel whose name does not resolve (fetch throws) is answered by the second door, same path and query', async () => {
    const { res, asked } = await road({ funnel: new TypeError('fetch failed'), second: ok('{"second":true}') });
    expect(asked.map((a) => a.url)).toEqual([`${FUNNEL}/cams/health?t=1`, `${SECOND_ORIGIN}/cams/health?t=1`]);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ second: true });
    expect(res.headers.get(SECOND_VIA)).toBe('second');
    expect(res.headers.get(ROAD_HEADER)).toBe('pages-function');
  });

  it("the edge's 530 (Error 1016, origin DNS) never reached the house: even a write rides the second door, with the same body", async () => {
    const { res, asked } = await road({ funnel: status(530, 'text/html'), second: ok(), method: 'POST' });
    expect(asked).toHaveLength(2);
    expect(asked[1].method).toBe('POST');
    expect(new TextDecoder().decode(asked[1].body)).toBe('{"a":1}');
    expect(res.status).toBe(200);
  });

  it('a 502 MAY have reached the house: a read is asked again, a write never (it would be done twice)', async () => {
    expect((await road({ funnel: status(502), second: ok() })).asked).toHaveLength(2);
    const w = await road({ funnel: status(502), second: ok(), method: 'POST' });
    expect(w.asked).toHaveLength(1);
    expect(w.res.status).toBe(502);
    expect(mayAskSecond(504, 'PUT')).toBe(false);
    expect(mayAskSecond(503, 'HEAD')).toBe(true);
    expect(mayAskSecond(404, 'GET')).toBe(false);
    expect(mayAskSecond(null, 'DELETE')).toBe(true);
  });

  it('both doors dark: the same honest 502 the proxy always gave, nothing invented', async () => {
    const { res } = await road({ funnel: new TypeError('fetch failed'), second: new TypeError('fetch failed') });
    expect(res.status).toBe(502);
    expect((await res.json()).error).toMatch(/upstream unreachable/);
  });

  it('a second door that is dark leaves the first answer standing', async () => {
    const { res } = await road({ funnel: status(530, 'text/html'), second: new TypeError('fetch failed') });
    expect(res.status).toBe(502);
    expect((await res.json()).upstreamStatus).toBe(530);
  });

  it('a path the second door does not carry (its signed 404) leaves the first answer standing', async () => {
    const { res } = await road({ funnel: status(530, 'text/html'), second: noRoad, prefix: '', path: ['webhook', 'x'] });
    expect((await res.json()).upstreamStatus).toBe(530);
  });

  it('ROADS_SECOND_ORIGIN overrides the door, and an empty one turns it off', async () => {
    const a = await road({ funnel: new TypeError('x'), second: ok(), env: { ROADS_SECOND_ORIGIN: 'https://other.example' } });
    expect(a.asked[1].url).toBe('https://other.example/cams/health?t=1');
    const b = await road({ funnel: new TypeError('x'), second: ok(), env: { ROADS_SECOND_ORIGIN: '' } });
    expect(b.asked).toHaveLength(1);
    expect(b.res.status).toBe(502);
  });

  it('the second door carries every prefix the Funnel watchdog mounts (one list, two doors)', () => {
    const watchdog = readFileSync(join(ROOT, 'infra/nas-loops/loops/funnel_watchdog.py'), 'utf8');
    const router = readFileSync(join(ROOT, 'infra/nas-roads/roads_router.py'), 'utf8');
    const mounts = [...watchdog.matchAll(/\("(\/[a-z-]+)", "http:\/\/127\.0\.0\.1:(\d+)"\)/g)].map((m) => `${m[1]}:${m[2]}`).sort();
    const routes = [...router.matchAll(/\("(\/[a-z-]+)", (\d+)\)/g)].map((m) => `${m[1]}:${m[2]}`).sort();
    expect(mounts.length).toBeGreaterThan(10);
    expect(routes).toEqual(mounts);
  });
});
