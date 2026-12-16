// The books the 1611 printed between the Testaments sit on their own shelf,
// apart from the 66 (DR-1925; the house position is DR-1234).
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import KJV_INDEX from '../lib/bible-kjv-index.json';
import OLDER_INDEX from '../lib/older-books-index.json';
import { EDITIONS } from '../lib/bible-editions.js';
import { EDITIONS_ON_DISK, loadBook, verseText, __setBibleFetcher } from '../lib/bible-kjv.js';
import { OLDER_SHELVES, OLDER_BOOK_COUNT, OLDER_KINDS, OLDER_NOTES, olderNote, olderBookMeta, loadOlderBook, olderChapterVerses, olderCite, OLDER_LIGHT, __setOlderBooksFetcher } from '../lib/older-books.js';
import { buildEnoch, parseEnoch } from '../../../scripts/fetch-1enoch.mjs';
import { buildJasher } from '../../../scripts/fetch-jasher.mjs';
import { buildJubilees } from '../../../scripts/fetch-jubilees.mjs';
import { BOOKS_1611, buildBook, parseOsisBook, houseCase } from '../../../scripts/fetch-kjv-apocrypha.mjs';

const ROOT = resolve(__dirname, '../../..');
const SHELF_DIR = resolve(ROOT, 'app/public/bible/apocrypha-kjv');
const disk = (file) => JSON.parse(readFileSync(resolve(SHELF_DIR, `${file}.json`), 'utf8'));
const fromDisk = async (url) => {
  const m = String(url).match(/bible\/([^/]+)\/([^/]+)\.json$/);
  const p = resolve(ROOT, 'app/public/bible', m[1], `${m[2]}.json`);
  return existsSync(p) ? { ok: true, json: async () => JSON.parse(readFileSync(p, 'utf8')) } : { ok: false };
};

afterEach(() => {
  __setBibleFetcher(null);
  __setOlderBooksFetcher(null);
});

describe('the 66 are untouched', () => {
  it('the Bible index still holds exactly 66 books and none of the shelf', () => {
    expect(KJV_INDEX.length).toBe(66);
    const names = new Set(KJV_INDEX.map((b) => b.file.toLowerCase()));
    for (const b of OLDER_INDEX) expect(names.has(b.file.toLowerCase()), b.file).toBe(false);
  });
  it('the kjv folder holds no shelf book and the shelf is not a Bible edition', () => {
    const kjv = new Set(readdirSync(resolve(ROOT, 'app/public/bible/kjv')));
    for (const b of OLDER_INDEX) expect(kjv.has(`${b.file}.json`), b.file).toBe(false);
    expect(EDITIONS_ON_DISK).toEqual(['kjv', 'web']);
    expect(EDITIONS.some((e) => /apocryph/i.test(`${e.id} ${e.label}`))).toBe(false);
  });
  it('the Bible loader cannot resolve a shelf book, by name or by edition', async () => {
    __setBibleFetcher(fromDisk);
    expect(await loadBook('Tobit')).toBe(null);
    expect(await loadBook('Tobit', 'apocrypha-kjv')).toBe(null);
    expect(await verseText('Tobit 1:1')).toBe('');
    expect(await verseText('Ecclesiasticus 21:27', 'apocrypha-kjv')).toBe('');
  });
});

describe('the shelf says what it is', () => {
  it('fourteen books in the 1611 order, marked as outside the 66, public domain', () => {
    expect(OLDER_SHELVES.length).toBe(2);
    const s = OLDER_SHELVES[0];
    expect(s.partOfThe66).toBe(false);
    expect(s.line).toMatch(/not part of the 66/);
    expect(s.license.free && s.license.redistribute && s.license.commercial).toBe(true);
    expect(OLDER_BOOK_COUNT).toBe(17);
    expect(s.books.map((b) => b.file)).toEqual(BOOKS_1611.map((b) => b.file));
  });
  it('never calls itself the Word or Scripture', () => {
    const s = OLDER_SHELVES[0];
    expect(`${s.label} ${s.line}`).not.toMatch(/\bthe Word\b|\bScripture\b/);
    expect(olderCite('Tobit', 1, 1)).toBe('Tobit 1:1 (The Apocrypha of the 1611; not part of the 66)');
  });
});

describe('the text on disk is the index, whole', () => {
  it('every book is on disk with the chapters and verses the index counts', () => {
    expect(readdirSync(SHELF_DIR).sort()).toEqual(OLDER_INDEX.map((b) => `${b.file}.json`).sort());
    let verses = 0;
    for (const b of OLDER_INDEX) {
      const d = disk(b.file);
      expect(
        d.chapters.map((c) => c.length),
        b.file
      ).toEqual(b.chapters);
      for (const c of d.chapters) for (const t of c) expect(typeof t === 'string' && t.length > 0, b.file).toBe(true);
      verses += b.chapters.reduce((a, n) => a + n, 0);
    }
    expect(verses).toBe(5718);
  });
  it('Baruch carries the Epistle of Jeremy as its sixth chapter, as the 1611 files it', () => {
    const d = disk('Baruch');
    expect(d.chapters.length).toBe(6);
    expect(d.chapters[5].length).toBe(73);
    expect(d.sourceTitles.length).toBe(2);
  });
  it('the Rest of Esther is numbered as the book numbers it: chapter 10 from verse 4', async () => {
    __setOlderBooksFetcher(fromDisk);
    const rows = await olderChapterVerses('The Rest of Esther', 10);
    expect(rows[0]).toEqual({ v: 4, text: 'Then Mardocheus said, God hath done these things.' });
    expect(rows.length).toBe(10);
    expect(await olderChapterVerses('The Rest of Esther', 9)).toEqual([]);
    expect((await olderChapterVerses('RestOfEsther', 16)).length).toBeGreaterThan(0);
  });
  it('a known verse reads word for word, and the adversary is printed low', async () => {
    __setOlderBooksFetcher(fromDisk);
    const tob = await olderChapterVerses('Tobit', 1);
    expect(tob[0].text).toBe(
      'The book of the words of Tobit, son of Tobiel, the son of Ananiel, the son of Aduel, the son of Gabael, of the seed of Asael, of the tribe of Nephthali;'
    );
    const sir = await olderChapterVerses('Ecclesiasticus', 21);
    expect(sir[26].text).toBe('When the ungodly curseth satan, he curseth his own soul.');
    for (const b of OLDER_INDEX) expect(JSON.stringify(disk(b.file)), b.file).not.toMatch(/\bSatan\b|\bBaal\b|\bLucifer\b|\bDevil\b/);
  });
  it('a miss is a miss: an unknown book, shelf or a failing fetch returns nothing', async () => {
    __setOlderBooksFetcher(async () => {
      throw new Error('down');
    });
    expect(await loadOlderBook('Judith')).toBe(null);
    __setOlderBooksFetcher(fromDisk);
    expect(olderBookMeta('Genesis')).toBe(null);
    expect(olderBookMeta('Tobit', 'kjv')).toBe(null);
    expect(await olderChapterVerses('Enoch', 1)).toEqual([]);
  });
});

describe('the builder refuses a broken source (proven to catch)', () => {
  const v = (id, c, n, t) => `<verse osisID="${id}.${c}.${n}" sID="x" n="${n}" />${t}<verse eID="x" />`;
  const book = (id, body) => `<div type="book" osisID="${id}"><title type="main">T</title>${body}</div>`;
  it('reads a sound book and strips markup without changing a word', () => {
    const slice = book('Tob', v('Tob', 1, 1, 'In <transChange type="added">the</transChange>  beginning') + v('Tob', 1, 2, 'Satan and Baal'));
    const p = parseOsisBook(slice, 'Tob');
    expect(p.chapters.get(1).map((r) => r.text)).toEqual(['In the beginning', 'satan and baal']);
    expect(houseCase('Satanic Baalim')).toBe('Satanic Baalim');
  });
  it('fails on a missing verse, a missing chapter, an empty verse and a missing book', () => {
    const one = { file: 'X', name: 'X', ids: ['Tob'] };
    expect(() => buildBook(book('Tob', v('Tob', 1, 1, 'a') + v('Tob', 1, 3, 'c')), one)).toThrow(/out of sequence/);
    expect(() => buildBook(book('Tob', v('Tob', 1, 1, 'a') + v('Tob', 3, 1, 'c')), one)).toThrow(/chapter 3 out of sequence/);
    expect(() => buildBook(book('Tob', v('Tob', 1, 1, ' ')), one)).toThrow(/is empty/);
    expect(() => buildBook(book('Jdt', v('Jdt', 1, 1, 'a')), one)).toThrow(/not found/);
  });
});

// DR-1934: every book says what it is, and a line marked 'text' is in the text.
describe('each book explains itself, the Word first', () => {
  const disk = (dir, file) => JSON.parse(readFileSync(resolve(__dirname, `../../public/bible/${dir}/${file}.json`), 'utf8'));
  it('gives every book on the shelf a kind and a note, and no stray notes', () => {
    const kinds = OLDER_KINDS.map((k) => k.id);
    expect(Object.keys(OLDER_NOTES).sort()).toEqual(OLDER_SHELVES.flatMap((x) => x.books.map((b) => b.file)).sort());
    for (const b of OLDER_INDEX) {
      const n = olderNote(b.file);
      expect(kinds).toContain(n.kind);
      expect(['text', 'general']).toContain(n.basis);
      expect(n.note.length).toBeGreaterThan(20);
    }
    for (const k of kinds) expect(OLDER_INDEX.some((b) => olderNote(b.file).kind === k)).toBe(true);
  });
  it('holds the lines marked text to the words on disk', () => {
    expect(disk('apocrypha-kjv', 'Judith').chapters[0][0]).toMatch(/Nabuchodonosor, who reigned in Nineve/);
    expect(disk('kjv', '2Kings').chapters[23][0]).toMatch(/Nebuchadnezzar king of Babylon/);
    expect(disk('apocrypha-kjv', '2Maccabees').chapters[1][22]).toMatch(/Jason of Cyrene in five books/);
    expect(disk('apocrypha-kjv', '1Maccabees').chapters[15][23]).toMatch(/chronicles/);
    expect(disk('apocrypha-kjv', 'Susanna').preface.join(' ')).toMatch(/not in the Hebrew/);
    expect(disk('apocrypha-kjv', 'BelAndTheDragon').preface.join(' ')).toMatch(/[Cc]ut off from the end of Daniel/);
    expect(disk('apocrypha-kjv', 'Ecclesiasticus').preface.join(' ')).toMatch(/Sirach/);
    expect(disk('kjv', '2Chronicles').chapters[32][17]).toMatch(/his prayer unto his God/);
  });
  it('never calls a book of this shelf the Word', () => {
    for (const n of Object.values(OLDER_NOTES)) expect(n.note).not.toMatch(/\bis the Word\b|\bas the Word\b|Scripture says/);
  });
});

// DR-1937: First Enoch on its own shelf, read by the Word.
describe('First Enoch is held to its source and measured by the Word', () => {
  const disk = (dir, file) => JSON.parse(readFileSync(resolve(__dirname, `../../public/bible/${dir}/${file}.json`), 'utf8'));
  const enoch = disk('older-writings', '1Enoch');
  it('sits on a shelf of its own, outside the 66 and outside the 1611', () => {
    const s = OLDER_SHELVES[1];
    expect(s.id).toBe('older-writings');
    expect(s.partOfThe66).toBe(false);
    expect(s.line).toMatch(/not in the 1611 and are not part of the 66/);
    expect(s.books.map((b) => b.file)).toEqual(['1Enoch', 'Jasher', 'Jubilees']);
    expect(KJV_INDEX.some((b) => /enoch/i.test(b.name))).toBe(false);
    expect(olderBookMeta('1Enoch')).toBe(null);
    expect(olderCite('1Enoch', 92, 18, 'older-writings')).toBe('1 Enoch 91:18 (Never in an English Bible; not part of the 66)');
  });
  it('holds every chapter 1 to 108 in the order the edition prints them', () => {
    expect(new Set(enoch.chapterLabels).size).toBe(108);
    expect(enoch.chapterLabels.slice(90, 95)).toEqual(['92', '91', '93', '91', '94']);
    expect(enoch.chapters.length).toBe(enoch.chapterLabels.length);
    for (const c of enoch.chapters) for (const [label, text] of c) expect(!!label && !!text && !text.includes(String.fromCharCode(1)) && !/[<>]/.test(text)).toBe(true);
  });
  it('reads the words Jude gives beside the words that stand at 1:9', async () => {
    __setOlderBooksFetcher(async (url) => ({ ok: true, json: async () => disk(String(url).split('/').slice(-2)[0], String(url).split('/').pop().replace('.json', '')) }));
    const rows = await olderChapterVerses('1Enoch', 1, 'older-writings');
    expect(rows[8].v).toBe('9');
    expect(rows[8].text).toMatch(/^And behold! He cometh with ten thousands of/);
    expect(disk('kjv', 'Jude').chapters[0][13]).toMatch(/Enoch also, the seventh from Adam, prophesied of these, saying, Behold, the Lord cometh with ten thousands of his saints/);
    expect(disk('kjv', 'Genesis').chapters[4][23]).toBe('And Enoch walked with God: and he was not; for God took him.');
  });
  it('labels two readings of one verse instead of hiding one', () => {
    expect(enoch.chapters[31].slice(0, 2).map((r) => r[0])).toEqual(['1 (Ethiopic)', '1 (Greek)']);
  });
  it('points every reading place at a book of the 66', () => {
    for (const refs of Object.values(OLDER_LIGHT)) for (const r of refs) expect(KJV_INDEX.some((b) => r.startsWith(`${b.name} `))).toBe(true);
  });
  it('refuses a source with a chapter gone (proven to catch)', () => {
    const ch = (n) => `<div canonical="true" type="chapter" osisID="1En.${n}" TEIform="div"><verse canonical="true" osisID="1En.${n}.1">Text ${n}.</verse></div>`;
    const whole = Array.from({ length: 108 }, (_, i) => ch(i + 1)).join('');
    expect(buildEnoch(whole).chapters.length).toBe(108);
    expect(() => buildEnoch(whole.replace(ch(57), ''))).toThrow(/chapter 57 is missing/);
    expect(parseEnoch(ch(1).replace('Text 1.', '<hi type="bold" TEIform="hi">E</hi>'))[0].rows).toEqual([]);
  });
});

// DR-1939: Jasher joins only because its source measured whole.
describe('Jasher is held to its source and to what the 66 say of that name', () => {
  const disk = (dir, file) => JSON.parse(readFileSync(resolve(__dirname, `../../public/bible/${dir}/${file}.json`), 'utf8'));
  it('holds 91 chapters and 3910 verses, none empty, with the house case', () => {
    const j = disk('older-writings', 'Jasher');
    expect(j.chapters.length).toBe(91);
    expect(j.chapters.reduce((n, c) => n + c.length, 0)).toBe(3910);
    expect(j.chapters.every((c) => c.every((t) => typeof t === 'string' && t.trim() && !/[<>]/.test(t)))).toBe(true);
    expect(JSON.stringify(j)).not.toMatch(/\bSatan\b|\bBaal\b|\bBaalim\b/);
    expect(j.chapters[0][0]).toBe('And God said, Let us make man in our image, after our likeness, and God created man in his own image.');
  });
  it('rests its line on the two places the 66 name a book of Jasher', () => {
    expect(disk('kjv', 'Joshua').chapters[9][12]).toMatch(/Is not this written in the book of Jasher\?/);
    expect(disk('kjv', '2Samuel').chapters[0][17]).toMatch(/it is written in the book of Jasher/);
    expect(olderNote('Jasher').note).toMatch(/not shown to be that book/);
    expect(olderCite('Jasher', 1, 1, 'older-writings')).toBe('Jasher 1:1 (Never in an English Bible; not part of the 66)');
  });
  it('refuses a source with a verse or a chapter gone (proven to catch)', () => {
    const ch = (n, vs = [1, 2]) => `<div canonical="true" type="chapter" osisID="Jasher.${n}" TEIform="div">${vs.map((v) => `<verse canonical="true" osisID="Jasher.${n}.${v}">Text.</verse>`).join('')}</div>`;
    const whole = Array.from({ length: 91 }, (_, i) => ch(i + 1)).join('');
    expect(buildJasher(whole).chapters.length).toBe(91);
    expect(() => buildJasher(whole.replace(ch(40), ''))).toThrow(/chapter 40 is missing/);
    expect(() => buildJasher(whole.replace(ch(7), ch(7, [1, 3])))).toThrow(/Jasher 7: verse 2 is missing/);
  });
});

// The old spellings are the printing's own; each one named is really in the text.
describe('the names key names only spellings the printed texts hold', () => {
  it('finds every old spelling on disk', () => {
    const all = ['apocrypha-kjv', 'kjv'].map((d) => readdirSync(resolve(__dirname, `../../public/bible/${d}`)).map((f) => readFileSync(resolve(__dirname, `../../public/bible/${d}/${f}`), 'utf8')).join(' ')).join(' ');
    for (const [old] of OLDER_SHELVES[0].names) expect(all.includes(old)).toBe(true);
    expect(OLDER_SHELVES[0].names[0]).toEqual(['Nabuchodonosor', 'Nebuchadnezzar']);
  });
});

// DR-1942: Jubilees joins once every verse stands under its right chapter.
describe('Jubilees is mended only by rules its own text proves', () => {
  const disk = (dir, file) => JSON.parse(readFileSync(resolve(__dirname, `../../public/bible/${dir}/${file}.json`), 'utf8'));
  const jub = disk('older-writings', 'Jubilees');
  const at = (c, label) => jub.chapters[c - 1][Number(label) - 1];
  it('holds 50 chapters, every verse numbered in order, with no mark of the scrape', () => {
    expect(jub.chapters.length).toBe(50);
    jub.chapters.forEach((rows, i) => {
      rows.forEach((text, k) => {
        expect(typeof text === 'string' && !!text.trim()).toBe(true);
        expect(/paragraph continues|[<>]|\bSatan\b/.test(text)).toBe(false);
        if (!(i === 9 && k === 20) && !(i === 47 && k === 13)) expect(/\d/.test(text)).toBe(false);
      });
    });
  });
  it('sets each misfiled verse where its number requires', () => {
    expect(at(17, '16')).toMatch(/^And the prince Mast.m. came and said before God/);
    expect(jub.chapters[15].length).toBe(31);
    expect(at(13, '13')).toMatch(/^And it came to pass when Pharaoh seized Sarai/);
    expect(at(5, '17')).toMatch(/^\[And of the children of Israel it hath been written and ordained/);
    expect(at(22, '26')).toMatch(/^And the two lay together on one bed/);
    expect(at(3, '23')).toBe('And God cursed the serpent, and was wroth with it for ever. . . .');
    expect(at(46, '11')).toMatch(/^And the king of Canaan was victorious/);
    expect(at(10, '21')).toMatch(/5433 cubits and 2 palms/);
    expect(at(6, '1')).toBe('And on the new moon of the third month he went forth from the ark, and built an altar on that mountain.');
    expect(at(6, '2')).toMatch(/^And he made atonement for the earth/);
    expect(at(9, '2')).toMatch(/^And Shem also divided amongst his sons/);
    expect(jub.chapters.map((c) => c.length).slice(0, 8)).toEqual([29, 33, 35, 33, 32, 38, 39, 30]);
  });
  it('rests its line on its own first verse and on Exodus 24:12', () => {
    expect(at(1, '1')).toMatch(/God spake to Moses, saying: "Come up to Me on the Mount/);
    expect(disk('kjv', 'Exodus').chapters[23][11]).toMatch(/^And the LORD said unto Moses, Come up to me into the mount/);
    expect(olderCite('Jubilees', 17, 16, 'older-writings')).toBe('Jubilees 17:16 (Never in an English Bible; not part of the 66)');
  });
  it('refuses a source with a fault no rule places (proven to catch)', () => {
    const v = (c, n, t = 'Text.') => `<verse canonical="true" osisID="Jub.${c}.${n}">${t}</verse>`;
    const ch = (c, body) => `<div canonical="true" type="chapter" osisID="Jub.${c}" TEIform="div">${body}</div>`;
    const make = (edit = {}) => Array.from({ length: 50 }, (_, i) => ch(i + 1, edit[i + 1] || v(i + 1, 1) + v(i + 1, 2) + v(i + 1, 3))).join('');
    const L = { lenient: true };
    expect(buildJubilees(make(), L).chapters.length).toBe(50);
    expect(() => buildJubilees(make())).toThrow(/misread word Sherri was expected once and found 0 times/);
    expect(buildJubilees(make({ 4: v(4, 1) + v(4, 9) + v(4, 3) }), L).chapters[3].length).toBe(3);
    expect(buildJubilees(make({ 4: v(4, 1, 'One. 2. Two.') + v(4, 3) }), L).chapters[3]).toEqual(['One.', 'Two.', 'Text.']);
    expect(buildJubilees(make({ 4: v(4, 1) + v(4, 2) + v(4, 3) + v(4, 4) + v(4, 5) + v(4, 4) + v(4, 5) }), L).chapters[4].length).toBe(5);
    expect(() => buildJubilees(make({ 4: v(4, 1) + v(4, 2) + v(4, 5) + v(4, 6) }), L)).toThrow(/Jubilees 4: verse 3 is missing/);
    expect(() => buildJubilees(make({ 4: v(4, 1) + v(4, 2) + v(4, 3, 'He had 12 sons.') }), L)).toThrow(/a stray number is left/);
    expect(() => buildJubilees(make({ 4: v(4, 1) + v(4, 2) + v(4, 3) + v(4, 2) }), L)).toThrow(/out of order and no rule places it/);
  });
});

// ---- DR-1944: every older book sits on the timeline; Jubilees shows its years ----
import { OLDER_TIMELINE as TL, jubileesBesideTheWord, jubileesYears, olderFilesForEpoch } from '../lib/older-writings-timeline.js';
import { buildDates, LAST_YEAR } from '../../../scripts/fetch-jubilees-dates.mjs';
import { TIMELINE_EPOCHS } from '../lib/biblical-timeline.js';
import { OLDER_SHELVES as SHELVES_TL } from '../lib/older-books.js';
import { readFileSync as rf, existsSync as ex } from 'node:fs';
import { resolve as rs } from 'node:path';

describe('older books on the timeline (DR-1944)', () => {
  const root = rs(__dirname, '../../public/bible');
  const all = SHELVES_TL.flatMap((sh) => sh.books.map((b) => ({ ...b, dir: sh.id })));
  const rows = (f, dir) => JSON.parse(rf(rs(root, dir, `${f}.json`), 'utf8')).chapters;
  const flat = (r) => (Array.isArray(r) ? r[1] : r).replace(/\s+/g, ' ');

  it('refuses a book that joined the shelves without a place on the timeline', () => {
    expect(all.length).toBe(17);
    for (const b of all) expect(TL[b.file], `${b.file} has no timeline place`).toBeTruthy();
    expect(Object.keys(TL).sort()).toEqual(all.map((b) => b.file).sort());
  });

  it('places each book by its own words on disk, in a real epoch, with real places in the Word', () => {
    const epochIds = new Set(TIMELINE_EPOCHS.map((e) => e.id));
    for (const b of all) {
      const t = TL[b.file];
      for (const e of t.epochs) expect(epochIds.has(e), `${b.file}: ${e}`).toBe(true);
      if (t.proof) {
        const ch = rows(b.file, b.dir)[t.proof.chapter - 1].map(flat).join(' ');
        expect(ch.includes(t.proof.has), `${b.file}: its words are not in chapter ${t.proof.chapter}`).toBe(true);
      }
      expect(t.refs.length).toBeGreaterThan(0);
      for (const ref of t.refs) {
        const m = ref.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);
        expect(m, ref).toBeTruthy();
        const file = rs(root, 'kjv', `${m[1].replace(/ /g, '')}.json`);
        expect(ex(file), ref).toBe(true);
        const chap = JSON.parse(rf(file, 'utf8')).chapters[Number(m[2]) - 1];
        expect(chap && chap.length >= Number(m[4] || m[3]), ref).toBe(true);
      }
    }
    expect(TL.PrayerOfManasses.basis).toBe('general');
    expect(olderFilesForEpoch('genesis-6')).toEqual(['1Enoch', 'Jasher', 'Jubilees']);
  });

  it('carries the Jubilees years beside the right verses and never past the book’s last year', () => {
    expect(jubileesYears(1, 1)).toEqual(['2450']);
    expect(jubileesYears(5, 23)).toEqual(['1308']);
    expect(jubileesYears(2, 1)).toEqual([]);
    const text = rows('Jubilees', 'older-writings');
    expect(text[4][22]).toMatch(/he entered in the sixth \(year\) thereof/);
    expect(text.flat().join(' ')).not.toMatch(/A\.M\./);
  });

  it('sets Jubilees’ count beside the Word’s and shows where they part', () => {
    const by = Object.fromEntries(jubileesBesideTheWord().map((r) => [r.event, r]));
    expect(by['Seth born']).toMatchObject({ word: 130, jubilees: 130, apart: 0 });
    expect(by['The flood']).toMatchObject({ word: 1656, jubilees: 1308, apart: -348 });
    expect(by['Jared born'].apart).toBe(1);
  });

  it('the dates builder refuses a copy whose verses do not line up, and leaves out an impossible year', () => {
    const ours = { chapters: [['a', 'b'], ['c']] };
    expect(() => buildDates({ chapters: [['a'], ['c']] }, ours)).toThrow(/chapter 1 holds 1 verses/);
    expect(() => buildDates({ chapters: [['a', 'b']] }, ours)).toThrow(/same chapters/);
    expect(() => buildDates({ chapters: [['a', 'b'], ['c']] }, ours)).toThrow(/no dates/);
    const out = buildDates({ chapters: [['x [130 A.M.] y [3992 A.M.]', 'b [see note]'], ['c [1-7 A.M]']] }, ours);
    expect(out.dates).toEqual({ '1:1': ['130'], '2:1': ['1-7'] });
    expect(out.omitted).toEqual([{ ref: '1:1', raw: '3992 A.M.' }]);
    expect(LAST_YEAR).toBe(2450);
  });
});
