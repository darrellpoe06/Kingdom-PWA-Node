// =============================================================================
// place-people — who applied for a home, who got it, and who lived there (DR-2274)
// =============================================================================
// Darrell, 2026-12-23: "We should be able to see who applied and who got the
// place.. and their history... whatever we have should show making us manage
// better... because we documented it."
//
// The applications and the tenancies were kept in two tables that no page put
// side by side. This reads both and says, for each person who applied, what came
// of it. Somebody "got the place" only when a tenancy says they lived there; an
// approval alone is an approval. A match is by phone, by full name, or by first
// name for this same home (applicationsFor, DR-2272).
// Pure: no reads, no clock but the one handed in.
// =============================================================================
import { applicationsFor } from './past-applications.js';
import { isPast, STATUS_LABEL } from './applications.js';
import { hasEnded } from './timeline.js';
import { homeName } from './homes.js';
import { hasTenant } from '../../lib/door-occupancy.js';

const label = (r) => homeName(r, 'another home');
const digits = (p) =>
  String(p || '')
    .replace(/\D/g, '')
    .slice(-10);
const newest = (a, b) => String(b || '').localeCompare(String(a || ''));

const homeOf = (tenancy, rentals) =>
  (rentals || []).find(
    (r) =>
      tenancy.rental_ref &&
      (tenancy.rental_ref === r.slug || tenancy.rental_ref === r.id) &&
      (!tenancy.instance_id || !r.instance_id || tenancy.instance_id === r.instance_id)
  ) || null;

/** Everyone who holds or held a home, across every home: [{ id, name, phone, home, place, from, to, here }]. */
export function tenantsOnRecord(rentals = [], tenancies = []) {
  const out = [];
  const seen = new Set();
  for (const t of tenancies || []) {
    if (!t?.id || seen.has(t.id) || !String(t.tenant_name || '').trim() || !hasTenant(t)) continue;
    seen.add(t.id);
    const home = homeOf(t, rentals);
    out.push({
      id: t.id,
      name: String(t.tenant_name).trim(),
      phone: t.tenant_phone || '',
      home: home?.id || null,
      place: home ? label(home) : t.property_label || 'a home not on your list',
      from: t.lease_start || null,
      to: t.lease_end || null,
      here: !hasEnded(t, tenancies),
      coming: t.status === 'pending',
    });
  }
  // A name kept on the home itself, with no tenancy written for it yet.
  for (const r of rentals || []) {
    const name = String(r?.tenant_name || '').trim();
    if (!name || r.listed_at || out.some((t) => t.home === r.id && t.here)) continue;
    out.push({ id: `on-${r.id}`, name, phone: '', home: r.id, place: label(r), from: null, to: null, here: true, coming: false });
  }
  return out;
}

const isTheirs = (tenant, app) => applicationsFor({ id: tenant.home, name: tenant.name, phone: tenant.phone }, [app])[0]?.theirs === true;

/** Two different phone numbers are two different people, whatever the names say. */
const samePerson = (tenant, app) => {
  // On a past application a manager cannot open, the database has compared the numbers.
  if (app.same_phone?.includes(tenant.id)) return true;
  if (app.other_phone?.includes(tenant.id)) return false;
  const a = digits(tenant.phone);
  const b = digits(app.applicant_phone);
  if (a.length === 10 && b.length === 10 && a !== b) return false;
  return isTheirs(tenant, app);
};

/** What came of one application: { got, words, tenant }. */
export function outcomeOf(app, tenants = []) {
  const theirs = tenants.filter((t) => samePerson(t, app));
  const pick =
    theirs.find((t) => t.home === app.rental_id && t.here) || theirs.find((t) => t.home === app.rental_id) || theirs.find((t) => t.here) || theirs[0] || null;
  if (pick) {
    const same = pick.home === app.rental_id;
    if (pick.here && pick.coming) return { got: true, tenant: pick, words: same ? 'Got the place, moving in' : `Moving in to ${pick.place}` };
    if (pick.here) return { got: true, tenant: pick, words: same ? 'Got the place, lives here now' : `Lives at ${pick.place} now` };
    return { got: true, tenant: pick, words: same ? 'Got the place, has moved out' : `Lived at ${pick.place}, has moved out` };
  }
  if (isPast(app)) return { got: false, tenant: null, words: 'No tenancy on record' };
  return { got: false, tenant: null, words: STATUS_LABEL[app.status] || 'Sent' };
}

/** One home's people: who lives there, who did, and everyone who applied. Newest first. */
export function peopleOfHome({ rental, rentals = [], tenancies = [], applications = [] } = {}) {
  if (!rental?.id) return { now: [], before: [], applicants: [] };
  const all = rentals.some((r) => r?.id === rental.id) ? rentals : [...rentals, rental];
  const everyone = tenantsOnRecord(all, tenancies);
  const lived = everyone
    .filter((t) => t.home === rental.id)
    .map((t) => ({
      ...t,
      application:
        (applications || [])
          .filter((a) => a?.id && samePerson(t, a))
          .sort((a, b) => Number(b.rental_id === t.home) - Number(a.rental_id === t.home) || newest(a.created_at, b.created_at))[0] || null,
    }));
  const applicants = (applications || [])
    .filter((a) => a?.id && a.rental_id === rental.id)
    .sort((a, b) => newest(a.created_at, b.created_at))
    .map((app) => ({ app, ...outcomeOf(app, everyone) }));
  return {
    now: lived.filter((t) => t.here),
    before: lived.filter((t) => !t.here).sort((a, b) => newest(a.to, b.to)),
    applicants,
  };
}

const n = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** The one line a home carries. */
export function peopleLine(p, { rented = false } = {}) {
  const got = p.applicants.filter((a) => a.got && a.tenant.home === a.app.rental_id).length;
  const who = p.now.length ? p.now.map((t) => t.name).join(' and ') : rented ? 'Rented, tenant not written down yet' : 'Empty';
  return [
    who,
    p.applicants.length ? `${n(p.applicants.length, 'person', 'people')} applied${got ? `, ${got} got it` : ''}` : null,
    p.before.length ? `${n(p.before.length, 'tenant')} before` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
