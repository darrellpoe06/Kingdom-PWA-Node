// What a listing says, in what order, in whose words (DR-2307).
//
// Darrell, 2026-12-24: "We should also be able to edit that listing ourselves...
// a place where we can edit what it's saying, where it's saying it at, almost
// like a website back end... with or without AI."
//
// A home's facts give the card its usual lines. The family may move any of
// them, leave one off, put it in their own words, and add lines of their own.
// Only what they changed is kept, so a fact that changes later (the rent, a new
// weekly price) still changes on the card by itself.
import { cadenceChoice } from './cadence.js';

/** The size words of a card: "3 bed · 1.5 bath". */
export const sizeSaid = (u) => [u.beds ? `${u.beds} bed` : null, u.baths ? `${u.baths} bath` : null].filter(Boolean).join(' · ');

/**
 * The usual lines for a home. `how` says how a line's words are changed:
 *   'words' — retyped here; 'fact' — follows a fact named in `from`, so the fact
 *   is changed instead; 'note'/'building' — the text IS the fact, typed here.
 * `keep` is why a line cannot be left off.
 */
export function usualLines(unit = {}) {
  const u = unit;
  const cadence = cadenceChoice({ monthly: u.rent, weekly: u.weekly, biweekly: u.biweekly });
  const stays = u.offering === 'short-term' || u.offering === 'both';
  const size = sizeSaid(u);
  const price = u.offering === 'short-term' ? 'Short stays only' : u.rent != null ? `$${Number(u.rent).toFixed(0)}/mo` : 'Rent on request';
  const shared = `${u.rentableLevel === 'room' ? 'A private room in a shared home.' : 'A bed in a shared bedroom, two to a room, in a shared home.'} You would have housemates; the kitchen and bathroom are shared.`;
  return [
    { id: 'rent', label: 'Price and size', text: `${price}${size ? ` · ${size}` : ''}`, how: 'fact', from: 'Beds and baths come from Rooms.' },
    u.sharedHome && { id: 'shared', label: 'Shared home', text: shared, how: 'words', keep: 'A person has to know before they book that the home is shared.' },
    u.utilities === true && { id: 'utilities', label: 'Utilities', text: 'All utilities paid.', how: 'words' },
    u.utilities === false && { id: 'utilities', label: 'Utilities', text: 'Not included: the tenant pays their own utilities.', how: 'words' },
    cadence.line && { id: 'cadence', label: 'Weekly and two-week price', text: cadence.line, how: 'fact', from: 'It comes from the weekly prices under Edit.' },
    cadence.deal && {
      id: 'deal',
      label: 'Which price is the better deal',
      text: cadence.deal,
      how: 'fact',
      from: 'It comes from the weekly prices under Edit.',
    },
    { id: 'building', label: 'What the building offers', text: u.buildingNote ? `The building: ${u.buildingNote}` : '', how: 'building' },
    stays && {
      id: 'stay',
      label: 'Short stays',
      text: `Short stay welcome${u.nightly ? ` · $${Number(u.nightly).toFixed(0)}/night` : ''}`,
      how: 'fact',
      from: 'It comes from the nightly price under Edit.',
    },
    { id: 'note', label: 'About this home', text: u.note || '', how: 'note' },
    (u.nearby || []).length > 0 && { id: 'nearby', label: 'What is nearby', text: '', how: 'fact', from: 'It comes from the nearby list under Edit.' },
    { id: 'map', label: 'Map and street view buttons', text: '', how: 'fact', from: '' },
    u.addressShown === false && { id: 'held', label: 'Address held back', text: 'Address shared when you apply — nothing to sign up for.', how: 'words' },
  ].filter(Boolean);
}

const isOwn = (id) => /^own-/.test(String(id));

/**
 * The usual lines as the family arranged them. Every line comes back, hidden
 * ones marked, so an editor can show them; `cardLines` drops them. A usual line
 * the saved list has never heard of (a fact added since) takes its usual place.
 */
export function arrangeLines(unit, saved) {
  const usual = usualLines(unit);
  if (!Array.isArray(saved) || !saved.length) return usual;
  const byId = new Map(usual.map((l) => [l.id, l]));
  const out = [];
  const used = new Set();
  for (const s of saved) {
    if (!s || used.has(s.id)) continue;
    const l = byId.get(s.id);
    if (l) {
      const own = l.how === 'words' && String(s.text || '').trim();
      out.push({ ...l, ...(own ? { text: own, changed: true } : {}), hide: Boolean(s.hide) && !l.keep });
    } else if (isOwn(s.id) && String(s.text || '').trim()) {
      out.push({ id: s.id, label: 'Your own line', text: String(s.text).trim(), how: 'words', own: true, hide: Boolean(s.hide) });
    } else continue;
    used.add(s.id);
  }
  usual.forEach((l, i) => {
    if (used.has(l.id)) return;
    const before = usual
      .slice(0, i)
      .reverse()
      .find((x) => used.has(x.id));
    out.splice(before ? out.findIndex((x) => x.id === before.id) + 1 : 0, 0, l);
    used.add(l.id);
  });
  return out;
}

/** What a visitor sees: nothing hidden, nothing empty. */
export const cardLines = (unit) => arrangeLines(unit, unit?.lines).filter((l) => !l.hide && (l.text || l.id === 'nearby' || l.id === 'map'));

/** The list to keep, or null when it is the usual card after all. */
export function linesToSave(lines, unit) {
  const kept = lines
    .filter((l) => !l.own || String(l.text || '').trim())
    .map((l) => ({
      id: l.id,
      ...((l.own || l.changed) && String(l.text || '').trim() ? { text: String(l.text).trim() } : {}),
      ...(l.hide && !l.keep ? { hide: true } : {}),
    }));
  const usual = usualLines(unit)
    .map((l) => l.id)
    .join();
  const plain = kept.every((l) => !l.text && !l.hide) && kept.map((l) => l.id).join() === usual;
  return plain ? null : kept;
}

/**
 * Words that get a landlord in trouble, or that we do not say. Said beside the
 * box, never blocking: it is the family's listing. Fair housing covers who a home
 * is for; Illinois also covers how a person pays. Pets: DR-2306.
 */
const WATCH = [
  [
    /\b(no|without) (kids|children)\b|\badults only\b|\bno famil(y|ies)\b|\bperfect for (a )?(single|couple|famil)/i,
    'Saying who a home is for (children, families, singles) can break fair housing law. Describe the home instead.',
  ],
  [/\b(christian|catholic|muslim|jewish)s? (home|only|tenant|famil|preferred)/i, 'Asking for a religion can break fair housing law.'],
  [
    /\b(no|not accepting|do(es)? not (take|accept)) (section 8|vouchers?|housing choice|ssi|disability)\b/i,
    'Illinois does not allow turning away vouchers or benefits as income.',
  ],
  [/\b(able[- ]bodied|no wheelchairs?|english only|no immigrants?|citizens only)\b/i, 'This can break fair housing law.'],
  [/\bpets?\b|\bdogs? welcome\b|\bcats? welcome\b/i, 'We do not advertise pets. A person with one asks, and the terms are in the lease.'],
];
export const watchWords = (text) => WATCH.filter(([re]) => re.test(String(text || ''))).map(([, why]) => why);
