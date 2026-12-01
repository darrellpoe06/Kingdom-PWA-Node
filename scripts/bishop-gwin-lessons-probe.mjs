#!/usr/bin/env node
// =============================================================================
// bishop-gwin-lessons-probe -- Bishop Gwin's covers and portrait, SEEN (DR-1713)
// =============================================================================
// In a real Chromium on the built dist, at a 390px phone and a 750px tablet:
//   1. the Learn shelf (preview on, as every presentation record is `review`)
//      shows his lessons in Recently Added, each card's cover loaded and drawn
//      from learn-thumbs/bishop-gwin/;
//   2. one of his lessons opens with his portrait as its figure, loaded;
//   3. no page is wider than the screen.
// With --shots DIR it saves shelf and lesson pages (deviceScaleFactor 2).
// Usage: node scripts/bishop-gwin-lessons-probe.mjs [distDir] [--shots DIR]
// =============================================================================
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const shotsAt = args.indexOf('--shots');
const SHOTS = shotsAt >= 0 ? args[shotsAt + 1] : null;
const DIST = args.find((a, i) => !a.startsWith('--') && i !== shotsAt + 1) || fileURLToPath(new URL('../app/dist', import.meta.url));
const BASE = '/poetech-app';
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

const server = createServer((req, res) => {
  let path = (req.url || '/').split('?')[0];
  if (path.startsWith(BASE)) path = path.slice(BASE.length) || '/';
  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(DIST, decodeURIComponent(path)));
  if (!file.startsWith(normalize(DIST)) || !existsSync(file)) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(readFileSync(join(DIST, 'index.html')));
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

const LESSON = 'll359-ill-go';
const browser = await chromium.launch();
const findings = [];
const notes = [];
for (const width of [390, 750]) {
  const page = await browser.newPage({ viewport: { width, height: 1100 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  // The build's database is a stub: answer it at once so the page never waits on a host it cannot reach.
  await page.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.addInitScript(() => {
    try {
      localStorage.setItem('poetech.help.tour.v1', 'seen');
      localStorage.setItem('poe-learn-studio', '1');
    } catch {
      /* private mode */
    }
  });
  await page.goto(`${origin}/lovecorner/app/?view=church&sub=learn&learnStudio=1`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  // The Learning Zone front door (Discover) opens first; its Browse All opens the Learn shelf.
  const browse = page.locator('[data-testid="ld-browse-all"]').first();
  if (
    await browse
      .waitFor({ timeout: 20000 })
      .then(() => true)
      .catch(() => false)
  )
    await browse.click();
  const row = page.locator('section.ls-row', { has: page.locator('h2', { hasText: 'Recently Added' }) }).first();
  if (
    !(await row
      .waitFor({ timeout: 30000 })
      .then(() => true)
      .catch(() => false))
  ) {
    findings.push(`${width}px: the Recently Added shelf never mounted`);
    await page.close();
    continue;
  }
  await row.scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    Promise.race([
      Promise.all([...document.querySelectorAll('.ls-card img')].map((i) => (i.decode ? i.decode().catch(() => {}) : null))),
      new Promise((r) => setTimeout(r, 5000)),
    ])
  );
  await page.waitForTimeout(800);
  const cards = await row.locator('.ls-card').evaluateAll((els) =>
    els.map((b) => {
      const img = b.querySelector('img');
      return {
        title: (b.querySelector('.ls-card-title') || {}).textContent || '',
        src: img ? img.getAttribute('src') : '',
        loaded: !!(img && img.complete && img.naturalWidth > 0),
      };
    })
  );
  // His lessons wear his name on the card; a card off the edge of the row loads when it is scrolled to (lazy).
  const his = cards.filter((c) => /^Bishop Gwin/.test(c.title.trim()));
  if (!his.length) findings.push(`${width}px: no card on Recently Added is one of his lessons`);
  for (const c of his) if (!/learn-thumbs\/living-lessons\/ll\d+-/.test(c.src)) findings.push(`${width}px: ${c.title} shows no cover of its own (${c.src})`);
  if (his.length && !his.some((c) => c.loaded)) findings.push(`${width}px: none of his covers loaded`);
  notes.push(`${width}px shelf: ${cards.length} cards, ${his.length} with his cover, ${his.filter((c) => c.loaded).length} loaded`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1))
    findings.push(`${width}px: the shelf page is wider than the screen`);
  if (SHOTS) {
    mkdirSync(SHOTS, { recursive: true });
    await row.screenshot({ path: join(SHOTS, `bishop-gwin-shelf-${width}.png`) });
  }
  await page
    .goto(`${origin}/lovecorner/app/?view=church&sub=learn&course=living-lessons&lesson=${LESSON}&learnStudio=1`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    })
    .catch(() => {});
  // A lesson link opens its cover page first (his cover, our headline); Read Lesson opens the lesson and its figure.
  const read = page.getByRole('button', { name: 'Read Lesson' }).first();
  if (
    await read
      .waitFor({ timeout: 30000 })
      .then(() => true)
      .catch(() => false)
  ) {
    await page.waitForTimeout(800);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `bishop-gwin-lesson-cover-${width}.png`) });
    await read.click();
  } else findings.push(`${width}px: ${LESSON} has no Read Lesson door`);
  const fig = page.locator('img[src*="lesson-figures/bishop-gwin/"]').first();
  // The lesson's pictures sit with its stories, near the end of the reading.
  if (
    !(await fig
      .waitFor({ state: 'attached', timeout: 30000 })
      .then(() => true)
      .catch(() => false))
  ) {
    findings.push(`${width}px: ${LESSON} opened without his portrait`);
  } else {
    await fig.evaluate((i) => {
      for (let d = i.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
      i.scrollIntoView({ block: 'center' });
    });
    await fig.evaluate((i) => (i.decode ? i.decode().catch(() => {}) : null));
    const ok = await fig.evaluate((i) => i.complete && i.naturalWidth > 0);
    if (!ok) findings.push(`${width}px: his portrait did not load in ${LESSON}`);
    notes.push(`${width}px lesson: portrait ${ok ? 'loaded' : 'NOT loaded'}`);
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1))
      findings.push(`${width}px: the lesson page is wider than the screen`);
    if (SHOTS) {
      await page.waitForTimeout(600);
      const frame = page.locator('figure', { has: fig }).first();
      const target = (await frame.count()) ? frame : fig;
      await target.screenshot({ path: join(SHOTS, `bishop-gwin-lesson-portrait-${width}.png`) });
    }
  }
  await page.close();
}
await browser.close();
server.close();
for (const n of notes) console.log(`  ${n}`);
if (findings.length) {
  console.error(`bishop-gwin-lessons-probe: ${findings.length} finding(s)`);
  for (const f of findings) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('bishop-gwin-lessons-probe: OK -- his covers on the shelf and his portrait in the lesson, at 390px and 750px');
