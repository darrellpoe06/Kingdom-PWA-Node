// @vitest-environment node
// =============================================================================
// one person, one record (DR-1719)
// =============================================================================
// Darrell, 2026-12-01, with the Record area open on his own account:
// "Records?!!!!!!! Fix it...." Two screenshots of ONE screen showed his record
// twice, disagreeing with itself:
//
//   YOUR RECORD (the strip)        THE RECORD OF Darrell (the panel)
//   204 of 1040 lessons read       Lessons read 222
//   115 exams passed of 115 taken  Exams taken 134, passed 134
//   5 of 5 versions                3 of 5 -- 2 still to read
//
// THE CAUSE: two filters for one fact. record-headline.js keeps only rows the
// mounted catalog still carries ("a lesson the catalog does not carry is not
// counted", its own line 19-20); learner-records.js counted every row. A figure
// shown as "of 1040" must be counted over those 1040 or the percentage lies.
//
// So the panel now counts over the catalog too, and the reads on lessons the
// catalog has dropped are NAMED (offCatalogRead) rather than quietly removed --
// the reader did read them.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { aggregateLearnerRecords } from '../lib/learner-records.js';
import { recordHeadline } from '../lib/record-headline.js';

const ME = 'u-1';
const row = (lessonId, extra = {}) => ({
  userId: ME,
  lessonId,
  courseKey: 'c1',
  completedAt: '2026-11-30T00:00:00.000Z',
  quizPct: 100,
  quizPassed: true,
  quizAttempts: 1,
  quizAt: '2026-11-30T00:00:00.000Z',
  versionsRead: ['adult'],
  ...extra,
});

// Three lessons the catalog carries, two it has since dropped.
const IN = ['ll1', 'll2', 'll3'];
const GONE = ['ll-retired-1', 'll-retired-2'];
const ROWS = [...IN, ...GONE].map((id) => row(id));
const COURSES = [
  {
    key: 'c1',
    meta: { title: 'Course One' },
    schedule: IN.map((id) => ({ id, title: id, quiz: { questions: [{ a: 1 }] }, levels: { adult: 'text' } })),
  },
];
const KNOWN = new Set(IN);

describe('the panel counts over the catalog, like the strip already did', () => {
  it('agrees with the record strip on lessons read and exams taken', () => {
    const { learners } = aggregateLearnerRecords(ROWS, { knownLessonIds: KNOWN });
    const head = recordHeadline({ records: ROWS, courses: COURSES });
    expect(learners[0].lessonsRead).toBe(head.lessonsRead);
    expect(learners[0].examsTaken).toBe(head.examsTaken);
    expect(learners[0].lessonsRead).toBe(3); // the three the catalog carries
  });

  it('names the reads it set aside instead of erasing them', () => {
    const { learners, totals } = aggregateLearnerRecords(ROWS, { knownLessonIds: KNOWN });
    expect(learners[0].offCatalogRead).toBe(2);
    expect(learners[0].offCatalogExams).toBe(2);
    expect(totals.offCatalogRead).toBe(2);
  });

  it('PROVEN TO CATCH: without the catalog the two records disagree, as they did', () => {
    // This is the shipped bug, reproduced exactly: no knownLessonIds, so every
    // row counts and the panel reads higher than the strip for the same person.
    const { learners } = aggregateLearnerRecords(ROWS); // the old call
    const head = recordHeadline({ records: ROWS, courses: COURSES });
    expect(learners[0].lessonsRead).toBe(5);
    expect(head.lessonsRead).toBe(3);
    expect(learners[0].lessonsRead).not.toBe(head.lessonsRead);
  });

  it('every row counting is still the behaviour when no catalog is given', () => {
    // Callers that do not know the catalog must not silently lose rows.
    const { learners } = aggregateLearnerRecords(ROWS);
    expect(learners[0].lessonsRead).toBe(5);
    expect(learners[0].offCatalogRead).toBe(0);
  });

  it('a course breakdown is counted over the catalog too', () => {
    const { learners } = aggregateLearnerRecords(ROWS, { knownLessonIds: KNOWN });
    const c1 = learners[0].courses.find((c) => c.courseKey === 'c1');
    expect(c1.lessonsRead).toBe(3);
  });
});
