// DR-2647 — "We have more than 45 courses." Every library is counted from itself, and the front page says all of them.
import { describe, expect, it } from 'vitest';
import { libraryCounts } from '../../../scripts/library-counts.mjs';
import { libraryWords } from '../components/PublicWelcome.jsx';
import { learnInventory } from '../lib/learn-presentation/integrity.js';
import INDEX from '../lib/learn-discover-index.json';
import { TRAINING_LIBRARY } from '../lib/tlc-training-library.js';
import { COURSES } from '../modules/academy/catalog.js';
import { CHAPTERS } from '../modules/academy/chapters.js';
import { STORYBOOKS } from '../lib/kids/storybooks.js';
import { ALL_LIBRARIES } from '../lib/learn-shelf.js';

describe('every library', () => {
  const all = libraryCounts();
  it('is counted from what it holds', () => {
    // The same courses the search finds: on 2027-01-01 the front page said 45 and the search held 51.
    expect(all.learn).toEqual({ courses: INDEX.courses.length, lessons: INDEX.lessons.length });
    expect(all.learn.courses).toBe(learnInventory().length);
    expect(all.tlc.courses).toBeGreaterThanOrEqual(TRAINING_LIBRARY.length);
    expect(all.tlc.lessons).toBeGreaterThan(all.tlc.courses);
    expect(all.academy).toEqual({ courses: COURSES.length, lessons: CHAPTERS.length });
    expect(all.kids.books).toBe(STORYBOOKS.length);
  });
  it('what the built app carries is what the libraries hold now', () => {
    expect(ALL_LIBRARIES).toEqual(all);
  });
  it('the words name here and everywhere, add up, and leave out what there is none of', () => {
    const w = libraryWords(
      { courses: 45, lessons: 1213 },
      { tlc: { courses: 33, lessons: 100 }, academy: { courses: 5, lessons: 26 }, kids: { books: 1, shows: 0 } }
    );
    expect(w.here).toBe('45 courses · 1,213 lessons · 1 children’s storybook');
    expect(w.more).toEqual(['TLC Therapy: 33 courses · 100 lessons', 'Poe Properties Academy: 5 courses · 26 chapters']);
    expect(w.courses).toBe(83);
    expect(libraryWords({ courses: 45, lessons: 9 }, null)).toEqual({ here: '45 courses · 9 lessons', more: [], courses: 0 });
  });
});
