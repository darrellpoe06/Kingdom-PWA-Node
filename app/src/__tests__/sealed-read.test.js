// A read about people is locked before it is printed, because the logs are public (DR-2497).
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { newKey, open } from '../../../scripts/sealed-read.mjs';

const path = join(__dirname, '../../../scripts/sovereign-read-over-tailnet.sh');
const sh = readFileSync(path, 'utf8');
const sealed = /^sealed\(\) \{[\s\S]*?^\}/m.exec(sh)[0];
const lock = (text, key) =>
  execFileSync('bash', ['-c', `${sealed}\nsealed "$1"`, '_', text], { env: { ...process.env, SEAL: Buffer.from(key).toString('base64') }, encoding: 'utf8' });

describe('the lock the house uses, and the key only the asker holds', () => {
  const mine = newKey();
  const words = `Ruth Cole | said "the sink's dripping" | 5550100100\n${'x'.repeat(9000)}`;
  const log = lock(words, mine.publicKey);
  it('opens for the asker, whole', () => expect(open(log, mine.privateKey)).toBe(words));
  it('shows nothing of it in the log', () => expect(log).not.toMatch(/Ruth|sink|5550100100/));
  it('opens for nobody else', () => expect(() => open(log, newKey().privateKey)).toThrow());
});
describe('asked with no key', () => {
  for (const mode of ['feedback', 'homes', 'accounts', 'reading', 'waiting', 'instances', 'dm_keys'])
    it(`${mode} reads nothing`, () => {
      const r = spawnSync('bash', [path, mode], { env: { PATH: process.env.PATH }, encoding: 'utf8' });
      expect(r.status).toBe(2);
      expect(r.stdout + r.stderr).toMatch(/Nothing was read/);
    });
  it('nothing about people is printed before the lock', () => expect(sh.indexOf('sealed "$OUT"')).toBeLessThan(sh.indexOf('say "$OUT"')));
});
describe('the phone mask', () => {
  it('leaves the locked text whole, and still hides a number anywhere else', () => {
    const mask = /sed -E '(\/\^SEALED-[^']+)'/.exec(sh)[1];
    const run = (t) => execFileSync('sed', ['-E', mask], { input: t, encoding: 'utf8' });
    expect(run('SEALED-BODY:ab5550100100cd\n')).toBe('SEALED-BODY:ab5550100100cd\n');
    expect(run('call 555-010-0100\n')).toBe('call <phone masked>\n');
  });
});
