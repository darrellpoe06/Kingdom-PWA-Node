// The clothes ministry (DR-2586, 0467): what came in, who it went to, and how it is spread. Read by whoever runs it and by
// the church office, and nobody else. A first name is enough to be helped.
import { supabase } from './supabase.js';
import { churchInstanceId } from './church-instance.js';
import { compressImageToFile } from './image.js';

export const BUCKET = 'church-clothes';
export const WHO_FOR = Object.freeze({ men: 'Men', women: 'Women', boys: 'Boys', girls: 'Girls', baby: 'Baby', anyone: 'Anyone' });
export const HOW_CAME = Object.freeze({
  dropped_off: 'Dropped off',
  picked_up: 'We picked it up',
  drive: 'A clothes drive',
  bought: 'We bought it',
  other: 'Another way',
});
export const STAYING = Object.freeze({
  unknown: 'Not said',
  home: 'In a home',
  with_others: 'With family or friends',
  shelter: 'At a shelter',
  outside: 'Outside, or in a car',
});

const work = async (go) => {
  try {
    const { data, error } = await go();
    return error ? { ok: false, why: error.message || '' } : { ok: true, data };
  } catch {
    return { ok: false, why: 'offline' };
  }
};
const PAGE = 1000;
/** Every row, a page at a time, so a count on the screen is never cut short. */
async function every(table, church) {
  const all = [];
  for (;;) {
    const r = await work(() =>
      supabase
        .from(table)
        .select('*')
        .eq('instance_id', church)
        .order('id')
        .range(all.length, all.length + PAGE - 1)
    );
    if (!r.ok) return r;
    all.push(...r.data);
    if (r.data.length < PAGE) return { ok: true, data: all };
  }
}
export async function readClothes() {
  const church = await churchInstanceId().catch(() => null);
  if (!church) return { ok: false, why: 'offline' };
  const [came, people, given, gifts, chosen, notes] = await Promise.all([
    every('church_clothes_in', church),
    every('church_neighbors', church),
    every('church_clothes_out', church),
    work(() => supabase.rpc('clothes_gifts', { p_instance: church })), // what people say they are giving (0477)
    work(() => supabase.rpc('clothes_chosen', { p_instance: church })), // what was chosen in the store (0479)
    every('church_clothes_notes', church), // what they wanted to remember (0494)
  ]);
  const bad = [came, people, given].find((r) => !r.ok);
  return (
    bad || {
      ok: true,
      church,
      came: came.data,
      people: people.data,
      given: given.data,
      gifts: gifts.data || [],
      takes: chosen.data?.takes || [],
      firsts: chosen.data?.firsts || [],
      shows: chosen.data?.shows || [],
      notes: notes.data || [],
    }
  );
}
export const addPerson = (church, p) =>
  work(() =>
    supabase
      .from('church_neighbors')
      .insert({ ...p, instance_id: church })
      .select()
      .single()
  );
export const changePerson = (id, p) => work(() => supabase.from('church_neighbors').update(p).eq('id', id).select().single());
export const changeThing = (id, t) => work(() => supabase.from('church_clothes_in').update(t).eq('id', id).select().single());
export const give = (person, things, day) => work(() => supabase.rpc('clothes_give', { p_neighbor: person, p_things: things, p_on: day || null }));
export const takeBack = (id) => work(() => supabase.rpc('clothes_take_back', { p_out: id }));
export const forget = (person) => work(() => supabase.rpc('neighbor_forget', { p_neighbor: person }));

/** Everything ever taken off, and putting one back just as it was (0493). Nothing is erased. */
export const takenOff = (church) => work(() => supabase.rpc('clothes_taken_off', { p_instance: church }));
export const putBack = (id) => work(() => supabase.rpc('clothes_put_back', { p_off: id }));

/** Notes, spoken or typed, with pictures of a paper list when there is one. */
export const changeNote = (id, n) => work(() => supabase.from('church_clothes_notes').update(n).eq('id', id).select('id').single());
export async function dropNote(id) {
  const r = await work(() => supabase.from('church_clothes_notes').delete().eq('id', id).select('id'));
  return r.ok && !r.data?.length ? { ok: false, why: 'offline' } : r;
}

const shelf = () => supabase.storage.from(BUCKET);
/** The pictures go up first, made small, with the place and time a phone writes in them left out. */
async function keepWith(table, church, row, files, onStep = () => {}) {
  const pictures = [];
  for (const f of files) {
    onStep(pictures.length + 1, files.length);
    const r = await work(async () => {
      const small = await compressImageToFile(f, 1280, 0.75);
      const path = `${church}/${crypto.randomUUID()}.jpg`;
      const { error } = await shelf().upload(path, small, { contentType: 'image/jpeg' });
      return { data: path, error };
    });
    if (!r.ok) {
      if (pictures.length) await work(() => shelf().remove(pictures));
      return { ok: false, why: 'picture' };
    }
    pictures.push(r.data);
  }
  return work(() =>
    supabase
      .from(table)
      .insert({ ...row, instance_id: church, pictures })
      .select()
      .single()
  );
}
export const addThing = (church, thing, files = [], onStep) => keepWith('church_clothes_in', church, thing, files, onStep);
export const addNote = (church, note, files = [], onStep) => keepWith('church_clothes_notes', church, note, files, onStep);
export async function dropThing(t) {
  const r = await work(() => supabase.from('church_clothes_in').delete().eq('id', t.id).select('id'));
  if (!r.ok || !r.data?.length) return { ok: false, why: r.why || 'offline' };
  // Its pictures stay, so it can be put back whole (0493).
  return r;
}
/** An hour's look at each picture, by its path. One that cannot be read is left out. */
export async function lookAt(paths) {
  if (!paths.length) return {};
  const r = await work(() => shelf().createSignedUrls(paths, 3600));
  return Object.fromEntries((r.data || []).filter((x) => x.signedUrl).map((x) => [x.path, x.signedUrl]));
}

export function plainWhy(why = '') {
  if (/^left/.test(why)) return `There are not that many left: ${why.replace(/^left:\s*/, '')}. Somebody may have just given it. The list is up to date now.`;
  if (/^fewer/.test(why)) return 'More than that was already given out, so the count cannot go that low.';
  if (/^day/.test(why)) return 'That day has not come yet.';
  if (/^who/.test(why)) return 'That person asked not to be kept. Add them again if they come back and say it is all right.';
  if (/^first/.test(why)) return 'Put back what came in first, then what was given from it.';
  if (/^again/.test(why)) return 'That gift was answered again since, so it is already on the shelf or sent back.';
  if (/^what/.test(why)) return 'Choose what you gave, and how many.';
  if (why === 'picture') return 'The picture did not go through, so nothing was saved. Try again, or save it without the picture.';
  if (/foreign key/.test(why)) return 'Some of it was already given, so it stays on the list.';
  if (/only whoever|permission|row-level/.test(why)) return 'This opens for whoever runs the clothes ministry, and for the church office.';
  return 'That did not go through. Nothing was lost on this screen. Please try again.';
}

export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
const count = (rows) => rows.reduce((n, r) => n + r.how_many, 0);
export const daysAgo = (day, now = today()) => Math.round((Date.parse(now) - Date.parse(day)) / 86400000);
export const dayWords = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const agoWords = (day, now = today()) => {
  const n = daysAgo(day, now);
  return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
};
/** What they go by: a nickname alone is a name. */
export const fullName = (p) => {
  const name = [p.first_name, p.last_name].filter(Boolean).join(' ');
  return name ? name + (p.nickname ? ` (${p.nickname})` : '') : p.nickname || '';
};
/** One short name, for a button. */
export const callName = (p) => p.first_name || p.nickname || p.last_name || '';
export const things = (n) => `${n} ${n === 1 ? 'thing' : 'things'}`;

/** What came in, newest first, each with how many are left. What was chosen in the store is kept, so it is not left (0479). */
export function onTheShelf(came, given, takes = []) {
  const out = new Map();
  for (const g of given) if (g.thing_id) out.set(g.thing_id, (out.get(g.thing_id) || 0) + g.how_many);
  for (const k of takes) if (k.thing) out.set(k.thing, (out.get(k.thing) || 0) + k.how_many);
  return came
    .map((t) => ({ ...t, left: t.how_many - (out.get(t.id) || 0) }))
    .sort((a, b) => b.came_on.localeCompare(a.came_on) || String(b.made_at).localeCompare(String(a.made_at)));
}
/** Each person with their visits, newest first. A visit is a day they were given something. */
export function withHistory(people, given, now = today()) {
  const by = new Map();
  for (const g of given) by.set(g.neighbor_id, [...(by.get(g.neighbor_id) || []), g]);
  return people
    .filter((p) => !p.forgotten_at)
    .map((p) => {
      const got = (by.get(p.id) || []).sort((a, b) => b.given_on.localeCompare(a.given_on));
      const days = [...new Set(got.map((g) => g.given_on))];
      return { ...p, got, days, last: days[0] || null, all: count(got), month: count(got.filter((g) => daysAgo(g.given_on, now) < 30)) };
    });
}
/** Longest since they were helped comes first; never helped before anybody. */
export const longestWait = (people) => [...people].sort((a, b) => (a.last || '').localeCompare(b.last || '') || fullName(a).localeCompare(fullName(b)));
export function findPeople(people, text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return people.filter((p) => {
    const all = [fullName(p), p.place, p.reach, p.phone, p.email, p.street, p.city].filter(Boolean).join(' ').toLowerCase();
    return words.every((w) => all.includes(w));
  });
}
/** Somebody already on the list who may be this same person, so one person is kept once. */
export function maybeThem(people, p) {
  const say = (x) =>
    String(x || '')
      .trim()
      .toLowerCase();
  const mine = [p.first_name, p.nickname].map(say).filter((x) => x.length > 1);
  const digits = (x) =>
    String(x || '')
      .replace(/\D/g, '')
      .slice(-10);
  return people.filter((x) => {
    if (digits(p.phone).length === 10 && digits(p.phone) === digits(x.phone || x.reach)) return true;
    if (say(p.last_name) && say(x.last_name) && say(p.last_name) !== say(x.last_name)) return false;
    return mine.some((m) => m === say(x.first_name) || m === say(x.nickname));
  });
}

/** Pure. The first day of each stretch people ask about; the last is always today. Weeks start on Sunday. */
export function stretches(now = today()) {
  const d = new Date(`${now}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return { today: now, week: d.toISOString().slice(0, 10), month: `${now.slice(0, 8)}01`, year: `${now.slice(0, 5)}01-01`, all: '0000-01-01' };
}
const dayAt = (at) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date(at));
/** Pure. Everything that left the church's hands: handed out at the table, and chosen in the store and picked up. */
export function allThatWent({ given = [], takes = [], people = [] }) {
  const who = new Map(people.map((p) => [p.id, p]));
  return [
    ...given.map((g) => ({ what: g.what, n: g.how_many, day: g.given_on, who: g.neighbor_id, church: !!who.get(g.neighbor_id)?.from_church })),
    ...takes
      .filter((k) => k.status === 'has-it' && k.done_at)
      .map((k) => ({ what: k.what, n: k.how_many, day: dayAt(k.done_at), who: `store:${k.name}`, church: k.church !== false })),
  ];
}
/** Pure. "30 jackets": how many of each thing went out between two days, to the community and in the church, and to how many people. */
export function gaveOut(had, from, to = today()) {
  const went = allThatWent(had).filter((g) => g.day >= from && g.day <= to);
  const each = new Map();
  const key = (w) =>
    w
      .trim()
      .toLowerCase()
      .replace(/(?<=[^s])s$/, '');
  for (const g of went) {
    const e = each.get(key(g.what)) || { what: g.what.trim(), n: 0, community: 0, church: 0 };
    e.n += g.n;
    e[g.church ? 'church' : 'community'] += g.n;
    each.set(key(g.what), e);
  }
  const sum = (k) => [...each.values()].reduce((n, e) => n + e[k], 0);
  return {
    things: [...each.values()].sort((a, b) => b.n - a.n || a.what.localeCompare(b.what)),
    n: sum('n'),
    community: sum('community'),
    church: sum('church'),
    people: new Set(went.map((g) => g.who)).size,
    came: count((had.came || []).filter((t) => t.came_on >= from && t.came_on <= to)),
  };
}

/** The last so many days: what came in, what went out, how many different people, and whether a few had most of it. */
export function howItIsSpread({ came, people, given, takes = [] }, days, now = today()) {
  const inside = (d) => daysAgo(d, now) < days && daysAgo(d, now) >= 0;
  const out = allThatWent({ given, takes, people }).filter((g) => inside(g.day));
  const each = new Map();
  for (const g of out) each.set(g.who, (each.get(g.who) || 0) + g.n);
  const most = [...each.values()].sort((a, b) => b - a);
  const went = out.reduce((n, g) => n + g.n, 0);
  const shelfNow = onTheShelf(came, given, takes);
  return {
    in: count(came.filter((t) => inside(t.came_on))),
    out: went,
    helped: each.size,
    newPeople: people.filter((p) => inside(p.met_on)).length,
    topThree: most.length > 3 ? most.slice(0, 3).reduce((a, b) => a + b, 0) : null,
    left: Object.keys(WHO_FOR).map((k) => ({ key: k, left: shelfNow.filter((t) => t.who_for === k).reduce((n, t) => n + t.left, 0) })),
    leftAll: shelfNow.reduce((n, t) => n + t.left, 0),
  };
}
