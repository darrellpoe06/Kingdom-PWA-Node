// readable-sweep: can a person read every word on every screen, in every look? (DR-2429)
//
// Darrell 2026-12-27: "why would we have any gaps like that?" On the black look, Bold, Box and Underline drew
// black letters on a black page, and every gate was green: the contrast guard reads the theme's own table,
// and an ink written inside a component is in no table. This opens each registered screen in a real browser,
// puts each look on it, and measures the color of every word against what is truly behind it.
//
// FAILS a word under FLOOR (2.6 to 1: it cannot be read). COUNTS words under 4.5 and prints them, never fails
// on them. A word over a picture or a gradient is not judged; there is no one color behind it.
// PROVEN TO CATCH: --break=ink plants a word in the page's own color and must fail on it alone.
// Usage: node scripts/e2e/readable-sweep.mjs [distDir] [--only=a,b] [--themes=midnight,night] [--visits=sample] [--break=ink]
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRegistry, distinctRoutes, BASE, MIN_SURFACES } from './surface-sweep.mjs';

export const FLOOR = 2.6;
export const AA = 4.5;

/** Every key in the theme table, read from its own file. Pure. */
export function parseThemes(source) {
  const at = source.indexOf('export const THEMES = [');
  return [...source.slice(at, source.indexOf('];', at)).matchAll(/\{\s*key:\s*'([^']+)'/g)].map((m) => m[1]);
}

/** Runs in the page: every visible word's contrast with what is behind it. */
export function measure() {
  const parse = (c) => {
    const m = String(c).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (top, under) => ({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a),
    a: 1,
  });
  const lum = (c) => {
    const f = [c.r, c.g, c.b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
  };
  const out = [];
  let words = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.nodeValue.replace(/\s+/g, ' ').trim();
    const el = n.parentElement;
    if (text.length < 2 || !/[A-Za-z0-9]/.test(text) || !el || el.closest('script,style,noscript,option,[aria-hidden="true"],svg')) continue;
    const box = el.getBoundingClientRect();
    if (box.width < 3 || box.height < 3) continue;
    const st = getComputedStyle(el);
    if (st.visibility === 'hidden' || st.display === 'none' || /text/.test(st.webkitBackgroundClip || st.backgroundClip || '')) continue;
    if (el.closest(':disabled,[aria-disabled="true"]')) continue;
    let faded = 1;
    let image = false;
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      faded *= Number(s.opacity);
      if (s.backgroundImage !== 'none' && !(layers.length && layers.at(-1).a === 1)) image = true;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0 && !(layers.length && layers.at(-1).a === 1)) layers.push(c);
      if (s.position === 'fixed' || s.position === 'absolute') if (!layers.length) image = true; // floats over something unknown
    }
    if (image || faded < 0.35) continue;
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (const c of layers.reverse()) bg = over(c, bg);
    const ink = parse(st.color);
    if (!ink) continue;
    const fg = over({ ...ink, a: ink.a * faded }, bg);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
    words += 1;
    const hex = (c) => `#${[c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    if (ratio < 4.5)
      out.push({
        ratio,
        on: `${hex(fg)} on ${hex(bg)}`,
        text: text.slice(0, 48),
        cls: String(el.className && el.className.baseVal === undefined ? el.className : '').slice(0, 110),
        style: (el.getAttribute('style') || '').slice(0, 80),
        tag: el.tagName.toLowerCase(),
      });
  }
  return { words, low: out };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1]);
if (isMain) {
  const argv = process.argv.slice(2);
  const opt = (k) => (argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || '';
  const root = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
  const DIST = argv.find((a) => !a.startsWith('--')) || root('app/dist');
  if (!existsSync(join(DIST, 'index.html'))) {
    console.error('readable-sweep: build the app first');
    process.exit(2);
  }
  const entries = parseRegistry(readFileSync(root('app/src/surfaces.js'), 'utf8'));
  const themes = opt('themes') ? opt('themes').split(',') : parseThemes(readFileSync(root('app/src/lib/theme-css.js'), 'utf8'));
  if (entries.length < MIN_SURFACES || themes.length < 2) {
    console.error(`readable-sweep: read ${entries.length} screens and ${themes.length} looks; the parser is broken`);
    process.exit(2);
  }
  const only = opt('only') ? opt('only').split(',') : null;
  const routes = distinctRoutes(only ? entries.filter((e) => only.includes(e.id)) : entries);
  const MIME = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.png': 'image/png',
  };
  const server = createServer((req, res) => {
    let path = (req.url || '/').split('?')[0].replace(BASE, '') || '/';
    if (path === '/') path = '/index.html';
    const file = normalize(join(DIST, path));
    const ok = file.startsWith(normalize(DIST)) && existsSync(file) && extname(file);
    res.writeHead(200, { 'Content-Type': ok ? MIME[extname(file)] || 'application/octet-stream' : 'text/html' });
    res.end(readFileSync(ok ? file : join(DIST, 'index.html')));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const pw = 'playwright-core';
  const { chromium } = await import(/* @vite-ignore */ pw);
  let browser;
  try {
    browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : { channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  }
  const worst = new Map();
  const faint = new Map();
  let words = 0;
  let judged = 0;
  let visited = 0;
  try {
    // Twice: as a visitor, and inside the sample family, whose books, jobs and lists fill the screens.
    const visits = [...(opt('visits') === 'sample' ? [] : routes.map((r) => ({ ...r, as: '' }))), ...routes.map((r) => ({ ...r, as: 'sample ' }))];
    for (const { route, entry, as } of visits) {
      const context = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'America/Chicago', serviceWorkers: 'block' });
      const page = await context.newPage();
      await page.addInitScript(() => {
        localStorage.setItem('poe-landing-seen', '1');
        localStorage.setItem('poetech.help.tour.v1', 'seen');
      });
      await page.goto(`${origin}${BASE}/${route}${as ? '&demo=family-of-4' : ''}`, { waitUntil: 'networkidle', timeout: 9000 }).catch(() => {});
      await page.waitForSelector('main', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(900);
      if (as) {
        // The sample opens on its own welcome card; go in past it.
        const card = page.locator('[aria-labelledby="demo-welcome-h"] button').last();
        if (await card.count()) await card.click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(300);
      }
      await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
      for (const theme of themes) {
        await page.evaluate((t) => document.querySelectorAll('[data-theme]').forEach((e) => e.setAttribute('data-theme', t)), theme);
        if (opt('break') === 'ink')
          await page.evaluate(() => {
            const p = document.createElement('p');
            p.id = 'planted';
            p.textContent = 'planted word';
            (document.querySelector('main') || document.body).prepend(p);
            p.style.cssText = 'background:#777777;color:#777777';
          });
        const m = await page.evaluate(measure);
        words += m.words;
        judged += 1;
        for (const x of m.low) {
          const key = `${x.cls}|${x.style}|${x.tag}|${theme}`;
          const into = x.ratio < FLOOR ? worst : faint;
          if (!into.has(key)) into.set(key, { ...x, theme, at: as + entry.id, n: 0 });
          into.get(key).n += 1;
        }
        await page.evaluate(() => document.querySelectorAll('#planted').forEach((e) => e.remove()));
      }
      visited += 1;
      await context.close();
    }
    if (visited !== (opt('visits') === 'sample' ? 1 : 2) * routes.length) throw new Error('readable-sweep: a screen was not visited');
  } finally {
    await browser.close().catch(() => {});
    server.close();
  }
  const show = (x) =>
    `${x.ratio.toFixed(2)}  ${x.on}  ${x.theme.padEnd(10)} ${x.at.padEnd(27)} x${x.n} <${x.tag}> "${x.text}"  ${x.cls} ${x.style ? `{${x.style}}` : ''}`;
  const list = [...worst.values()].sort((a, b) => a.ratio - b.ratio);
  console.log(
    `readable-sweep: ${visited} visits to ${routes.length} screens (as a visitor, inside the sample family) x ${themes.length} looks = ${judged} pages, ${words} words measured; ${list.length} kinds cannot be read (< ${FLOOR}), ${faint.size} kinds are faint (< ${AA})`
  );
  if (process.env.READABLE_FAINT) for (const x of [...faint.values()].sort((a, b) => a.ratio - b.ratio)) console.log(`faint  ${show(x)}`);
  if (judged !== visited * themes.length || words < judged * 5) {
    console.error('readable-sweep: too little was measured to say anything');
    process.exit(1);
  }
  if (opt('break') === 'ink') {
    const caught = list.some((x) => x.text === 'planted word');
    console.log(caught ? 'readable-sweep: the planted word was CAUGHT' : 'readable-sweep: PLANTED WORD NOT CAUGHT');
    process.exit(caught ? 0 : 1);
  }
  for (const x of list) console.error(`cannot be read  ${show(x)}`);
  process.exit(list.length ? 1 : 0);
}
