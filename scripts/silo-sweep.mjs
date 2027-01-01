// silo-sweep — nobody reaches a space that is not theirs, tried on every table (DR-2506).
//
//   PGHOST=.. PGUSER=.. node scripts/silo-sweep.mjs [--from=full_db_ci]
//
// A new copy of the practice database gets one made-up row in every table for every space. Eleven kinds of people, signed out
// included, then try to read, change and delete each one. Only what is on the list below may be read from outside, and nothing
// may be changed. The same sweep runs with a hole made on purpose and must find it.
import { execFileSync } from 'node:child_process';

/** Read by anybody on purpose, and why. Add a table here only with the reason a stranger should read it. */
export const PUBLIC = {
  church_live_state: 'whether a service is live now, and its video',
  church_ministries: 'the ministries a visitor can choose from',
  curriculum_courses: 'the public list of courses',
  curriculum_sync_runs: 'when the lessons were last put in place; counts only',
  institute_cores: 'which lessons make up a program',
  institute_settings: 'the Institute\u2019s name and filing, shown to students',
  sermon_video_stats: 'views and likes, as YouTube shows them',
  study_sheets: 'each week\u2019s Bible Study points, as the church posts them on its own website',
  stay_wall_wordings: 'the words a person agrees to before sharing a picture',
};
/** A person who works at one home of Poe Properties reaches that space's list of names for pictures, and no other space's. */
const THEIRS = new Set(['picture_names | reads | a Poe manager | poe-properties']);

/** Pure: what the sweep's lines say is wrong. */
export function faults(lines, { least = 380 } = {}) {
  const bad = [];
  const planted = /^planted \d+ rows in (\d+) tables/.exec(lines.find((l) => l.startsWith('planted ')) || '');
  if (!planted || Number(planted[1]) < least) bad.push(`only ${planted ? planted[1] : 0} tables were tried; at least ${least} should be`);
  for (const who of ['a church member', 'a church admin', 'a church IT member', 'the Moore owner', 'a TLC member'])
    if (!lines.some((l) => l.startsWith(`OWN ${who} | reads | `))) bad.push(`${who} could not read their own space, so the sweep proves nothing about them`);
  for (const l of lines.filter((x) => x.startsWith('OPEN '))) {
    const said = l.slice(5);
    const [table, did] = said.split(' | ');
    if (!THEIRS.has(said) && !(did === 'reads' && Object.hasOwn(PUBLIC, table))) bad.push(said);
  }
  return bad;
}

function main() {
  const from = (process.argv.find((a) => a.startsWith('--from=')) || '--from=full_db_ci').slice(7);
  const psql = (...a) => execFileSync('psql', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
  const sweep = (...more) => {
    psql('-d', 'postgres', '-qc', 'DROP DATABASE IF EXISTS silo_ci WITH (FORCE)', '-c', `CREATE DATABASE silo_ci TEMPLATE ${from}`);
    return psql('-d', 'silo_ci', '-q', ...more, '-f', 'scripts/silo-sweep.sql')
      .split('\n')
      .filter(Boolean);
  };
  const lines = sweep();
  const bad = faults(lines);
  console.log(`silo-sweep: ${lines.find((l) => l.startsWith('planted '))}; ${Object.keys(PUBLIC).length} are public on purpose`);
  for (const l of lines.filter((x) => x.startsWith('NOT-PLANTED '))) console.log(`  not tried: ${l.slice(12, 160)}`);
  if (bad.length) {
    console.log(`::error::silo-sweep: ${bad.length} way(s) into a space that is not theirs\n  ${bad.join('\n  ')}`);
    process.exit(1);
  }
  if (!faults(sweep('-v', 'hole=1')).some((f) => f.startsWith('rentals | reads'))) {
    console.log('::error::silo-sweep did not find a hole made on purpose, so it proves nothing');
    process.exit(1);
  }
  console.log('silo-sweep: OK. Nobody reads, changes or deletes what is not theirs; proven to catch.');
}
if (process.argv[1] === import.meta.filename) main();
