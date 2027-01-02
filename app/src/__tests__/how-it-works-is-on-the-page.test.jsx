// What hears a message, what comes first on History, and the map of what to do where (DR-2701).
import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import WhoHears from '../modules/properties/WhoHears.jsx';
import HomeHistory, { lastWord } from '../modules/properties/HomeHistory.jsx';
import HowItWorks from '../modules/properties/HowItWorks.jsx';
import { everyLine, howItWorks, linesFor, THE_ROAD } from '../modules/properties/how-it-works.js';
import { MANAGER_TABS, TENANT_TABS, WORKER_TABS } from '../modules/properties/model.js';
import { OTHERS, RINGS, onRequestPost } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  return host;
};
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  host?.remove();
  vi.unstubAllGlobals();
});
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
const press = (words) => act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent.trim() === words).click());
const Ring = () => <i data-testid="turn-on" />;
const rows = (list) => async () => ({ ok: true, data: list });
const DEE = { side: 'tenant', name: 'Dee', rings: false, me: false };

describe('who hears it is on the page', () => {
  it('names each person and says whose phone will not ring, and offers mine', async () => {
    const load = rows([DEE, { side: 'office', name: 'Ann', rings: false, me: true }, { side: 'office', name: 'Bo', rings: true, me: false }]);
    await show(<WhoHears tenancyId="h" load={load} Ring={Ring} />);
    expect(host.textContent).toMatch(/What you write here goes toDee: phone will not ring/);
    expect(host.textContent).toMatch(/When the tenant writes, 2 of us are told; 1 phone does not ring/);
    expect(host.textContent).toMatch(/Ann \(you\): phone will not ring/);
    expect(at('turn-on')).toBeTruthy();
  });
  it('an empty home says it goes to no tenant; a failed read never says nobody', async () => {
    await show(<WhoHears tenancyId={null} load={rows([])} Ring={Ring} />);
    expect(at('who-hears-nobody').textContent).toMatch(/goes to no tenant/);
    act(() => root.unmount());
    await show(<WhoHears tenancyId="h" load={async () => ({ ok: false })} Ring={Ring} />);
    expect(at('who-hears-nobody')).toBeNull();
    expect(host.textContent).toMatch(/could not be read/);
  });
  it('a tenant is told it is private, and is never given a name or asked for one', async () => {
    const load = vi.fn();
    await show(<WhoHears tenancyId="h" tenant load={load} Ring={Ring} />);
    expect(host.textContent).toMatch(/No other tenant can read it/);
    expect(load).not.toHaveBeenCalled();
  });
});

describe('History opens on what is going on', () => {
  const base = { labels: { message: 'Message', note: 'Note' }, when: (x) => x, onNote: () => {}, office: true };
  const history = [
    { id: 1, kind: 'message', at: 'b', summary: 'the key' },
    { id: 2, kind: 'note', at: 'a', summary: 'the gate' },
  ];
  it('an unanswered tenant is first, and one press answers', async () => {
    const onAnswer = vi.fn();
    const messages = [
      { from_role: 'landlord', sent_at: '2027-01-01' },
      { from_role: 'tenant', sent_at: '2027-01-02' },
    ];
    await show(<HomeHistory {...base} history={history} messages={messages} onAnswer={onAnswer} />);
    expect(host.firstElementChild).toBe(at('tenant-waiting'));
    await press('Read and answer');
    expect(onAnswer).toHaveBeenCalled();
    expect(lastWord([...messages, { from_role: 'landlord', sent_at: '2027-01-03' }]).waiting).toBe(false);
    expect(lastWord([])).toBeNull();
  });
  it('one kind at a time, and everything again', async () => {
    await show(<HomeHistory {...base} history={history} />);
    await press('Note (1)');
    expect(host.textContent).not.toMatch(/the key/);
    await press('Everything');
    expect(host.textContent).toMatch(/the key/);
  });
});

describe('the map keeps up with the app', () => {
  // Church news has its own map, in the Love Corner: re-review 2027-01-04 (DR-2701).
  const CHURCH = ['ride', 'join', 'serve', 'team-note', 'clothes', 'clothes-chosen', 'church-word'];
  it('every tab on every face has a line, and every line has a tab', () => {
    const faces = [
      ['owner', [...MANAGER_TABS, ...WORKER_TABS.filter((t) => ['jobs', 'document'].includes(t.id))]],
      ['field_worker', WORKER_TABS],
      ['tenant', TENANT_TABS],
    ];
    for (const [role, tabs] of faces)
      expect(
        linesFor(role)
          .map((l) => l.tab)
          .sort(),
        role
      ).toEqual(tabs.map((t) => t.id).sort());
    for (const [, tab] of THE_ROAD) expect(MANAGER_TABS.map((t) => t.id)).toContain(tab);
  });
  it('every kind of news that rings a phone is explained somewhere', () => {
    const told = new Set([...everyLine().flatMap((l) => l.rings), ...CHURCH]);
    expect([...Object.keys(RINGS), ...OTHERS].filter((k) => !told.has(k))).toEqual([]);
  });
  it('shows only the places a person has, by the tab’s own name, and finds one by a word', () => {
    const tabs = [
      { id: 'rent', label: 'Money in' },
      { id: 'board', label: 'Work board', locked: true },
    ];
    expect(howItWorks('manager', tabs).map((l) => l.label)).toEqual(['Money in']);
    expect(howItWorks('owner', MANAGER_TABS, 'broken').map((l) => l.tab)).toEqual(['board']);
  });
  it('one press goes there', async () => {
    const onGo = vi.fn();
    await show(<HowItWorks role="owner" tabs={MANAGER_TABS} onGo={onGo} onClose={() => {}} />);
    await press('Go to Messages');
    expect(onGo).toHaveBeenCalledWith('thread');
  });
});

describe('a ring that failed is not lost', () => {
  const b64 = (buf) => Buffer.from(buf).toString('base64url');
  async function ring(answers) {
    const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const sign = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
    const phone = { p256dh: b64(await crypto.subtle.exportKey('raw', pair.publicKey)), auth: b64(crypto.getRandomValues(new Uint8Array(16))) };
    const did = [];
    vi.stubGlobal('fetch', async (url, init = {}) => {
      const u = String(url);
      if (u.startsWith('https://push.test/')) return new Response('', { status: answers[Number(u.split('/').pop())] });
      if (u.includes('phones_to_ring')) return Response.json([{ instance_id: 'i', once: 'home:m:office', side: 'office', home_id: 'h', user_ids: ['ann'] }]);
      if (u.includes('push_sends') && init.method === 'POST') return Response.json([{ id: 's', dedupe_key: 'home:m:office' }], { status: 201 });
      if (u.includes('push_subscriptions') && !init.method)
        return Response.json(answers.map((_, i) => ({ id: `p${i}`, user_id: 'ann', endpoint: `https://push.test/${i}`, ...phone })));
      if (init.method === 'PATCH' || init.method === 'DELETE') did.push([init.method, u.split('/v1/')[1], init.body ? JSON.parse(init.body) : null]);
      return new Response('[]');
    });
    await onRequestPost({
      request: new Request('https://x.test/', { method: 'POST', body: JSON.stringify({ kind: 'message', key: '11111111-1111-4111-8111-111111111111' }) }),
      env: {
        SUPABASE_URL: 'https://db.test',
        SUPABASE_SERVICE_KEY: 'k',
        VAPID_SUBJECT: 'mailto:a@b.c',
        VAPID_PUBLIC_KEY: b64(await crypto.subtle.exportKey('raw', sign.publicKey)),
        VAPID_PRIVATE_KEY: (await crypto.subtle.exportKey('jwk', sign.privateKey)).d,
      },
    });
    return did;
  }
  it('a dead address is let go, a good one is marked, and a refused one says with what', async () => {
    const did = await ring([201, 410, 403]);
    expect(did.find((d) => d[1] === 'push_subscriptions?id=in.(p0)')[2].last_success_at).toBeTruthy();
    expect(did).toContainEqual(['DELETE', 'push_subscriptions?id=in.(p1)', null]);
    expect(did.find((d) => d[1] === 'push_subscriptions?id=in.(p2)')[2].last_failure_status).toBe(403);
    expect(did.at(-1)).toEqual(['PATCH', 'push_sends?id=eq.s', { device_count: 3, success_count: 1, failure_count: 2, pruned_count: 1 }]);
  });
  it('when nobody heard it and somebody still could, it is given back to the clock', async () => {
    expect((await ring([500, 410])).at(-1)).toEqual(['DELETE', 'push_sends?id=eq.s', null]);
  });
  it('when every address is gone there is nothing left to try', async () => {
    expect((await ring([410, 404])).at(-1)[0]).toBe('PATCH');
  });
});
