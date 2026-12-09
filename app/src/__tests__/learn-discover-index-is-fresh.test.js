// DR-1729: the Learning Zone's index names every lesson the catalog mounts.
// MEASURED 2026-11-30: the index held 338 Living Lessons while the catalog held 345, so the discovery
// page said "338 lessons" beside a list that said 345, the seven newest lessons could not be found by
// search, and a test on main failed for every pull request after L347 joined the Relationships shelf.
// Nothing checked the index against the catalog. This does: add a lesson, and the build fails until
//   cd app && npx vite-node ../scripts/derive-learn-discover-index.mjs
// is run and its output committed.
import { describe, it, expect } from 'vitest';
import RAW_INDEX from '../lib/learn-discover-index.json';
import { restoreDiscoverIndex } from '../lib/learn-discover-search.js';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

// The file stores one lesson per line, hash-ordered, without totals (DR-1825); read it as the page does.
const INDEX = restoreDiscoverIndex(RAW_INDEX);

describe('the discovery index is the catalog, not an old copy of it', () => {
  it('holds exactly the lessons the catalog mounts', () => {
    const mounted = learnInventory().flatMap((c) => (c.lessons || []).map((l) => l && l.id).filter(Boolean));
    const indexed = new Set((INDEX.lessons || []).map((l) => l.id || l.i));
    const missing = mounted.filter((id) => !indexed.has(id));
    expect(missing, 'lessons the index does not know; run derive-learn-discover-index.mjs').toEqual([]);
    expect(INDEX.counts.lessons).toBe(mounted.length);
  });
});
