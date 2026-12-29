// decided-already — a change to a rule names the decision that made the rule (DR-2506).
//
// Darrell, 2026-12-28: "Did you review the DRs... so that way we're not undermining what we've already decided to do?"
// A migration that replaces a policy, a function or a trigger replaces something decided. The record it belongs to must name the
// decision behind the newest earlier version and the first one, so whoever writes it has opened them. It cannot tell whether they
// were understood; it can tell that they were never looked at.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const FROM = 441; // the first migration written under this rule
const DIR = 'infra/supabase/migrations-auto';
const ROOT = join(import.meta.dirname, '..');
const drs = (text) => [...new Set(text.match(/DR-\d{4}/g) || [])];
const head = (sql) =>
  sql
    .split('\n')
    .filter((l) => l.startsWith('--'))
    .slice(0, 40)
    .join('\n');

/** Pure: what a migration makes or replaces: { 'policy t.p', 'function f', 'trigger t.g' }. */
export function rulesIn(sql) {
  const code = sql.replace(/^\s*--.*$/gm, '');
  const out = new Set();
  for (const m of code.matchAll(/CREATE POLICY\s+"?([\w ]+?)"?\s+ON\s+(?:public\.)?(\w+)/gi)) out.add(`policy ${m[2]}.${m[1]}`.toLowerCase());
  for (const m of code.matchAll(/CREATE (?:OR REPLACE )?FUNCTION\s+(?:public\.)?(\w+)\s*\(/gi)) out.add(`function ${m[1]}`.toLowerCase());
  for (const m of code.matchAll(/CREATE (?:OR REPLACE )?TRIGGER\s+(\w+)[\s\S]*?\sON\s+(?:public\.)?(\w+)/gi)) out.add(`trigger ${m[2]}.${m[1]}`.toLowerCase());
  // A policy written in a loop, format('CREATE POLICY %I ON public.%I', t || '_read', t) over ARRAY['a', 'b'].
  for (const m of code.matchAll(/FOREACH t IN ARRAY ARRAY\[([^\]]+)\] LOOP([\s\S]*?)END LOOP/gi)) {
    const end = /CREATE POLICY %I[\s\S]*?t \|\| '(\w+)'/.exec(m[2]);
    if (end) for (const t of m[1].match(/\w+/g)) out.add(`policy ${t}.${t}${end[1]}`.toLowerCase());
  }
  return out;
}

/** Pure: [{ file, rule, owes }] for every rule replaced whose decision the new record does not name. */
export function unread(migrations, recordOf, from = FROM) {
  const seen = {};
  const bad = [];
  for (const { name, sql } of [...migrations].sort((a, b) => a.name.localeCompare(b.name))) {
    const mine = drs(head(sql));
    const said = mine.map((d) => recordOf(d)).join('\n');
    for (const rule of rulesIn(sql)) {
      const before = (seen[rule] ||= []);
      if (Number(name.slice(0, 4)) >= from && before.length)
        for (const was of new Set([before[0], before[before.length - 1]])) {
          const owes = was.drs.filter((d) => !mine.includes(d));
          if (owes.length && !owes.some((d) => said.includes(d))) bad.push({ file: name, rule, owes: owes[0], from: was.name });
        }
      before.push({ name, drs: drs(head(sql)) });
    }
  }
  return bad;
}

function main() {
  const migrations = readdirSync(join(ROOT, DIR))
    .filter((f) => /^\d{4}-.*\.sql$/.test(f))
    .map((name) => ({ name, sql: readFileSync(join(ROOT, DIR, name), 'utf8') }));
  const dir = join(ROOT, 'docs/decisions');
  const files = readdirSync(dir);
  const recordOf = (d) => {
    const f = files.find((x) => x.startsWith(`${d}-`));
    return f ? readFileSync(join(dir, f), 'utf8') : '';
  };
  const bad = unread(migrations, recordOf);
  if (bad.length) {
    console.log(`decided-already: FAIL. ${bad.length} rule(s) already decided are changed by a record that does not name the decision:`);
    for (const b of bad) console.log(`  - ${b.file} replaces ${b.rule} (${b.from}). Read ${b.owes}, then say in the new record what is kept and what changes.`);
    process.exit(1);
  }
  console.log(`decided-already: OK. Every rule replaced since ${FROM} names the decision that made it.`);
}
if (process.argv[1] === import.meta.filename) main();
