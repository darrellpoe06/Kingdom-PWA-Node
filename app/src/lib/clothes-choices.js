// =============================================================================
// clothes-choices — tap what it is and its size (DR-2639)
// =============================================================================
// Darrell 2027-01-01: Deacon Clarence Smith wants "a whole list of different
// clothing and sizes, so he can just click a button... so you don't have to type
// something new in every single time", and to change the list himself.
//
// The list the app starts with is here. Once the ministry changes it, theirs is
// kept for the church (0490) and shown to everybody who gives or writes down.
// A thing says which sizes it goes by; the sizes go by who it is for.
// =============================================================================
import { supabase } from './supabase.js';
import { churchInstanceId } from './church-instance.js';

/** How a thing is sized. */
export const SIZED = Object.freeze({ clothes: 'Shirts, coats and dresses', pants: 'Pants and waists', shoes: 'Shoes', one: 'No size' });
/** Whose sizes: both boys and girls go by one list. */
export const WHOSE = Object.freeze({ men: 'Men', women: 'Women', kids: 'Boys and girls', baby: 'Baby' });

const t = (s, ...names) => names.map((w) => ({ w, s }));
const run = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => String(from + i * step));
const LETTERS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
const KIDS = ['4', '5', '6', '7', '8', '10', '12', '14', '16', '18'];
const BABY = ['Newborn', '0-3 months', '3-6 months', '6-9 months', '12 months', '18 months', '24 months', '2T', '3T', '4T', '5T'];

export const START = Object.freeze({
  colors: [
    'Black',
    'White',
    'Gray',
    'Brown',
    'Tan',
    'Red',
    'Burgundy',
    'Orange',
    'Yellow',
    'Gold',
    'Green',
    'Blue',
    'Navy blue',
    'Purple',
    'Pink',
    'Silver',
    'More than one color',
  ],
  things: [
    ...t('clothes', 'Winter coat', 'Jacket', 'Sweater', 'Hoodie', 'T-shirt', 'Long sleeve shirt', 'Dress shirt', 'Blouse'),
    ...t('pants', 'Jeans', 'Pants', 'Dress pants', 'Shorts'),
    ...t('clothes', 'Sweatpants', 'Dress', 'Skirt', 'Suit', 'Pajamas', 'Underwear', 'New bra', 'School uniform'),
    ...t('shoes', 'Shoes', 'Boots', 'Dress shoes', 'Gym shoes', 'Socks'),
    ...t('one', 'Hat', 'Gloves', 'Scarf', 'Belt', 'Tie', 'Purse', 'Backpack', 'Blanket'),
  ],
  sizes: {
    'clothes.men': LETTERS.slice(1),
    'clothes.women': LETTERS.slice(0, 7),
    'clothes.kids': KIDS,
    'clothes.baby': BABY,
    'pants.men': run(28, 50, 2),
    'pants.women': run(0, 24, 2),
    'pants.kids': KIDS,
    'pants.baby': BABY,
    'shoes.men': run(7, 15),
    'shoes.women': run(5, 12),
    'shoes.kids': [...run(8, 13), ...run(1, 6).map((n) => `${n} youth`)],
    'shoes.baby': run(1, 7),
  },
});

/** The colors to tap, with what each looks like. The ministry's own colors are added after these. */
export const COLORS = Object.freeze({
  Black: '#111111',
  White: '#FFFFFF',
  Gray: '#808080',
  Brown: '#6B4423',
  Tan: '#D2B48C',
  Red: '#C8102E',
  Burgundy: '#6D071A',
  Orange: '#F28C28',
  Yellow: '#FFD60A',
  Gold: '#B8860B',
  Green: '#1E7B34',
  Blue: '#1F5FBF',
  'Navy blue': '#14213D',
  Purple: '#6A2C91',
  Pink: '#F48FB1',
  Silver: '#C0C0C0',
  'More than one color': '',
});

const text = (v, n) =>
  String(v ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n);
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const once = (list, of = (x) => x) => list.filter((x, i) => list.findIndex((y) => same(of(y), of(x))) === i);

/** Pure. A list made safe to show: names kept, doubles dropped. Nothing usable gives the one we start with. */
export function readChoices(raw) {
  const things = once(
    (Array.isArray(raw?.things) ? raw.things : []).map((x) => ({ w: text(x?.w, 120), s: SIZED[x?.s] ? x.s : 'clothes' })).filter((x) => x.w),
    (x) => x.w
  );
  if (!things.length) return START;
  const sizes = {};
  for (const s of Object.keys(SIZED))
    for (const k of Object.keys(WHOSE)) {
      const had = raw.sizes?.[`${s}.${k}`];
      if (s !== 'one') sizes[`${s}.${k}`] = Array.isArray(had) ? once(had.map((x) => text(x, 40)).filter(Boolean)) : START.sizes[`${s}.${k}`];
    }
  const colors = Array.isArray(raw.colors) ? once(raw.colors.map((x) => text(x, 40)).filter(Boolean)) : START.colors;
  return { things, sizes, colors };
}

/** Pure. The sizes to tap for this thing and this person. Something not on the list goes by letters. */
export function sizesFor(choices, what, whoFor) {
  const it = choices.things.find((x) => same(x.w, text(what, 120)));
  if (it?.s === 'one') return [];
  const whose = { boys: 'kids', girls: 'kids', baby: 'baby', women: 'women' }[whoFor] || 'men';
  return choices.sizes[`${it?.s || 'clothes'}.${whose}`] || [];
}

/** Pure. What matches the words typed so far; the one already chosen shows them all. */
export function thingsLike(choices, typed) {
  const words = text(typed, 120).toLowerCase();
  if (!words || choices.things.some((x) => x.w.toLowerCase() === words)) return choices.things;
  return choices.things.filter((x) => x.w.toLowerCase().includes(words));
}

const addOne = (list, x) => (list.some((y) => same(y, x)) ? list : [...list, x]);
/** Pure. The list with one thing added, changed or taken off. */
export const withThing = (c, w, s) =>
  text(w, 120) && !c.things.some((x) => same(x.w, text(w, 120))) ? { ...c, things: [...c.things, { w: text(w, 120), s }] } : c;
export const withoutThing = (c, w) => (c.things.length > 1 ? { ...c, things: c.things.filter((x) => x.w !== w) } : c);
export const withSize = (c, key, size) => (text(size, 40) ? { ...c, sizes: { ...c.sizes, [key]: addOne(c.sizes[key] || [], text(size, 40)) } } : c);
export const withoutSize = (c, key, size) => ({ ...c, sizes: { ...c.sizes, [key]: (c.sizes[key] || []).filter((x) => x !== size) } });

export const withColor = (c, color) => (text(color, 40) ? { ...c, colors: addOne(c.colors || START.colors, text(color, 40)) } : c);
export const withoutColor = (c, color) => ({ ...c, colors: (c.colors || START.colors).filter((x) => x !== color) });
/** Pure. Tapped once it is on, tapped again it is off. */
export const tapColor = (had, color) => (had.includes(color) ? had.filter((x) => x !== color) : [...had, color].slice(0, 12));
/** Pure. The colors these things really come in, in the list's order, so nobody taps one and finds nothing. */
export const colorsOf = (things, choices = START) => {
  const all = once(things.flatMap((t) => t.colors || []));
  return [
    ...(choices.colors || START.colors).filter((c) => all.some((x) => same(x, c))),
    ...all.filter((x) => !(choices.colors || START.colors).some((c) => same(x, c))).sort(),
  ];
};
/** Pure. The colors the list began with and no longer shows. */
export const colorsMissingFromStart = (c) => START.colors.filter((x) => !(c.colors || START.colors).some((y) => same(x, y)));

/** Pure. What the list began with and no longer shows. */
export const missingFromStart = (c, start = START) => start.things.filter((x) => !c.things.some((y) => same(x.w, y.w)));

/** { ok, choices, at, church }. When it cannot be read, the list we start with is still there to tap. */
export async function loadChoices() {
  const church = await churchInstanceId().catch(() => null);
  if (!church) return { ok: false, choices: START, at: null, church: null };
  try {
    const { data, error } = await supabase.rpc('clothes_choices', { p_instance: church });
    if (error) return { ok: false, choices: START, at: null, church };
    return { ok: true, choices: data ? readChoices(data.choices) : START, at: data?.at || null, church };
  } catch {
    return { ok: false, choices: START, at: null, church };
  }
}
/** Keep the whole list. 'moved': somebody else changed it first. */
export async function keepChoices({ church, choices, at }) {
  try {
    const { data, error } = await supabase.rpc('clothes_choices_put', { p_instance: church, p_choices: choices, p_was: at });
    if (error) return { ok: false, why: /only whoever|permission/.test(error.message || '') ? 'not-yours' : 'offline' };
    return data ? { ok: true, at: data } : { ok: false, why: 'moved' };
  } catch {
    return { ok: false, why: 'offline' };
  }
}
