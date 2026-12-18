// =============================================================================
// Every lesson link previews with a picture and the lesson's own name (DR-2033)
// =============================================================================
// Darrell 2026-12-17, holding a sent link that showed only the church's general
// card: links being sent should show the image and title of the lesson. DR-1673
// gave that to lessons with a cover record; 207 of the 1,194 lessons on the
// shelf had none, and a link to a lesson the build did not hold yet fell back
// to the app's general card.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPreviewIndex, previewPage, PREVIEW_DOORS } from '../lib/learn-link-preview.js';
import DISCOVER from '../lib/learn-discover-index.json';
import { isBishopGwinLesson, bishopGwinTitle, BISHOP_GWIN_COVER, BISHOP_GWIN_LESSON_IDS } from '../lib/bishop-gwin-lessons.js';
import { shortLesson } from '../../functions/_lib/short-lesson.js';

const RECORDS = JSON.parse(readFileSync(join(process.cwd(), 'src/lib/learn-presentation/presentation-records.json'), 'utf8')).records;
const HIS = { is: isBishopGwinLesson, own: (id) => BISHOP_GWIN_LESSON_IDS.includes(id), title: bishopGwinTitle, cover: BISHOP_GWIN_COVER.src };
const INDEX = buildPreviewIndex(RECORDS, DISCOVER.lessons, HIS);
const PUBLIC = join(process.cwd(), 'public');

describe('the preview index holds every lesson on the shelf', () => {
  it('each lesson has a name, and each picture named is a real file', () => {
    for (const L of DISCOVER.lessons) {
      expect(INDEX[L.i], L.i).toBeTruthy();
      expect(INDEX[L.i][0].length, L.i).toBeGreaterThan(2);
      if (INDEX[L.i][1]) expect(existsSync(join(PUBLIC, INDEX[L.i][1])), INDEX[L.i][1]).toBe(true);
    }
  });
  it('PROVEN TO CATCH: the records alone leave lessons with no preview at all', () => {
    const old = buildPreviewIndex(RECORDS);
    expect(DISCOVER.lessons.filter((L) => !old[L.i]).length).toBeGreaterThan(100);
  });
  it("a lesson from Bishop Gwin's message previews under his name and his cover", () => {
    const id = DISCOVER.lessons.map((L) => L.i).find((i) => isBishopGwinLesson(i) && !BISHOP_GWIN_LESSON_IDS.includes(i));
    expect(id).toBeTruthy();
    expect(INDEX[id][0]).toMatch(/Bishop\b.*\bGwin/);
    expect(INDEX[id][1]).toBe(BISHOP_GWIN_COVER.src);
  });
  it("each door's own mark is a real file", () => {
    for (const d of Object.values(PREVIEW_DOORS)) expect(existsSync(join(PUBLIC, d.mark)), d.mark).toBe(true);
  });
});

describe('a preview always carries a picture and a name', () => {
  it("a lesson with no cover of its own shows its name over its door's mark", () => {
    const p = previewPage({ origin: 'https://poetech.us', door: 'lovecorner', search: '?lesson=x', entry: ['A Lesson Name', ''] });
    expect(p.html).toContain('<meta property="og:title" content="A Lesson Name"');
    expect(p.html).toContain('<meta property="og:image" content="https://poetech.us/lovecorner-icon-512.png"');
    expect(p.html).toContain('<meta property="og:image:type" content="image/png"');
  });
  it('a short link to a lesson this build does not hold yet previews under its number, never the general card', async () => {
    const env = { ASSETS: { fetch: async (u) => ({ ok: true, json: async () => (String(u).includes('learn-short') ? {} : {}) }) } };
    const res = await shortLesson({ request: new Request('https://poetech.us/lovecorner/lesson/99999?s=Tok3nAbcdE12'), env });
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<meta property="og:title" content="Lesson 99999"');
    expect(html).toContain('og:image');
    expect(html).toContain('url=/lovecorner/app/?view=church&amp;sub=learn');
  });
});
