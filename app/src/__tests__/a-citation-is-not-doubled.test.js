// @vitest-environment node
// =============================================================================
// A verse reference is said once: no "(Judges 7:7) (Judges 7:7)" (DR-2152)
// =============================================================================
// Measured 2026-12-22 while reading lesson train 13 (#3317): 392 places in 20
// lessons printed a verse's reference twice in a row, e.g. "By the three
// hundred men that lapped will I save you" (Judges 7:7) (Judges 7:7). The fill
// scripts expand a {{kjv:Ref}} token to "text" (Ref), and the writer had already
// typed (Ref) after the token, so the reader saw the reference twice. L398 alone
// carried 202. The fix removed only the second, identical copy; the gate below
// keeps it from coming back from any builder, the house one or the cloud one.
//
// Only an IDENTICAL pair is a doubling. "(John 1:1) (John 1:14)" names two
// verses and is left alone.

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DOUBLED = /\((((?:[1-3] )?[A-Z][a-z]+(?: (?:of )?[A-Z][a-z]+)*) \d+:[\d-]+)\) \(\1\)/g;

function findDoubledCitations(text) {
  return [...String(text).matchAll(DOUBLED)].map((m) => m[1]);
}

function jsFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...jsFiles(p));
    else if (name.endsWith('.js') || name.endsWith('.jsx')) out.push(p);
  }
  return out;
}

const LIB = resolve(__dirname, '../lib');

describe('a verse reference is said once (DR-2152)', () => {
  it('catches an identical pair and only an identical pair (proven to catch)', () => {
    expect(findDoubledCitations('"will I save you" (Judges 7:7) (Judges 7:7), and')).toEqual(['Judges 7:7']);
    expect(findDoubledCitations('"x" (1 Corinthians 13:6) (1 Corinthians 13:6) means')).toEqual(['1 Corinthians 13:6']);
    expect(findDoubledCitations('"x" (Song of Solomon 2:4-5) (Song of Solomon 2:4-5).')).toEqual(['Song of Solomon 2:4-5']);
    expect(findDoubledCitations('(John 1:1) (John 1:14)')).toEqual([]);
    expect(findDoubledCitations('(Judges 7:7), (Judges 7:7)')).toEqual([]);
  });

  it('no lesson, course or class file under app/src/lib prints a reference twice in a row', () => {
    const found = [];
    for (const f of jsFiles(LIB)) {
      const hits = findDoubledCitations(readFileSync(f, 'utf8'));
      if (hits.length) found.push(`${f.slice(LIB.length + 1)}: ${hits.length} (first: ${hits[0]})`);
    }
    expect(found).toEqual([]);
  });
});
