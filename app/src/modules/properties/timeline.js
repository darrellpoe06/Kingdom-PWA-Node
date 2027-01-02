// =============================================================================
// timeline — the door's own chronology, across every tenancy it has held
// =============================================================================
// Darrell, 2026-08-27: "historical events to be chronological showing the latest
// documents and notes about each property and tenants when they leave and move
// in... pictures between each etc..."
//
// buildHistory() (model.js) reads ONE tenancy and is unchanged — it is what a
// tenant sees of their own term. This reads the DOOR, which outlives its
// tenants, and it is the management view.
//
// The shape Darrell described is chapters, not a flat list:
//
//     move-in -> the term -> move-out -> THE TURN -> the next move-in
//
// The turn is the part a flat feed loses, and it is the part that matters: the
// move-out condition photos, the work done between tenants, the move-in
// condition photos of whoever came next. Those pictures sit BETWEEN two
// tenancies and belong to neither, which is why property_photos lets a photo
// hang on the door with no tenancy at all (0153).
//
// Newest first, because Darrell asked for the latest first. Inside a chapter
// the events run newest first too, so opening a door shows where it stands now
// and reading downward walks backwards through how it got there.
// =============================================================================

/**
 * How far either side of a lease boundary a condition photo may sit and still
 * belong to the turn. Fourteen days covers the ordinary case — walk-through the
 * week before hand-back, the new tenant's walk-through the week before they
 * move — without reaching so far that it swallows a short tenancy whole.
 */
export const TURN_GRACE_DAYS = 14;
const TURN_GRACE_MS = TURN_GRACE_DAYS * 24 * 60 * 60 * 1000;

const ms = (value) => {
  if (!value) return null;
  const t = Date.parse(value);
  return Number.isFinite(t) ? t : null;
};

// A plain day ("2026-10-31") is that day everywhere: read as midnight in London it showed here as the day before (DR-2705).
const iso = (value) => {
  const t = ms(/^\d{4}-\d{2}-\d{2}$/.test(String(value ?? '')) ? `${value}T12:00:00Z` : value);
  return t === null ? null : new Date(t).toISOString();
};

/**
 * They left: somebody said so, or somebody else has lived there since. A lease that
 * ran out is a lease that ran out: they live there month to month (DR-2320).
 */
export function hasEnded(tenancy = {}, all = []) {
  const endedStatus = ['ended', 'moved-out', 'terminated', 'evicted'].includes(
    String(tenancy.status ?? '').toLowerCase(),
  );
  if (endedStatus) return true;
  const endMs = ms(tenancy.lease_end);
  if (endMs === null || endMs > Date.now() || !tenancy.rental_ref) return false;
  return (all || []).some((o) => o && o.id !== tenancy.id && o.rental_ref === tenancy.rental_ref && o.instance_id === tenancy.instance_id && ms(o.lease_start) !== null && ms(o.lease_start) >= endMs - TURN_GRACE_MS);
}

/** The home's own record, with nobody on it. */
export const isEmptyHome = (t = {}) =>
  t.status === 'pending' && !t.tenant_user_id && !['tenant_name', 'tenant_email', 'tenant_phone'].some((k) => String(t[k] ?? '').trim());

/** When a tenancy began, as well as the record can say: the lease, else the day somebody was first on it, else the day it was written. */
const began = (t) => ms(t.lease_start) ?? ms(t.tenant_from) ?? ms(t.created_at);

/** The human label for a tenancy chapter — never blank, never invented. */
export function tenancyLabel(tenancy = {}) {
  const name = String(tenancy.tenant_name ?? '').trim();
  if (name) return name;
  // The empty home's own record, kept so work and words have a place before anybody moves in (DR-0870). Not a household.
  if (isEmptyHome(tenancy)) return 'Nobody living here';
  // A subsidised door whose household is genuinely unnamed in the record (the
  // 1003 Koehn case) must not be labelled "Unknown" as though something were
  // lost — nothing was recorded to lose.
  return 'Household not named in the record';
}

/**
 * The move-in and move-out events for one tenancy. A tenancy with no lease_start
 * still yields a chapter — it is undated, which the reader must be able to say.
 */
export function transitionEvents(tenancy = {}, all = []) {
  const out = [];
  const who = tenancyLabel(tenancy);
  if (tenancy.lease_start) {
    out.push({
      kind: 'move-in',
      id: `move-in-${tenancy.id}`,
      at: iso(tenancy.lease_start),
      ms: ms(tenancy.lease_start),
      tenancyId: tenancy.id ?? null,
      summary: `${who} moved in`,
      who,
      raw: tenancy,
    });
  }
  if (hasEnded(tenancy, all) && tenancy.lease_end) {
    out.push({
      kind: 'move-out',
      id: `move-out-${tenancy.id}`,
      at: iso(tenancy.lease_end),
      ms: ms(tenancy.lease_end),
      tenancyId: tenancy.id ?? null,
      summary: `${who} moved out`,
      who,
      raw: tenancy,
    });
  }
  return out;
}

/** A photo becomes an event at the moment it was taken, or filed if unknown. */
export function photoEvents(photos = []) {
  return photos.map((p, i) => {
    const when = p.taken_at || p.uploaded_at || null;
    return {
      kind: 'photo',
      id: p.id || `photo-${i}`,
      at: iso(when),
      ms: ms(when),
      tenancyId: p.tenancy_id ?? null,
      photoKind: p.kind ?? '',
      // Unknown timing must read as unknown, never as the moment we noticed it.
      datedByUpload: !p.taken_at && Boolean(p.uploaded_at),
      summary: p.caption || p.kind || 'Photo',
      who: p.author_label || '',
      raw: p,
    };
  });
}

/** A generated or filed document becomes an event when it was issued. */
export function documentEvents(docs = []) {
  return docs.map((d, i) => {
    const when = d.issued_at || d.created_at || null;
    return {
      kind: 'document',
      id: d.id || `doc-${i}`,
      at: iso(when),
      ms: ms(when),
      tenancyId: d.tenancy_id ?? null,
      summary: d.title || d.document_id || 'Document',
      who: d.author_label || '',
      raw: d,
    };
  });
}

const newestFirstCmp = (a, b) => {
  const au = a.ms === null;
  const bu = b.ms === null;
  if (au !== bu) return au ? 1 : -1; // undated sinks, never floats to "latest"
  if (au && bu) return String(a.id).localeCompare(String(b.id));
  return (b.ms - a.ms) || String(a.id).localeCompare(String(b.id));
};

/**
 * Every event at a door, newest first, across all its tenancies.
 * `events` is whatever buildHistory produced per tenancy, already carrying
 * `tenancyId`; the rest are read here.
 */
export function doorEvents({ tenancies = [], events = [], photos = [], docs = [] } = {}) {
  const all = [
    ...tenancies.flatMap((t) => transitionEvents(t, tenancies)),
    ...events.map((e) => ({ ...e, ms: Number.isFinite(e.ms) ? e.ms : ms(e.at) })),
    ...photoEvents(photos),
    ...documentEvents(docs),
  ];
  return all.sort(newestFirstCmp);
}

/**
 * The door's history as chapters: each tenancy newest-first, with the TURN
 * between one tenancy ending and the next beginning carrying whatever belongs
 * to neither — the condition photos, the work done in the gap.
 */
export function buildPropertyTimeline({ tenancies = [], events = [], photos = [], docs = [] } = {}) {
  const stream = doorEvents({ tenancies, events, photos, docs });

  // Tenancies newest-first by start, so chapter order matches the stream.
  const chapters = [...tenancies].sort((a, b) => {
    const am = began(a);
    const bm = began(b);
    if (am === null && bm === null) return String(a.id).localeCompare(String(b.id));
    if (am === null) return 1;
    if (bm === null) return -1;
    return bm - am;
  });

  const byTenancy = new Map(chapters.map((t) => [t.id, []]));
  const unanchored = [];
  for (const e of stream) {
    // On this tenancy, and from the day the home was theirs (0306). What was written on the record before them is the home's (DR-2705).
    const t = e.tenancyId ? chapters.find((c) => c.id === e.tenancyId) : null;
    const from = t && !isEmptyHome(t) && e.kind !== 'move-in' && e.kind !== 'photo' ? ms(t.tenant_from) : null;
    if (t && (from === null || e.ms === null || !Number.isFinite(e.ms) || e.ms >= from)) byTenancy.get(t.id).push(e);
    else unanchored.push(e);
  }
  const taken = new Set();

  const out = [];
  for (let i = 0; i < chapters.length; i += 1) {
    const t = chapters[i];
    const next = chapters[i + 1]; // the PREVIOUS tenancy in time (newest-first)

    // The turn sits between this tenancy's start and the previous one's end.
    // An event with no tenancy of its own falls in the gap it happened in.
    const startMs = began(t);
    const priorEndMs = next ? ms(next.lease_end) : null;
    // The window is the gap, WIDENED BY A GRACE PERIOD at both ends. A move-out
    // condition set is shot in the days BEFORE the lease ends and a move-in set
    // in the days before the new one starts — an exact-boundary window would
    // exclude precisely the photographs the turn exists to hold. Only events no
    // tenancy claimed are placed this way, so widening can never take an event
    // out of a household's own chapter.
    const lo = priorEndMs === null ? null : priorEndMs - TURN_GRACE_MS;
    const hi = startMs === null ? null : startMs + TURN_GRACE_MS;
    const inTurn = unanchored.filter((e) => {
      if (e.ms === null || taken.has(e)) return false;
      if (hi !== null && e.ms > hi) return false;
      if (lo !== null && e.ms < lo) return false;
      return true;
    });
    // Written on the home itself while they lived there: it is in their time, so it is under their name (DR-2705).
    const leftMs = hasEnded(t, tenancies) ? ms(t.lease_end) : Infinity;
    const during =
      hi === null || leftMs === null ? [] : unanchored.filter((e) => Number.isFinite(e.ms) && !taken.has(e) && e.ms > hi && e.ms <= leftMs + TURN_GRACE_MS);
    for (const e of [...inTurn, ...during]) taken.add(e);

    out.push({
      type: 'tenancy',
      tenancyId: t.id,
      label: tenancyLabel(t),
      movedIn: iso(t.lease_start),
      movedOut: hasEnded(t, tenancies) ? iso(t.lease_end) : null,
      current: !hasEnded(t, tenancies),
      undated: ms(t.lease_start) === null,
      empty: isEmptyHome(t),
      events: [...(byTenancy.get(t.id) ?? []), ...during].sort(newestFirstCmp),
    });

    if (inTurn.length > 0) {
      out.push({
        type: 'turn',
        after: next ? tenancyLabel(next) : null,
        before: tenancyLabel(t),
        from: priorEndMs === null ? null : iso(next.lease_end),
        to: startMs === null ? null : iso(t.lease_start) ?? new Date(startMs).toISOString(),
        events: inTurn.sort(newestFirstCmp),
        photos: inTurn.filter((e) => e.kind === 'photo').length,
      });
    }
  }

  // Anything that landed in no chapter and no turn is still shown — dropping an
  // event silently would make the timeline lie about being complete.
  const placed = new Set(out.flatMap((c) => c.events)); // the thing itself: a job and its closing share an id
  const orphans = stream.filter((e) => !placed.has(e));
  if (orphans.length > 0) {
    out.push({
      type: 'unplaced',
      reason: 'these belong to the door but fall outside every tenancy and turn',
      events: orphans,
    });
  }
  return out;
}

/**
 * The pictures that bracket a turn, which is the pair a deposit argument turns
 * on: what the leaving household left, and what the arriving one walked into.
 */
export function turnPhotos(chapter = {}) {
  const photos = (chapter.events ?? []).filter((e) => e.kind === 'photo');
  return {
    movedOut: photos.filter((p) => p.photoKind === 'move-out-condition'),
    turn: photos.filter((p) => p.photoKind === 'turn'),
    movedIn: photos.filter((p) => p.photoKind === 'move-in-condition'),
    complete:
      photos.some((p) => p.photoKind === 'move-out-condition') &&
      photos.some((p) => p.photoKind === 'move-in-condition'),
  };
}

/** The latest documents and notes at a door — what Darrell opens the page to see. */
export function latestAtDoor(stream = [], { limit = 5 } = {}) {
  const pick = (kinds) => stream.filter((e) => kinds.includes(e.kind)).slice(0, limit);
  return {
    documents: pick(['document', 'job-doc', 'notice']),
    notes: pick(['note', 'property-note', 'message']),
    photos: pick(['photo']),
    transitions: pick(['move-in', 'move-out']),
  };
}
