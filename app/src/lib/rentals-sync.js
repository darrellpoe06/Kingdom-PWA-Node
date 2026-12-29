// =============================================================================
// rentals-sync — cross-device sync for the LIVE rentals table
// =============================================================================
// LIVE-SHAPE NOTE (2026-06-10, discovered during the signed-in migration
// session): the cloud rentals table is the v1.2-numeric-sync shape evolved
// (instance_id, slug, entity_slug, address, unit, monthly_rent,
// mortgage_payment, reserves, status, notes, tenant_name) — the v2.2
// rentals CREATE never applied (the v1.2 table already existed, so
// IF NOT EXISTS no-opped). The repo's schema files are NOT the applied
// state; this wrapper maps to the columns verified live via catalog
// queries, plus the twelve added by schema-v2.13-family-data-sync.sql
// (applied 2026-06-10): display_name, city, state, zip, property_type,
// purchase_date, purchase_price, current_market_value, mortgage_balance,
// mortgage_rate, mortgage_escrow, rent_actual.
//
// What this buys vs the old plan: slug and entity_slug are NATIVE columns
// (no links jsonb ride-along), status/property_type have NO CHECKs (the
// app's real vocab stores as-is), and the FULL numeric picture syncs —
// rent, actual collected, tenant name, and the whole mortgage object
// (balance, rate, P&I via mortgage_payment, escrow) — so Christina's
// device computes the same snowball math as Darrell's.
//
// Still device-local (no columns): rooms, equipment, maintenanceLog,
// conversationLog, lat/lon, market/lease/tenant sub-objects. Because of
// that, the monolith merges remote rows INTO the local shape
// (mergeRemoteRentals below) instead of replacing the list wholesale.
import { createTableSync, getDoorsInstanceId } from './table-sync.js';
import supabase from './supabase.js';
import { leasesToCheck, syncLeaseForRental, syncAllLeases } from './lease-sync.js';
import { CHANNEL_RE } from './nas-photos.js';

// The UI vocab (Rentals.jsx selects). The live table has no CHECKs; these
// passthrough-with-fallback helpers exist so garbage never syncs and the
// monolith's patch mapping has one place to normalize.
const PROPERTY_TYPES = new Set([
  'single-family', 'duplex', 'multi-family', 'condo', 'townhouse',
  'commercial', 'land', 'primary-home', 'secondary-home', 'vacation', 'other',
]);

export function toRemotePropertyType(t) {
  return PROPERTY_TYPES.has(t) ? t : 'single-family';
}

// What a door rents (0160). The database CHECK allows these three or NULL;
// this set keeps anything else from being sent in the first place.
const RENTABLE_LEVELS = new Set(['unit', 'room', 'bed']);

const LOCAL_STATUSES = new Set([
  'paying', 'late', 'vacant', 'rehab', 'for-sale', 'sold',
  'owner-occupied', 'seasonal', 'unrented',
]);

// Legacy occupancy vocab (in case any tool ever wrote v2.2-style values).
const LEGACY_REMOTE_TO_LOCAL_STATUS = {
  occupied: 'paying',
  listed: 'for-sale',
  'off-market': 'unrented',
};

export function toRemoteStatus(s) {
  return LOCAL_STATUSES.has(s) || LEGACY_REMOTE_TO_LOCAL_STATUS[s] ? s : 'paying';
}

export function fromRemoteStatus(s) {
  if (LOCAL_STATUSES.has(s)) return s;
  return LEGACY_REMOTE_TO_LOCAL_STATUS[s] || 'paying';
}

/** A Real Estate record as a cloud rentals row (exported for its tests, DR-0999). */
export function rentalToRow(item, { tenantId, userId }) {
    return {
      instance_id:          tenantId,
      created_by:           userId,
      slug:                 item.id,
      entity_slug:          item.entityId || null,
      display_name:         item.name || item.address || '',
      address:              item.address || item.name || '',
      city:                 item.city || null,
      state:                item.state || null,
      zip:                  item.zip || null,
      tenant_name:          item.tenantName || null,
      property_type:        toRemotePropertyType(item.propertyType),
      status:               toRemoteStatus(item.status),
      monthly_rent:         Number(item.rent) || 0,
      rent_actual:          Number(item.actual) || 0,
      purchase_date:        item.purchaseDate || null,
      purchase_price:       Number(item.purchasePrice) || 0,
      current_market_value: Number(item.estimatedValue) || 0,
      mortgage_balance:     Number(item.mortgage?.balance) || 0,
      mortgage_rate:        Number(item.mortgage?.rate) || 0,
      mortgage_payment:     Number(item.mortgage?.monthlyPI) || 0,
      mortgage_escrow:      Number(item.mortgage?.escrow) || 0,
      notes:                item.notes ?? null,
      // THE STRUCTURE SYNCS NOW (0160). `unit` has existed on this table the
      // whole time and toRow never wrote it; `building` and the room/level were
      // device-local with no columns at all. So a multi-unit building looked
      // like unrelated doors on a second device, and Apt 4's two beds lost every
      // trace of being beds that share a room. Measured 2026-08-28.
      unit:                 item.unitLabel || null,
      building_label:       item.building || null,
      room_label:           item.roomLabel || null,
      // NULL, never a guess. An unset level means nobody has said yet, and the
      // app infers from the label; writing 'unit' here would turn that honest
      // silence into a claim about twelve doors (DR-0076 §8).
      rentable_level:       RENTABLE_LEVELS.has(item.rentableLevel) ? item.rentableLevel : null,
      // THE ARCHIVE ON THE RECORD (0284, DR-0999). Written only when the door
      // names one: the column lands by db-migrate beside the deploy, and a
      // row carrying a column the database does not yet have would fail every
      // upload for the minutes between.
      ...(CHANNEL_RE.test(String(item.photoChannel || '')) ? { photo_channel: item.photoChannel } : {}),
    };
}

/** A cloud rentals row as a Real Estate record. */
export function rentalFromRow(row) {
    return {
      id:             row.slug || `r-remote-${row.id}`,
      remoteUuid:     row.id,
      entityId:       row.entity_slug || 'e-poeprops',
      name:           row.display_name || row.address,
      address:        row.address,
      city:           row.city ?? '',
      state:          row.state ?? '',
      zip:            row.zip ?? '',
      tenantName:     row.tenant_name ?? '',
      propertyType:   PROPERTY_TYPES.has(row.property_type) ? row.property_type : 'single-family',
      status:         fromRemoteStatus(row.status),
      // Read only: advertising is set on the Doors board. An advertised home is an empty one (DR-2273).
      listedAt:       row.listed_at || null,
      rent:           Number(row.monthly_rent) || 0,
      actual:         Number(row.rent_actual) || 0,
      purchasePrice:  Number(row.purchase_price) || 0,
      purchaseDate:   row.purchase_date || '',
      estimatedValue: Number(row.current_market_value) || 0,
      mortgage: {
        balance:   Number(row.mortgage_balance) || 0,
        rate:      Number(row.mortgage_rate) || 0,
        monthlyPI: Number(row.mortgage_payment) || 0,
        escrow:    Number(row.mortgage_escrow) || 0,
        estimated: false,
      },
      notes:          row.notes ?? '',
      unitLabel:      row.unit ?? '',
      building:       row.building_label ?? '',
      roomLabel:      row.room_label ?? '',
      rentableLevel:  RENTABLE_LEVELS.has(row.rentable_level) ? row.rentable_level : '',
      photoChannel:   row.photo_channel ?? '',
      updatedAt:      row.updated_at,
      createdAt:      row.created_at,
    };
}

export const rentalsSync = createTableSync({
  localKey: 'rentals',
  remoteTable: 'rentals',
  // The doors live in the landlord instance since 0207 (DR-0365); reading them
  // through the family instance showed 13 real doors as none (DR-0743).
  instanceId: getDoorsInstanceId,
  // The live table's UNIQUE (instance_id, slug) index (partial: WHERE slug IS
  // NOT NULL). Lets upsert() heal an edit to a door whose local row never linked
  // to the cloud — resolve by slug and UPDATE, instead of silently skipping.
  conflictKey: 'instance_id,slug',

  toRow: rentalToRow,
  fromRow: rentalFromRow,

  idOf(item) {
    return item.id; // the local slug; the DB's (instance_id, slug) unique index enforces dedup
  },
});

// Fields where the remote column is the source of truth across devices.
const SYNCED_FIELDS = [
  'name', 'address', 'notes', 'purchasePrice', 'purchaseDate',
  'estimatedValue', 'status', 'propertyType', 'rent', 'actual',
  'tenantName', 'entityId',
];

// Money fields where 0 means "not entered", NEVER a deliberate $0 — every
// "X of N entered" / missing* rollup keys off `> 0`, so the app has no concept
// of a real $0 rent here. For these a blank remote never erases a real local
// value EVEN WHEN THE REMOTE ROW IS NEWER: a fresher cloud row carrying 0 is a
// fresh insert, a structure-only write, or an instance quirk — not a landlord
// zeroing the rent. Losing a typed figure is unrecoverable; keeping a stale
// real value is not ("a false drop costs the record itself"). This closes the
// "it keeps updating to zero" data loss: measured 2026-10-28 the cloud held 0
// on every door but one, and a newer-remote overlay was wiping values typed on
// the device. Non-money fields keep the recency rule (a newer remote blank is a
// real clear, e.g. a tenant name removed on another device). DR-2177.
const MONEY_SYNCED_FIELDS = new Set(['rent', 'actual']);

// Structure fields (0160): they overlay from remote like the rest, EXCEPT that
// a blank remote value never erases a local one — the twelve doors that predate
// these columns hold their labels locally and must not be flattened by a row
// that simply has not been written yet. Same discipline as FILL_FIELDS.
const STRUCTURE_FIELDS = ['unitLabel', 'building', 'roomLabel', 'rentableLevel'];

// Location fields fill in from remote but a blank remote value never
// erases locally-typed detail.
const FILL_FIELDS = ['city', 'state', 'zip', 'photoChannel'];

// A value that carries no information — treated as "unset" so it can never
// ERASE a real local value during a merge. Numeric 0 counts as blank for this
// guard (a stale remote rent of 0 must not overwrite a local $1,150).
function isBlankValue(v) {
  return v === '' || v === null || v === undefined || v === 0 || v === '0' || v === '0.00';
}

// Compare two ISO timestamps: 1 = a newer, -1 = b newer, 0 = equal OR unknown
// (either missing). ISO-8601 strings sort chronologically, so a lexical compare
// is a time compare. Unknown collapses to 0 so the blank-guard decides instead.
function cmpUpdatedAt(a, b) {
  if (!a || !b) return 0;
  return a > b ? 1 : a < b ? -1 : 0;
}

// Merge remote rows into the local list, preserving device-local detail:
//   - local item matched remotely (by slug or remoteUuid) → overlay the
//     synced columns + the full mortgage object; keep rooms, equipment,
//     logs, market/lease sub-objects, lat/lon.
//   - local item never uploaded (no remoteUuid, no match) → keep it;
//     initialSync / addRental will push it.
//   - local item with a remoteUuid whose row is gone → deleted on another
//     device → drop it, but ONLY when dropping it cannot destroy anything.
//
//     THE LOSS THIS NOW PREVENTS (2026-09-14). Christina's rental doors and
//     tenant information went missing on her MacBook, which had a broken
//     login. Asked of the database the app reads, with statistics never reset:
//     rentals held 13 rows with 0 ever deleted, and rental_tenancies,
//     tenancy_household, tenancy_notes, rent_records and property_rooms each
//     held 0 rows with 0 EVER INSERTED. Nothing was deleted anywhere; the
//     tenant fields had never reached a database at all, because — as the
//     header of this file says — rooms, equipment, maintenanceLog,
//     conversationLog, lat/lon and the market/lease/tenant sub-objects have no
//     cloud columns. For those fields the device IS the database.
//
//     The old guard covered ONE case: a read returning ZERO rows. A read
//     returning SOME rows but not hers — an instance mismatch, a partial RLS
//     visibility hiccup, a half-applied membership after the sovereign repoint
//     — walked straight into the drop branch and deleted those doors locally,
//     along with the only copy of every field above. Silently, with nothing in
//     any database to restore from.
//
//     So absence is no longer treated as proof of deletion when the cost of
//     being wrong is unrecoverable:
//
//       · a door carrying local-only detail is KEPT and marked
//         `remoteMissing`, never dropped. A stale row is a nuisance a person
//         can delete in one tap; a destroyed room list, lease and tenant
//         record cannot be recovered by anyone. The asymmetry decides it.
//       · a read missing MOST of the synced local doors aborts the merge
//         unchanged — the 0-row guard generalized, because 1 row back out of
//         13 is the same failure as 0 rows back, and the old test for it
//         passed only at exactly zero.
//       · a plain door with nothing local-only still drops, so a genuine
//         deletion on another device still propagates.
//
//     (LESSONS-LEARNED 2026-06-11: "treat 0-rows-returned as failure, not
//     success" — this is that lesson applied to a partial read as well.)
//   - remote row with no local match → new from another device → adopt the
//     fromRow shape as-is.
// A door whose only copy of something lives on this device. These fields have
// no cloud columns (see the file header), so dropping such a door destroys
// them outright. Kept deliberately broad: a field that MIGHT be local-only
// counts, because a false "keep" costs a stale row and a false "drop" costs
// the record itself.
export function hasLocalOnlyDetail(rental) {
  if (!rental || typeof rental !== 'object') return false;
  for (const key of ['rooms', 'equipment', 'maintenanceLog', 'conversationLog', 'photos']) {
    if (Array.isArray(rental[key]) && rental[key].length > 0) return true;
  }
  for (const key of ['lease', 'tenant', 'market']) {
    const v = rental[key];
    if (v && typeof v === 'object' && Object.keys(v).length > 0) return true;
  }
  // Typed coordinates exist nowhere else either.
  if (Number.isFinite(rental.lat) && Number.isFinite(rental.lon)) return true;
  return false;
}

// How many synced doors may vanish from one read before the READ, not the
// data, is what is in doubt. A person deletes doors one at a time on another
// device; a membership or visibility failure takes out everything it touches at
// once. So two shapes are treated as a failed read:
//
//   · NONE of this device's synced doors came back. This is the old 0-row
//     guard generalized from "the read was empty" to "none of mine are in it",
//     which is the shape an instance mismatch actually produces -- the read is
//     not empty, it just contains somebody else's rows, or none of hers.
//   · THREE OR MORE vanished at once. Below that a real multi-door cleanup is
//     plausible; at three the balance tips to a failure, and the cost of being
//     wrong is unrecoverable.
const MISSING_READ_BURST = 3;

// readLooksBroken(localItems, remoteItems) — true when a read is missing so
// much of what this device has already synced that treating the absences as
// deletions is more likely to destroy data than to reflect one. Exported so
// the decision is testable on its own rather than only through the merge.
export function readLooksBroken(localItems = [], remoteItems = []) {
  const synced = (localItems || []).filter((l) => l && l.remoteUuid);
  if (synced.length === 0) return false;
  const present = new Set();
  for (const r of remoteItems || []) {
    if (r && r.remoteUuid) present.add(r.remoteUuid);
    if (r && r.id) present.add(r.id);
  }
  const missing = synced.filter((l) => !present.has(l.remoteUuid) && !present.has(l.id)).length;
  if (missing === 0) return false;
  return missing === synced.length || missing >= MISSING_READ_BURST;
}

export function mergeRemoteRentals(localItems = [], remoteItems = []) {
  // The 0-row case, and every partial read bad enough to be the same failure.
  if (readLooksBroken(localItems, remoteItems)) {
    return localItems;
  }
  const remoteById = new Map();
  const remoteByUuid = new Map();
  for (const r of remoteItems) {
    remoteById.set(r.id, r);
    remoteByUuid.set(r.remoteUuid, r);
  }
  const claimed = new Set();
  const merged = [];
  for (const local of localItems) {
    const remote = remoteById.get(local.id)
      || (local.remoteUuid ? remoteByUuid.get(local.remoteUuid) : null);
    if (remote) {
      claimed.add(remote.remoteUuid);
      // RECENCY-AWARE OVERLAY (DR-0394). The old code overwrote every synced
      // field with the remote value unconditionally AND discarded the local
      // updatedAt — so a STALE cloud row (blank rent, no notes, from weeks ago)
      // silently erased a fresher local edit the moment a device pulled. That is
      // how a family member's rent/notes/fix-ups were wiped (Christina 2026-09;
      // the cloud was frozen while her device held the real values). A local
      // edit stamps updatedAt=now (see updateRental), so we can tell who is
      // newer: a fresher LOCAL edit is never clobbered by an older remote, and
      // even at equal/unknown age a BLANK remote never erases a real local value.
      const cmp = cmpUpdatedAt(local.updatedAt, remote.updatedAt);
      const localNewer = cmp > 0;
      const next = { ...local, remoteUuid: remote.remoteUuid };
      next.updatedAt = localNewer ? local.updatedAt : remote.updatedAt;
      for (const f of SYNCED_FIELDS) {
        if (localNewer) continue;                                        // fresher local edit wins
        // A blank remote never erases a real local value. For MONEY fields this
        // holds at any age (0 = "not entered", never a real $0 — DR-2177); for
        // the rest only at equal/unknown age, where a genuinely newer remote
        // blank is still a real clear (e.g. a tenant name removed elsewhere).
        if (isBlankValue(remote[f]) && !isBlankValue(local[f]) && (cmp === 0 || MONEY_SYNCED_FIELDS.has(f))) continue;
        next[f] = remote[f];                                             // remote is newer, or has a real value to apply
      }
      for (const f of FILL_FIELDS) if (remote[f]) next[f] = remote[f];
      for (const f of STRUCTURE_FIELDS) if (remote[f]) next[f] = remote[f];
      // The whole mortgage object syncs now (v2.13 added rate / P&I / escrow
      // columns). A fresher local edit keeps its own mortgage object; otherwise
      // we overlay per sub-field so a blank remote money value (balance / rate /
      // P&I / escrow — all 0 = "not entered") NEVER erases a real local one,
      // even from a newer cloud row. Same 0-is-unentered rule as the money
      // fields above; the local 'estimated' flag is always preserved. DR-2177.
      if (localNewer && local.mortgage) {
        next.mortgage = local.mortgage;
      } else if (local.mortgage || remote.mortgage) {
        const lm = local.mortgage || {};
        const rm = remote.mortgage || {};
        const keep = (lv, rv) => (isBlankValue(rv) && !isBlankValue(lv) ? lv : (rv !== undefined ? rv : lv));
        next.mortgage = {
          ...rm,
          balance:   keep(lm.balance, rm.balance),
          rate:      keep(lm.rate, rm.rate),
          monthlyPI: keep(lm.monthlyPI, rm.monthlyPI),
          escrow:    keep(lm.escrow, rm.escrow),
          estimated: lm.estimated !== undefined ? lm.estimated : rm.estimated,
        };
      }
      merged.push(next);
    } else if (!local.remoteUuid) {
      merged.push(local);
    } else if (hasLocalOnlyDetail(local)) {
      // Absent from the read, but this device holds the only copy of part of
      // it. Kept, and marked so a surface can say so honestly rather than
      // implying it is synced.
      merged.push({ ...local, remoteMissing: true });
    }
  }
  for (const r of remoteItems) {
    if (!claimed.has(r.remoteUuid)) merged.push(r);
  }
  return merged;
}

// -----------------------------------------------------------------------------
// LEASE SYNC RIDES THE DOOR SYNC (Darrell 2026-07-27: "Start the lease sync
// build now" — per-door paid-vs-due step a). The monolith's call sites stay
// untouched (budget-frozen shell): upload() and initialSync() are decorated
// HERE so a door that reaches the cloud carries its complete lease sub-object
// with it (lease-sync.js: renter find-or-create + active-lease upsert,
// idempotent, honest skips). Fire-and-forget — lease sync can never break the
// door sync it rides on.
// -----------------------------------------------------------------------------
async function leaseIds() {
  try {
    const [tenantId, u] = await Promise.all([getDoorsInstanceId(), supabase.auth.getUser()]);
    return { tenantId, userId: u && u.data && u.data.user ? u.data.user.id : null };
  } catch { return { tenantId: null, userId: null }; }
}

const baseUpload = rentalsSync.upload.bind(rentalsSync);
rentalsSync.upload = async (item) => {
  const res = await baseUpload(item);
  try {
    const ids = await leaseIds();
    const withUuid = res && res.remoteId ? { ...item, remoteUuid: res.remoteId } : item;
    if (ids.tenantId && ids.userId) syncLeaseForRental(supabase, withUuid, ids);
  } catch { /* lease sync never blocks the door upload */ }
  return res;
};

const baseInitialSync = rentalsSync.initialSync.bind(rentalsSync);
rentalsSync.initialSync = async (localItems) => {
  const result = await baseInitialSync(localItems);
  try {
    const due = leasesToCheck(result?.merged, localItems);
    const ids = due.length ? await leaseIds() : {};
    if (ids.tenantId && ids.userId) syncAllLeases(supabase, due, { ...ids, addOnly: true });
  } catch { /* boot lease sweep is best-effort; next boot retries */ }
  return result;
};
