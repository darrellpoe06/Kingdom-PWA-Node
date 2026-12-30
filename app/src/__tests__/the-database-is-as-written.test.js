// The live database is held beside the files, and a rule that went back to an old copy is named (DR-2556).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { held } from '../../../scripts/database-as-written.mjs';
import { newKey, open } from '../../../scripts/sealed-read.mjs';
import { staleLegs } from '../../../scripts/rls-isolation-matrix-guard.mjs';

const ROOT = resolve(__dirname, '../../..');
const A = 'f/1=aaaaaaa\npolicy:t.may read=bbbbbbb\n';

describe('held beside each other', () => {
  it('names what is missing, what is an older copy, and what is written nowhere', () => {
    expect(held('---PRINTS---\nf/1=0000000\nold/2=ccccccc\n', A)).toEqual({
      same: 0,
      missing: ['policy:t.may read'],
      different: ['f/1'],
      unwritten: ['old/2'],
    });
    expect(held(A, A)).toEqual({ same: 2, missing: [], different: [], unwritten: [] });
  });
  it('an empty answer is never read as "all the same"', () => {
    expect(() => held('', A)).toThrow(/empty/);
  });
});

describe('a check never leaves an older copy behind it', () => {
  const files = {
    '0001-a.sql': 'CREATE OR REPLACE FUNCTION public.f(x int)',
    '0002-b.sql': 'CREATE FUNCTION public.f(x int)',
    '0003-c.sql': "pg_get_functiondef('public.f(int)'::regprocedure)",
  };
  const leg = (m) => `      matrix:\n        include:\n          - feature: one\n            migrations: "${m}"\n            smokes: "s.sql"\n    steps:\n`;
  it('catches one that ends on an old definition, and passes one that ends on the newest', () => {
    expect(staleLegs(leg('0001-a.sql'), files)).toEqual(['one: f is left as 0001-a.sql wrote it; 0003-c.sql is the newest. Add it to the end of the leg.']);
    expect(staleLegs(leg('0001-a.sql 0002-b.sql 0003-c.sql'), files)).toEqual([]);
  });
});

it('a locked answer longer than a log line comes back whole, and nothing in it can be starred out', () => {
  const k = newKey();
  const words = 'What a person wrote.\n'.repeat(3000).trimEnd();
  const sh = readFileSync(resolve(ROOT, 'scripts/sovereign-read-over-tailnet.sh'), 'utf8');
  const fn = /^sealed\(\) \{[\s\S]*?^\}/m.exec(sh)[0];
  const log = execFileSync('bash', ['-c', `${fn}\nsealed "$(cat)"`], {
    input: words,
    encoding: 'utf8',
    env: { ...process.env, SEAL: Buffer.from(k.publicKey).toString('base64') },
  });
  expect(Math.max(...log.split('\n').map((l) => l.length))).toBeLessThan(8000);
  expect(
    log
      .split('\n')
      .filter((l) => l.startsWith('SEALED-BODY:'))
      .every((l) => !/[A-Za-z0-9+/=]{3}/.test(l.slice(12)))
  ).toBe(true);
  expect(open(log, k.privateKey)).toBe(words);
});
