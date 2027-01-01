// A name saved in Poe Properties shows at once, and so does everyone added or taken off (DR-2600).
// Darrell 2026-12-31: "I changed [his last name]. The app had to refresh before [it] was there." The people were only read when the app opened.
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ people: [], reads: 0, down: false }));
vi.mock('../modules/properties/cloud.js', async (real) => {
  const all = await real();
  const quiet = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, typeof v === 'function' ? async () => ({ ok: true }) : v]));
  const rental = { id: 'u1', instance_id: 'inst', slug: '12-maple', address: '12 Maple Example', city: 'Champaign', state: 'IL', status: 'occupied' };
  return {
    ...quiet,
    loadMyDoors: async () => ({
      ok: true,
      doors: [
        {
          id: 'd1',
          instance_id: 'inst',
          rental_id: 'u1',
          rental_ref: '12-maple',
          property_label: '12 Maple Example',
          tenant_name: 'Tess Example',
          status: 'active',
        },
      ],
    }),
    loadMyRentals: async () => ({ ok: true, rentals: [rental] }),
    loadMyGrants: async () => ({ ok: true, grants: [] }),
    loadMyHousehold: async () => ({ ok: true, memberships: [] }),
    loadMyLandlordSeat: async () => ({ ok: true, seat: { role: 'owner', instance_id: 'inst' } }),
    loadAllPhotos: async () => ({ ok: true, photos: [] }),
    loadPublicVacancies: async () => ({ ok: true, vacancies: [] }),
    loadDoorPhotoOrders: async () => ({ ok: true, orders: {} }),
    loadDoorArchives: async () => ({ ok: true, channels: {}, heldAt: {} }),
    loadDoorRecord: async () => ({ ok: false }),
    loadInvites: async () => {
      db.reads += 1;
      return db.down ? { ok: false } : { ok: true, invites: db.people.map((p) => ({ ...p })) };
    },
    revokeInvite: async (ids) => {
      db.people = db.people.map((p) => (ids.includes(p.id) ? { ...p, revoked: true } : p));
      return { ok: true };
    },
    inviteToProperties: async (x) => {
      db.people.push(person('i9', x.displayName));
      return { ok: true };
    },
  };
});
vi.mock('../modules/properties/people-cloud.js', async (real) => ({
  ...(await real()),
  loadPeopleToPlace: async () => ({ known: [], same: [] }),
  writeContact: async () => ({ ok: true }),
  namePerson: async (ids, name) => {
    db.people = db.people.map((p) => (ids.includes(p.id) ? { ...p, display_name: name } : p));
    return { ok: true };
  },
}));
vi.mock('../lib/supabase.js', async (real) => {
  const client = new Proxy(
    {
      auth: {
        getSession: async () => ({ data: { session: { user: { id: 'me' } } } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    },
    { get: (t, k) => (k in t ? t[k] : () => client.quiet) }
  );
  const quiet = new Proxy(function () {}, {
    get: (_t, k) => (k === 'then' ? (yes) => yes({ data: null, error: null }) : () => quiet),
    apply: () => quiet,
  });
  Object.defineProperty(client, 'quiet', { value: quiet });
  const m = await real();
  return { ...m, default: client, supabase: client };
});
function person(id, display_name) {
  return {
    id,
    instance_id: 'inst',
    tenancy_id: null,
    scope_ref: '*',
    role_label: 'manager',
    email: `${id}@example.test`,
    display_name,
    capabilities: ['tenant.message'],
    revoked: false,
    claimed_at: '2026-12-01T00:00:00Z',
    claimed_by: `u-${id}`,
  };
}
const { default: PropertiesApp } = await import('../modules/properties/PropertiesApp.jsx');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let el;
let root;
const settle = async (n = 12) => {
  for (let i = 0; i < n; i += 1) await act(async () => new Promise((r) => setTimeout(r, 5)));
};
const button = (words) => [...el.querySelectorAll('button')].find((b) => words.test(b.textContent.trim()));
const tap = async (words) => {
  await act(async () => button(words).click());
  await settle();
};
const names = () => [...el.querySelectorAll('[data-testid="person-who"] b')].map((b) => b.textContent);
beforeEach(async () => {
  Object.assign(db, { people: [person('i1', 'Izzy'), person('i2', 'Jo Example')], reads: 0, down: false });
  window.history.replaceState(null, '', window.location.pathname);
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  await act(async () => root.render(createElement(PropertiesApp, { surface: 'door' })));
  await settle(20);
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});
const openPeople = async () => {
  if (!button(/^People$/i)) await tap(/12 Maple Example/);
  await tap(/^People$/i);
};
const rename = async (last) => {
  await act(async () => button(/^Change name, cell or email$/).click());
  const box = el.querySelectorAll('[data-testid="person-name-form"] input')[1];
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, last);
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () => el.querySelector('[data-testid="person-name-form"]').requestSubmit());
  await settle();
};

describe('the People tab', () => {
  it('shows a new last name the moment it is saved', async () => {
    await openPeople();
    expect(names()).toEqual(['Izzy', 'Jo Example']);
    await rename('Example');
    expect(names()).toEqual(['Izzy Example', 'Jo Example']);
    expect(el.querySelector('[data-testid="person-name-form"]')).toBeNull();
  });
  it('shows someone taken off the moment it is done', async () => {
    await openPeople();
    await tap(/^Take away access$/);
    expect(names()).toEqual(['Jo Example']);
    expect(el.textContent).toContain('Access removed: Izzy');
  });
  it('keeps everyone on the screen when the list cannot be read again', async () => {
    await openPeople();
    db.down = true;
    await rename('Example');
    expect(names()).toEqual(['Izzy', 'Jo Example']);
  });
});
