import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
mkdirSync('look', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const step = async (name, f) => { try { console.log(name, '=>', await f()); } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 200)); } };
const wait = (ms) => p.waitForTimeout(ms);
const text = () => p.evaluate(() => document.querySelector('main').innerText);
const A = 'https://poetech.us/lovecorner/app/';
await p.goto(`${A}?view=church&sub=calendar`); await wait(12000);
await step('New Years Eve on Jan 1', async () => /New Year's Eve Service/.test(await text()));
await p.screenshot({ path: 'look/cal.png' });
await step('months before', async () => {
  const out = [];
  for (let i = 0; i < 11; i += 1) {
    await p.locator('main button', { hasText: '→' }).first().click(); await wait(2500);
    const t = await text();
    out.push(`${(t.match(/[A-Z][a-z]{2} 2027/) || [''])[0]}: ${(t.match(/[^\n]*before[^\n]*\n[\s\S]{0,140}/i) || ['none'])[0].replace(/\n+/g, ' / ')}`);
  }
  return out.join('\n   ');
});
await p.screenshot({ path: 'look/before.png', fullPage: true });
await p.goto(`${A}?view=church&sub=calendar`); await wait(9000);
let link = '';
await step('flyer', async () => {
  await p.getByRole('button', { name: 'List' }).first().click(); await wait(1500);
  await p.locator('main button', { hasText: 'Haircuts' }).first().click(); await wait(1500);
  await p.screenshot({ path: 'look/thing.png' });
  link = await p.evaluate(() => (document.body.innerHTML.match(/\/lovecorner\/flyer\/[\w-]+/) || [''])[0]);
  const html = await (await fetch(`https://poetech.us${link}`)).text();
  return `${link} ${(html.match(/<meta property="og:[^>]+>/g) || []).join(' ')}`;
});
await step('flyer opens in the app', async () => {
  await p.goto(`https://poetech.us${link}`); await wait(12000);
  await p.screenshot({ path: 'look/flyer.png' });
  return `${p.url()} ${/Haircuts/.test(await text())}`;
});
await step('month plays', async () => {
  await p.goto(`${A}?view=church&sub=posts`); await wait(9000);
  await p.locator('summary', { hasText: 'watch again' }).click(); await wait(5000);
  await p.locator('a', { hasText: 'April 2026' }).click(); await wait(5000);
  await p.screenshot({ path: 'look/play.png' });
  const r = await p.locator('[data-testid=floating-player]').boundingBox();
  return JSON.stringify(r) + ' ' + p.url();
});
await b.close();
