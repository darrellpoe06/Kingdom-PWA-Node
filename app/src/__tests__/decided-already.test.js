// A changed rule names the decision that made it (DR-2506).
import { describe, expect, it } from 'vitest';
import { isCode, rulesIn, takenOut, unread } from '../../../scripts/decided-already.mjs';
import { BEFORE_HIS_YES, gone, saidYes } from '../../../scripts/controls-kept.mjs';
import kept from '../lib/controls-removed.json';

const OLD = {
  name: '0100-first.sql',
  sql: "-- made by DR-0100\nCREATE POLICY notes_read ON public.notes FOR SELECT USING (true);\nCREATE FUNCTION public.f() RETURNS int LANGUAGE sql AS 'SELECT 1';",
};
const NEW = {
  name: '0500-second.sql',
  sql: '-- (DR-0500)\nDROP POLICY notes_read ON notes;\nCREATE POLICY notes_read ON public.notes FOR SELECT USING (false);',
};

describe('decided already', () => {
  it('stops a change whose record never names the decision before it', () => {
    expect(unread([OLD, NEW], () => 'a record that forgot')).toMatchObject([{ rule: 'policy notes.notes_read', owes: 'DR-0100' }]);
  });
  it('passes when the record names it, and when nothing decided is touched', () => {
    expect(unread([OLD, NEW], () => 'This amends DR-0100: reading is kept to the owner.')).toEqual([]);
    expect(unread([OLD, { ...NEW, sql: '-- (DR-0500)\nCREATE POLICY other ON public.notes FOR SELECT USING (false);' }], () => '')).toEqual([]);
  });
  it('sees a policy written in a loop', () => {
    const loop = "FOREACH t IN ARRAY ARRAY['notes', 'pages'] LOOP\nEXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT', t || '_read', t);\nEND LOOP";
    expect([...rulesIn(loop)]).toEqual(['policy notes.notes_read', 'policy pages.pages_read']);
  });
});

describe('the screens too (DR-2688)', () => {
  const file = 'app/src/lib/reader.js';
  const was = '// All of it, or in parts (DR-2341).\nexport const parts = 2;';
  it('stops a change that takes a decision out of the code and never names it', () => {
    expect(takenOut([{ file, was, now: 'export const parts = 1;' }], '', 'A record that forgot.')).toEqual([{ file, owes: 'DR-2341' }]);
    expect(takenOut([{ file, was, now: '' }], '', '')).toHaveLength(1); // the whole file taken away
  });
  it('passes when it is named, still there, or only moved', () => {
    expect(takenOut([{ file, was, now: '' }], '', 'DR-2341 stands for every other lesson.')).toEqual([]);
    expect(takenOut([{ file, was, now: `${was}\n// more` }], '', '')).toEqual([]);
    expect(takenOut([{ file, was, now: '' }], '// moved here (DR-2341)', '')).toEqual([]);
  });
  it('reads the app and what runs it, not the tests or the lessons', () => {
    expect(['app/src/lib/a.js', 'app/src/components/B.jsx', 'infra/nas-x/c.py', 'scripts/d.mjs'].every(isCode)).toBe(true);
    expect(['app/src/__tests__/a.test.js', 'app/src/lib/living-lessons/ll1-a.js', 'app/src/lib/economics-class.js', 'docs/a.md'].some(isCode)).toBe(false);
  });
});

describe('his yes, not our reason (DR-2688)', () => {
  const why = { name: 'In parts', why: 'He asked for it.', now: 'Every lesson is whole.' };
  const yes = { asked: 'Do you want “In parts” taken off every lesson?', said: 'Yes', by: 'Darrell', on: '2027-01-02' };
  const old = Array.from({ length: BEFORE_HIS_YES }, (_, i) => ({ name: `old ${i}`, why: 'w', now: 'n' }));
  const lost = (entry) => gone(new Set(['In parts']), new Set(), [...old, entry]);
  it('a reason we wrote ourselves no longer takes a thing away; his yes to that very thing does', () => {
    expect(lost(why)).toEqual(['In parts']);
    expect(lost({ ...why, yes })).toEqual([]);
  });
  it('a yes with no question, no answer, no name or no day is not one', () => {
    for (const part of Object.keys(yes)) expect(saidYes({ ...yes, [part]: '' }), part).toBe(false);
    expect(saidYes({ ...yes, asked: 'He said no parts.' })).toBe(false);
  });
  it('every thing taken away since carries one', () => {
    expect(kept.removed.slice(BEFORE_HIS_YES).filter((r) => !saidYes(r.yes))).toEqual([]);
  });
});
