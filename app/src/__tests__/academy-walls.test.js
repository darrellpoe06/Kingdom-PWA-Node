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
    expect(shown.length).toBe(10);
    for (const p of shown) {
      const row = sql.split('\n').find((l) => l.trimStart().startsWith(`('${p.id}',`));
      expect(row, p.id).toContain(`'${p.title}'`);
      expect(row, p.id).toMatch(new RegExp(`\\b${p.price * 100},`));
    }
    expect(sql).toContain("DEFAULT 'draft'");
  });
});

describe('0420: quizzes and certificates', () => {
  const later = readFileSync(resolve(__dirname, '../../../infra/supabase/migrations-auto/0420-academy-quizzes-and-certificates.sql'), 'utf8');
  it('turns row level security on for all six tables and takes the default grants away', () => {
    const made = [...later.matchAll(/CREATE TABLE IF NOT EXISTS public\.(academy_\w+)/g)].map((m) => m[1]);
    expect(made.length).toBe(6);
    for (const t of made) expect(later).toMatch(new RegExp(`ALTER TABLE public\\.${t}\\s+ENABLE ROW LEVEL SECURITY`));
    expect(later).toMatch(/REVOKE ALL ON public\.academy_quizzes/);
  });
  it('records as admins the same addresses the app allowlist names, once', () => {
    const seed = later.slice(later.indexOf('INSERT INTO public.academy_admins'), later.indexOf('FUNCTION public.academy_is_admin'));
    expect([...seed.matchAll(/'([^']*@[^']*)'/g)].map((m) => m[1]).sort()).toEqual([...ADMIN_EMAILS].sort());
    expect(seed).toContain('NOT EXISTS (SELECT 1 FROM public.academy_admins)');
  });
  it('opens only verification to a signed-out visitor', () => {
    const open = [...later.matchAll(/GRANT EXECUTE ON FUNCTION public\.(\w+)\([^)]*\) TO ([^;]+);/g)].filter((m) => m[2].includes('anon'));
    expect(open.map((m) => m[1])).toEqual(['academy_verify_certificate']);
  });
});
