// @vitest-environment node
// =============================================================================
// L409 — Help Him Help You — Lost, Looked For, and Brought Home
// =============================================================================
// Built on the NAS by the lesson builder (DR-0669; this lesson DR-1923) from
// agent_inbox row(s) 81889981-29ae-42ab-b807-90693a94bc38.
// Written by gemini (gemini); every quoted span was re-verified against the in-repo
// KJV (app/public/bible/kjv) before the push. Every span is pinned below so a
// later edit cannot soften it, and a one-word change is proven to fail.
import { describe, it, expect } from 'vitest';
import { LIVING_LESSONS_MODULES, LIVING_LESSONS_META } from '../lib/living-lessons-class.js';
import { LIVING_LESSONS_ADDED } from '../lib/living-lessons-dates.js';
import { scanQuotedVerses } from '../../../scripts/quoted-verse-is-the-verse.mjs';
import { quotedTexts } from '../../../scripts/quotation-integrity.mjs';
import { measureFullness, FULL_BANDS, FULL_FLOOR } from '../../../scripts/full-levels.mjs';
import { measureLesson, isInverted, breachesChildCeiling, NEW_LESSON_CHILD_CEILING } from '../../../scripts/reading-level.mjs';
import { measureDifferentiation, DIFF_CEILING } from '../../../scripts/band-differentiation.mjs';
import { namesItsLesson } from '../../../scripts/title-in-narrative.mjs';

const ID = 'll409-help-him-help-you-lost-looked-for-and-brought-home';
const L = () => {
  const m = LIVING_LESSONS_MODULES.find((x) => x.id === ID);
  expect(m, 'L409 must be in the series').toBeTruthy();
  return m;
};
const ALL = () =>
  quotedTexts(L())
    .map(([, t]) => t)
    .join(' ');
const SPANS = [
  'Then drew near unto him all the publicans and sinners for to hear him',
  'This man receiveth sinners, and eateth with them',
  'And he spake this parable unto them, saying',
  'I am the LORD, and there is none else, there is no God beside me',
  'For the Son of man is come to seek and to save that which was lost',
  'For all have sinned, and come short of the glory of God',
  'What man of you, having an hundred sheep, if he lose one of them, doth not leave the ninety and nine in the wilderness, and go after that which is lost, until he find it?',
  'And when he hath found it, he layeth it on his shoulders, rejoicing',
  'Rejoice with me; for I have found my sheep which was lost',
  'I say unto you, that likewise joy shall be in heaven over one sinner that repenteth, more than over ninety and nine just persons, which need no repentance',
  'All we like sheep have gone astray; we have turned every one to his own way',
  'I am the good shepherd: the good shepherd giveth his life for the sheep',
  'I will never leave thee, nor forsake thee',
  'How much then is a man better than a sheep?',
  'Either what woman having ten pieces of silver, if she lose one piece, doth not light a candle, and sweep the house, and seek diligently till she find it?',
  'Rejoice with me; for I have found the piece which I had lost',
  'Likewise, I say unto you, there is joy in the presence of the angels of God over one sinner that repenteth',
  'For what shall it profit a man, if he shall gain the whole world, and lose his own soul?',
  'I exhort therefore, that, first of all, supplications, prayers, intercessions, and giving of thanks, be made for all men',
  'A certain man had two sons',
  'And the younger of them said to his father, Father, give me the portion of goods that falleth to me. And he divided unto them his living',
  'And not many days after the younger son gathered all together, and took his journey into a far country, and there wasted his substance with riotous living',
  'And when he had spent all, there arose a mighty famine in that land; and he began to be in want',
  'Wealth maketh many friends; but the poor is separated from his neighbour',
  'he sent him into his fields to feed swine',
  'And he would fain have filled his belly with the husks that the swine did eat: and no man gave unto him',
  'Wisdom is the principal thing; therefore get wisdom',
  'There is a way which seemeth right unto a man, but the end thereof are the ways of death',
  'And when he came to himself, he said, How many hired servants of my father’s have bread enough and to spare, and I perish with hunger!',
  'I will arise and go to my father, and will say unto him, Father, I have sinned against heaven, and before thee',
  'And am no more worthy to be called thy son: make me as one of thy hired servants',
  'In every thing give thanks: for this is the will of God in Christ Jesus concerning you',
  'Let the wicked forsake his way, and the unrighteous man his thoughts: and let him return unto the LORD, and he will have mercy upon him',
  'And he arose, and came to his father. But when he was yet a great way off, his father saw him, and had compassion, and ran, and fell on his neck, and kissed him',
  'Father, I have sinned against heaven, and in thy sight, and am no more worthy to be called thy son',
  'For I will be merciful to their unrighteousness, and their sins and their iniquities will I remember no more',
  'As far as the east is from the west, so far hath he removed our transgressions from us',
  'If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness',
  'for whatsoever a man soweth, that shall he also reap',
  'Draw nigh to God, and he will draw nigh to you',
  'But the father said to his servants, Bring forth the best robe, and put it on him; and put a ring on his hand, and shoes on his feet',
  'And bring hither the fatted calf, and kill it; and let us eat, and be merry',
  'For this my son was dead, and is alive again; he was lost, and is found. And they began to be merry',
  'Wherefore thou art no more a servant, but a son; and if a son, then an heir of God through Christ',
  'He restoreth my soul',
  'if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new',
  'was angry, and would not go in',
  'for this thy brother was dead, and is alive again; and was lost, and is found',
  'The Lord is not slack concerning his promise, as some men count slackness; but is longsuffering to us-ward, not willing that any should perish, but that all should come to repentance',
  'To day if ye will hear his voice, harden not your hearts, as in the provocation',
  'for the LORD seeth not as man seeth; for man looketh on the outward appearance, but the LORD looketh on the heart',
  'Come unto me, all ye that labour and are heavy laden, and I will give you rest',
  'For he saith, I have heard thee in a time accepted, and in the day of salvation have I succoured thee: behold, now is the accepted time; behold, now is the day of salvation',
  'When thou passest through the waters, I will be with thee; and through the rivers, they shall not overflow thee: when thou walkest through the fire, thou shalt not be burned',
  'him that cometh to me I will in no wise cast out',
  'If the Son therefore shall make you free, ye shall be free indeed',
  'And thou shalt teach them diligently unto thy children, and shalt talk of them when thou sittest in thine house, and when thou walkest by the way, and when thou liest down, and when thou risest up',
  'And he shall turn the heart of the fathers to the children, and the heart of the children to their fathers, lest I come and smite the earth with a curse',
  'Iron sharpeneth iron; so a man sharpeneth the countenance of his friend',
  'Confess your faults one to another, and pray one for another, that ye may be healed. The effectual fervent prayer of a righteous man availeth much',
  'Father, give me the portion of goods that falleth to me',
  'took his journey into a far country, and there wasted his substance with riotous living',
  'not willing that any should perish, but that all should come to repentance',
  'he would fain have filled his belly with the husks that the swine did eat: and no man gave unto him',
  'Confess your faults one to another, and pray one for another, that ye may be healed',
  'sent him into his fields to feed swine',
];

describe('L409 is really in the series', () => {
  it('carries all the fields and four authored bands', () => {
    const m = L();
    expect(m.title).toBe('Help Him Help You — Lost, Looked For, and Brought Home');
    for (const f of ['bigIdea', 'inApp', 'lesson']) expect(typeof m[f]).toBe('string');
    expect(m.quiz.questions.length).toBe(6);
    expect(m.facilitator.talkingPoints.length).toBe(10);
    for (const b of FULL_BANDS) expect(typeof m.levels[b], `${b} must be authored`).toBe('string');
  });

  it('the week count equals the module count, and the lesson carries its day', () => {
    expect(LIVING_LESSONS_META.weeks).toBe(LIVING_LESSONS_MODULES.length);
    expect(LIVING_LESSONS_ADDED[ID]).toBe('2026-12-15');
  });
});

describe('every quoted span is the verse it names', () => {
  it('the whole lesson resolves verbatim, on every surface', () => {
    const scan = scanQuotedVerses([L()], quotedTexts);
    expect(scan.spans).toBeGreaterThanOrEqual(66);
    expect(scan.faults.map((f) => `${f.where} :: ${f.kind} :: ${f.ref || ''}`)).toEqual([]);
    expect(scan.verbatim).toBe(scan.spans);
  });

  it('every double-quoted span carries its reference; straight quotes; no ellipsis, record id or percentage', () => {
    for (const [where, text] of quotedTexts(L())) {
      const quotes = (String(text).match(/"([^"]+)"/g) || []).length;
      const withRef = (String(text).match(/"([^"]+)"\s*\(([1-3]?\s?[A-Za-z]+(?: of [A-Za-z]+)*)\s+(\d+):([\d\-,\s]+)\)/g) || []).length;
      expect(withRef, `${where}: ${quotes} quoted spans, ${withRef} with a reference`).toBe(quotes);
      for (const span of String(text).matchAll(/"([^"]+)"/g)) expect(/\.\.\.|…/.test(span[1]), `${where} elides`).toBe(false);
      expect(/DR-\d{4}/.test(text), `${where} recites a record id`).toBe(false);
      expect(/\d\s*%/.test(text), `${where} states a percentage`).toBe(false);
    }
    expect(ALL().includes('“') || ALL().includes('”')).toBe(false);
  });

  it('every span it was built with is still in the lesson, word for word', () => {
    for (const s of SPANS) expect(ALL()).toContain(s);
  });

  it('PROVEN-TO-CATCH: one changed word inside a quotation fails the verse gate', () => {
    const broken = {
      ...L(),
      lesson: L().lesson.replace(
        'Then drew near unto him all the publicans and sinners for to hear him',
        'Then xyzzy near unto him all the publicans and sinners for to hear him'
      ),
    };
    expect(scanQuotedVerses([broken], quotedTexts).faults.length).toBeGreaterThan(0);
  });
});

describe('our voice keeps the bindings', () => {
  it('says Yahweh in our own voice: no generic "God" and no capitalised adversary name outside a quotation', () => {
    const prose = ALL().replace(/"[^"]*"/g, ' ');
    expect(prose.match(/\bGod\b/g)).toBe(null);
    expect(/\b(Satan|Lucifer|Devil|Baal)\b/.test(prose)).toBe(false);
  });

  it('every band and the lesson end with the confession', () => {
    for (const t of [L().lesson, ...FULL_BANDS.map((b) => L().levels[b])]) {
      expect(t.trimEnd().endsWith('Jesus is the Lamb of Yahweh and the Eternal Son of Yahweh.')).toBe(true);
    }
  });
});

describe('the register is ordered, and measured rather than asserted', () => {
  it('every band clears its full-levels floor', () => {
    const f = measureFullness(L());
    for (const b of FULL_BANDS) expect(f.bands[b].share, b).toBeGreaterThanOrEqual(FULL_FLOOR[b]);
  });
  it('the grades ascend and the child band is held to the age', () => {
    const m = measureLesson(L());
    expect(isInverted(m), JSON.stringify(m.bands)).toBe(false);
    expect(breachesChildCeiling(m, NEW_LESSON_CHILD_CEILING)).toBe(false);
  });
  it('the four bands are genuinely different texts', () => {
    const d = measureDifferentiation(L());
    expect(d).toBeTruthy();
    expect(d.worst).toBeLessThan(DIFF_CEILING);
  });
  it('every band names its own lesson near its start', () => {
    for (const b of FULL_BANDS) expect(namesItsLesson(L().title, L().levels[b]), b).toBe(true);
  });
});
