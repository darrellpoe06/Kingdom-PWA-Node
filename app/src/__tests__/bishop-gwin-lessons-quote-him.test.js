// =============================================================================
// Bishop Gwin's lessons quote HIM, and carry his portrait (DR-1713)
// =============================================================================
// Darrell, 2026-11-30: "What about BG's lessons?!!!" and "Show me BG's lessons
// with his pictures when built!!!!" The leaders' inventory (2026-11-26) found
// his four lessons retold his messages in our words: L124 said outright that
// "the message itself is not reproduced". Each lesson listed in
// bishop-gwin-lessons.js now exports HIS_LINES, and this gate holds every one
// of them to his recorded words, committed at
// docs/99-session-notes/sources/bishop-gwin/<video id>.txt.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { figuresFor } from '../lib/lesson-figures.js';
import { BISHOP_GWIN_LESSONS, BISHOP_GWIN_PORTRAIT, heSaidIt, quoteProblems, wordsOf } from '../lib/bishop-gwin-lessons.js';

const ROOT = join(__dirname, '..', '..', '..');
const SOURCES = join(ROOT, 'docs', '99-session-notes', 'sources', 'bishop-gwin');
const transcript = (v) => readFileSync(join(SOURCES, `${v}.txt`), 'utf8');
const modules = import.meta.glob(['../lib/living-lessons/ll*.js', '../lib/living-lessons-rebuilt/ll*.js'], { eager: true });
const moduleFor = (file) => modules[`../lib/${file}`];

describe('every Bishop Gwin lesson teaches what he said, in his own words', () => {
  it('lists fourteen lessons, each in the catalog exactly once', () => {
    expect(BISHOP_GWIN_LESSONS).toHaveLength(14);
    for (const { id } of BISHOP_GWIN_LESSONS)
      expect(
        LIVING_LESSONS_MODULES.filter((m) => m.id === id),
        id
      ).toHaveLength(1);
  });

  for (const entry of BISHOP_GWIN_LESSONS) {
    describe(entry.id, () => {
      const ns = moduleFor(entry.file);
      const L = LIVING_LESSONS_MODULES.find((m) => m.id === entry.id);

      it('its module is the catalog entry and exports HIS_LINES', () => {
        expect(ns, entry.file).toBeTruthy();
        expect(ns.default).toBe(L);
        expect(Array.isArray(ns.HIS_LINES)).toBe(true);
      });

      it('every recording it quotes is held by the house', () => {
        for (const r of entry.recordings) expect(existsSync(join(SOURCES, `${r.video}.txt`)), r.video).toBe(true);
      });

      it('each of his lines is printed inside ‘ ’ and stands in his recorded words; the adult lesson carries them', () => {
        const texts = entry.recordings.map((r) => transcript(r.video));
        expect(quoteProblems(L, ns.HIS_LINES, texts)).toEqual([]);
      });

      it('names each recording in its sources, by its link', () => {
        const urls = (L.sources || []).map((s) => String(s.url || ''));
        for (const r of entry.recordings)
          expect(
            urls.some((u) => u.includes(r.video)),
            r.video
          ).toBe(true);
      });

      it('shows his portrait as its figure', () => {
        expect(figuresFor(L).some((f) => f.id === BISHOP_GWIN_PORTRAIT.id)).toBe(true);
      });
    });
  }
});

describe('the portrait is the church’s own photograph, unaltered', () => {
  it('is the Love Corner file, byte for byte', () => {
    const a = readFileSync(join(ROOT, 'app', 'public', 'lovecorner', 'bishop-lloyd-e-gwin-800.jpg'));
    const b = readFileSync(join(ROOT, 'app', 'public', 'lesson-figures', 'bishop-gwin', 'bishop-lloyd-e-gwin-800.jpg'));
    expect(b.equals(a)).toBe(true);
  });
});

describe('PROVEN TO CATCH', () => {
  const said = 'we give god the glory and we give him the honor and we do give god the praise';
  it('a line of his passes; one word changed, or a line of ours, fails', () => {
    expect(heSaidIt('We give God the glory, and we give Him the honor!', said)).toBe(true);
    expect(heSaidIt('We give God the glory, and we give Him the power!', said)).toBe(false);
    expect(heSaidIt('Gratitude is the doorway to wholeness.', said)).toBe(false);
    expect(wordsOf('He’s able')).toBe('hes able');
  });
  it('a line not printed inside ‘ ’, a short list, or an adult lesson without him, is named', () => {
    const L = { lesson: 'He said, We give God the glory.', levels: {} };
    const p = quoteProblems(L, ['We give God the glory'], [said]);
    expect(p.join(' | ')).toMatch(/at least 8/);
    expect(p.join(' | ')).toMatch(/not printed inside/);
    expect(p.join(' | ')).toMatch(/adult lesson quotes 0/);
  });
});
