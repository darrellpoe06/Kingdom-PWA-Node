// =============================================================================
// home-place — where a home is, for the papers written about it (DR-2276)
// =============================================================================
// Darrell, 2026-12-23, over a notice that said "This door has no state recorded":
// "What?!!!!!! STATE?!!!! ILLINOIS!!!!!!!??" The home's own record had the state.
// Every document was built from the TENANT's record, which has no address, so the
// state, the city and the full address were never there. This joins the two.
//
// The state, in order: the home's own; the one written in its address; the one
// every other home on this account shares. Homes in two states settle nothing,
// and then it is asked for, never guessed.
// Pure.
// =============================================================================
import { KNOWN_STATES, normalizeState } from './jurisdictions.js';

const text = (v) => String(v ?? '').trim();
const inAddress = (a) => (text(a).match(/[,\s](IL|Illinois)\b\.?(?:\s+\d{5}(?:-\d{4})?)?\s*$/i) || [])[1] || '';

export function stateOfHome(rental = {}, rentals = []) {
  const own = normalizeState(rental?.state) || normalizeState(inAddress(rental?.address));
  if (own) return own;
  const others = new Set((rentals || []).map((r) => normalizeState(r?.state) || normalizeState(inAddress(r?.address))).filter(Boolean));
  const [only] = others;
  return others.size === 1 && KNOWN_STATES.includes(only) ? only : '';
}

export function fullAddress(rental = {}, rentals = []) {
  const street = text(rental?.address);
  if (!street) return '';
  const unit = text(rental?.unit);
  const state = stateOfHome(rental, rentals);
  const has = (part) => part && new RegExp(`\\b${part.replace(/[^a-z0-9 ]/gi, '.')}\\b`, 'i').test(street);
  const city = text(rental?.city);
  const tail = [
    city && !has(city) ? city : '',
    [state && !has(state) && !inAddress(street) ? state : '', text(rental?.zip) && !has(text(rental.zip)) ? text(rental.zip) : ''].filter(Boolean).join(' '),
  ];
  return [street, unit && !has(unit) ? unit : '', ...tail].filter(Boolean).join(', ');
}

/** The home and its tenant as one set of records for buildDocument. */
export function recordsForHome({ rental = null, tenancy = null, rentals = [] } = {}) {
  const door =
    rental || tenancy
      ? {
          ...(rental || {}),
          property_label: tenancy?.property_label || rental?.display_name || rental?.address || '',
          unit_label: tenancy?.unit_label || rental?.unit || '',
          state: stateOfHome(rental || {}, rentals),
          city: rental?.city || '',
          fullAddress: fullAddress(rental || {}, rentals) || null,
        }
      : null;
  const held =
    tenancy || rental
      ? {
          ...(tenancy || {}),
          tenant_name: text(tenancy?.tenant_name) || text(rental?.tenant_name) || '',
          monthly_rent: Number(tenancy?.monthly_rent) || Number(rental?.monthly_rent) || null,
        }
      : null;
  return { door, tenancy: held };
}

/** Every blank a page of text still has, once each, in order: "[tenant name]" -> "tenant name". */
export function blanksIn(lines = []) {
  const out = [];
  for (const l of Array.isArray(lines) ? lines : String(lines).split('\n'))
    for (const m of l.matchAll(/\[([^[\]\n]{2,})\]/g)) if (!out.includes(m[1])) out.push(m[1]);
  return out;
}

/** The page with what was typed put where the blank was. */
export function fillIn(lines = [], answers = {}) {
  return lines.map((l) => l.replace(/\[([^[\]\n]{2,})\]/g, (whole, k) => text(answers[k]) || whole));
}

/** What the landlord reads and the tenant never should: the draft line, the law note, the template line. */
export const isHouseNote = (l) => /^DRAFT \u2014 |^REGULATED \u2014 |^Template: /.test(l);
export function finalLines(lines = []) {
  const kept = lines.filter((l) => !isHouseNote(l));
  while (kept.length && !kept[0].trim()) kept.shift();
  return kept.filter((l, i) => l.trim() || (kept[i - 1] || '').trim());
}
