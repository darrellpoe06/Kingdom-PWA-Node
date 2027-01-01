import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' });
const see = async (p) => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
for (const [path, press] of [['/tlc/app/', [/^sign in$/i]], ['/properties/app/', [/^← back$/i, /sign in|log in|i live here|tenant|i already/i]]]) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('https://poetech.us' + path, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(8000);
  for (const n of press) { const x = p.getByRole('button', { name: n }).first(); console.log(path, 'press', String(n), await x.isVisible().catch(() => false)); await x.click({ timeout: 5000 }).catch((e) => console.log(path, String(e).slice(0, 90))); await p.waitForTimeout(3500); console.log(path, 'SEES', (await see(p)).slice(0, 1400)); }
  const g = p.getByRole('button', { name: /google/i }).first();
  if (await g.count()) { const pop = ctx.waitForEvent('page', { timeout: 9000 }).catch(() => null); await g.click().catch((e) => console.log(path, String(e).slice(0, 120))); const q = (await pop) || p; await q.waitForTimeout(5000); console.log(path, 'GOOGLE', new URL(q.url()).host, (await see(q)).slice(0, 90)); } else console.log(path, 'NO GOOGLE');
  await ctx.close();
}
await b.close();
