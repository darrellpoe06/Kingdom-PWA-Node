#!/usr/bin/env node
// Is every rule in the live database the one the files say it should be? (DR-2556)
//   node scripts/sealed-read.mjs prints > live.txt      the live database, marks only
//   node scripts/database-as-written.mjs live.txt written.txt
// written.txt is the same list from a database built only from the files (the queries under MODE "prints" in sovereign-read-over-tailnet.sh).
// Leaves 1 when a rule is missing or is not the one written. What is live and written nowhere is named, and does not fail: nobody deletes it for being old.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const marks = (text) =>
  new Map(
    text
      .split('\n')
      .map((l) => /^(\S.*)=([0-9a-f]{7})$/.exec(l.trim()))
      .filter(Boolean)
      .map((m) => [m[1], m[2]])
  );
export function held(live, written) {
  const l = marks(live);
  const w = marks(written);
  if (!l.size || !w.size) throw new Error('one of the two lists is empty, so nothing was compared');
  const names = [...w.keys()];
  return {
    same: names.filter((k) => l.get(k) === w.get(k)).length,
    missing: names.filter((k) => !l.has(k)),
    different: names.filter((k) => l.has(k) && l.get(k) !== w.get(k)),
    unwritten: [...l.keys()].filter((k) => !w.has(k)),
  };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const r = held(readFileSync(process.argv[2], 'utf8'), readFileSync(process.argv[3], 'utf8'));
  console.log(
    `${r.same} rules are live exactly as written. Missing: ${r.missing.length}. Different: ${r.different.length}. Live and written nowhere: ${r.unwritten.length}.`
  );
  for (const [name, list] of Object.entries({ Missing: r.missing, Different: r.different, 'Written nowhere': r.unwritten }))
    for (const k of list) console.log(`${name}: ${k}`);
  process.exitCode = r.missing.length || r.different.length ? 1 : 0;
}
