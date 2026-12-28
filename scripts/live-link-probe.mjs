// Read-only visit to the live TLC pages: screenshots printed as base64, plus the payment endpoint's answers.
import { chromium } from 'playwright';

const SITE = 'https://poetech.us';
const PAGES = [
  ['door', '/tlc/'],
  ['app', '/tlc/app/'],
];
const SIZES = [
  ['phone', { width: 390, height: 844 }],
  ['desktop', { width: 1280, height: 860 }],
];

const browser = await chromium.launch();
for (const [size, viewport] of SIZES) {
  for (const [name, path] of PAGES) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const res = await page.goto(SITE + path, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => ({ status: () => e.message }));
    await page.waitForTimeout(5000);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(`PAGE ${size}-${name} status=${res.status()} url=${page.url()} title=${JSON.stringify(await page.title())} pageErrors=${errors.length} overflowPx=${wide}`);
    const b64 = (await page.screenshot({ type: 'jpeg', quality: 70 })).toString('base64');
    console.log(`SHOT ${size}-${name} BEGIN`);
    for (let i = 0; i < b64.length; i += 4000) console.log(`B64 ${b64.slice(i, i + 4000)}`);
    console.log(`SHOT ${size}-${name} END`);
    await page.close();
  }
}
await browser.close();

const get = await fetch(`${SITE}/api/tlc-pay`);
console.log(`API GET /api/tlc-pay ${get.status} ${await get.text()}`);
for (const action of ['report', 'link', 'refund']) {
  const r = await fetch(`${SITE}/api/tlc-pay`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action }) });
  console.log(`API signed-out POST ${action} ${r.status}`);
}
