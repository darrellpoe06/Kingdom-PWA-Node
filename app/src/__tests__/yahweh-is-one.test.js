// DR-2296 — Darrell, 2026-12-24: "Jesus Is Yahweh! So is The Father Yahweh! One!" and "Holy Spirit Is Yahweh!"
// Our own words never set Yahweh beside Jesus, the Son or the Holy Spirit as though they were two.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const WHO = '(?:Jesus|Christ|the Son\\b|His Son\\b|the Holy Spirit)';
const LINK = '(?:of |in |by |from |to |with )?';
const SPLIT = new RegExp(`(?<!Lamb of )(?<!Son of )Yahweh and ${LINK}${WHO}|${WHO} and ${LINK}Yahweh\\b`, 'i');

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : files(p);
    return /\.(jsx?|json)$/.test(e.name) ? [p] : [];
  });

describe('Yahweh is One (DR-2296)', () => {
  it('catches the wording that was wrong, and leaves our confession alone', () => {
    for (const bad of [
      'The Economic Comparisons of Yahweh and of Jesus',
      'Yahweh and Jesus both teach',
      'What does this show me about Yahweh and His Son?',
      "thank Yahweh and Jesus' Father",
      'Jesus and Yahweh',
      'Yahweh and the Holy Spirit',
    ])
      expect(SPLIT.test(bad), bad).toBe(true);
    for (const good of [
      'Jesus, the Lamb of Yahweh and His Eternal Son',
      'Jesus is Yahweh, and so is the Father, and so is the Holy Spirit: One.',
      'Yahweh, the Father, the Son and the Holy Spirit',
    ])
      expect(SPLIT.test(good), good).toBe(false);
  });

  it('no lesson, page or answer in the app splits Him', () => {
    const found = files(join(process.cwd(), 'src')).flatMap((p) =>
      readFileSync(p, 'utf8')
        .split('\n')
        .flatMap((line, i) => {
          const m = SPLIT.exec(line);
          return m ? [`${p}:${i + 1} ${line.slice(Math.max(0, m.index - 60), m.index + 80)}`] : [];
        })
    );
    expect(found).toEqual([]);
  }, 60000);
});
