// @vitest-environment node
//
// A verdict against a voice names the document it rests on (DR-1779).
// The debt list holds the lessons that passed a verdict before this gate
// existed. It may only shrink: a new lesson cannot join it, and a lesson that
// has been given its document must leave it.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PV_MODULES } from '../lib/prophetic-voices.js';
import {
  passesVerdict, namesAPrimaryDocument, verdictsWithoutDocument,
} from '../lib/prophetic-voices/verdict-needs-document.js';

const DEBT = JSON.parse(
  readFileSync(join(process.cwd(), 'src/lib/prophetic-voices/verdict-debt.json'), 'utf8'),
).lessons;

describe('a verdict names its document', () => {
  it('catches the lesson as it stood: a verdict resting on a summary alone', () => {
    const before = {
      id: 'before',
      lesson: 'He named NSSM 200. The record shows something different, so that particular claim goes beyond what the document says.',
      sources: [{ claim: 'National Security Study Memorandum 200 was requested in 1974.', publisher: 'Wikipedia' }],
    };
    expect(verdictsWithoutDocument([before])).toEqual(['before']);
    const after = { ...before, sources: [{ claim: 'Primary, read in full: the memorandum itself.' }] };
    expect(verdictsWithoutDocument([after])).toEqual([]);
    expect(passesVerdict({ lesson: 'He preached Ephesians 6:4.' })).toBe(false);
    expect(namesAPrimaryDocument({ sources: [] })).toBe(false);
  });

  it('no lesson outside the recorded debt passes a verdict without a primary document', () => {
    const now = verdictsWithoutDocument(PV_MODULES);
    expect(now.filter((id) => !DEBT.includes(id))).toEqual([]);
  });

  it('the debt only shrinks: a lesson given its document leaves the list', () => {
    const now = verdictsWithoutDocument(PV_MODULES);
    expect(DEBT.filter((id) => !now.includes(id))).toEqual([]);
  });

  it('Nurtured to Death weighs the 1960s design from the documents and passes no verdict on it', () => {
    const m = PV_MODULES.find((x) => /nurtured/i.test(x.id));
    expect(m, 'lesson found').toBeTruthy();
    expect(namesAPrimaryDocument(m)).toBe(true);
    expect(m.lesson).toMatch(/expose, disrupt, misdirect, discredit, or otherwise neutralize/);
    expect(m.lesson).toMatch(/no verdict against his witness/);
    expect(m.lesson).not.toMatch(/goes beyond what the document says|record shows something different/);
  });
});
