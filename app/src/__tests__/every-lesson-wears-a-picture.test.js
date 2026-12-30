// A lesson with no cover of its own wears a picture from its own course (DR-2407)
import { describe, it, expect } from 'vitest';
import { LEARN_CATALOG } from '../lib/learn-catalog.js';
import { presentationIndex, presentLesson, isAboutAPerson } from '../lib/learn-presentation/presentation.js';
import RECORDS from '../lib/learn-presentation/presentation-records.json';

const index = presentationIndex(RECORDS.records);
const all = LEARN_CATALOG.flatMap((c) => {
  const course = { ...c, key: c.key || c.meta.key, schedule: c.buildScheduleRows ? c.buildScheduleRows() : [] };
  return course.schedule.map((lesson) => ({ lesson, course, p: presentLesson(lesson, course, index, { preview: true }) }));
});
const bare = all.filter((x) => !x.p.image);

describe('every lesson wears a picture', () => {
  it('each one has its own, one from its own course, or is about a named person and borrows nobody', () => {
    expect(all.length).toBeGreaterThan(1000);
    const none = bare.filter((x) => !x.p.standIn);
    expect(none.filter((x) => !isAboutAPerson({ courseKey: x.p.courseKey, title: x.lesson.title })).map((x) => x.lesson.id)).toEqual([]);
    for (const { p } of bare) if (p.standIn) expect(p.standIn.src).toContain(`/${p.courseKey}/`);
    console.log(
      `covers: ${all.length} lessons, ${all.length - bare.length} own, ${bare.length - none.length} lent (${bare.filter((x) => index.get(x.lesson.id)?.image).length} their own earlier picture), ${none.length} named people`
    );
  });
  it('two lessons side by side in the weekly series do not wear the same picture', () => {
    const rows = bare.filter((x) => x.p.courseKey === 'living-lessons' && x.p.standIn);
    expect(rows.length).toBeGreaterThan(50);
    for (let i = 1; i < rows.length; i += 1) expect(rows[i].p.standIn.src, rows[i].lesson.id).not.toBe(rows[i - 1].p.standIn.src);
  });
  it('a lent picture is never counted as the lesson’s own cover', () => {
    expect(bare.every((x) => x.p.image === null)).toBe(true);
    expect(presentLesson(all[0].lesson, all[0].course, null, {}).standIn).toBeNull();
  });
});
