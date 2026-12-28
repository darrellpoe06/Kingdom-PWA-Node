#!/usr/bin/env node
// Every place we write a person's cell or email, and how that person gets in when they sign in (DR-2499).
//
//   node scripts/people-on-record.mjs           the list, by app
//   node scripts/people-on-record.mjs --guard   refuses a build with a place nobody answered for, or an answer that is not so
//
// On 2026-12-28 a tenant's cell and email had been on her home for four days. She signed in with that email and was treated as a
// stranger. Every gap check passed, because each reads what somebody wrote and nobody had written this one. So the places are found
// in the database's own definitions here, and each has to answer: how do they get in, and which test signs in as them to prove it.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const DB = join(ROOT, 'infra', 'supabase');
const REACH = /phone|email|cell|^contact_value$/;

/** { table: [columns] } for every table that keeps a way to reach a person. */
export function placesIn(sqls) {
  const out = {};
  const add = (t, c) => REACH.test(c) && (out[t] ||= new Set()).add(c);
  for (const raw of sqls) {
    const sql = raw.replace(/--[^\n]*/g, '');
    for (const [, t, body] of sql.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?(?:public\.)?"?(\w+)"?\s*\(([\s\S]*?)\n\s*\)\s*;/gi))
      for (const [, c] of body.matchAll(/^\s*"?(\w+)"?\s+(?:text|citext|varchar)/gim)) add(t, c);
    for (const [, t, body] of sql.matchAll(/ALTER TABLE (?:IF EXISTS )?(?:ONLY )?(?:public\.)?(\w+)([^;]*);/gi))
      for (const [, c] of body.matchAll(/ADD COLUMN (?:IF NOT EXISTS )?(\w+)\s+(?:text|citext)/gi)) add(t, c);
  }
  return Object.fromEntries(Object.entries(out).map(([t, c]) => [t, [...c].sort()]));
}

/** What is wrong, in words, or []. `files`: { name: text } of the database tests; `ci`: the workflows' text; `sql`: all definitions. */
export function faults(places, list, { files, ci, sql }) {
  const bad = [];
  for (const [t, cols] of Object.entries(places))
    if (!list[t])
      bad.push(
        `${t} keeps a person's ${cols.join(', ')} and nobody has said how that person gets in. Add it to scripts/people-on-record.json: "in" with the function that lets them in and the test that signs in as them; "open" with a day; or "no login" with the reason.`
      );
  for (const [t, x] of Object.entries(list)) {
    if (!places[t]) bad.push(`${t} is on the list and keeps no cell or email any more. Take it off.`);
    if (!x.app || !x.who) bad.push(`${t}: say which app, and who the person is.`);
    if (x.state === 'in') {
      const test = files[x.proof];
      if (!new RegExp(`FUNCTION public\\.${x.door}\\(`).test(sql)) bad.push(`${t}: there is no function ${x.door}.`);
      if (!test) bad.push(`${t}: there is no test ${x.proof}.`);
      else {
        if (!/'?authenticated'?/.test(test) || !/INSERT INTO auth\.users/i.test(test)) bad.push(`${t}: ${x.proof} never signs in as a person.`);
        if (!new RegExp(`\\b${t}\\b`).test(test)) bad.push(`${t}: ${x.proof} never writes that person down first.`);
        if (!ci.includes(x.proof)) bad.push(`${t}: ${x.proof} is not run on any release.`);
      }
    } else if (x.state === 'open') {
      if (!x.why || !/^\d{4}-\d\d-\d\d$/.test(x.due || '')) bad.push(`${t}: an open one says why, and the day it will be done.`);
    } else if (x.state !== 'no login' || !x.why) bad.push(`${t}: "in", "open", or "no login" with the reason.`);
  }
  return bad;
}
/** The open ones in the same shape open-gaps.mjs reads, so they are shown at every start and hold new work when they are late. */
export const openPeople = (list) =>
  Object.entries(list)
    .filter(([, x]) => x.state === 'open')
    .map(([t, x]) => ({ id: 'DR-2499', what: `${x.app}: ${x.who} (${t})`, next: x.why, due: x.due }));

const dir = (d) =>
  Object.fromEntries(
    readdirSync(d)
      .filter((f) => f.endsWith('.sql'))
      .map((f) => [f, readFileSync(join(d, f), 'utf8')])
  );
export function read() {
  const sqls = ['', 'migrations', 'migrations-auto'].flatMap((d) => {
    try {
      return Object.values(dir(join(DB, d)));
    } catch {
      return [];
    }
  });
  const ci = ['ci.yml', 'rls-isolation.yml'].map((f) => readFileSync(join(ROOT, '.github', 'workflows', f), 'utf8')).join('\n');
  return {
    places: placesIn(sqls),
    list: JSON.parse(readFileSync(join(ROOT, 'scripts', 'people-on-record.json'), 'utf8')),
    files: dir(join(DB, 'tests')),
    ci,
    sql: sqls.join('\n'),
  };
}

if (process.argv[1] === import.meta.filename) {
  const r = read();
  const bad = faults(r.places, r.list, r);
  if (process.argv.includes('--guard')) {
    bad.forEach((b) => console.error(`  - ${b}`));
    console.log(bad.length ? `people-on-record: FAIL, ${bad.length} to answer` : `people-on-record: OK, ${Object.keys(r.list).length} places, each answered`);
    process.exit(bad.length ? 1 : 0);
  }
  for (const state of ['in', 'open', 'no login']) {
    console.log(`\n${state.toUpperCase()}`);
    for (const [t, x] of Object.entries(r.list).filter(([, v]) => v.state === state))
      console.log(`  ${x.app} · ${x.who} (${t}): ${x.how || x.why}${x.due ? ` · ${x.due}` : ''}`);
  }
}
