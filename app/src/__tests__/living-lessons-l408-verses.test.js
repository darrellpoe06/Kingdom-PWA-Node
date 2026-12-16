// @vitest-environment node
// =============================================================================
// L408 — Studying the Word to See the Lamb — Pray and Look, Understand in Context, and Live It Out
// =============================================================================
// Built on the NAS by the lesson builder (DR-0669; this lesson DR-1922) from
// agent_inbox row(s) 29d2c703-6692-44aa-88d2-c347bea1ae3c.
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

const ID = 'll408-studying-the-word-to-see-the-lamb';
const L = () => {
  const m = LIVING_LESSONS_MODULES.find((x) => x.id === ID);
  expect(m, 'L408 must be in the series').toBeTruthy();
  return m;
};
const ALL = () => quotedTexts(L()).map(([, t]) => t).join(' ');
const SPANS = [
  'All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness',
  'For the prophecy came not in old time by the will of man: but holy men of God spake as they were moved by the Holy Ghost',
  'In the beginning was the Word, and the Word was with God, and the Word was God',
  'And beginning at Moses and all the prophets, he expounded unto them in all the scriptures the things concerning himself',
  'Search the scriptures; for in them ye think ye have eternal life: and they are they which testify of me. And ye will not come to me, that ye might have life',
  'Abraham took the wood of the burnt offering, and laid it upon Isaac his son',
  'My son, God will provide himself a lamb for a burnt offering',
  'Behold the Lamb of God, which taketh away the sin of the world',
  'and when I see the blood, I will pass over you',
  'For even Christ our passover is sacrificed for us',
  'it is the blood that maketh an atonement for the soul',
  'it is not possible that the blood of bulls and of goats should take away sins',
  'But this man, after he had offered one sacrifice for sins for ever, sat down on the right hand of God',
  'And Moses made a serpent of brass, and put it upon a pole, and it came to pass, that if a serpent had bitten any man, when he beheld the serpent of brass, he lived',
  'And as Moses lifted up the serpent in the wilderness, even so must the Son of man be lifted up',
  'The LORD thy God will raise up unto thee a Prophet from the midst of thee, of thy brethren, like unto me; unto him ye shall hearken',
  'Unto you first God, having raised up his Son Jesus, sent him to bless you, in turning away every one of you from his iniquities',
  'But the natural man receiveth not the things of the Spirit of God: for they are foolishness unto him: neither can he know them, because they are spiritually discerned',
  'Then opened he their understanding, that they might understand the scriptures',
  'Open thou mine eyes, that I may behold wondrous things out of thy law',
  'Howbeit when he, the Spirit of truth, is come, he will guide you into all truth',
  'The entrance of thy words giveth light; it giveth understanding unto the simple',
  'If thou be the Son of God, cast thyself down: for it is written, He shall give his angels charge concerning thee',
  'Jesus said unto him, It is written again, Thou shalt not tempt the Lord thy God',
  'Now Peter and John went up together into the temple at the hour of prayer, being the ninth hour',
  'they received the word with all readiness of mind, and searched the scriptures daily, whether those things were so',
  'For precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little',
  'comparing spiritual things with spiritual',
  'For thou hast made him a little lower than the angels, and hast crowned him with glory and honour',
  'Thou madest him a little lower than the angels; thou crownedst him with glory and honour',
  'But we see Jesus, who was made a little lower than the angels for the suffering of death, crowned with glory and honour',
  'The words of the LORD are pure words: as silver tried in a furnace of earth, purified seven times. Thou shalt keep them, O LORD, thou shalt preserve them from this generation for ever',
  'Every word of God is pure',
  'Study to shew thyself approved unto God, a workman that needeth not to be ashamed, rightly dividing the word of truth',
  'And whatsoever ye shall ask in my name, that will I do, that the Father may be glorified in the Son',
  'if we ask any thing according to his will, he heareth us',
  'Now therefore the sword shall never depart from thine house',
  'Now all these things happened unto them for ensamples: and they are written for our admonition, upon whom the ends of the world are come',
  'For whatsoever things were written aforetime were written for our learning, that we through patience and comfort of the scriptures might have hope',
  'A good man out of the good treasure of his heart bringeth forth that which is good; and an evil man out of the evil treasure of his heart bringeth forth that which is evil: for of the abundance of the heart his mouth speaketh',
  'I will set no wicked thing before mine eyes',
  'And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God',
  'But his delight is in the law of the LORD; and in his law doth he meditate day and night',
  'So then faith cometh by hearing, and hearing by the word of God',
  'This book of the law shall not depart out of thy mouth; but thou shalt meditate therein day and night',
  'So then because thou art lukewarm, and neither cold nor hot, I will spue thee out of my mouth',
  'If ye abide in me, and my words abide in you, ye shall ask what ye will, and it shall be done unto you',
  'But be ye doers of the word, and not hearers only, deceiving your own selves',
  'I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me: and the life which I now live in the flesh I live by the faith of the Son of God, who loved me, and gave himself for me',
  'Therefore we are buried with him by baptism into death: that like as Christ was raised up from the dead by the glory of the Father, even so we also should walk in newness of life',
  'If ye continue in my word, then are ye my disciples indeed; And ye shall know the truth, and the truth shall make you free',
  'I am the way, the truth, and the life',
  'To the law and to the testimony: if they speak not according to this word, it is because there is no light in them',
  'Prove all things; hold fast that which is good',
  'We have also a more sure word of prophecy; whereunto ye do well that ye take heed, as unto a light that shineth in a dark place',
  'I have more understanding than all my teachers: for thy testimonies are my meditation',
  'And thou shalt teach them diligently unto thy children, and shalt talk of them when thou sittest in thine house, and when thou walkest by the way, and when thou liest down, and when thou risest up',
  'And he shall turn the heart of the fathers to the children, and the heart of the children to their fathers',
  'Iron sharpeneth iron; so a man sharpeneth the countenance of his friend',
  'Confess your faults one to another, and pray one for another, that ye may be healed',
  'All scripture is given by inspiration of God',
  'Search the scriptures; for in them ye think ye have eternal life: and they are they which testify of me',
  'And Moses made a serpent of brass, and put it upon a pole',
  'Thou madest him a little lower than the angels',
  'The words of the LORD are pure words',
  'And whatsoever ye shall ask in my name, that will I do',
  'Now all these things happened unto them for ensamples',
  'But be ye doers of the word, and not hearers only',
  'even so we also should walk in newness of life',
  'I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me',
  'Thy word is a lamp unto my feet, and a light unto my path',
  'And thou shalt teach them diligently unto thy children',
  'And he shall turn the heart of the fathers to the children',
  'Iron sharpeneth iron',
  'Confess your faults one to another, and pray one for another',
  'holy men of God spake as they were moved by the Holy Ghost',
  'And Abraham took the wood of the burnt offering, and laid it upon Isaac his son',
  'For Moses truly said unto the fathers, A prophet shall the Lord your God raise up unto you of your brethren, like unto me; him shall ye hear in all things whatsoever he shall say unto you',
  'went up together into the temple at the hour of prayer, being the ninth hour',
  'The words of the LORD are pure words: as silver tried in a furnace of earth, purified seven times',
  'And be not conformed to this world: but be ye transformed by the renewing of your mind',
  'when I see the blood, I will pass over you',
  'For it is not possible that the blood of bulls and of goats should take away sins',
  'And as Moses lifted up the serpent in the wilderness, even so must the Son of man be lifted up: That whosoever believeth in him should not perish, but have eternal life',
  'at the hour of prayer, being the ninth hour',
  'line upon line, line upon line; here a little, and there a little',
  'If ye shall ask any thing in my name, I will do it',
  'for our admonition, upon whom the ends of the world are come',
  'all things must be fulfilled, which were written in the law of Moses, and in the prophets, and in the psalms, concerning me',
  'And the blood shall be to you for a token upon the houses where ye are: and when I see the blood, I will pass over you, and the plague shall not be upon you to destroy you, when I smite the land of Egypt',
  'For the life of the flesh is in the blood: and I have given it to you upon the altar to make an atonement for your souls: for it is the blood that maketh an atonement for the soul',
  'Thou madest him a little lower than the angels; thou crownedst him with glory and honour, and didst set him over the works of thy hands',
  'Every word of God is pure: he is a shield unto them that put their trust in him',
  'that the Father may be glorified in the Son',
  'Now therefore the sword shall never depart from thine house; because thou hast despised me, and hast taken the wife of Uriah the Hittite to be thy wife',
  'rightly dividing the word of truth',
];

describe('L408 is really in the series', () => {
  it('carries all the fields and four authored bands', () => {
    const m = L();
    expect(m.title).toBe('Studying the Word to See the Lamb — Pray and Look, Understand in Context, and Live It Out');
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
    expect(scan.spans).toBeGreaterThanOrEqual(96);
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
    const broken = { ...L(), lesson: L().lesson.replace('All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness', 'All xyzzy is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness') };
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
