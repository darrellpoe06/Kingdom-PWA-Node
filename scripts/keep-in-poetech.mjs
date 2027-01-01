#!/usr/bin/env node
// Put what Darrell sent into PoeTech, the same hour he sent it (DR-2621). The original goes to the house storage and a copy he can open goes
// on his shelf in the app (Household, "The family's shelf").
//   node scripts/keep-in-poetech.mjs --shelf faith --title "Sanctuary, main floor" [--note "..."] [--date 2026-12-31] file.pdf
//   node scripts/keep-in-poetech.mjs --list files.json     [{ "file": "...", "title": "...", "shelf": "faith", "note": "...", "date": "..." }]
// This repository is public. A file never goes into it in the open: the parcel is locked to the house storage's own key first,
// waits on a branch of its own, and the branch is removed when the house has it.
import { execFileSync } from 'node:child_process';
import { constants, createCipheriv, createHash, createHmac, publicEncrypt, randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const KEY_FILE = join(HERE, '../infra/nas-kept/house.pub.pem');
export const SHELVES = ['identity', 'home', 'money', 'insurance', 'vehicle', 'school', 'faith', 'health-admin', 'work', 'legacy', 'other'];
const PIECE = 45 * 1024 * 1024; // GitHub refuses a file over 100 MB and complains over 50
const TYPES = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', txt: 'text/plain', md: 'text/markdown', csv: 'text/csv', mp4: 'video/mp4', mov: 'video/quicktime', mp3: 'audio/mpeg', m4a: 'audio/mp4', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }; // prettier-ignore
const sha = (b) => createHash('sha256').update(b).digest('hex');

/** What one file will be called and where it goes. Throws on a file that would arrive with no name or on no shelf. */
export function describe({ file, title, shelf = 'other', note = '', date }, data, today) {
  if (!String(title || '').trim()) throw new Error(`${basename(file)} needs a title he would know it by`);
  if (!SHELVES.includes(shelf)) throw new Error(`no shelf called ${shelf}: ${SHELVES.join(', ')}`);
  const type = TYPES[extname(file).slice(1).toLowerCase()] || 'application/octet-stream';
  return { name: basename(file), title: title.trim(), shelf, note, date: date || today, type, size: data.length, sha256: sha(data) };
}

/** Lock a tar to the house's key: a one-time word locked with RSA, the tar locked with that word, and a seal over it. */
export function lock(tar, publicKey) {
  const word = randomBytes(80); // 32 for the cipher, 16 to start it, 32 for the seal
  const c = createCipheriv('aes-256-cbc', word.subarray(0, 32), word.subarray(32, 48));
  const body = Buffer.concat([c.update(tar), c.final()]);
  const seal = createHmac('sha256', word.subarray(48)).update(body).digest();
  const locked = publicEncrypt({ key: publicKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, word);
  const n = Buffer.alloc(2);
  n.writeUInt16BE(locked.length);
  return Buffer.concat([Buffer.from('KEPT1\n'), n, locked, seal, body]);
}

/** One parcel from a list of files. */
export function pack(list, publicKey, today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' })) {
  const dir = mkdtempSync(join(tmpdir(), 'kept-'));
  try {
    const told = list.map((x, i) => {
      const data = readFileSync(x.file);
      writeFileSync(join(dir, `f${i}`), data);
      return { ...describe(x, data, today), at: `f${i}` };
    });
    writeFileSync(join(dir, 'list.json'), JSON.stringify(told));
    const tar = execFileSync('tar', ['-cf', '-', '-C', dir, 'list.json', ...told.map((t) => t.at)], { maxBuffer: 2 ** 31 - 1 });
    return lock(tar, publicKey);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const REPO = 'darrellpoe06/Kingdom-PWA-Node';
const sh = (cmd, args, more = {}) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, ...more }).trim();

/** Put the locked parcel on a branch of its own that shares nothing with the project. */
function send(parcel, branch) {
  const git = (args, more) => sh('git', ['-C', HERE, ...args], more);
  const rows = [];
  for (let i = 0, k = 0; i < parcel.length; i += PIECE, k++) {
    const id = git(['hash-object', '-w', '--stdin'], { input: parcel.subarray(i, i + PIECE) });
    rows.push(`100644 blob ${id}\tpart-${String(k).padStart(3, '0')}`);
  }
  const commit = git(['commit-tree', git(['mktree'], { input: rows.join('\n') + '\n' }), '-m', 'A locked parcel (DR-2621)']);
  git(['push', '-q', 'origin', `${commit}:refs/heads/${branch}`], { stdio: ['ignore', 'pipe', 'inherit'] });
}

function runIt(parcel, ref, workflow) {
  const url = sh('gh', ['workflow', 'run', workflow, '-R', REPO, '--ref', ref, '-f', `parcel=${parcel}`]);
  const id = (/runs\/(\d+)/.exec(url) || [])[1];
  if (!id) throw new Error('it was sent, but GitHub did not say which run it is');
  const until = Date.now() + 25 * 60000;
  let state = '';
  while (!state.startsWith('completed') && Date.now() < until) {
    execFileSync('sleep', ['8']);
    state = sh('gh', ['api', `repos/${REPO}/actions/runs/${id}`, '--jq', '"\\(.status) \\(.conclusion)"']);
  }
  const job = sh('gh', ['api', `repos/${REPO}/actions/runs/${id}/jobs`, '--jq', '.jobs[0].id']);
  return { id, state, log: sh('gh', ['api', `repos/${REPO}/actions/jobs/${job}/logs`]) };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2);
  const opt = (k, d) => {
    const i = args.indexOf(`--${k}`);
    return i < 0 ? d : args.splice(i, 2)[1];
  };
  const [ref, workflow, listFile] = [opt('ref', 'main'), opt('workflow', 'keep-files.yml'), opt('list')];
  const one = { title: opt('title'), shelf: opt('shelf'), note: opt('note'), date: opt('date') };
  const list = listFile ? JSON.parse(readFileSync(listFile, 'utf8')) : args.map((file) => ({ ...one, file }));
  if (!list.length) throw new Error('name a file to keep');
  const parcel = pack(list, readFileSync(KEY_FILE, 'utf8'));
  const branch = `kept/${Date.now().toString(36)}-${randomBytes(4).toString('hex')}`;
  send(parcel, branch);
  let done;
  try {
    done = runIt(branch, ref, workflow);
  } finally {
    sh('git', ['-C', HERE, 'push', '-q', 'origin', `:refs/heads/${branch}`]); // the house has it, or it is sent again: the parcel does not stay
  }
  const said = done.log.match(/(originals|on his shelf|NOT DONE): .*/g) || [];
  console.log([`run ${done.id}: ${done.state}`, ...said].join('\n'));
  if (!done.state.endsWith('success')) process.exitCode = 1;
}
