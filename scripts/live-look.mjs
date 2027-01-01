import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' });
for (const a of ['poetech-app', 'tlc/app', 'lovecorner/app', 'properties/app', 'moore/app']) {
  const p = await (await b.newContext({ viewport: { width: 412, height: 900 } })).newPage();
  await p.goto(`https://poetech.us/${a}/`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(4000);
  const src = await p.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets/.test(s)).slice(0, 2));
  let g = await p.getByText(/Continue with Google/i).count();
  if (!g) {
    await p.locator('button:visible', { hasText: /^sign in$/i }).first().click({ timeout: 8000 }).catch((e) => console.log('CLICK', a, String(e).slice(0, 90)));
    await p.waitForTimeout(2500);
    g = await p.getByText(/Continue with Google/i).count();
  }
  console.log('LOOK', a, 'google buttons', g, JSON.stringify(src));
  await p.close();
}
await b.close();
