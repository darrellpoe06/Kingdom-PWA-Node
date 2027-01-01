// =============================================================================
// clothes-say — what somebody says, put in the boxes (DR-2648)
// =============================================================================
// Darrell 2027-01-01, for Deacon Clarence Smith: "I don't want him to have to
// type... I want him to be able to speak it in."
//
// "Three black winter coats, size large, for men, and two pairs of boots size ten
// from Pat" fills the boxes for the coats, then for the boots. Plain rules over
// the ministry's own list: nothing is guessed, and what was not understood stays
// in the words for a person to read.
// =============================================================================
import { START } from './clothes-choices.js';

const SMALL = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(
  ' '
);
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const NUMBER = `(?:\\d{1,3}|(?:${Object.keys(TENS).join('|')})(?:[ -](?:${SMALL.slice(1, 10).join('|')}))?|${[...SMALL.slice(1)].reverse().join('|')})`;
/** Pure. 'twenty five' is 25; '12' is 12. */
export function numberOf(words) {
  if (/^\d+$/.test(words)) return Number(words);
  const [a, b] = words.split(/[ -]/);
  return TENS[a] ? TENS[a] + (b ? SMALL.indexOf(b) : 0) : SMALL.indexOf(a);
}
const plain = (w) =>
  w
    .toLowerCase()
    .replace(/[-\s]+/g, ' ')
    .trim();
const safe = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** One thing or many: coat, coats; dress, dresses; the hyphen in T-shirt may not be heard. */
const many = (w) => {
  const s = safe(plain(w)).replace(/ /g, '[ -]?');
  if (/s$/.test(s) && !/ss$/.test(s)) return `${s.slice(0, -1)}s?`;
  return /(ss|x|ch|sh)$/.test(s) ? `${s}(?:es)?` : `${s}s?`;
};
// What people say for something on the list under another name.
const ALSO = {
  'Winter coat': ['coat', 'parka'],
  Jacket: ['coat'],
  'T-shirt': ['tee shirt', 'tee'],
  'Gym shoes': ['sneaker', 'tennis shoe'],
  Jeans: ['blue jean'],
  Hat: ['cap', 'beanie'],
  Purse: ['handbag'],
  'New bra': ['bra'],
  Pajamas: ['pjs'],
  Gloves: ['mitten'],
};
const SIZES = [
  [/\b(?:extra[ -]?small|x[ -]?s(?:mall)?)\b/, 'XS'],
  [/\b(?:five|5)[ -]?(?:x(?:[ -]?l(?:arge)?)?)\b/, '5XL'],
  [/\b(?:four|4)[ -]?(?:x(?:[ -]?l(?:arge)?)?)\b/, '4XL'],
  [/\b(?:triple|three|3)[ -]?(?:x(?:[ -]?l(?:arge)?)?|extra[ -]large)\b/, '3XL'],
  [/\b(?:double|two|2)[ -]?(?:x(?:[ -]?l(?:arge)?)?|extra[ -]large)\b|\bxxl\b/, '2XL'],
  [/\b(?:extra[ -]large|x[ -]?l(?:arge)?)\b/, 'XL'],
  [/\bsmall\b/, 'S'],
  [/\bmedium\b/, 'M'],
  [/\blarge\b/, 'L'],
];
const FOR = [
  [/\b(?:baby|babies|infant|toddler)s?\b/, 'baby'],
  [/\bboy(?:['’]?s)?\b/, 'boys'],
  [/\bgirl(?:['’]?s)?\b/, 'girls'],
  [/\b(?:women|woman|lad(?:y|ies))(?:['’]?s)?\b/, 'women'],
  [/\b(?:men|man|gentlem[ae]n)(?:['’]?s)?\b/, 'men'],
];

function namesFor(choices) {
  const all = choices.things.flatMap((t) => [[t.w, t.w], ...(ALSO[t.w] || []).map((x) => [x, t.w])]);
  return all.sort((a, b) => plain(b[0]).length - plain(a[0]).length).map(([said, w]) => ({ w, re: new RegExp(`\\b${many(said)}\\b`, 'g') }));
}
function findThings(words, choices) {
  const found = [];
  for (const { w, re } of namesFor(choices))
    for (const m of words.matchAll(re))
      if (!found.some((f) => m.index < f.to && m.index + m[0].length > f.from)) found.push({ w, from: m.index, to: m.index + m[0].length });
  return found.sort((a, b) => a.from - b.from);
}
/** One stretch of words about one thing. */
function oneThing(words, what, choices) {
  let left = words;
  const take = (re) => {
    const m = left.match(re);
    if (m) left = left.replace(m[0], ' ');
    return m;
  };
  const got = { what };
  const who = take(/\bfrom (?:the )?([\p{L}\d'’. &-]+?)(?=,|\.|$| and | size | for )/u);
  if (who) got.from_who = who[1].trim().replace(/(^|\s)\p{L}/gu, (x) => x.toUpperCase());
  const size = take(new RegExp(`\\bsizes? (${NUMBER}(?: (?:by|x) ${NUMBER})?)(?![ -]?x)\\b`)) || take(new RegExp(`\\b(${NUMBER} (?:by|x) ${NUMBER})\\b`));
  if (size)
    got.size = size[1]
      .split(/ (by|x) /)
      .map((x) => (/^(by|x)$/.test(x) ? 'by' : numberOf(x)))
      .join(' ');
  else
    for (const [re, s] of SIZES)
      if (take(re)) {
        got.size = s;
        break;
      }
  for (const [re, k] of FOR)
    if (take(re)) {
      got.who_for = k;
      break;
    }
  const colors = [];
  for (const c of [...(choices.colors || START.colors)].sort((a, b) => b.length - a.length)) {
    const said = { 'navy blue': 'navy(?: blue)?', gray: 'gr[ae]y', tan: '(?:tan|beige)', burgundy: '(?:burgundy|maroon)' }[plain(c)] || safe(plain(c));
    const m = take(new RegExp(`\\b${said}\\b`));
    if (m) colors.push([words.indexOf(m[0]), c]);
  }
  if (colors.length) got.colors = colors.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const dozen = take(new RegExp(`\\b(?:(${NUMBER})|a) dozen\\b`));
  const n = dozen ? (dozen[1] ? numberOf(dozen[1]) : 1) * 12 : take(/\ba couple\b/) ? 2 : numberOf((take(new RegExp(`\\b${NUMBER}\\b`)) || ['1'])[0]);
  if (n > 0) got.how_many = String(n);
  return got;
}
/** Pure. Every thing that was said, in order, as the boxes want them. Empty when nothing on the list was named. */
export function heardClothes(said, choices = START) {
  const words = ` ${String(said || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()} `;
  const things = findThings(words, choices);
  return things.map((t, i) => {
    // Words before a thing belong to it, from the joining word after the thing before.
    const start = i === 0 ? 0 : things[i - 1].to + cut(words.slice(things[i - 1].to, t.from));
    const end = i === things.length - 1 ? words.length : t.to + cut(words.slice(t.to, things[i + 1].from));
    const about = `${words.slice(start, t.from)} ${words.slice(t.to, end)}`;
    return oneThing(about, t.w, choices);
  });
}
function cut(between) {
  const m = between.match(
    new RegExp(`(?:,|\\.|;|\\band\\b|\\bthen\\b|\\balso\\b|\\bplus\\b)(?:\\s*(?:and|then|also|plus))?\\s+(?=(?:a|an|some|${NUMBER})\\b(?!\\s*[.,]))`)
  );
  if (m) return m.index;
  const last = [...between.matchAll(/,|\.|;|\band\b|\bthen\b|\balso\b|\bplus\b/g)].pop();
  return last ? last.index : 0;
}
