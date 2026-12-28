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
  const d = await p.evaluate(() => ({ book: document.querySelector('[data-testid="tlc-home-schedule"]')?.getBoundingClientRect().top ?? -1, swatches: [...document.querySelectorAll('button[aria-label*="theme" i], button[title*="midnight" i], button[title*="night" i]')].length, careers: /Careers/.test(document.body.innerText), join: /Join the team/i.test(document.querySelector('[data-testid="tlc-home"]')?.innerText || '') }));
  (d.book >= 0 && d.swatches === 0 && d.careers && !d.join ? ok : fail)(`${name}: new design live: color-buttons=${d.swatches}, Careers=${d.careers}, Join-the-team-on-home=${d.join}`);
  // Headshots are lazy: bring each card on screen, wait, then count what really drew (all seven expected).
  await p.evaluate(async () => { for (const i of document.querySelectorAll('#tlc-find-team img')) { i.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 400)); if (!i.complete) await new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 15000); }); } });
  const faces = await p.evaluate(() => [...document.querySelectorAll('#tlc-find-team a')].map((c) => { const i = c.querySelector('img'); return { who: (c.querySelector('h3, h4, strong')?.innerText || c.innerText.split('\n')[0]).trim(), w: i ? i.naturalWidth : 0 }; }));
  const drawn = faces.filter((f) => f.w > 0).length;
  (faces.length === 7 && drawn === 7 ? ok : fail)(`${name}: headshots drawn ${drawn} of ${faces.length} cards ${JSON.stringify(faces)}`);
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
// The client portal: does the address open the practice's portal, behind a sign-in?
const src = readFileSync('app/src/lib/tlc-practice.js', 'utf8');
const portalUrl = (src.match(/portalUrl: '([^']+)'/) || [])[1] || 'https://www.therapyportal.com/p/tlctherapy61820/';
for (let run = 1; run <= 3; run++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, userAgent: UA });
  const p = await ctx.newPage(); const open = new Set();
  p.on('request', (q) => open.add(q)); p.on('requestfinished', (q) => open.delete(q)); p.on('requestfailed', (q) => open.delete(q));
  const t0 = Date.now(); const since = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';
  const r = await p.goto(portalUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null); const dom = since();
  const shown = await p.getByText('Log In', { exact: true }).first().waitFor({ state: 'visible', timeout: 45000 }).then(() => since()).catch(() => null);
  const loaded = await p.waitForLoadState('load', { timeout: 45000 }).then(() => since()).catch(() => 'not within 45s');
  const idle = await p.waitForLoadState('networkidle', { timeout: 20000 }).then(() => since()).catch(() => 'never (20s more)');
  const pending = [...new Set([...open].map((q) => q.resourceType() + ' ' + new URL(q.url()).hostname))];
  (r && r.status() === 200 && shown ? ok : fail)(`portal run ${run}: status=${r ? r.status() : 0} document=${dom} LogIn-visible=${shown || 'NEVER'} load=${loaded} network-idle=${idle} still-open=${JSON.stringify(pending)}`);
  if (run === 1) await still(p, 'portal-phone');
  if (shown) {
    // Can a person reach the sign-in form? Opens it and types nothing.
    const reject = p.getByRole('button', { name: 'Reject', exact: true });
    if (await reject.count()) await reject.first().click().catch(() => {});
    await p.getByText('Log In', { exact: true }).first().click().catch(() => {});
    const form = await p.locator('input[type="password"], input[type="email"], input[name*="user" i]').first().waitFor({ state: 'visible', timeout: 30000 }).then(() => since()).catch(() => null);
    (form ? ok : fail)(`portal run ${run}: sign-in field after Log In = ${form || 'did not appear'} at ${new URL(p.url()).hostname}${new URL(p.url()).pathname}`);
    if (run === 1) await still(p, 'portal-signin-phone');
  }
  await ctx.close();
}
// The scheduler: what kinds of appointment does it offer?
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, userAgent: UA });
  const p = await ctx.newPage(); const r = await p.goto('https://tlctherapysolutions-scheduleappointment.as.me/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await p.waitForTimeout(3000);
  const t = await p.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '));
  console.log(`scheduler -> ${r ? r.status() : 0} final=${p.url()} in-person=${(t.match(/\bin[- ]person\b/gi) || []).length} telehealth/virtual/video=${(t.match(/telehealth|virtual|video/gi) || []).length}`);
  console.log('     scheduler text: ' + t.replace(/\n+/g, ' | ').slice(0, 1500));
  await still(p, 'scheduler-phone'); await ctx.close();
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
