import { mkdirSync, writeFileSync } from 'node:fs';
import { contentRegion, uploadPictures, slideshowPictures } from '../app/functions/api/church-site.js';
import { textOf } from '../app/src/lib/church-site.js';
const H = 'https://www.thechurchofthelivinggod.com', UA = 'PoeTech-LoveCorner/1.0 (+https://poetech.us)';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(p) { for (let i = 0; i < 4; i += 1) { const r = await fetch(H + p, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) }); if (r.status !== 429) return r; await wait(20000 * (i + 1)); } return null; }
mkdirSync('pull', { recursive: true });
const out = { pages: {}, map: [] };
const page = async (p) => { const r = await get(p); await wait(2500); if (!r?.ok) { out.pages[p] = r?.status || 429; return null; } const h = await r.text(); out.pages[p] = { raw: contentRegion(h).slice(0, 14000), text: textOf(contentRegion(h)).slice(0, 2500), pics: uploadPictures(contentRegion(h)), slides: slideshowPictures(h), older: (/href="([^"]*\/previous\/\d+)"/.exec(h) || [])[1] }; return out.pages[p]; };
const xml = await (await get('/sitemap.xml')).text(); out.map = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(H, ''));
const pics = [];
for (const p of ['/current-events.html', '/bible-study-class-points1.html', '/trivia.html', '/trivia/previous/2', '/calendar.html', '/previous-events.html', '/sign-up-to-get-involved.html', '/ministry-opportunities.html', '/employment-opportunities.html', '/bible-reading-challenge-2026.html', '/bible-reading-challenge-2026/previous/2', '/stay-connected.html', '/givers-creed.html', '/single-mothers-ministry.html', '/broadcast.html']) {
  const g = await page(p); if (g) pics.push(...(p === '/current-events.html' ? g.slides.slice(0, 7) : /previous|stay|sign|ministry-opp|employ|broadcast/.test(p) ? [] : g.pics.slice(0, p === '/trivia.html' ? 6 : 2)));
}
for (const p of [...new Set(pics)]) { const r = await get(p); if (r?.ok) writeFileSync(`pull/${p.split('/').pop()}`, Buffer.from(await r.arrayBuffer())); await wait(1200); }
writeFileSync('pull/pull.json', JSON.stringify(out));
