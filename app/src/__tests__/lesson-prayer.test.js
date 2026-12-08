// Every lesson ends in prayer, in Jesus' Name (Darrell 2026-12-07).
import { describe, it, expect } from 'vitest';
import { lessonPrayer, housePrayer, withClose, writtenPrayer, firstAnchorRef, prayerParagraph, PRAYER_CLOSE, PRAYER_LEAD } from '../lib/lesson-prayer.js';
import { learnInventory } from '../lib/learn-presentation/integrity.js';
import { readingTextFor } from '../components/learn-studio/LessonExperience.jsx';

const LEVELS = ['child', 'youth', 'teen', 'adult', 'senior'];
const lesson = { id: 'x1', title: 'Both to Will and to Do — His Will, Our Way.', anchor: { ref: 'Philippians 2:13; John 3:16' }, lesson: 'The teaching.' };

describe('the prayer a lesson ends with', () => {
  it('is made from the lesson: its title and its first anchor reference', () => {
    const p = lessonPrayer(lesson, 'adult');
    expect(p).toContain('“Both to Will and to Do — His Will, Our Way.”');
    expect(p).toContain('Write Philippians 2:13 on our hearts.');
    expect(p).not.toContain('John 3:16');
    expect(firstAnchorRef({ anchor: { ref: 'Psalms 51:6 · Psalms 51:10' } })).toBe('Psalms 51:6');
  });
  it('is addressed to Yahweh and closes in Jesus’ Name at every level', () => {
    for (const lv of LEVELS) {
      const p = lessonPrayer(lesson, lv);
      expect(p.startsWith('Father Yahweh,'), lv).toBe(true);
      expect(p.endsWith(PRAYER_CLOSE), lv).toBe(true);
    }
    expect(lessonPrayer(lesson, 'child')).toContain('Help me remember Philippians 2:13');
  });
  it('prays the lesson’s own prayer when it carries one, per level when given', () => {
    expect(lessonPrayer({ ...lesson, prayer: 'Father Yahweh, keep us. In Jesus’ Name, Amen.' })).toBe('Father Yahweh, keep us. In Jesus’ Name, Amen.');
    const per = {
      ...lesson,
      prayer: { child: 'Father Yahweh, help me. In Jesus’ Name, Amen.', adult: 'Father Yahweh, order our steps. In Jesus’ Name, Amen.' },
    };
    expect(lessonPrayer(per, 'child')).toContain('help me');
    expect(lessonPrayer(per, 'senior')).toContain('order our steps');
    expect(writtenPrayer(lesson)).toBe('');
  });
  it('proven to catch: a written prayer without its close is given it, and one that has it is left alone', () => {
    expect(withClose('Father Yahweh, keep us')).toBe(`Father Yahweh, keep us. ${PRAYER_CLOSE}`);
    expect(withClose('Father Yahweh, keep us. In the Name of Jesus. Amen.')).toBe('Father Yahweh, keep us. In the Name of Jesus. Amen.');
    expect(withClose("Father Yahweh, keep us. In Jesus' name, amen")).toBe("Father Yahweh, keep us. In Jesus' name, amen");
    expect(withClose('')).toBe('');
  });
  it('a lesson with no title or anchor still prays, and no lesson prays nothing', () => {
    expect(housePrayer({}, 'adult').endsWith(PRAYER_CLOSE)).toBe(true);
    expect(housePrayer({}, 'adult')).not.toContain('“');
    expect(lessonPrayer(null)).toBe('');
    expect(prayerParagraph(null)).toBe('');
  });
});

describe('every mounted lesson ends in prayer on the lesson screen', () => {
  const all = learnInventory().flatMap((c) => (c.lessons || []).map((l) => ({ course: c.key, m: l.module || l })));
  it('walks the whole catalog', () => {
    expect(all.length).toBeGreaterThan(1000);
  });
  it('the reading every mode shows and speaks ends with the prayer, at every level', () => {
    const missing = [];
    for (const { course, m } of all) {
      for (const lv of LEVELS) {
        const text = readingTextFor(m, lv);
        const last = text.split(/\n\n+/).filter(Boolean).pop() || '';
        const ok = last.startsWith(`${PRAYER_LEAD} `) && /In (the Name of Jesus|Jesus[’']s? Name)/i.test(last) && /Amen[.!]?$/.test(last);
        if (!ok) missing.push(`${course}/${m.id}@${lv}`);
      }
    }
    expect(missing, `lessons whose reading does not end in prayer: ${missing.slice(0, 10).join(', ')}`).toEqual([]);
  });
  it('each house prayer names its own lesson’s first anchor reference', () => {
    const wrong = all.filter(({ m }) => !m.prayer && !lessonPrayer(m, 'adult').includes(firstAnchorRef(m))).map(({ course, m }) => `${course}/${m.id}`);
    expect(wrong).toEqual([]);
  });
});
