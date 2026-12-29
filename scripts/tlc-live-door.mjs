// tlc-live-door: the LIVE TLC door, read from a runner (the sandbox has no
// route to poetech.us). Read-only: opens public pages, follows public links,
// signs in nowhere, writes nothing. Stills leave as an artifact and, small,
// in the log between STILL-BEGIN/STILL-END marks.
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const DOOR = 'https://poetech.us/tlc/app/';
const out = 'tlc-live'; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] }).catch(() => chromium.launch({ args: ['--no-sandbox'] }));
let bad = 0; const fail = (m) => { bad++; console.log('FAIL ' + m); }; const ok = (m) => console.log('OK   ' + m);
const still = async (p, name, full = false) => {
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  const jpg = await p.screenshot({ type: 'jpeg', quality: 55, fullPage: full, scale: 'css' });
  console.log(`STILL-BEGIN ${name}`); console.log(jpg.toString('base64')); console.log(`STILL-END ${name}`);
};
const SIZES = [['phone', 390, 844], ['fold-cover', 344, 882], ['fold-open', 690, 829], ['tablet', 820, 1180], ['desktop', 1440, 900]];
let links = null;
for (const [name, w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e.message)));
  await p.goto(DOOR, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  const home = await p.waitForSelector('[data-testid="tlc-home"]', { timeout: 30000 }).catch(() => null);
  if (!home) { fail(`${name}: the door's home never rendered`); await still(p, `${name}-broken`); await ctx.close(); continue; }
  await p.waitForTimeout(1500);
  if (name === 'phone' || name === 'desktop') await still(p, `${name}-1-welcome`);
  const go = p.getByRole('button', { name: 'Continue without an account' });
  if (await go.count()) { await go.first().click(); await p.waitForTimeout(1000); }
  const m = await p.evaluate(() => {
    const t = document.body.innerText;
    return {
      theme: document.querySelector('[data-theme]')?.getAttribute('data-theme'),
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      signIn: /sign in/i.test(t), inPerson: (t.match(/\bin[- ]person\b/gi) || []).length,
      tele: (t.match(/telehealth/gi) || []).length, team: /team of licensed mental health professionals/i.test(t),
      faith: /Christ-Centered if Desired/i.test(t),
      staff: ['Inquiries', 'Client Growth', 'Revenue', 'Onboarding'].filter((s) => new RegExp(`\\b${s}\\b`).test(t)),
      hrefs: [...document.querySelectorAll('a[href^="http"]')].map((a) => ({ text: a.innerText.trim().replace(/\s+/g, ' ').slice(0, 60), href: a.href })),
      imgs: [...document.querySelectorAll('img')].map((i) => ({ src: i.currentSrc || i.src, w: i.naturalWidth, alt: i.alt })),
    };
  });
  const line = `${name} ${w}x${h}: theme=${m.theme} overflow=${m.over}px errors=${errs.length} telehealth=${m.tele} in-person=${m.inPerson} team-line=${m.team} faith-if-desired=${m.faith} sign-in-offered=${m.signIn} staff-screens-shown=${JSON.stringify(m.staff)}`;
  (m.theme === 'tlcblue' && m.over === 0 && errs.length === 0 && m.inPerson === 0 && m.staff.length === 0 ? ok : fail)(line);
  if (errs.length) console.log('     ' + errs.slice(0, 3).join(' | '));
  const openTeam = p.getByRole('button', { name: /^Meet our/ });
  if (await openTeam.count() && await openTeam.first().isVisible()) { await openTeam.first().click(); await p.waitForTimeout(600); console.log('     ' + name + ': opened the care team (phone section)'); }
  const d = await p.evaluate(() => ({ book: document.querySelector('[data-testid="tlc-home-schedule"]')?.getBoundingClientRect().top ?? -1, swatches: [...document.querySelectorAll('button[aria-label*="theme" i]:not([aria-label*="header" i]), button[title*="midnight" i], button[title*="night" i]')].length, careers: /Careers/.test(document.body.innerText), join: /Join the team/i.test(document.querySelector('[data-testid="tlc-home"]')?.innerText || '') }));
  (d.book >= 0 && d.swatches === 0 && d.careers && !d.join ? ok : fail)(`${name}: new design live: color-buttons=${d.swatches}, Careers=${d.careers}, Join-the-team-on-home=${d.join}`);
  // Headshots are lazy: bring each card on screen, wait, then count what really drew (all seven expected).
  await p.evaluate(async () => { for (const i of document.querySelectorAll('#tlc-find-team img')) { i.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 400)); if (!i.complete) await new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 15000); }); } });
  const faces = await p.evaluate(() => [...document.querySelectorAll('#tlc-find-team a')].map((c) => { const i = c.querySelector('img'); return { who: (c.querySelector('h3, h4, strong')?.innerText || c.innerText.split('\n')[0]).trim(), w: i ? i.naturalWidth : 0 }; }));
  const drawn = faces.filter((f) => f.w > 0).length;
  (faces.length === 8 && drawn === 8 ? ok : fail)(`${name}: headshots drawn ${drawn} of ${faces.length} cards ${JSON.stringify(faces)}`);
  const card = p.locator('#tlc-find-team a', { hasText: 'Jeffrey Boyd' });
  const jb = (await card.count()) === 1 ? await card.evaluate((c) => { const i = c.querySelector('img'); const r = c.getBoundingClientRect(); return { text: c.innerText.replace(/\s+/g, ' '), href: c.href, natural: i ? i.naturalWidth : 0, src: i ? i.src : '', visible: r.width > 0 && r.height > 0, inside: r.left >= 0 && r.right <= document.documentElement.clientWidth + 1 }; }) : null;
  (jb && jb.natural > 0 && jb.visible && jb.inside && /specialist/i.test(jb.text) ? ok : fail)(`${name}: Jeffrey Boyd card ${JSON.stringify(jb)}`);
  if (jb) { const j = await card.screenshot({ type: 'jpeg', quality: 60, scale: 'css' }).catch(() => null); if (j && (name === 'phone' || name === 'desktop' || name === 'fold-cover')) { console.log(`STILL-BEGIN ${name}-5-boyd`); console.log(j.toString('base64')); console.log(`STILL-END ${name}-5-boyd`); } }
  await p.locator('#tlc-find-team').screenshot({ path: `${out}/${name}-4-team.png` }).catch(() => {});
  if (name === 'phone' || name === 'desktop') { const j = await p.locator('#tlc-find-team').screenshot({ type: 'jpeg', quality: 55, scale: 'css' }).catch(() => null); if (j) { console.log(`STILL-BEGIN ${name}-4-team`); console.log(j.toString('base64')); console.log(`STILL-END ${name}-4-team`); } }
  await still(p, `${name}-2-home`); if (name === 'phone' || name === 'fold-cover') await still(p, `${name}-3-home-full`, true);
  if (!links) links = m;
  await ctx.close();
}
// What the live home links to, and whether each answers.
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-F946U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
const get = async (url) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 25000); try { const r = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow', signal: c.signal }); const body = await r.text(); return { s: r.status, final: r.url, body }; } catch (e) { return { s: 0, final: url, body: String(e) }; } finally { clearTimeout(t); } };
if (links) {
  const uniq = [...new Map(links.hrefs.map((l) => [l.href, l])).values()];
  console.log(`live home: ${links.hrefs.length} outside links, ${uniq.length} distinct`);
  for (const l of links.hrefs) console.log(`     "${l.text}" -> ${l.href}`);
  for (const l of uniq) { const r = await get(l.href); (r.s === 200 ? ok : fail)(`link ${l.href} -> ${r.s} ${r.final}`); }
  const heads = links.imgs.filter((i) => /zyrosite|headshot|team/i.test(i.src));
  console.log(`live home images: ${links.imgs.length}; ${links.imgs.filter((i) => i.w === 0).length} failed to load`);
  console.log(`     headshot-like images loaded: ${heads.filter((i) => i.w > 0).length}`);
}
// The scheduler: what kinds of appointment does it offer?
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, userAgent: UA });
  const p = await ctx.newPage(); const r = await p.goto('https://tlctherapysolutions-scheduleappointment.as.me/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await p.waitForTimeout(3000);
  const t = await p.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '));
  console.log(`scheduler -> ${r ? r.status() : 0} final=${p.url()} in-person=${(t.match(/\bin[- ]person\b/gi) || []).length} telehealth/virtual/video=${(t.match(/telehealth|virtual|video/gi) || []).length}`);
  console.log('     scheduler text: ' + t.replace(/\n+/g, ' | ').slice(0, 1500));
  await still(p, 'scheduler-phone');
  // Who can be booked: open the individual session's times. Nothing is chosen, typed or submitted.
  const books = p.getByRole('button', { name: /book/i });
  console.log('     scheduler book buttons: ' + await books.count());
  if (await books.count() > 1) {
    await books.nth(1).click().catch(() => {}); await p.waitForTimeout(5000);
    const u = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    console.log(`     after BOOK: url=${p.url()} names-Boyd=${/Boyd/i.test(u)}`);
    console.log('     after BOOK text: ' + u.slice(0, 1200));
    await still(p, 'scheduler-book-phone');
  }
  await ctx.close();
}
// The other doors still open with their own look.
for (const face of ['/lovecorner/app/', '/moore/app/', '/properties/app/', '/poetech-app/', '/']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e.message)));
  const r = await p.goto('https://poetech.us' + face, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(1500);
  const m = await p.evaluate(() => ({ theme: document.querySelector('[data-theme]')?.getAttribute('data-theme') || '-', chars: document.body.innerText.length, title: document.title }));
  (r && r.status() === 200 && m.chars > 50 && m.theme !== 'tlcblue' && errs.length === 0 ? ok : fail)(`other door ${face} -> ${r ? r.status() : 0} theme=${m.theme} text=${m.chars} errors=${errs.length} title="${m.title}"`);
  await ctx.close();
}
await browser.close();
console.log(bad ? `RESULT: ${bad} check(s) failed` : 'RESULT: every live check passed');
process.exit(bad ? 1 : 0);
