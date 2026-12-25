// =============================================================================
// newest-first — the latest message is the first one read (DR-2376)
// =============================================================================
// Darrell, 2026-12-25, on a door's Messages: "Obviously the most recent messages
// etc should be in chronological order from latest... Who reads text from old to
// new... makes users have to scroll!!!!!" Every message list in our apps is drawn
// through this, with the box to write in above it. The stored order never changes.
// =============================================================================

const FIELDS = ['sent_at', 'created_at', 'createdAt', 'atIso', 'at'];
const ms = (v) => {
  if (typeof v === 'number') return v;
  const t = v ? Date.parse(v) : NaN;
  return Number.isNaN(t) ? null : t;
};
const timeOf = (row) => {
  for (const f of FIELDS) {
    const t = row ? ms(row[f]) : null;
    if (t !== null) return t;
  }
  return null;
};

/** A new list, latest first. Two at the same moment: the later in the list first. No date: last. */
export function newestFirst(rows) {
  return (Array.isArray(rows) ? rows : [])
    .map((row, i) => ({ row, i, t: timeOf(row) }))
    .sort((a, b) => {
      if ((a.t === null) !== (b.t === null)) return a.t === null ? 1 : -1;
      return (b.t || 0) - (a.t || 0) || b.i - a.i;
    })
    .map((x) => x.row);
}

/** A question and its answers stay together in the order they were said; the latest question is first. */
export function latestTurnFirst(messages) {
  const turns = [];
  for (const m of Array.isArray(messages) ? messages : []) {
    if (!turns.length || (m && m.role === 'user')) turns.push([]);
    turns[turns.length - 1].push(m);
  }
  return turns.reverse().flat();
}
