import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ADMIN_EMAILS } from '../lib/admin-allowlist.js';
import { BOOKS, COURSES } from '../modules/academy/catalog.js';

const sql = readFileSync(resolve(__dirname, '../../../infra/supabase/migrations-auto/0419-academy-accounts-and-walls.sql'), 'utf8');

describe('0419: the database agrees with the app', () => {
  it('names the same administrators as the app allowlist', () => {
    const fn = sql.slice(sql.indexOf('FUNCTION public.academy_is_admin'), sql.indexOf('REVOKE ALL ON FUNCTION public.academy_is_admin'));
    const named = [...fn.matchAll(/'([^']*@[^']*)'/g)].map((m) => m[1]);
    expect(named.sort()).toEqual([...ADMIN_EMAILS].sort());
  });

  it('turns row level security on for every academy table it makes', () => {
    const made = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS public\.(academy_\w+)/g)].map((m) => m[1]);
    expect(made.length).toBe(8);
    for (const t of made) expect(sql).toMatch(new RegExp(`ALTER TABLE public\\.${t}\\s+ENABLE ROW LEVEL SECURITY`));
  });

  it('seeds every course and book on the pages at the price shown, as drafts', () => {
    const shown = [...COURSES, ...BOOKS.map((b) => ({ ...b, title: b.name }))];
    expect(shown.length).toBe(9);
    for (const p of shown) {
      const row = sql.split('\n').find((l) => l.trimStart().startsWith(`('${p.id}',`));
      expect(row, p.id).toContain(`'${p.title}'`);
      expect(row, p.id).toMatch(new RegExp(`\\b${p.price * 100},`));
    }
    expect(sql).toContain("DEFAULT 'draft'");
  });
});
