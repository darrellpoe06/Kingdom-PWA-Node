// =============================================================================
// A HOME'S MESSAGES STAY ON THAT HOME (DR-2577)
// =============================================================================
// Darrell, 2026-12-30, on 1003 Koehn Drive's Messages tab: "What happens when
// you send messages... why do we see messages for one property in another
// etc?!"
//
// Sending was right: a message is written to the tenancy of the home it was
// sent from. Reading was not. The landlord's read asks for every tenancy the
// home has had, and that list came from the home open BEFORE until the new
// home's own list arrived; a read that failed kept the last home's messages on
// screen. Modelled here: two homes, a tenant and a message on each, and a road
// that answers slowly or not at all.
// =============================================================================
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const home = (id, slug, address) => ({
  id,
  slug,
  instance_id: 'i1',
  address,
  unit: null,
  city: 'Champaign',
  state: 'IL',
  status: 'occupied',
  property_type: 'single-family',
  display_name: address,
});
const KOEHN = home('aaaaaaaa-0000-4000-8000-000000000003', 'r-1003-koehn', '1003 Koehn Drive');
const HOLLY = home('aaaaaaaa-0000-4000-8000-000000000015', 'r-1508-holly', '1508 Holly Hill Drive');

const H = vi.hoisted(() => ({
  doors: [],
  messages: [],
  reads: [],
  minted: 0,
  holdHolly: false,
  releaseHolly: null,
  recordFails: false,
}));

vi.mock('../modules/properties/cloud.js', () => {
  const noop = async () => ({ ok: true });
  return {
    // This branch's door features (#2096): money, stays, cameras, papers, area.
    addDoorStay: async () => ({ ok: true }),
    askForCameras: async () => ({ ok: true }),
    closeGuestLink: async () => ({ ok: true }),
    decideCameraAccess: async () => ({ ok: true }),
    decideStay: async () => ({ ok: true }),
    doorOfMyTenancy: async () => ({ ok: true, rentalId: null }),
    giveCameraAccess: async () => ({ ok: true }),
    loadBookedNights: async () => ({ ok: true, ranges: [] }),
    loadCameraAccess: async () => ({ ok: true, rows: [] }),
    loadCameraMenu: async () => ({ ok: true, menu: [] }),
    loadDoorArea: async () => ({ ok: true, area: null, nearby: [] }),
    loadDoorMoney: async () => ({ ok: true, months: [] }),
    loadDoorPapers: async () => ({ ok: true, documents: [] }),
    loadDoorStays: async () => ({ ok: true, rows: [] }),
    loadGuestLink: async () => ({ ok: true, token: null }),
    loadJobVideo: async () => ({ ok: true, video: 'data:video/mp4;base64,AAAA' }),
    loadPayeeForTenancy: async () => ({ ok: true, payee: null }),
    loadRecordEvents: async () => ({ ok: true, events: [] }),
    loadRentPayee: async () => ({ ok: true, payee: null }),
    loadSignatures: async () => ({ ok: true, signatures: [] }),
    openGuestLink: async () => ({ ok: true, token: null }),
    requestAStay: async () => ({ ok: true }),
    requestSignatures: async () => ({ ok: true }),
    saveCameraMenu: async () => ({ ok: true }),
    saveRentPayee: async () => ({ ok: true }),
    setWorkOrderProof: noop,
    signDocument: async () => ({ ok: true }),
    claimPropertyAccess: async () => ({ ok: true }),
    loadMyDoors: async () => ({ ok: true, doors: H.doors }),
    loadMyGrants: async () => ({ ok: true, grants: [], byScope: {}, roleLabel: null }),
    loadMyHousehold: async () => ({ ok: true, memberships: [] }),
    loadMyRentals: async () => ({ ok: true, rentals: [KOEHN, HOLLY] }),
    // The landlord seat beside the spine (DR-1007): none, the ordinary family case.
    loadMyLandlordSeat: async () => ({ ok: true, seat: null }),
    addRental: async () => ({ ok: true, row: null }),
    loadInvites: async () => ({ ok: true, invites: [] }),
    loadPublicVacancies: async () => ({ ok: true, vacancies: [] }),
    loadVacancyPhotos: async () => ({ ok: true, photos: [] }),
    loadAllPhotos: async () => ({ ok: true, photos: [] }),
    loadPhotoImages: async () => ({ ok: true, images: {} }),
    hydrateLegacyImages: async (p) => p,

    // tenant_messages is found by tenancy_id only, as Postgres would (0260),
    // and the landlord's read asks for the earlier tenancies too (DR-1167).
    loadDoorRecord: async (tenancyId, opts = {}) => {
      const ids = [tenancyId, ...((opts && opts.earlierTenancyIds) || [])].filter(Boolean);
      H.reads.push(ids);
      if (H.recordFails) return { ok: false, reason: 'unexpected' };
      const messages = H.messages.filter((m) => ids.includes(m.tenancy_id));
      return { ok: true, requests: [], messages, notes: [], docs: [], rent: [], notices: [], unreadable: [] };
    },
    // The REAL contract: a row comes back, and it is the row the app must then
    // be reading against.
    createTenancy: async (row) => {
      H.minted += 1;
      const made = { ...row, id: `t-minted-${H.minted}`, instance_id: row.instance_id || 'i1' };
      H.doors.push(made);
      return { ok: true, row: made };
    },
    postMessage: async ({ instanceId, tenancyId, body, fromRole }) => {
      // Postgres would refuse a null tenancy_id here: the column is NOT NULL
      // on tenant_messages and 0260 never touched it.
      if (!tenancyId) return { ok: false, reason: 'null-tenancy' };
      H.messages.push({
        id: `m${H.messages.length + 1}`,
        instance_id: instanceId,
        tenancy_id: tenancyId,
        body,
        from_role: fromRole,
        sent_at: new Date().toISOString(),
      });
      return { ok: true };
    },

    loadRooms: async () => ({ ok: true, rooms: [] }),
    // The rest of the apartment (DR-0963). Stubbed empty: these suites are
    // about a single door, and a door with no siblings is the ordinary case.
    loadSiblingPhotos: async () => ({ ok: true, photos: [], siblings: [] }),
    // The building's picture pool (DR-1290), empty: a door with no other apartments.
    loadBuildingPool: async () => ({ ok: true, photos: [], doors: [], placed: {} }),
    placeBuildingPhoto: async () => ({ ok: true, saved: 1 }),
    unplaceBuildingPhoto: async () => ({ ok: true, removed: 1 }),
    loadDoorPhotoOrders: async () => ({ ok: true, orders: {} }),
    loadDoorAreas: async () => ({ ok: false }),
    saveDoorPhotoOrder: async () => ({ ok: true, saved: 0 }),
    loadDoorArchives: async () => ({ ok: true, channels: {}, heldAt: {} }),
    loadDoorPhotoSources: async () => ({ ok: true, sources: {} }),
    loadDoorPhotos: async () => ({ ok: true, photos: [] }),
    // A home's own tenancies, by its slug. Holly Hill's list can be held back,
    // the way a slow road answers on a phone.
    loadDoorTenancies: async (ref) => {
      const answer = { ok: true, tenancies: H.doors.filter((d) => d.rental_ref === ref) };
      if (ref === HOLLY.slug && H.holdHolly)
        return new Promise((res) => {
          H.releaseHolly = () => res(answer);
        });
      return answer;
    },
    loadDocuments: async () => ({ ok: true, documents: [] }),
    loadSystems: async () => ({ ok: true, systems: [] }),
    loadSystemEvents: async () => ({ ok: true, events: [] }),
    loadDoorNotes: async () => ({ ok: true, notes: [] }),
    loadApplications: async () => ({ ok: true, applications: [], unreadable: [] }),
    decideApplication: noop,
    addSystem: noop,
    patchSystem: noop,
    addSystemEvent: noop,
    fileWorkOrder: async (row) => ({ ok: true, row }),
    setWorkOrderStatus: noop,
    assignWorkOrder: noop,
    postNote: noop,
    postJobDoc: noop,
    recordRent: noop,
    confirmRent: noop,
    markRentPosted: noop,
    inviteToProperties: noop,
    revokeInvite: noop,
    addRoom: noop,
    patchRoom: noop,
    updateTenancy: noop,
    updateRental: noop,
    addPhoto: noop,
    patchPhoto: noop,
    addDocument: noop,
    patchDocument: noop,
    submitApplication: noop,
  };
});

vi.mock('../lib/supabase.js', () => ({
  default: { auth: { getSession: async () => ({ data: { session: { user: { id: 'u-landlord' } } } }) } },
  phoneLoginEmail: () => '',
  normalizePhone: (p) => String(p || '').replace(/\D+/g, ''),
}));

const PropertiesApp = (await import('../modules/properties/PropertiesApp.jsx')).default;
const RentalsWaiting = (await import('../components/RentalsWaiting.jsx')).default;

let container;
let root;
beforeEach(() => {
  H.doors = [
    { id: 't-koehn', instance_id: 'i1', rental_ref: KOEHN.slug, property_label: '1003 Koehn Drive', tenant_name: 'Koehn Tenant', status: 'active' },
    { id: 't-holly', instance_id: 'i1', rental_ref: HOLLY.slug, property_label: '1508 Holly Hill Drive', tenant_name: 'Holly Tenant', status: 'active' },
  ];
  H.messages = [
    { id: 'm-k', instance_id: 'i1', tenancy_id: 't-koehn', body: 'Sanitation for Koehn is due.', from_role: 'landlord', sent_at: '2026-12-14T15:00:00Z' },
    { id: 'm-h', instance_id: 'i1', tenancy_id: 't-holly', body: 'Holly Hill furnace filter Friday.', from_role: 'landlord', sent_at: '2026-12-15T15:00:00Z' },
  ];
  H.reads = [];
  H.minted = 0;
  H.holdHolly = false;
  H.releaseHolly = null;
  H.recordFails = false;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  if (container) container.remove();
  root = container = null;
});

async function settle(n = 10) {
  for (let i = 0; i < n; i += 1)
    await act(async () => {
      await Promise.resolve();
    });
}
const buttons = () => [...container.querySelectorAll('button')];
const tapText = async (re) => {
  const b = buttons().find((x) => re.test((x.textContent || '').trim()));
  expect(b, `no button matching ${re}`).toBeTruthy();
  await act(async () => {
    b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await settle(8);
};
async function openKoehnMessages() {
  window.history.replaceState(null, '', `${window.location.pathname}?properties=1&door=${KOEHN.id}`);
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => {
    root = createRoot(container);
    root.render(createElement(PropertiesApp, { surface: 'poetech' }));
  });
  await settle();
  await tapText(/^Messages$/i);
  expect(container.textContent).toContain('Sanitation for Koehn is due.');
}
async function switchTo(rental) {
  const pick = [...container.querySelectorAll('select')].find((s) => [...s.options].some((o) => o.value === rental.id));
  expect(pick, 'no home picker').toBeTruthy();
  await act(async () => {
    pick.value = rental.id;
    pick.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await settle(8);
  await tapText(/^Messages$/i);
}

describe("a home's messages are that home's alone", () => {
  it("PROVEN-TO-CATCH: while the new home's list is on its way, the last home's messages are not shown on it", async () => {
    await openKoehnMessages();
    H.holdHolly = true;
    await switchTo(HOLLY);
    expect(container.textContent, "Koehn's message shown on Holly Hill").not.toContain('Sanitation for Koehn is due.');
    expect(
      H.reads.some((ids) => ids.includes('t-holly') && ids.includes('t-koehn')),
      "Holly Hill's read asked for Koehn's tenancy"
    ).toBe(false);
    await act(async () => {
      H.releaseHolly();
    });
    await settle(10);
    expect(container.textContent).toContain('Holly Hill furnace filter Friday.');
    expect(container.textContent).not.toContain('Sanitation for Koehn is due.');
  });

  it('PROVEN-TO-CATCH: a read that fails shows nothing of the last home, and says it could not read', async () => {
    await openKoehnMessages();
    H.recordFails = true;
    await switchTo(HOLLY);
    expect(container.textContent, "Koehn's message left on Holly Hill after a failed read").not.toContain('Sanitation for Koehn is due.');
    expect(container.textContent).toMatch(/could not be read just now/);
  });

  it('a message sent on a home is written to that home', async () => {
    await openKoehnMessages();
    await switchTo(HOLLY);
    const box = container.querySelector('textarea');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
    setter.set.call(box, 'Gutters next week.');
    await act(async () => {
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await settle(2);
    await tapText(/^Send$/i);
    expect(H.messages.find((m) => m.body === 'Gutters next week.')?.tenancy_id).toBe('t-holly');
    expect(container.textContent).toContain('Gutters next week.');
  });
});

describe('the rental-forms banner on a home says it is about every home', () => {
  const win = (extra = {}) => ({
    location: { pathname: '/properties/app/', search: '' },
    localStorage: { getItem: () => null },
    addEventListener: () => {},
    removeEventListener: () => {},
    __ptArrivals: {
      all: [
        { id: 'a', kind: 'application-new', waiting: true, who: 'Lanaya Jackson', place: '1508 Holly Hill Drive', at: '2026-12-29T23:58:00Z' },
        { id: 'b', kind: 'application-new', waiting: true, who: 'Someone Else', place: '709 Commercial St', at: '2026-12-28T15:00:00Z' },
      ],
    },
    ...extra,
  });
  const show = async (props) => {
    container = document.createElement('div');
    document.body.appendChild(container);
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(RentalsWaiting, props));
    });
    return container.textContent;
  };
  it('PROVEN-TO-CATCH: on a home, it opens "Every home:"', async () => {
    expect(await show({ win: win(), everyHome: true })).toMatch(/^Every home: 2 rental forms are waiting on you/);
  });
  it('and where it is not on a home, it reads as before', async () => {
    expect(await show({ win: win() })).toMatch(/^2 rental forms are waiting on you/);
  });
});
