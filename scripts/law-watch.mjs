#!/usr/bin/env node
// =============================================================================
// law-watch — the laws behind our papers are read again every week (DR-2277)
// =============================================================================
// Darrell, 2026-12-23: "PoeTech should be also perpetually reviewing laws for
// tenants and landlords etc... built in... make sense?"
//
// Each page in LAW_PAGES (jurisdictions.js) is opened on the legislature's own
// site and read three ways:
//   newer    a Public Act on the page is newer than the one we read it at
//   gone     words our papers rest on are no longer there
//   unread   the page did not answer: said as unread, never as "unchanged"
// It decides nothing and edits no paper. It tells the family which law moved and
// which papers use it; a person reads it, and the registry is changed by hand.
// Plain code, no AI, no key. Budget: five pages, two tries each.
//   node scripts/law-watch.mjs --selftest
//   node scripts/law-watch.mjs --out=/tmp/law.json
// =============================================================================
import { writeFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';
import { LAW_PAGES } from '../app/src/modules/properties/jurisdictions.js';

const AGENT = 'Mozilla/5.0 (PoeTech law-watch)';

const plain = (html) =>
  String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&#8209;|&#8211;|[\u2010-\u2013]/g, '-')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ');

const act = (s) => {
  const m = /(\d{2,3})-(\d{1,4})/.exec(String(s || ''));
  return m ? Number(m[1]) * 10000 + Number(m[2]) : 0;
};

/** The newest Illinois Public Act named in the page's own source lines. */
export function newestAct(text) {
  let best = '';
  for (const line of plain(text).matchAll(/\(Source: ([^)]*)\)/g))
    for (const m of line[1].matchAll(/\b\d{2,3}-\d{1,4}\b/g)) if (act(m[0]) > act(best)) best = m[0];
  return best;
}

/** One page against what we read: { state: 'same' | 'changed' | 'unread', why }. */
export function readPage(page, html) {
  const text = plain(html || '');
  if (text.length < 300) return { state: 'unread', why: 'the page did not open' };
  const gone = (page.says || []).filter((w) => !text.toLowerCase().includes(w.toLowerCase()));
  // A page with none of our words is the wrong page or an error page, not a new law.
  if (page.says?.length && gone.length === page.says.length) return { state: 'unread', why: 'the page opened without the law on it' };
  const newest = newestAct(html);
  if (!page.actAt.startsWith('Pub.') && act(newest) > act(page.actAt))
    return { state: 'changed', why: `now stands at Public Act ${newest}; we read it at ${page.actAt}` };
  if (gone.length) return { state: 'changed', why: `no longer says: ${gone.join('; ')}` };
  return { state: 'same', why: '' };
}

// THE STATE'S SITE SENDS ITS OWN CERTIFICATE AND NOT THE ONE THAT SIGNED IT
// (measured 2026-12-24: UNABLE_TO_VERIFY_LEAF_SIGNATURE on all five Illinois
// pages). A browser fetches the missing one from the address written inside the
// certificate; so does this. It is never trusted by itself: the page is read only
// if the whole chain ends at a root this machine already trusts.
const get = (mod, url, opts = {}) =>
  new Promise((done, fail) => {
    const q = mod.get(url, { timeout: 30000, headers: { 'User-Agent': AGENT }, ...opts }, (r) => {
      const parts = [];
      r.on('data', (d) => parts.push(d));
      r.on('end', () => done({ status: r.statusCode, to: r.headers.location, body: Buffer.concat(parts) }));
    });
    q.on('timeout', () => q.destroy(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })));
    q.on('error', fail);
  });

/** The address of the signing certificate, as the site's own certificate gives it. */
const signerOf = (host) =>
  new Promise((done, fail) => {
    // Looked at, never read from: nothing is sent or received on this connection.
    const c = tls.connect({ host, port: 443, servername: host, rejectUnauthorized: false, timeout: 30000 }, () => {
      const at = c.getPeerCertificate().infoAccess?.['CA Issuers - URI']?.[0];
      c.destroy();
      done(at);
    });
    c.on('timeout', () => c.destroy(new Error('timeout')));
    c.on('error', fail);
  });

export async function openWithSigner(url, hops = 0) {
  const at = await signerOf(new URL(url).hostname);
  if (!at) return { status: 0 };
  const der = (await get(at.startsWith('https:') ? https : http, at)).body;
  const r = await get(https, url, { ca: [...tls.rootCertificates, new X509Certificate(der).toString()] });
  if (r.status >= 300 && r.status < 400 && r.to && hops < 3) return openWithSigner(new URL(r.to, url).href, hops + 1);
  return r;
}

// WHY it did not open is kept (2026-12-24): five pages were unread for a reason
// nobody could see, so nobody could fix it.
async function open(url) {
  let why = '';
  for (let i = 0; i < 2; i += 1) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(30000) });
      if (r.ok) return { html: await r.text(), why: '' };
      why = `the site answered ${r.status}`;
    } catch (e) {
      why = `no answer: ${e?.cause?.code || e?.name || 'unknown'}`;
      if (e?.cause?.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') {
        try {
          const r = await openWithSigner(url);
          if (r.status === 200) return { html: r.body.toString('utf8'), why: '' };
          why = `the site answered ${r.status}`;
        } catch (x) {
          why = `no answer: ${x?.code || x?.message || 'unknown'}`;
        }
      }
    }
    await new Promise((done) => setTimeout(done, 3000));
  }
  return { html: '', why };
}

function selftest() {
  const page = { actAt: 'P.A. 100-173', says: ['5 days after service'] };
  const law = (src, words = 'not less than 5 days after service thereof') =>
    `<p>${'The law. '.repeat(60)}${words}</p><p>(Source: P.A. ${src}, eff. 1-1-18.)</p>`;
  const cases = [
    ['the same page reads the same', readPage(page, law('100-173')).state, 'same'],
    ['a newer act is caught', readPage(page, law('100-173; 105-12')).state, 'changed'],
    [
      'a new number of days is caught',
      readPage({ ...page, says: ['5 days after service', 'demand'] }, law('100-173', 'a demand, 10 days after service')).state,
      'changed',
    ],
    ['an empty answer is unread, never unchanged', readPage(page, '').state, 'unread'],
    ['an error page is unread, never a new law', readPage(page, `<p>${'Access denied. '.repeat(60)}</p>`).state, 'unread'],
  ];
  const bad = cases.filter(([, got, want]) => got !== want);
  for (const [name, got, want] of bad) console.error(`FAIL ${name}: ${got}, wanted ${want}`);
  if (bad.length) process.exit(1);
  console.log(`law-watch selftest: ${cases.length} cases hold.`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const rows = [];
    for (const [id, p] of Object.entries(LAW_PAGES)) {
      const got = await open(p.url);
      const said = readPage(p, got.html);
      rows.push({ id, name: p.name, url: p.url, ...said, ...(got.why ? { why: `the page did not open: ${got.why}` } : {}) });
    }
    const out = { checkedAt: new Date().toISOString(), rows };
    for (const r of rows) console.log(`${r.state.padEnd(8)} ${r.name}${r.why ? ` (${r.why})` : ''}`);
    const to = process.argv.find((a) => a.startsWith('--out='));
    if (to) writeFileSync(to.slice(6), JSON.stringify(out, null, 2));
  }
}

if (process.env.GITHUB_RUN_ID && !process.argv.includes('--selftest')) {
  const D = 'https://www.ilga.gov/Documents/legislation/ilcs/documents/';
  const J = 'https://www.ilga.gov/';
  const urls = [D + '073500050K9-209.htm', D + '076507100K1.htm', D + '076507150K1.htm', D + '040500050K3-501.htm', D + '002021050K2105-15.7.htm',
    ...[2201, 1319, 1431, 85, 84].flatMap((a) => [`${J}legislation/ilcs/ilcs3.asp?ActID=${a}`, `${J}Legislation/ILCS/Articles?ActID=${a}`]),
    J + 'Legislation/ILCS/Articles?ActID=2201&ChapterID=62', J + 'legislation/ILCS/details?ActID=2201&ChapterID=62&SeqStart=&SeqEnd=&ChapAct=765+ILCS+705',
    J + 'legislation/ilcs/ilcs3.asp?ActID=1319&ChapterID=24', J + 'agencies/JCAR/EntirePart?titlepart=06801470', J + 'legislation/ilcs/documents/040500050K3-501.htm',
    J + 'commission/jcar/admincode/068/068011300E04000R.html', J + 'commission/jcar/admincode/068/068014700000950R.html', J + 'legislation/ilcs/fulltext.asp?DocName=002021050K2105-15.7',
    J + 'agencies/JCAR/Sections?PartID=06801470', J + 'agencies/JCAR/EntirePart?titlepart=06801130'];
  for (const u of urls) {
    try { const r = await openWithSigner(u); const h = r.body.toString('utf8'); console.log(`PROBE ${r.status} ${u} | ${h.length} | ${plain(h).replace(/^.*?(ILCS|Section)/, '$1').slice(0, 90)} | act ${newestAct(h)} | scr ${/tenant screening report/i.test(h)} flood ${/flooding/i.test(h)}`); } catch (e) { console.log(`PROBE ERR ${e.code || e.message} ${u}`); }
  }
}
