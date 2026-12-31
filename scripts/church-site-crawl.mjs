#!/usr/bin/env node
// Every page of the church's own public website, read once from a runner: what each says, which pictures and files it holds, and
// when each was put up. Read-only, one page at a time with a pause, one host, bounded. Writes crawl.json and the pictures asked for.
import { mkdirSync, writeFileSync } from 'node:fs';
import { contentRegion, uploadPictures, slideshowPictures } from '../app/functions/api/church-site.js';
import { textOf } from '../app/src/lib/church-site.js';

const HOST = 'www.thechurchofthelivinggod.com';
const MAX_PAGES = Number(process.env.MAX_PAGES || 400);
const PICTURES = process.env.PICTURES ? new RegExp(process.env.PICTURES, 'i') : null;
const MAX_PICTURES = Number(process.env.MAX_PICTURES || 60);
const UA = 'PoeTech-LoveCorner/1.0 (+https://poetech.us)';
const out = process.argv[2] || 'crawl';
mkdirSync(`${out}/pictures`, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (href) => {
  try {
    const u = new URL(href.replace(/&amp;/g, '&'), `https://${HOST}/`);
    if (u.hostname.replace(/^www\./, '') !== HOST.replace(/^www\./, '') || !/^https?:$/.test(u.protocol)) return null;
    if (/^\/(uploads|files|ajax|cdn-cgi|apps)\//.test(u.pathname)) return null;
    return u.pathname.replace(/\/$/, '') || '/';
  } catch {
    return null;
  }
};
const key = (p) => p.replace(/\.html$/, '').toLowerCase();
const get = (path) => fetch(`https://${HOST}${path}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000), redirect: 'follow' });
const queue = ['/'];
const seen = new Set(['/']);
try {
  const xml = await (await get('/sitemap.xml')).text();
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const p = clean(m[1]);
    if (p && !seen.has(key(p))) { seen.add(key(p)); queue.push(p); }
  }
  console.log('sitemap pages', queue.length - 1);
} catch (e) { console.log('no sitemap', e.message); }
const pages = [];
while (queue.length && pages.length < MAX_PAGES) {
  const path = queue.shift();
  try {
    const res = await get(path);
    const html = res.ok ? await res.text() : '';
    const region = contentRegion(html);
    const files = [...new Set([...html.matchAll(/(?:href|src)="([^"]*\/uploads\/[^"]+\.(?:pdf|docx?|pptx?|xlsx?|mp3|mp4|m4a))[^"]*"/gi)].map((m) => m[1]))];
    pages.push({ path, status: res.status, title: textOf((/<title>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || ''), posts: [...html.matchAll(/class="blog-title-link[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => [m[1], textOf(m[2])]), dates: [...html.matchAll(/class="date-text">([\s\S]*?)<\/span>/gi)].map((m) => textOf(m[1])), text: textOf(region).slice(0, 6000), inPage: uploadPictures(region), pictures: uploadPictures(html), slides: slideshowPictures(html), files, embeds: [...html.matchAll(/<iframe[^>]+src="([^"]+)"/gi)].map((m) => m[1]) });
    for (const m of html.matchAll(/href="([^"#]+)/gi)) {
      const p = clean(m[1]);
      if (p && !seen.has(key(p))) { seen.add(key(p)); queue.push(p); }
    }
  } catch (e) { pages.push({ path, status: 0, error: e.message }); }
  await wait(250);
}
const all = [...new Set(pages.flatMap((p) => [...(p.pictures || []), ...(p.slides || [])]))];
const facts = [];
let kept = 0;
for (const p of all) {
  try {
    const want = PICTURES && PICTURES.test(p) && kept < MAX_PICTURES;
    const r = await fetch(`https://${HOST}${p}`, { method: want ? 'GET' : 'HEAD', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
    facts.push({ path: p, status: r.status, put: r.headers.get('last-modified'), bytes: Number(r.headers.get('content-length') || 0) });
    if (want && r.ok) { writeFileSync(`${out}/pictures/${p.split('/').pop()}`, Buffer.from(await r.arrayBuffer())); kept += 1; }
  } catch (e) { facts.push({ path: p, error: e.message }); }
  await wait(60);
}
writeFileSync(`${out}/crawl.json`, JSON.stringify({ at: new Date().toISOString(), left: queue.length, pages, pictures: facts }, null, 1));
console.log('pages', pages.length, 'left', queue.length, 'pictures', all.length, 'kept', kept);
