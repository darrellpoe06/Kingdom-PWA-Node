// DR-2641 — a flyer the church deleted is left out of what the app reads from its website too.
import { describe, expect, it, vi } from 'vitest';
import { refusedPictures, withoutRefused } from '../../functions/api/church-site.js';

const P = '/uploads/6/0/6/7/6067835';
const body = {
  page: 'current-events',
  html: `<p>Come</p><img src="${P}/moses_orig.jpg?1" alt="x"><img src="${P}/haircuts.jpg">`,
  images: [`${P}/moses_orig.jpg`, `${P}/haircuts.jpg`],
  slides: [`${P}/moses.jpg`, `${P}/haircuts.jpg`],
};

describe('the website page', () => {
  it('loses a deleted flyer from its lists and its words, in either size, and nothing else', () => {
    const out = withoutRefused(body, [`${P}/moses.jpg`]);
    expect(out.images).toEqual([`${P}/haircuts.jpg`]);
    expect(out.slides).toEqual([`${P}/haircuts.jpg`]);
    expect(out.html).toBe(`<p>Come</p><img src="${P}/haircuts.jpg">`);
    expect(withoutRefused(body, [])).toBe(body);
  });
  it('asks the house at most once a minute, and the last list stands when it does not answer', async () => {
    const env = { SUPABASE_URL: 'https://h', SUPABASE_SERVICE_KEY: 'k' };
    const go = vi.fn(async () => Response.json([`${P}/moses.jpg`]));
    expect(await refusedPictures({}, go, 1e6)).toEqual([]);
    expect(await refusedPictures(env, go, 1e6)).toEqual([`${P}/moses.jpg`]);
    await refusedPictures(env, go, 1e6 + 30000);
    expect(go).toHaveBeenCalledTimes(1);
    const down = async () => {
      throw new Error('down');
    };
    expect(await refusedPictures(env, down, 1e6 + 90000)).toEqual([`${P}/moses.jpg`]);
  });
});
