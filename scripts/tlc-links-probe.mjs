// tlc-links-probe: do the TLC door's public links answer? Read-only GETs of
// the practice's own public addresses, from a runner (the sandbox has no route).
import { readFileSync } from 'node:fs';
const src = readFileSync('app/src/lib/tlc-practice.js', 'utf8');
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-F946U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
const get = async (url) => {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
  try { const r = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' }, redirect: 'follow', signal: ctl.signal }); const buf = Buffer.from(await r.arrayBuffer()); return { status: r.status, type: r.headers.get('content-type') || '', bytes: buf.length, final: r.url, body: buf }; }
  catch (e) { return { status: 0, type: String(e.name || e), bytes: 0, final: url, body: Buffer.alloc(0) }; } finally { clearTimeout(t); }
};
const team = [...src.matchAll(/\{ name: '([^']+)',[^}]*?url: '([^']+)', photo: '([^']+)' \}/g)].map((m) => ({ name: m[1], url: m[2], photo: m[3] }));
const booking = (src.match(/bookingUrl: '([^']+)'/) || [])[1];
const website = (src.match(/website: '([^']+)'/) || [])[1];
let bad = 0;
console.log(`clinicians read from the record: ${team.length}`);
for (const t of team) {
  const p = await get(t.photo); const okP = p.status === 200 && /^image\//.test(p.type) && p.bytes > 1000; if (!okP) bad++;
  const u = await get(t.url); const okU = u.status === 200; if (!okU) bad++;
  console.log(`${okP ? 'OK  ' : 'FAIL'} headshot  ${t.name}: ${p.status} ${p.type} ${p.bytes}B`);
  console.log(`${okU ? 'OK  ' : 'FAIL'} profile   ${t.name}: ${u.status} ${u.bytes}B`);
}
const b = await get(booking); const html = b.body.toString('utf8');
if (b.status !== 200) bad++;
console.log(`${b.status === 200 ? 'OK  ' : 'FAIL'} scheduler ${booking}: ${b.status} ${b.type} ${b.bytes}B -> ${b.final}`);
const count = (re) => (html.match(re) || []).length;
console.log(`scheduler page mentions: acuity=${count(/acuity/gi)} in-person=${count(/in[- ]person/gi)} telehealth=${count(/telehealth|virtual|video/gi)}`);
const w = await get(website); const wh = w.body.toString('utf8');
console.log(`${w.status === 200 ? 'OK  ' : 'FAIL'} website   ${website}: ${w.status} ${w.bytes}B`);
const portal = [...new Set([...wh.matchAll(/https?:\/\/[^"'\s<>]*(therapyportal|therapynotes|simplepractice|as\.me|acuityscheduling)[^"'\s<>]*/gi)].map((m) => m[0]))];
console.log(`website portal/scheduler links (${portal.length}): ${JSON.stringify(portal)}`);
console.log(`website mentions: in-person=${(wh.match(/in[- ]person/gi) || []).length} telehealth=${(wh.match(/telehealth/gi) || []).length}`);
console.log(bad ? `RESULT: ${bad} link(s) did not answer` : 'RESULT: every link answered');
