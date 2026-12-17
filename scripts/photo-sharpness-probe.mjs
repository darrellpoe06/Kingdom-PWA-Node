// =============================================================================
// photo-sharpness-probe — every picture on Learn is MEASURED for upscaling
// =============================================================================
// Darrell 2026-11-30: "Some of the photos including the new header photo is
// blurry... fix it." Measured that day: the welcome banner was a 306x107 file
// drawn full-width, and every Learning Zone photograph was a 311x175 crop. No
// gate could see it: jsdom has no pixels, and a blurry picture passes lint,
// vitest and the build. Blur is a number (DR-0076 §4): the pixels the screen
// needs divided by the pixels the file has. This probe serves the built dist,
// opens each Learn surface in a real Chromium at the three widths people use,
// and computes that number for every visible raster picture.
//
//   needed = rendered CSS box (object-fit applied) x devicePixelRatio
//   upscale = needed / the TRUE pixel width of the file the browser chose
//
// The true width is read by loading `currentSrc` into a fresh Image with no
// srcset (an <img>'s own naturalWidth is divided by the srcset density, so it
// cannot be trusted). Anything drawn more than 1.25x larger than its file is a
// FAIL, named with its page, width, file and numbers.
//
// Widths (Darrell's devices): phone 390 @ DPR 3, tablet 750 @ DPR 2.6, desktop
// 1280 @ DPR 1. Surfaces: the Learning Zone door (banner, Today's Word, topic
// tiles, Featured Series, lesson cards, the all-topics grid), Learn home (the
// Learn Studio carousel and rows), a course page, and a lesson's cover.
//
// COVERAGE is counted, not assumed (DR-0323): each surface must yield at least
// its stated number of measured pictures, or the run fails as hollow.
//
// Proven-to-catch (DR-0076 §3): --selftest-break serves the 311px stand-in
// photograph for every Learning Zone slot (the exact file that shipped on
// 2026-11-26) and REQUIRES the probe to fail. CI runs the selftest first.
//
// Also asserted: every slot's -w640 sibling is the same picture as the full
// file (a 24x14 grey thumbnail of each, mean difference under 12 of 255), so a
// full-resolution original dropped in without its small copy is caught.
//
// Usage: node scripts/photo-sharpness-probe.mjs [distDir] [--selftest-break] [--report]
//   --report prints every measured picture, not only the failures.
// Requires playwright-core (CI installs it for sw-nav-check); uses the runner's
// Chrome, PLAYWRIGHT_CHROMIUM_PATH, or /opt/pw-browsers/chromium.
// =============================================================================
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELFTEST = process.argv.includes('--selftest-break');
const REPORT = process.argv.includes('--report');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const BASE = '/poetech-app';
const DIST = args[0] || fileURLToPath(new URL('../app/dist', import.meta.url));
export const MAX_UPSCALE = 1.25;
const NAV_TIMEOUT_MS = 45000;
const SETTLE_CAP_MS = 8000;
const MEASURE_PASSES = 3; // a surface under its floor is measured again before it is called hollow
const REMEASURE_WAIT_MS = 5000;

export const DEVICES = [
  { name: 'phone', width: 390, height: 844, dpr: 3 },
  { name: 'tablet', width: 750, height: 1000, dpr: 2.6 },
  { name: 'desktop', width: 1280, height: 900, dpr: 1 },
];

// minimum pictures each surface must yield at each width (coverage floor)
const SURFACES = [
  { id: 'learning-zone', query: 'view=church&sub=learn', min: 20, discover: true },
  { id: 'learn-home', query: 'view=church&sub=learn&discover=0', min: 6 },
  { id: 'course-page', query: 'view=church&sub=learn&course=living-lessons', min: 4 },
  // ready (2026-12-17): the lesson cover draws its picture after the page settles; on a slow runner the
  // probe counted before it was drawn and failed as hollow (PR #3222, lesson-cover @desktop measured 0).
  // The run now waits for a finished picture in the cover before it counts, as the Learning Zone waits for its hero.
  { id: 'lesson-cover', query: 'view=church&sub=learn&course=living-lessons&lesson=ll1-the-perfect-yahweh-expects', min: 1, ready: '.ls-cover-art img' },
];

/** Pure: how much larger than its file a picture is drawn. Exported for the unit pin. */
export function upscaleOf({ boxW, boxH, fileW, fileH, fit = 'fill', dpr = 1 }) {
  if (!(boxW > 0 && boxH > 0 && fileW > 0 && fileH > 0)) return 0;
  const sx = boxW / fileW;
  const sy = boxH / fileH;
  let s;
  if (fit === 'contain' || fit === 'scale-down') s = Math.min(sx, sy);
  else if (fit === 'none') s = 1;
  else s = Math.max(sx, sy); // cover, fill: the larger axis decides the blur
  if (fit === 'scale-down') s = Math.min(s, 1);
  return s * dpr;
}

if (!existsSync(join(DIST, 'index.html'))) {
  console.error(`photo-sharpness-probe: no index.html in ${DIST} (build the app first: npm run build)`);
  process.exit(2);
}

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.avif': 'image/avif',
};
const PHOTO_DIR = join(DIST, 'learn-discover', 'photos');
// The selftest re-creates the 2026-11-26 defect: every slot answers with a 311px-wide picture.
const SMALL_STANDIN = SELFTEST ? findSmallStandin() : null;
function findSmallStandin() {
  const p = fileURLToPath(new URL('./fixtures/photo-sharpness-311.webp', import.meta.url));
  if (!existsSync(p)) {
    console.error(`photo-sharpness-probe: selftest fixture missing: ${p}`);
    process.exit(2);
  }
  return readFileSync(p);
}

const server = createServer((req, res) => {
  let path = decodeURIComponent((req.url || '/').split('?')[0]);
  if (path.startsWith(BASE)) path = path.slice(BASE.length) || '/';
  if (path === '/') path = '/index.html';
  if (SMALL_STANDIN && path.startsWith('/learn-discover/photos/') && path.endsWith('.webp')) {
    res.writeHead(200, { 'Content-Type': 'image/webp' });
    res.end(SMALL_STANDIN);
    return;
  }
  const file = normalize(join(DIST, path));
  if (!file.startsWith(normalize(DIST)) || !existsSync(file)) {
    if (extname(path) && extname(path) !== '.html') {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(readFileSync(join(DIST, 'index.html')));
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

let browser;
const launch = process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : { channel: 'chrome' };
try {
  browser = await chromium.launch(launch);
} catch {
  browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
}

// Source-limited pictures outside the Learning Zone: drawn larger than the largest file the house ships (every lesson
// cover is 1280 wide), so no srcset can help. Each carries a why and a re-review date (DR-0075) and may never grow.
const KNOWN_PATH = fileURLToPath(new URL('./photo-sharpness-known.json', import.meta.url));
const KNOWN = existsSync(KNOWN_PATH) ? JSON.parse(readFileSync(KNOWN_PATH, 'utf8')).entries || {} : {};
const knownSeen = new Set();
let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.error(`PHOTO FAIL  ${msg}`);
};
const coverage = [];

// In the page: scroll the whole document (and every horizontal row) so lazy pictures load, then wait for them.
async function loadEverything(page) {
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const H = () => document.documentElement.scrollHeight;
    for (let y = 0; y < H(); y += Math.round(window.innerHeight * 0.8)) {
      window.scrollTo(0, y);
      await sleep(120);
    }
    for (const el of document.querySelectorAll('*')) {
      if (el.scrollWidth > el.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) {
        for (let x = 0; x < el.scrollWidth; x += Math.max(200, el.clientWidth * 0.8)) {
          el.scrollLeft = x;
          await sleep(60);
        }
        el.scrollLeft = 0;
      }
    }
    for (const img of document.images) img.loading = 'eager';
    const t0 = Date.now();
    while ([...document.images].some((i) => !i.complete) && Date.now() - t0 < 8000) await sleep(150);
    window.scrollTo(0, 0);
  });
}

async function measure(page) {
  return page.evaluate(async () => {
    const trueSize = new Map();
    const sizeOf = (url) => {
      if (!trueSize.has(url))
        trueSize.set(
          url,
          new Promise((resolve) => {
            const im = new Image();
            im.onload = () => resolve([im.naturalWidth, im.naturalHeight]);
            im.onerror = () => resolve([0, 0]);
            im.src = url;
          })
        );
      return trueSize.get(url);
    };
    const out = [];
    for (const img of document.images) {
      const url = img.currentSrc || img.src;
      if (!url || /\.svg(\?|$)/i.test(url) || url.startsWith('data:')) continue;
      const cs = getComputedStyle(img);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = img.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) continue; // icons and avatars are not photographs
      if (!img.complete || !img.naturalWidth) continue;
      const [fw, fh] = await sizeOf(url);
      // every file the browser could have chosen, with its declared width (a <picture>'s webp <source>, else the img's srcset)
      const pic = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : null;
      const src = pic && [...pic.querySelectorAll('source')].find((x) => !x.type || x.type === 'image/webp');
      const set = (src && src.getAttribute('srcset')) || img.getAttribute('srcset') || '';
      const candidates = set
        .split(',')
        .map((c) => c.trim().split(/\s+/))
        .filter((c) => c[0])
        .map(([u, d]) => ({ url: new URL(u, location.href).href, w: d && d.endsWith('w') ? Number(d.slice(0, -1)) : 0 }));
      const holder = (pic || img).parentElement;
      const role = `${img.classList[0] || 'img'}<${(holder && holder.classList[0]) || holder.tagName.toLowerCase()}`;
      for (const c of candidates) [c.trueW] = await sizeOf(c.url);
      out.push({ url, boxW: r.width, boxH: r.height, fileW: fw, fileH: fh, fit: cs.objectFit, role, candidates, srcset: candidates.length > 0 });
    }
    return out;
  });
}

// The banner is Darrell's family (DR-1711): every person stays in it. Its full WIDTH must be drawn (cover may crop only top
// and bottom) and the photo must end before the title begins, so nobody is cut off at a side or hidden under the words.
// Added 2026-11-30 after a phone framing cut his oldest daughter at the left and faded him at the right.
async function wholeBanner(page, dev) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const m = await page.evaluate(() => {
    const img = document.querySelector('.ld-hero-photo .ld-ph');
    const box = document.querySelector('.ld-hero-photo');
    const title = document.querySelector('.ld-hero-copy .ld-h1');
    if (!img || !box || !title || !img.naturalWidth) return null;
    const r = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    const k =
      cs.objectFit === 'contain'
        ? Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight)
        : Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const drawnW = img.naturalWidth * k;
    const px = parseFloat(cs.objectPosition.split(' ')[0]) / 100;
    const drawnLeft = r.left + (r.width - drawnW) * (Number.isFinite(px) ? px : 0.5);
    const t = [...title.querySelectorAll('span')].map((x) => x.getBoundingClientRect().left);
    return {
      cropped: drawnW - r.width,
      drawnRight: drawnLeft + Math.min(drawnW, r.width),
      drawnLeft,
      boxLeft: r.left,
      titleLeft: Math.min(...t, title.getBoundingClientRect().left),
    };
  });
  if (!m) return fail(`banner @${dev.name}: the banner photo or title was not found`);
  if (m.cropped > 1) fail(`banner @${dev.name}: ${Math.round(m.cropped)}px of the family photo's width is cropped off (someone is cut out)`);
  if (m.drawnLeft < m.boxLeft - 1) fail(`banner @${dev.name}: the photo starts ${Math.round(m.boxLeft - m.drawnLeft)}px outside its box`);
  if (m.drawnRight > m.titleLeft + 2) fail(`banner @${dev.name}: the photo runs ${Math.round(m.drawnRight - m.titleLeft)}px under the title`);
  if (REPORT)
    console.log(
      `banner @${dev.name}: whole width drawn (crop ${Math.max(0, Math.round(m.cropped))}px), photo ends ${Math.round(m.titleLeft - m.drawnRight)}px before the title`
    );
}

// The -w640 sibling must be the same picture as its full file.
async function siblingsMatch(page) {
  if (SELFTEST || !existsSync(PHOTO_DIR)) return;
  const slots = readdirSync(PHOTO_DIR)
    .filter((f) => f.endsWith('.webp') && !f.endsWith('-w640.webp'))
    .map((f) => f.slice(0, -5));
  const missing = slots.filter((s) => !existsSync(join(PHOTO_DIR, `${s}-w640.webp`)));
  for (const s of missing) fail(`sibling  learn-discover/photos/${s}-w640.webp is missing (make it: cwebp -q 86 -resize 640 0 ${s}.webp -o ${s}-w640.webp)`);
  const pairs = slots.filter((s) => !missing.includes(s));
  const diffs = await page.evaluate(
    async ({ pairs, base }) => {
      const load = (u) =>
        new Promise((res) => {
          const i = new Image();
          i.onload = () => res(i);
          i.onerror = () => res(null);
          i.src = u;
        });
      const grey = (img) => {
        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 14;
        const x = c.getContext('2d');
        x.drawImage(img, 0, 0, 24, 14);
        const d = x.getImageData(0, 0, 24, 14).data;
        const g = [];
        for (let k = 0; k < d.length; k += 4) g.push(0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]);
        return g;
      };
      const out = {};
      for (const s of pairs) {
        const [a, b] = await Promise.all([load(`${base}${s}.webp`), load(`${base}${s}-w640.webp`)]);
        if (!a || !b) {
          out[s] = { err: true };
          continue;
        }
        const ga = grey(a),
          gb = grey(b);
        out[s] = {
          diff: ga.reduce((t, v, k) => t + Math.abs(v - gb[k]), 0) / ga.length,
          ratioA: a.naturalWidth / a.naturalHeight,
          ratioB: b.naturalWidth / b.naturalHeight,
          wB: b.naturalWidth,
          wA: a.naturalWidth,
        };
      }
      return out;
    },
    { pairs, base: `${origin}${BASE}/learn-discover/photos/` }
  );
  for (const [s, d] of Object.entries(diffs)) {
    if (d.err) fail(`sibling  ${s}: a file did not decode`);
    else if (d.diff > 12 || Math.abs(d.ratioA - d.ratioB) > 0.02)
      fail(
        `sibling  ${s}-w640.webp is not the same picture as ${s}.webp (grey diff ${d.diff.toFixed(1)}, aspect ${d.ratioA.toFixed(3)} vs ${d.ratioB.toFixed(3)}); regenerate it from the full file`
      );
    else if (d.wB > d.wA) fail(`sibling  ${s}-w640.webp (${d.wB}px) is wider than ${s}.webp (${d.wA}px)`);
  }
  if (REPORT) console.log(`siblings checked: ${Object.keys(diffs).length}`);
}

try {
  for (const dev of DEVICES) {
    for (const s of SURFACES.filter((x) => !SELFTEST || x.discover)) {
      // the selftest plants its fault in the Learning Zone only
      const ctx = await browser.newContext({ viewport: { width: dev.width, height: dev.height }, deviceScaleFactor: dev.dpr });
      const page = await ctx.newPage();
      await page.goto(`${origin}${BASE}/?${s.query}`, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
      await Promise.race([page.waitForLoadState('networkidle').catch(() => {}), new Promise((r) => setTimeout(r, SETTLE_CAP_MS))]);
      if (s.discover) await page.waitForSelector('.ld-hero', { timeout: 20000 }).catch(() => fail(`${s.id} @${dev.name}: the Learning Zone never rendered`));
      if (s.ready)
        await page
          .waitForFunction(
            (sel) => [...document.querySelectorAll(sel)].some((im) => im.complete && im.naturalWidth > 0 && im.getBoundingClientRect().width >= 40),
            s.ready,
            { timeout: 30000 }
          )
          .catch(() => fail(`${s.id} @${dev.name}: no finished picture in ${s.ready} within 30s, so there was nothing to measure`));
      // floor (2026-12-17): a page can finish settling with its pictures not yet drawn; on a slow runner
      // learn-home @desktop measured 0 while phone and tablet measured 1074 (PR #3232). A surface below its
      // floor is loaded and measured again, up to MEASURE_PASSES times, before it is called hollow; a page
      // that truly draws nothing still fails, and every re-measure is said in the log.
      let pics = [];
      for (let pass = 1; pass <= MEASURE_PASSES; pass++) {
        await loadEverything(page);
        pics = await measure(page);
        if (pics.length >= s.min) break;
        if (pass < MEASURE_PASSES) {
          console.log(`settle  ${s.id} @${dev.name}: ${pics.length} pictures on pass ${pass}, below ${s.min}; measuring again`);
          await page.waitForTimeout(REMEASURE_WAIT_MS);
        }
      }
      coverage.push([s.id, dev.name, pics.length]);
      if (pics.length < s.min) fail(`${s.id} @${dev.name}: measured ${pics.length} pictures, expected at least ${s.min} (hollow run)`);
      for (const p of pics) {
        const up = upscaleOf({ ...p, dpr: dev.dpr });
        const file = p.url.replace(`${origin}${BASE}/`, '');
        const key = `${s.id}@${dev.name} ${p.role}`;
        const line = `${key}  ${file}  box ${Math.round(p.boxW)}x${Math.round(p.boxH)} css  file ${p.fileW}x${p.fileH}  upscale ${up.toFixed(2)}x${p.srcset ? '' : '  (no srcset)'}`;
        // A srcset that claims more pixels than its file holds makes the browser trust a blurry file.
        const chosen = p.candidates.find((c) => c.url === p.url);
        if (chosen && chosen.w && chosen.trueW && chosen.trueW < chosen.w * 0.98)
          fail(`${line}  srcset says ${chosen.w}w but the file is ${chosen.trueW}px wide`);
        if (up <= MAX_UPSCALE) {
          if (REPORT) console.log(`ok    ${line}`);
          continue;
        }
        const larger = p.candidates.filter((c) => c.trueW > p.fileW);
        const known = KNOWN[key];
        if (larger.length) fail(`${line}  SIZES MISTAKE: ${larger.map((c) => `${c.trueW}px`).join(', ')} was offered and not chosen; fix the sizes attribute`);
        else if (s.discover) fail(`${line}  the Learning Zone has no stand-in for blur: give this slot a larger file`);
        else if (known && up <= known.max + 0.01) {
          knownSeen.add(key);
          console.log(`known ${line}  (source-limited: largest file the house has; ledger re-review ${known.reReview})`);
        } else fail(`${line}${known ? `  above its recorded ceiling ${known.max}x` : '  not in scripts/photo-sharpness-known.json'}`);
      }
      // PROBE_BREAK_CSS (proven to catch, DR-0076 §3): a stylesheet injected before the banner check, e.g. the framing that cut people off.
      if (process.env.PROBE_BREAK_CSS) await page.addStyleTag({ content: readFileSync(process.env.PROBE_BREAK_CSS, 'utf8') });
      if (s.discover) await wholeBanner(page, dev);
      if (s.discover && dev.name === 'desktop') await siblingsMatch(page);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

for (const k of Object.keys(KNOWN))
  if (!knownSeen.has(k) && !SELFTEST)
    console.log(`ledger: ${k} was not seen upscaled this run; if it is sharp now, delete its entry from photo-sharpness-known.json`);
console.log(`coverage: ${coverage.map(([s, d, n]) => `${s}@${d}=${n}`).join('  ')}`);
if (SELFTEST) {
  if (failures === 0) {
    console.error('photo-sharpness-probe SELFTEST FAILED: the 311px stand-ins were served and nothing was flagged; the probe cannot see blur');
    process.exit(1);
  }
  console.log(`photo-sharpness-probe selftest OK: the planted 311px photographs were caught (${failures} findings)`);
  process.exit(0);
}
if (failures) {
  console.error(`photo-sharpness-probe: ${failures} picture(s) drawn more than ${MAX_UPSCALE}x their file`);
  process.exit(1);
}
console.log(`photo-sharpness-probe: every measured Learn picture is within ${MAX_UPSCALE}x of its file`);
