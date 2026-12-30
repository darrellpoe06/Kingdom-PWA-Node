// The Academy banner on the Poe Properties homepage: placed below the six portals and above the
// rentals, and it renders NOTHING until the one launch switch is on (DR-2444).
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const academy = vi.hoisted(() => ({ open: false }));
vi.mock('../modules/academy/launch.js', () => ({
  get LAUNCHED() {
    return academy.open;
  },
}));

vi.mock('../lib/supabase.js', () => {
  // A query stub that answers any chain (select/eq/order/limit/maybeSingle...)
  // with an empty, error-free result: the chrome's libs (voices, readers) ask
  // the client on mount and none of them is what this test is about.
  function queryStub() {
    const q = {};
    const self = () => q;
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'limit', 'range', 'gte', 'lte', 'is', 'not', 'upsert', 'insert', 'update', 'delete', 'match'])
      q[m] = self;
    q.maybeSingle = async () => ({ data: null, error: null });
    q.single = async () => ({ data: null, error: null });
    q.then = (res) => Promise.resolve({ data: [], error: null }).then(res);
    return q;
  }
  return {
    // The door now carries PoeTech's chrome (DR-0827); read-aloud and the voice
    // libs import the named client and the auth listener too.
    supabase: {
      auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
      from: () => queryStub(),
      rpc: async () => ({ data: null, error: null }),
    },
    onAuthChange: (cb) => {
      cb(null);
      return () => {};
    },
    default: {
      auth: {
        getSession: async () => ({ data: { session: null } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        signOut: async () => ({}),
      },
      // The signed-out door asks for listed vacancies; two listed, so the
      // "nothing available" copy and the listing copy are both exercised.
      rpc: async (name) =>
        name === 'public_vacancies'
          ? {
              data: [
                {
                  id: 'v1',
                  label: 'Maple Street',
                  unit: 'Unit 2',
                  city: 'Davenport',
                  state: 'IA',
                  property_type: 'duplex',
                  rent: 950,
                  note: 'Available Sept 1',
                  address_shown: false,
                },
              ],
              error: null,
            }
          : { data: null, error: null },
    },
    phoneLoginEmail: (p) => (String(p || '').replace(/\D+/g, '').length >= 10 ? `1${String(p).replace(/\D+/g, '')}@phone.poetech.us` : ''),
    normalizePhone: (p) => String(p || '').replace(/\D+/g, ''),
    // The door now resolves its first session through the shared primitive
    // instead of racing getSession() against a deadline (2026-08-28). The mock
    // mirrors the real contract: emit the stored session at once, then reconcile.
    readPersistedSession: () => null,
    resolveInitialSession: (emit, io) => {
      emit(io.readStored ? io.readStored() : null);
      Promise.resolve(io.getSession())
        .then((r) => {
          const sx = r && r.data ? r.data.session : undefined;
          if (sx !== undefined) emit(sx ?? null);
        })
        .catch(() => {});
    },
    signOut: async () => ({}),
  };
});

import PropertiesDoor from '../components/PropertiesDoor.jsx';

let container, root;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (container) container.remove();
  root = container = null;
});

async function mount() {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => {
    root = createRoot(container);
    root.render(createElement(PropertiesDoor));
  });
  await act(async () => {
    await Promise.resolve();
  });
}

const banner = () => container.querySelector('a[href="/academy/"].pa-banner');

describe('the Academy banner on the homepage', () => {
  it('is not there before launch', async () => {
    academy.open = false;
    await mount();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(container.textContent).toMatch(/Poe Properties/);
    expect(banner()).toBeNull();
  });

  it('stands below the portals and above the rentals once launched', async () => {
    academy.open = true;
    await mount();
    await vi.waitFor(() => expect(banner()).toBeTruthy(), { timeout: 10000 });
    await vi.waitFor(() => expect(container.querySelector('[data-testid="advertised-now"]')).toBeTruthy(), { timeout: 10000 });
    const rentals = container.querySelector('[data-testid="advertised-now"]');
    expect(banner().compareDocumentPosition(rentals) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
