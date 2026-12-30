// DR-2266. Darrell 2026-12-23, over Matthew 24 in the World English Bible: "We
// need the parameters we have for KJV... the red letter etc..."
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { __resetVoiceBooks, loadVoiceBook, voiceBookLoaded, voiceSpansFor, voicesPresent, VOICES } from '../lib/scripture-voices.js';
import { castScript } from '../lib/scripture-voice-cast.js';
import { __setBibleFetcher } from '../lib/bible-kjv.js';
import { themesPresent } from '../lib/scripture-theme-scan.js';

const DIR = join(process.cwd(), 'public', 'bible');
const book = (dir, file) => JSON.parse(readFileSync(join(DIR, dir, `${file}.json`), 'utf8'));
const web = (file, c, v) => book('web', file).chapters[c - 1][v - 1];
const colored = (ref, text) => voiceSpansFor(ref, text, 'web').map((s) => [s.style, text.slice(s.start, s.end)]);

beforeEach(() => {
  __resetVoiceBooks();
  __setBibleFetcher(async (url) => {
    const path = join(DIR, ...String(url).split('bible/')[1].split('/'));
    return existsSync(path) ? { ok: true, json: async () => JSON.parse(readFileSync(path, 'utf8')) } : { ok: false };
  });
});
afterEach(() => __setBibleFetcher(null));

describe('the World English Bible carries the voices', () => {
  it('PROVEN TO CATCH: every mark is the WEB’s own words, found again where it was made', () => {
    const files = readdirSync(join(DIR, 'web')).filter((f) => f.endsWith('.json') && f !== 'index.json');
    const known = new Set(VOICES.map((v) => v.key));
    let marks = 0;
    for (const f of files) {
      const text = book('web', f.replace('.json', '')).chapters;
      const { chapters } = book('voicesweb', f.replace('.json', ''));
      for (const [c, verses] of Object.entries(chapters)) {
        for (const [v, list] of Object.entries(verses)) {
          let from = 0;
          for (const [voice, quote] of list) {
            const at = text[c - 1][v - 1].indexOf(quote, from);
            expect(at, `${f} ${c}:${v}`).toBeGreaterThanOrEqual(0);
            expect(known.has(voice)).toBe(true);
            expect(quote, `${f} ${c}:${v}`).not.toMatch(/^[“\s]|[”\s]$/);
            from = at + quote.length;
            marks += 1;
          }
        }
      }
    }
    expect(files).toHaveLength(66);
    expect(marks).toBeGreaterThan(5300);
  });

  it('Matthew 24: Jesus’ answer is red, and the disciples’ question is plain', async () => {
    await loadVoiceBook('Matthew', 'web');
    expect(colored('Matthew 24:2', web('Matthew', 24, 2))).toEqual([
      [
        'jesus',
        'You see all of these things, don’t you? Most certainly I tell you, there will not be left here one stone on another, that will not be thrown down.',
      ],
    ]);
    expect(colored('Matthew 24:1', web('Matthew', 24, 1))).toEqual([]);
    expect(colored('Matthew 24:3', web('Matthew', 24, 3))).toEqual([]);
    expect(voicesPresent(['Matthew 24:1', 'Matthew 24:2'], 'web')).toEqual(['jesus']);
    expect(voicesPresent(['Matthew 4:3', 'Matthew 4:4'], 'web')).toEqual(['jesus', 'adversary']);
  });

  it('the Father and the Spirit, and never the prophet’s frame', async () => {
    await Promise.all(['Genesis', 'Isaiah', 'Ezekiel', 'Acts'].map((b) => loadVoiceBook(b, 'web')));
    expect(colored('Genesis 1:3', web('Genesis', 1, 3))).toEqual([['father', 'Let there be light']]);
    expect(
      colored('Isaiah 1:18', web('Isaiah', 1, 18))
        .map((x) => x[1])
        .join(' ')
    ).not.toMatch(/says Yahweh/);
    expect(colored('Ezekiel 37:5', web('Ezekiel', 37, 5))).toEqual([['father', 'Behold, I will cause breath to enter into you, and you will live.']]);
    expect(colored('Acts 13:2', web('Acts', 13, 2))[0][0]).toBe('spirit');
  });

  it('PROVEN TO CATCH: neither edition gives Jesus the words of the centurion, Simon, or the narrator', async () => {
    const plain = { Matthew: ['24:1'], Mark: ['8:22', '8:23', '8:24', '8:25'], Luke: ['7:1', '7:4', '7:6', '7:7', '7:8', '7:36', '7:39'] };
    for (const [b, refs] of Object.entries(plain)) {
      await Promise.all([loadVoiceBook(b), loadVoiceBook(b, 'web')]);
      for (const r of refs) {
        const [c, v] = r.split(':').map(Number);
        expect(voiceSpansFor(`${b} ${r}`, book('kjv', b).chapters[c - 1][v - 1]), `KJV ${b} ${r}`).toEqual([]);
        expect(colored(`${b} ${r}`, web(b, c, v)), `WEB ${b} ${r}`).toEqual([]);
      }
    }
    const text = book('kjv', 'Luke').chapters[6][39];
    expect(voiceSpansFor('Luke 7:40', text).map((s) => text.slice(s.start, s.end))).toEqual(['Simon, I have somewhat to say unto thee.']);
  });

  it('one edition’s marks never reach the other', async () => {
    await loadVoiceBook('Matthew', 'web');
    expect([voiceBookLoaded('Matthew', 'web'), voiceBookLoaded('Matthew')]).toEqual([true, false]);
    expect(voiceSpansFor('Matthew 24:2', web('Matthew', 24, 2))).toEqual([]);
    expect(await loadVoiceBook('Matthew', 'esv')).toBe(false);
  });

  it('PROVEN TO CATCH: every voice color can be read on the dark themes too', async () => {
    const { contrastRatio } = await import('../../../scripts/contrast-guard.mjs');
    const css = readFileSync(join(process.cwd(), 'src', 'lib', 'theme-css.js'), 'utf8');
    for (const theme of ['midnight', 'night']) {
      const rule = css.slice(css.indexOf(`[data-theme="${theme}"]{--voice`)).split('}')[0];
      const page = new RegExp(`"${theme}"\\]\\{--form-surface:(#\\w{6})`).exec(css)[1];
      for (const v of VOICES) {
        const name = /var\((--voice-[a-z]+), (#\w{6})\)/.exec(v.css.color);
        expect(contrastRatio(name[2], '#FFFFFF'), `${v.key} on white`).toBeGreaterThanOrEqual(4.5);
        const dark = new RegExp(`${name[1]}:(#\\w{6})`).exec(rule)[1];
        for (const bg of [page, '#1C2A1F']) expect(contrastRatio(dark, bg), `${v.key} on ${theme} ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('what is red is what is heard in His voice', async () => {
    await loadVoiceBook('Matthew', 'web');
    const script = castScript([{ v: 2, text: web('Matthew', 24, 2) }], (v) => `Matthew 24:${v}`, 'web');
    expect(script.map((s) => s.voice)).toEqual(['narrator', 'jesus', 'narrator']);
  });

  it('Yahweh’s Patterns know the WEB’s forms of the same words', () => {
    expect(themesPresent('A Savior who saves')).toEqual(['salvation']);
    expect(themesPresent('whoever believes; he reigns; she loves')).toEqual(expect.arrayContaining(['faith', 'kingdom', 'love']));
  });
});
