// Look only: in each app, signed out, press Continue with Google and say where it goes. Signs nobody in.
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' });
for (const path of ['/properties/app/', '/moore/app/', '/tlc/app/']) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  try {
    await p.goto('https://poetech.us' + path, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(7000);
    const g = () => p.getByRole('button', { name: /google/i }).first();
    if (!(await g().isVisible().catch(() => false))) {
      for (const n of [/^user login/i, /^sign in$/i, /sign in/i, /log ?in/i, /create a profile/i, /^menu/i, /sign in/i, /account/i]) {
        const s = p.getByRole('button', { name: n }).or(p.getByRole('link', { name: n })).first();
        if (await s.isVisible().catch(() => false)) { await s.click().catch(() => {}); await p.waitForTimeout(3000); if (await g().isVisible().catch(() => false)) break; }
      }
    }
    if (!(await g().isVisible().catch(() => false))) { console.log(path, 'GOOGLE IN PAGE', /google/i.test(await p.locator('body').innerHTML()), 'BUTTONS', (await p.locator('button').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 60).join(' ; ')); console.log(path, 'NO BUTTON:', (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(-500)); continue; }
    const name = await g().innerText();
    const pop = ctx.waitForEvent('page', { timeout: 15000 }).catch(() => null);
    await g().click();
    await p.waitForTimeout(6000);
    const q = (await Promise.race([pop, p.waitForTimeout(3000).then(() => null)])) || p;
    await q.waitForTimeout(3000);
    console.log(path, '|', name.trim(), '|', new URL(q.url()).host, '|', (await q.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 220));
  } catch (e) { console.log(path, 'ERR', String(e).slice(0, 200)); }
  await ctx.close();
}
await b.close();
