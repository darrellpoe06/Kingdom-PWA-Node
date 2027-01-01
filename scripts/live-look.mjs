import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' });
const t = await (await fetch('https://poetech.us/poetech-app/', { cache: 'no-store' })).text();
console.log('BUILD', (t.match(/assets\/index-[\w-]+\.js/) || [])[0]);
for (const h of ['https://poetech.tail5a2f35.ts.net/sb', 'https://poetech.us/sb']) {
  try {
    const r = await fetch(`${h}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('https://poetech.us/lovecorner/app/?oauth_popup=1')}`, { redirect: 'manual' });
    console.log('OLDROAD', h, r.status, r.headers.get('location') || (await r.text()).slice(0, 120));
  } catch (e) { console.log('OLDROAD', h, String(e).slice(0, 100)); }
}
const g = await fetch('https://poetech.us/google-again?redirect_to=x', { redirect: 'manual' });
console.log('AGAIN', g.status, g.headers.get('location'));
for (const a of ['tlc', 'lovecorner', 'properties', 'moore']) {
  const p = await (await b.newContext({ viewport: { width: 412, height: 900 }, hasTouch: true, isMobile: true })).newPage();
  try {
    await p.goto(`https://poetech.us/${a}/app/?google_go=1`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await p.waitForURL(/accounts\.google\.com/, { timeout: 30000 }).catch(() => {});
    console.log('GO', a, p.url().split('?')[0]);
  } catch (e) { console.log('GO', a, String(e).slice(0, 120)); }
  await p.close();
}
const p = await (await b.newContext({ viewport: { width: 412, height: 900 } })).newPage();
await p.goto('https://poetech.us/tlc/app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await p.waitForTimeout(4000);
console.log('TLC', JSON.stringify((await p.locator('button').allInnerTexts()).slice(0, 25)));
await b.close();
