// The tab has been called Money since DR-1157. A screen or a lesson that sends someone to "Books" sends
// them to a name that is no longer on any door. Darrell 2026-12-26, on the heir lesson: "This should be
// about the new Money tab too... maybe introduces PoeTech Family Operating System? Just as a potential
// option for stewardship"; "Used to be called Books tab".
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SUCCESSION_MODULES } from '../lib/succession-class.js';
import { MONEY_SECTIONS, TAB_WORDS } from '../lib/money-nav.js';

const SRC = join(process.cwd(), 'src');
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.name === '__tests__' ? [] : e.isDirectory() ? walk(join(d, e.name)) : /\.jsx$/.test(e.name) ? [join(d, e.name)] : []
  );
const OLD =
  /\bBooks (→|·|->) (Accounts|Entities|Legal|Transactions|Tx|Imported|Calendar|Debts|Taxes|1099|Cart|Subscriptions)|\b(add|one|obligations|account|captured) in Books\b/;
const spoken = (line) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line) && !/\/\/.*\bBooks\b/.test(line);
export const oldNames = (text) => text.split('\n').filter((l) => spoken(l) && OLD.test(l));

describe('the Money tab keeps one name', () => {
  it('no screen sends a person to Books', () => {
    const files = walk(SRC);
    expect(files.length).toBeGreaterThan(200);
    expect(files.flatMap((f) => oldNames(readFileSync(f, 'utf8')).map((l) => `${f}: ${l.trim().slice(0, 90)}`))).toEqual([]);
  });
  it('PROVEN TO CATCH: the old sentence is caught, and a comment is not', () => {
    expect(oldNames('<p>Add one in Books → Calendar.</p>')).toHaveLength(1);
    expect(oldNames('  // the Books → Calendar tab')).toHaveLength(0);
  });
});

describe('the heir lesson matches what the app does', () => {
  const m = SUCCESSION_MODULES.find((x) => x.id === 'succ2-read-before-you-rule');
  it('every age is told where the money is, and that the app is offered, not required', () => {
    for (const age of ['child', 'youth', 'teen', 'senior']) {
      expect(m.levels[age], age).toMatch(/Money tab/);
      expect(m.levels[age], age).toMatch(/not a rule|not a requirement|never required|If not, a bank paper or a notebook/);
    }
    for (const t of [m.inApp, m.lesson]) expect(t).toMatch(/PoeTech Family Operating System[\s\S]*(never required|never a requirement)/);
  });
  it('each part of Money the course names is a part of Money today', () => {
    const real = new Set([...MONEY_SECTIONS.map((s) => s.label), ...Object.values(TAB_WORDS)]);
    for (const name of ['Overview', 'Accounts', 'Transactions', 'Bills', 'Goals', 'Plan', 'Debt Freedom']) expect(real.has(name), name).toBe(true);
    const screen = readFileSync(join(SRC, 'components/money/MoneyOverview.jsx'), 'utf8');
    for (const words of ['Safe to spend now', 'Every line, and how this was figured']) {
      expect(m.inApp).toContain(words);
      expect(screen).toContain(words);
    }
    expect(readFileSync(join(SRC, 'lib/relationships.js'), 'utf8')).toContain("label: 'See family finances'");
  });
  it('no reader meets a decision number', () => {
    expect(JSON.stringify(SUCCESSION_MODULES)).not.toMatch(/DR-\d/);
  });
});
