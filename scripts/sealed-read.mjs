#!/usr/bin/env node
// Ask the house database something about people, and read the answer here only (DR-2497).
// The project's logs are public. The answer is locked to a key made for this one question and never written down.
//   node scripts/sealed-read.mjs homes [--ref main] [--days 30]
import { execFileSync } from 'node:child_process';
import { constants, createDecipheriv, generateKeyPairSync, pbkdf2Sync, privateDecrypt } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const newKey = () =>
  generateKeyPairSync('rsa', { modulusLength: 3072, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });

/** The SEALED lines of a log, opened: one key, and the text in as many lines as it took. Throws when they are missing or were locked to another key. */
export function open(log, privateKey) {
  const at = (k) => (new RegExp(`${k}:([A-Za-z0-9+/=]+)`).exec(log) || [])[1];
  const key = at('SEALED-KEY');
  const body = [...log.matchAll(/SEALED-BODY:([A-Za-z0-9+/=.]+)/g)].map((m) => m[1].replaceAll('.', '')).join('');
  if (!key || !body) throw new Error('no locked answer in that log');
  const pass = privateDecrypt({ key: privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(key, 'base64')).toString().trim();
  // The log hides anything that happens to look like one of its own secrets, now and then inside the locked text too.
  if (/SEALED-(KEY|BODY):[A-Za-z0-9+/=.]*\*\*\*/.test(log)) throw new Error('the log covered part of the locked answer: ask again');
  const raw = Buffer.from(body, 'base64'); // openssl: "Salted__", 8 bytes of salt, then the text
  const k = pbkdf2Sync(pass, raw.subarray(8, 16), 10000, 48, 'sha256');
  const d = createDecipheriv('aes-256-cbc', k.subarray(0, 32), k.subarray(32));
  return Buffer.concat([d.update(raw.subarray(16)), d.final()]).toString();
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [mode, ...rest] = process.argv.slice(2);
  const opt = (k, d) => (rest.includes(`--${k}`) ? rest[rest.indexOf(`--${k}`) + 1] : d);
  const repo = 'darrellpoe06/Kingdom-PWA-Node';
  const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8', maxBuffer: 1 << 27 });
  const { publicKey, privateKey } = newKey();
  const url = gh(
    'workflow',
    'run',
    'sovereign-read.yml',
    '-R',
    repo,
    '--ref',
    opt('ref', 'main'),
    '-f',
    `what=${mode}`,
    '-f',
    `days=${opt('days', '30')}`,
    '-f',
    `seal=${Buffer.from(publicKey).toString('base64')}`
  );
  const id = (/runs\/(\d+)/.exec(url) || [])[1];
  if (!id) throw new Error('the question was sent, but GitHub did not say which run it is');
  const until = Date.now() + 8 * 60000;
  let state = '';
  while (state !== 'completed' && Date.now() < until) {
    execFileSync('sleep', ['8']);
    state = gh('api', `repos/${repo}/actions/runs/${id}`, '--jq', '.status').trim();
  }
  if (state !== 'completed') throw new Error(`no answer in 8 minutes (run ${id})`);
  console.log(open(gh('run', 'view', id, '-R', repo, '--log'), privateKey));
}
