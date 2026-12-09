// Every lesson the Learning Zone shows opens ITS OWN lesson (Darrell 2026-12-01: "When I click one of the lessons it
// doesn't go to the lesson!!!!!" ... "Verify all lessons go to their respective lessons!!!!!!!!!!").
//
// A tap on a discovery card posts (courseKey, lessonId) through learn-open.js; Learn answers it by finding that lesson in
// its catalog under that course, then the new look's opener opens it when the lesson has its own words. This pins both
// lookups for EVERY lesson in the shipped discovery index, so no card can point at a lesson the catalog cannot open.
import { describe, it, expect } from 'vitest';
import RAW_INDEX from '../lib/learn-discover-index.json';
import { restoreDiscoverIndex } from '../lib/learn-discover-search.js';
import { learnInventory } from '../lib/learn-presentation/integrity.js';
import { textFor } from '../components/learn-studio/LessonExperience.jsx';

// The file stores one lesson per line, hash-ordered, without totals (DR-1825); read it as the page does.
const INDEX = restoreDiscoverIndex(RAW_INDEX);

const inventory = learnInventory();
// The index names a lesson's course by its place in INDEX.courses.
const keyOf = (L) => (INDEX.courses[L.c] || {}).k;
const byCourse = new Map(inventory.map((c) => [c.key, new Map((c.lessons || []).filter(Boolean).map((m) => [m.id, m]))]));

describe('every lesson in the Learning Zone opens its own lesson', () => {
  it('covers the whole index', () => {
    expect(INDEX.lessons.length).toBe(INDEX.counts.lessons);
    expect(INDEX.lessons.length).toBeGreaterThan(1000);
  });

  it('finds each lesson under the course its card names', () => {
    const lost = INDEX.lessons.filter((L) => !(byCourse.get(keyOf(L)) && byCourse.get(keyOf(L)).has(L.i))).map((L) => `${keyOf(L)} / ${L.i}`);
    expect(lost).toEqual([]);
  });

  it('gives each lesson its own words, so the new look opens it (never a fall back to Learn home)', () => {
    const empty = INDEX.lessons
      .filter((L) => {
        const m = byCourse.get(keyOf(L)) && byCourse.get(keyOf(L)).get(L.i);
        return !m || !textFor(m, 'adult').trim();
      })
      .map((L) => `${keyOf(L)} / ${L.i}`);
    expect(empty).toEqual([]);
  });
});
