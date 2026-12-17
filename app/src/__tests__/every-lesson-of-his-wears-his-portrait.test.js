// =============================================================================
// Every lesson built from one of Bishop Gwin's messages wears his portrait, his
// cover and his name (DR-2032)
// =============================================================================
// Darrell 2026-12-17, on L475 (a tower lesson from his Wednesday study) opening
// under a stock picture of another man, with no name on it: his lessons should
// have his image on them and labels like before. DR-1713 gave that to fifteen
// lessons by a fixed list; the towers' lessons from his messages were on none.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  BISHOP_GWIN_ALL_LESSON_IDS,
  BISHOP_GWIN_LESSON_IDS,
  BISHOP_GWIN_COVER,
  BISHOP_GWIN_PORTRAIT,
  isBishopGwinLesson,
  bishopGwinTitle,
} from '../lib/bishop-gwin-lessons.js';
import { BISHOP_GWIN_MESSAGE_LESSONS } from '../lib/bishop-gwin-message-lessons.js';
import { TAUGHT_BY_BG_IDS } from '../lib/bible-study-session.js';
import { figuresFor } from '../lib/lesson-figures.js';
import { presentLesson, presentationIndex } from '../lib/learn-presentation/presentation.js';

const PUBLIC = join(process.cwd(), 'public');
const TOWER = 'll408-ezekiels-valley-of-dry-bones-overcoming-despair-through-yahwehs-power';
const SUNDAY = 'll420-seeking-yahwehs-face-and-embracing-his-faithfulness';
const course = { key: 'living-lessons', meta: { title: 'Living Lessons from the Word' }, schedule: [] };

describe('his lessons are known by their source', () => {
  it('the fifteen, his Wednesday studies and every listed message are one set', () => {
    for (const id of [...BISHOP_GWIN_LESSON_IDS, ...TAUGHT_BY_BG_IDS, ...BISHOP_GWIN_MESSAGE_LESSONS.map((l) => l.id)])
      expect(isBishopGwinLesson(id), id).toBe(true);
    expect(isBishopGwinLesson(TOWER)).toBe(true);
    expect(isBishopGwinLesson(SUNDAY)).toBe(true);
    expect(isBishopGwinLesson('ll468-pro-black-and-christian-a-historical-perspective')).toBe(false);
  });
  it('every listed message lesson is a real lesson file, with its recording and day', () => {
    for (const l of BISHOP_GWIN_MESSAGE_LESSONS) {
      expect(existsSync(join(process.cwd(), 'src', 'lib', 'living-lessons', `${l.id}.js`)), l.id).toBe(true);
      expect(l.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(l.video).toMatch(/^[\w-]{11}$/);
    }
  });
});

describe('each one wears his portrait, his cover and his name', () => {
  it('his portrait is the figure of every lesson of his', () => {
    for (const id of BISHOP_GWIN_ALL_LESSON_IDS) expect(figuresFor({ id }), id).toContainEqual(BISHOP_GWIN_PORTRAIT);
    expect(figuresFor({ id: 'll468-pro-black-and-christian-a-historical-perspective' })).not.toContainEqual(BISHOP_GWIN_PORTRAIT);
  });
  it('the shared cover is the picture DR-1713 made, byte for byte', () => {
    for (const w of ['w1280.webp', 'w640.webp']) {
      const shared = readFileSync(join(PUBLIC, 'learn-thumbs', 'bishop-gwin', w));
      const first = readFileSync(join(PUBLIC, 'learn-thumbs', 'living-lessons', 'll352-weve-got-to-help-somebody', w));
      expect(shared.equals(first), w).toBe(true);
    }
  });
  it('a tower lesson of his with no cover record shows his cover and his name', () => {
    const p = presentLesson({ id: TOWER, title: "Ezekiel's Valley of Dry Bones" }, course, presentationIndex([]), { lite: true });
    expect(p.image).toEqual(BISHOP_GWIN_COVER);
    expect(p.displayTitle).toBe("Bishop Gwin: Ezekiel's Valley of Dry Bones");
    // His shared portrait is a cover, not a count: only a lesson with its OWN cover is live in the new look.
    expect(p.hasPresentation).toBe(false);
  });
  it('his cover follows the address the screen resolved for it, so it loads under any app base', () => {
    const ix = presentationIndex([]);
    ix.hisCover = { src: '/poetech-app/learn-thumbs/bishop-gwin/w1280.webp' };
    const p = presentLesson({ id: TOWER, title: 'T' }, course, ix, { lite: true });
    expect(p.image.src).toBe('/poetech-app/learn-thumbs/bishop-gwin/w1280.webp');
  });
  it('PROVEN TO CATCH: a generated picture on his lesson is replaced by his own', () => {
    const rec = {
      lessonId: TOWER,
      originalTitleAtApproval: 'T',
      displayTitle: 'A Valley of Bones',
      status: 'approved',
      image: { src: 'learn-thumbs/living-lessons/x/w1280.webp' },
      visual: { alt: 'a man under a sky' },
    };
    const p = presentLesson({ id: TOWER, title: 'T' }, course, presentationIndex([rec]), { lite: true });
    expect(p.image).toEqual(BISHOP_GWIN_COVER);
    expect(p.imageAlt).toMatch(/Bishop Lloyd E\. Gwin/);
    expect(p.displayTitle).toBe('Bishop Gwin: A Valley of Bones');
  });
  it('a lesson that is not his is left exactly as it was', () => {
    const p = presentLesson({ id: 'll468-x', title: 'Pro-black and Christian' }, course, presentationIndex([]), { lite: true });
    expect(p.image).toBeNull();
    expect(p.displayTitle).toBe('Pro-black and Christian');
    expect(p.hasPresentation).toBe(false);
  });
  it('a title that already names him is not named twice', () => {
    expect(bishopGwinTitle('Bishop Gwin: Help Somebody')).toBe('Bishop Gwin: Help Somebody');
    expect(bishopGwinTitle('We’ve Got to Help Somebody — Bishop Gwin on the Good Samaritan')).toMatch(/^We’ve/);
  });
});
