// A sentence in a house-written lesson never starts with a bare verb where its verse was cut
// out from in front of it ("... to all. teaches us that ..."). DR-2025 follow-through: a mend
// that removes a repeated reading must leave the reference as the subject.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'src', 'lib', 'living-lessons') + '/';
const HEADLESS =
  /(?:^|\n|[.!?] )((?:also |further )?(?:tells|reminds|teaches|instructs|says|warns|highlights|underscores|encourages|reveals|emphasizes|reinforces|affirms|cautions|commands|exhorts) [^.!?\n]{0,50})/g;

export function headlessSentences(text) {
  return [...String(text || '').matchAll(HEADLESS)].map((m) => m[1]);
}

const files = readdirSync(DIR).filter(
  (f) => /^ll\d+-.*\.js$/.test(f) && /Written by tower/.test(readFileSync(DIR + f, 'utf8'))
);

describe('a house-written lesson has no headless sentence', () => {
  it('catches a sentence whose verse was cut from in front of it', () => {
    expect(headlessSentences('Yahweh loves all. teaches us that He gave His Son.')).toHaveLength(1);
    expect(headlessSentences('Yahweh loves all. John 3:16 teaches us that He gave His Son.')).toHaveLength(0);
  });

  it.each(files)('%s', async (f) => {
    const m = (await import(/* @vite-ignore */ DIR + f)).default;
    const texts = [m.lesson, ...Object.values(m.levels || {})].filter((t) => typeof t === 'string');
    expect(texts.flatMap(headlessSentences)).toEqual([]);
  });
});
