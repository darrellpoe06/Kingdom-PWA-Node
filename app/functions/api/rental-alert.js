/* global AbortSignal, Response, URLSearchParams, fetch */
// =============================================================================
// /api/rental-alert — someone applied; the owners' and managers' phones ring
// (DR-2278, migration 0361)
// =============================================================================
// Called by the form itself, right after it is saved. The caller proves nothing
// and is told nothing: it names ONE application id (made on that phone, never
// shown to anyone else) or the home a tenant form was for. The database decides
// whether that really arrived in the last fifteen minutes, and who may read it.
// Brakes: one alert per application, held by push_sends' unique key; the audience
// is the owners and granted managers only; fanOut caps the devices.
// The words carry the home and never the person: a lock screen is public.
// =============================================================================
import { audienceQuery, expandAudience } from '../../src/lib/push-send-policy.js';
import { fanOut, buildPushPayload } from '../../src/lib/push-fanout.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const said = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const alertWords = (kind, place) => ({
  title: kind === 'application' ? 'New rental application' : 'A tenant filled in their form',
  body: `For ${place}. Open Poe Properties to read it.`.slice(0, 160),
  url: '/properties/app/?p=applications',
});

// The word itself is never on a lock screen: only that there is news.
export const NEWS = { title: 'News about your rental application', body: 'Tap to see where it stands with Poe Properties.' };

export const ANSWERED = { title: 'Poe Properties wrote to you', body: 'Tap to read it.' };

/** An applicant with no account asked this phone to be told (DR-2319, 0380). The database says whether it really moved. */
async function tellApplicant({ id, ask = 'application_news_for', news = NEWS, page = 'application', call, vapid }) {
  const found = await call(`rpc/${ask}`, { method: 'POST', body: JSON.stringify({ [`p_${page}`]: id }) });
  if (!found.ok) return said({ error: 'unreachable' }, 502);
  const phones = await found.json();
  if (!phones.length) return said({ ok: true });
  const words = { ...news, url: `/properties/app/?${page}=${id}` };
  const once = `${page}-moved:${id}:${phones[0].status}:${phones[0].moved_at}`;
  const lock = await call('push_sends', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify([{ instance_id: phones[0].instance_id, topic: 'rental', dedupe_key: once, ...words }]),
  });
  if (lock.status === 409) return said({ ok: true });
  if (!lock.ok) return said({ error: 'unreachable' }, 502);
  await fanOut({
    subscriptions: phones,
    payload: buildPushPayload({ kind: 'rental', ...words, tag: `${page}:${id}` }),
    vapid,
    dedupeKey: once,
    fetchImpl: fetch,
  });
  return said({ ok: true });
}

const NOTE = {
  tenant: { title: 'A message about your home', body: 'Tap to read it.', page: 'thread' },
  office: { title: 'A tenant’s home has a new message', body: 'Tap to read it and answer.', page: 'thread' },
  newcomer: { title: 'Someone says one of your homes is theirs', body: 'Tap to read it and let them in.', page: '' },
  answered: { title: 'Poe Properties answered you', body: 'Tap to read it.', page: '' },
  applicant: { title: 'Somebody who applied wrote to you', body: 'Tap to read it and answer.', to: '/properties/app/?p=applications' },
  asker: { title: 'Somebody asked about a home', body: 'Tap to read it and answer.', to: '/properties/app/?p=applications' },
  team: { title: 'A message for you from the team', body: 'Open Poe Properties to read it.', page: '' },
  bus: { title: 'Someone asked for a ride', body: 'Tap to see it and plan the pickup.', to: '/lovecorner/app/?view=church&sub=bus' },
  join: { title: 'Somebody asked to join a ministry', body: 'Tap to read it and write back.', to: '/lovecorner/app/?view=church&sub=ministries' },
  joiner: { title: 'A ministry wrote back to you', body: 'Tap to read it.', to: '/lovecorner/app/?view=church&sub=ministries' },
  serve: { title: 'You were asked to serve', body: 'Tap to say yes, or that you cannot.', to: '/lovecorner/app/?view=church&sub=ministries' },
  servenot: { title: 'Somebody cannot serve', body: 'Tap to see which time needs a person.', to: '/lovecorner/app/?view=church&sub=ministries' },
  servesoon: { title: 'You are serving soon', body: 'Tap to see when and where.', to: '/lovecorner/app/?view=church&sub=ministries' },
  serveoff: { title: 'A time you were serving is called off', body: 'Tap to see your day.', to: '/lovecorner/app/?view=church&sub=ministries' },
  clothespickup: { title: 'We have a time to pick up what you are giving', body: 'Tap to see when.', to: '/lovecorner/app/?view=church&sub=ministries' },
  clotheswhen: { title: 'A day and place for what you are giving', body: 'Tap to say if it works.', to: '/lovecorner/app/?view=church&sub=ministries' },
  clothesok: { title: 'The day you chose works', body: 'Tap to see it.', to: '/lovecorner/app/?view=church&sub=ministries' },
  clothesplan: { title: 'Somebody giving clothes chose a day', body: 'Tap to say if it works.', to: '/lovecorner/app/?view=church&sub=clothes' },
  clothesyes: { title: 'The day you chose for clothes works', body: 'Tap to see it.', to: '/lovecorner/app/?view=church&sub=clothes' },
  clotheschosen: {
    title: 'Somebody chose clothes in the store',
    body: 'Tap to see what to keep, and for whom.',
    to: '/lovecorner/app/?view=church&sub=clothes',
  },
  clothesbring: {
    title: 'Somebody would like what you are giving',
    body: 'Please bring it to the church. Tap to see it.',
    to: '/lovecorner/app/?view=church&sub=ministries',
  },
  clothesgone: { title: 'News about clothes you chose', body: 'Tap to see it.', to: '/lovecorner/app/?view=church&sub=ministries' },
  teamnote: { title: 'Your ministry team wrote', body: 'Tap to read it.', to: '/lovecorner/app/?view=church&sub=ministries' },
  clothes: { title: 'Somebody is giving clothes', body: 'Tap to see it, and say when it comes.', to: '/lovecorner/app/?view=church&sub=clothes' },
  clothescame: { title: 'News about what you gave', body: 'Tap to see it.', to: '/lovecorner/app/?view=church&sub=ministries' },
  churchword: { title: 'The Church of the Living God', body: 'Tap to read it.', to: '/lovecorner/app/?view=church' },
  jobnew: { title: 'A work order for you', body: 'Tap to see it, and say what day you expect to be done.', to: '/properties/app/?p=jobs' },
  jobword: { title: 'About your work order', body: 'Tap to read it.', to: '/properties/app/?p=jobs' },
  jobanswer: { title: 'A worker answered about a job', body: 'Tap to see the day they gave.', to: '/properties/app/?p=calendar' },
  rider: { title: 'News about your ride', body: 'Tap to see it.', to: '/lovecorner/app/?view=church&sub=bus' },
};
/** What a message says on a lock screen: that there is one. Never a word of it, a name or a home (DR-2400). */
export const messageWords = ({ side, home_id: home, title, body, url }) => {
  // A word from the church to everybody is meant to be read by anybody, so its own words ring (DR-2640).
  if (side === 'churchword') return { title: String(title || '').slice(0, 80), body: String(body || '').slice(0, 160), url };
  const { page, to, ...words } = NOTE[side];
  if (to) return { ...words, url: to };
  return { ...words, url: `/properties/app/${page ? `?p=${page}&door=${home}` : ''}` };
};

const SOME = 60;
const handfuls = (list) => Array.from({ length: Math.ceil(list.length / SOME) }, (_, i) => list.slice(i * SOME, (i + 1) * SOME));

/**
 * What became of each address is kept (DR-2701). One that is gone for good is let go, so the next ring is not spent on it. One that answered is
 * marked, and one that failed says with what. Darrell's ring of 2027-01-02 went to 17 addresses, 12 failed, and nobody could say which or why.
 */
async function keepWhatHappened({ subscriptions, results, call }) {
  const at = new Map(subscriptions.map((s) => [s.endpoint, s.id]));
  const now = new Date().toISOString();
  const these = (list) =>
    `push_subscriptions?id=in.(${list
      .map((r) => at.get(r.endpoint))
      .filter(Boolean)
      .join(',')})`;
  const mark = (list, init) => (list.length ? call(these(list), { headers: { Prefer: 'return=minimal' }, ...init }).catch(() => null) : null);
  await mark(
    results.filter((r) => r.ok),
    { method: 'PATCH', body: JSON.stringify({ last_success_at: now, failure_count: 0 }) }
  );
  await mark(
    results.filter((r) => r.gone),
    { method: 'DELETE' }
  );
  const failed = results.filter((r) => !r.ok && !r.gone);
  for (const status of new Set(failed.map((r) => r.status)))
    await mark(
      failed.filter((r) => r.status === status),
      { method: 'PATCH', body: JSON.stringify({ last_failure_at: now, last_failure_status: status }) }
    );
}

/**
 * Messages written at one home, or across one landlord's homes, ring the phones of the
 * people they are for (0406). The database names them; this claims each message first,
 * all in one write, so two callers at once ring a phone once.
 */
async function ringForMessages({ id = null, ask = 'phones_to_ring', call, vapid }) {
  const found = await call(`rpc/${ask}`, { method: 'POST', body: JSON.stringify({ p_key: id }) });
  if (!found.ok) return said({ error: 'unreachable' }, 502);
  const waiting = (await found.json()).filter((r) => NOTE[r.side] && r.user_ids?.length);
  if (!waiting.length) return said({ ok: true });
  const claim = await call('push_sends?on_conflict=instance_id,dedupe_key', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify(waiting.map((r) => ({ instance_id: r.instance_id, topic: 'rental', dedupe_key: r.once, ...messageWords(r) }))),
  });
  if (!claim.ok) return said({ error: 'unreachable' }, 502);
  const mine = new Map((await claim.json()).map((s) => [s.dedupe_key, s.id]));
  const rows = waiting.filter((r) => mine.has(r.once));
  if (!rows.length) return said({ ok: true });

  const everyone = [...new Set(rows.flatMap((r) => r.user_ids))];
  // A whole church is more people than one address can hold, so they are asked about some at a time.
  const links = [];
  for (const some of handfuls(everyone)) {
    const ids = some.map((u) => `"${u}"`).join(',');
    const got = await call(
      `person_links?${new URLSearchParams({ select: 'primary_user,door_user', or: `(primary_user.in.(${ids}),door_user.in.(${ids}))` })}`
    ).catch(() => null);
    if (got?.ok) links.push(...(await got.json()));
  }
  const devices = [];
  for (const some of handfuls(expandAudience(everyone, links))) {
    const phones = await call(`push_subscriptions?${audienceQuery({ topic: 'message', instanceId: rows[0].instance_id, userIds: some })}`);
    if (!phones.ok) return said({ error: 'unreachable' }, 502);
    devices.push(...(await phones.json()));
  }
  for (const r of rows) {
    const theirs = new Set(expandAudience(r.user_ids, links));
    const subscriptions = devices.filter((d) => theirs.has(d.user_id));
    if (!subscriptions.length) continue;
    const words = messageWords(r);
    const result = await fanOut({
      subscriptions,
      payload: buildPushPayload({ kind: 'rental', ...words, tag: `${r.side}:${r.home_id || r.instance_id}` }),
      vapid,
      dedupeKey: r.once,
      fetchImpl: fetch,
    });
    await keepWhatHappened({ subscriptions, results: result.results, call });
    // Nobody heard it and some of them may yet: the claim is given back, and the house clock tries again within three hours.
    const again = !result.succeeded && result.results.some((x) => !x.gone);
    await call(`push_sends?id=eq.${mine.get(r.once)}`, {
      method: again ? 'DELETE' : 'PATCH',
      headers: { Prefer: 'return=minimal' },
      ...(again
        ? {}
        : {
            body: JSON.stringify({
              device_count: result.attempted,
              success_count: result.succeeded,
              failure_count: result.failed,
              pruned_count: result.gone.length,
            }),
          }),
    }).catch(() => null);
  }
  return said({ ok: true });
}

/**
 * Every kind of news that rings the people it is for, and the question that names them. ONE list: a kind that is not here is refused, and a
 * kind that is here works. The clothes bell was written into the road and not into the gate, so it was refused (2026-12-31, DR-2611).
 */
export const RINGS = Object.freeze({
  message: 'phones_to_ring',
  ride: 'bus_to_ring', // a ride asked for at this church, or one that moved (0414)
  join: 'join_to_ring', // somebody asked to join a ministry, wrote about it, or was answered (0472)
  serve: 'serve_to_ring', // asked to serve, cannot, or a time called off (0476, 0478)
  'team-note': 'notes_to_ring', // a team wrote to one another (0476)
  clothes: 'clothes_to_ring', // given from the app, answered, or a pickup set (0477, 0478)
  'clothes-chosen': 'clothes_chosen_to_ring', // chosen in the store, or not there after all (0479)
  'church-word': 'church_word_to_ring', // Bishop Gwin or the office, to everybody in the church's app (0491)
  work: 'work_to_ring', // a job given, a word about it, or the worker's answer (0498)
  'home-ask': 'asks_to_ring', // somebody not matched to a home wrote, or was answered (0435)
});
export const OTHERS = ['application', 'tenant-form', 'application-moved', 'application-message', 'home-question'];

export async function onRequestPost({ request, env = {} }) {
  const base = String(env.SUPABASE_URL || '')
    .trim()
    .replace(/\/$/, '');
  const key = String(env.SUPABASE_SERVICE_KEY || '').trim();
  const vapid = { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
  if (!base || !key || !vapid.subject || !vapid.publicKey || !vapid.privateKey) return said({ error: 'not-configured' }, 503);

  let ask;
  try {
    ask = await request.json();
  } catch {
    return said({ error: 'bad-json' }, 400);
  }
  // The house clock, after its reminders: no key. What the app sent by itself rings, and any message nobody has rung for yet (DR-2402, DR-2701).
  const clock = ask?.kind === 'reminders';
  if (!clock && (!(Object.hasOwn(RINGS, ask?.kind || '') || OTHERS.includes(ask?.kind)) || !UUID.test(ask?.key || '')))
    return said({ error: 'bad-request' }, 400);

  const call = (path, init = {}) =>
    fetch(`${base}/rest/v1/${path}`, {
      ...init,
      signal: AbortSignal.timeout(10000),
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json', ...(init.headers || {}) },
    });
  try {
    if (clock) {
      const told = await ringForMessages({ call, vapid });
      const serving = await ringForMessages({ ask: 'serve_to_ring', call, vapid }); // whoever serves in the next day (0476)
      const jobs = await ringForMessages({ ask: 'work_to_ring', call, vapid }); // a job given by a screen that rings nobody itself (0498)
      const word = await ringForMessages({ ask: 'church_word_to_ring', call, vapid }); // a new flyer, where the office turned that on (0491)
      return !told.ok ? told : !serving.ok ? serving : !jobs.ok ? jobs : word;
    }
    if (Object.hasOwn(RINGS, ask.kind)) return await ringForMessages({ id: ask.key, ask: RINGS[ask.kind], call, vapid });
    // An applicant and us (0463): ours ring for their words, their phone for ours. The database says which it was.
    if (ask.kind === 'application-message') {
      const ours = await ringForMessages({ id: ask.key, ask: 'application_talk_to_ring', call, vapid });
      return ours.ok ? await tellApplicant({ id: ask.key, ask: 'application_answered_for', news: ANSWERED, call, vapid }) : ours;
    }
    // Somebody who has not applied, and us (0464): the same two sides.
    if (ask.kind === 'home-question') {
      const ours = await ringForMessages({ id: ask.key, ask: 'question_to_ring', call, vapid });
      return ours.ok ? await tellApplicant({ id: ask.key, ask: 'question_answered_for', news: ANSWERED, page: 'question', call, vapid }) : ours;
    }
    if (ask.kind === 'application-moved') return await tellApplicant({ id: ask.key, call, vapid });
    const found = await call('rpc/landlord_alert_for', { method: 'POST', body: JSON.stringify({ p_kind: ask.kind, p_key: ask.key }) });
    if (!found.ok) return said({ error: 'unreachable' }, 502);
    const row = (await found.json())[0];
    // The same answer whether it was old, unknown or already told: an id can not be tested here.
    if (!row || !row.user_ids?.length) return said({ ok: true });

    const words = alertWords(ask.kind, row.place);
    const once = `${ask.kind}:${row.row_id}`;
    const lock = await call('push_sends', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify([{ instance_id: row.instance_id, topic: 'rental', dedupe_key: once, ...words }]),
    });
    if (lock.status === 409) return said({ ok: true });
    if (!lock.ok) return said({ error: 'unreachable' }, 502);
    const sent = (await lock.json())[0];

    const ids = row.user_ids.map((u) => `"${u}"`).join(',');
    const links = await call(
      `person_links?${new URLSearchParams({ select: 'primary_user,door_user', or: `(primary_user.in.(${ids}),door_user.in.(${ids}))` })}`
    ).catch(() => null);
    const people = links?.ok ? expandAudience(row.user_ids, await links.json()) : row.user_ids;
    // Rides the `message` yes a phone already gave: "tell me when something is for me" (DR-0728).
    const devices = await call(`push_subscriptions?${audienceQuery({ topic: 'message', instanceId: row.instance_id, userIds: people })}`);
    if (!devices.ok) return said({ error: 'unreachable' }, 502);
    const subscriptions = await devices.json();
    const result = await fanOut({
      subscriptions,
      payload: buildPushPayload({ kind: 'rental', ...words, tag: once }),
      vapid,
      dedupeKey: once,
      fetchImpl: fetch,
    });
    await keepWhatHappened({ subscriptions, results: result.results, call });
    if (sent?.id) {
      await call(`push_sends?id=eq.${sent.id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ device_count: result.attempted, success_count: result.succeeded, failure_count: result.failed }),
      }).catch(() => null);
    }
    return said({ ok: true });
  } catch {
    return said({ error: 'unreachable' }, 502);
  }
}

export async function onRequest(context) {
  return context.request.method === 'POST' ? onRequestPost(context) : said({ error: 'method-not-allowed' }, 405);
}
