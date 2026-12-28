// Read-only: does the live TLC app serve the test-payment panel?
import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
const scripts = [];
page.on('response', (r) => { if (r.url().endsWith('.js')) scripts.push(r); });
await page.goto('https://poetech.us/tlc/app/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(5000);
const marks = ['Test self-pay', 'Practice money only', '/api/tlc-pay'];
const seen = new Map(marks.map((m) => [m, false]));
for (const r of scripts) {
  const text = await r.text().catch(() => '');
  for (const m of marks) if (text.includes(m)) seen.set(m, true);
}
console.log(`API scripts read: ${scripts.length}`);
for (const [m, ok] of seen) console.log(`API served "${m}": ${ok}`);
await browser.close();
