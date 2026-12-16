// The older books are read on their own shelf, opened on purpose, and the shelf
// says on its face that they are not part of the 66 (DR-1925).
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import OlderBooksShelf from '../components/OlderBooksShelf.jsx';
import { __setOlderBooksFetcher } from '../lib/older-books.js';
import { requestOlderBook, peekOlderBookRequest, OLDER_BOOK_KEY } from '../lib/older-book-link.js';
import { loadHighlights } from '../lib/scripture-highlights.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASSETS = join(HERE, '../../public/bible');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

beforeAll(() => {
  __setOlderBooksFetcher(async (url) => {
    try {
      const body = readFileSync(join(ASSETS, ...String(url).split('/').slice(-2)), 'utf8');
      return { ok: true, json: async () => JSON.parse(body) };
    } catch {
      return { ok: false, json: async () => null };
    }
  });
});

let container;
let root;
const mount = async () => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(createElement(OlderBooksShelf));
  });
};
const click = async (el) => {
  await act(async () => {
    el.click();
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });
};
const button = (re) => [...container.querySelectorAll('button')].find((b) => re.test(b.textContent));
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('the older books shelf', () => {
  it('is closed until opened, and says what it is before anything is read', async () => {
    await mount();
    expect(container.querySelector('[data-testid="older-books-line"]').textContent).toMatch(/not part of the 66/);
    expect(container.querySelector('[data-older-verse]')).toBe(null);
    expect(button(/^Tobit$/)).toBeUndefined();
    expect(container.textContent).not.toMatch(/The Word/);
  });
  it('opens fourteen books and reads Tobit 1:1 word for word', async () => {
    await mount();
    await click(button(/Open the 17 books/));
    expect([...container.querySelectorAll('button[aria-pressed]')].length).toBe(17);
    await click(button(/^Tobit$/));
    expect(container.querySelector('[data-testid="older-books-heading"]').textContent).toBe('Tobit 1');
    expect(container.querySelector('[data-older-verse="1"] p').textContent).toBe(
      'The book of the words of Tobit, son of Tobiel, the son of Ananiel, the son of Aduel, the son of Gabael, of the seed of Asael, of the tribe of Nephthali;'
    );
    expect(container.querySelector('[data-older-verse="1"]').getAttribute('title')).toMatch(/not part of the 66/);
  });
  it('numbers the Rest of Esther as the book does, and turns the chapter', async () => {
    await mount();
    await click(button(/Open the 17 books/));
    await click(button(/^The Rest of Esther$/));
    expect(container.querySelector('[data-testid="older-books-heading"]').textContent).toBe('The Rest of Esther 10');
    expect(container.querySelector('[data-older-verse]').getAttribute('data-older-verse')).toBe('4');
    expect(button(/^Prev$/).disabled).toBe(true);
    await click(button(/^Next$/));
    expect(container.querySelector('[data-testid="older-books-heading"]').textContent).toBe('The Rest of Esther 11');
    expect(container.querySelector('[data-older-verse]').getAttribute('data-older-verse')).toBe('1');
  });
  it('shows Ecclesiasticus its prologue on the first chapter only', async () => {
    await mount();
    await click(button(/Open the 17 books/));
    await click(button(/^Ecclesiasticus$/));
    expect(container.textContent).toMatch(/A Prologue made by an uncertain Author/);
    await click(button(/^Next$/));
    expect(container.textContent).not.toMatch(/A Prologue made by an uncertain Author/);
  });
  it('sorts the books by what they are and shows each its own line (DR-1934)', async () => {
    await mount();
    await click(button(/Open the 17 books/));
    expect([...container.querySelectorAll('[data-older-kind]')].map((n) => n.getAttribute('data-older-kind'))).toEqual(['history', 'addition', 'borrowed', 'tale']);
    expect(container.querySelector('[data-older-kind="history"]').textContent).toMatch(/1 Maccabees/);
    expect(container.querySelector('[data-older-kind="tale"]').textContent).toMatch(/Judith/);
    await click(button(/^Judith$/));
    expect(container.querySelector('[data-testid="older-books-note"]').textContent).toMatch(/king of Babylon \(2 Kings 24:1\)/);
  });
  it('has a room of its own and is not under the Bible reader', () => {
    const src = (f) => readFileSync(join(HERE, '../components', f), 'utf8');
    expect(src('BibleReader.jsx')).not.toMatch(/OlderBooksShelf/);
    expect(src('ScriptureLibrary.jsx')).toMatch(/id: 'older'[\s\S]{0,160}<OlderBooksShelf startOpen email=\{email\} \/>/);
  });
  it('opens First Enoch on its own shelf and sends the reader to the Word first (DR-1937)', async () => {
    await mount();
    await click(button(/Open the 17 books/));
    expect(container.querySelector('[data-older-shelf="older-writings"]').textContent).toMatch(/not in the 1611 and are not part of the 66/);
    await click(button(/^1 Enoch$/));
    expect(container.querySelector('[data-testid="older-books-light"]').textContent).toBe('Open the Word first: Genesis 5:21-24 · Hebrews 11:5 · Jude 1:14-15');
    expect(container.querySelector('[data-older-verse="9"] p').textContent).toMatch(/^And behold! He cometh with ten thousands of/);
    expect(container.querySelector('[data-older-verse="9"]').getAttribute('title')).toBe('1 Enoch 1:9 (Never in an English Bible; not part of the 66)');
    expect(container.textContent).toMatch(/The translator’s marks/);
  });
  it('lets the reader color a verse, kept apart from every verse of the 66', async () => {
    await mount();
    await click(button(/Open the 17 books/));
    await click(button(/^1 Enoch$/));
    const row = container.querySelector('[data-older-verse="9"]');
    const before = row.querySelector('p').getAttribute('style');
    await click(row.querySelector('button'));
    const swatch = container.querySelector('[data-older-verse="9"] [role="menuitemradio"]');
    await click(swatch);
    expect(container.querySelector('[data-older-verse="9"] p').getAttribute('style')).not.toBe(before);
    const saved = JSON.stringify(loadHighlights(null).marks);
    expect(saved).toMatch(/"older:older-writings\/1Enoch 1:9"/);
    expect(Object.keys(loadHighlights(null).marks).every((k) => k.startsWith('older:'))).toBe(true);
  });
  it('turns the chapter from the foot of the page (DR-1939)', async () => {
    await mount();
    await click(button(/Open the 17 books/));
    await click(button(/^Jasher$/));
    expect(container.querySelector('[data-testid="older-books-light"]').textContent).toMatch(/Joshua 10:13 · 2 Samuel 1:18/);
    const foot = container.querySelector('[data-testid="older-books-foot"]');
    expect([...foot.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Prev chapter', 'Next chapter']);
    expect(foot.querySelectorAll('button')[0].disabled).toBe(true);
    await click(foot.querySelectorAll('button')[1]);
    expect(container.querySelector('[data-testid="older-books-heading"]').textContent).toBe('Jasher 2');
    expect(container.textContent).not.toMatch(/The translator’s marks/);
  });
  it('gives the Bible reader the same turn at the foot of the page', () => {
    const src = readFileSync(join(HERE, '../components/BibleReader.jsx'), 'utf8');
    expect(src).toMatch(/data-testid="bible-foot-nav"[\s\S]{0,900}turnFromFoot\(1\)/);
  });
});

describe('a tap on the timeline opens the book it named (DR-1945)', () => {
  const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 40)); });

  it('opens Jubilees from the second shelf, clears the wish, and a plain mount opens no book', async () => {
    requestOlderBook('Jubilees');
    expect(peekOlderBookRequest()).toBe('Jubilees');
    await mount();
    await settle();
    expect(container.querySelector('[data-testid="older-books-heading"]').textContent).toMatch(/Jubilees/);
    expect(container.querySelector('[data-older-verse="1"]')).toBeTruthy();
    expect(window.sessionStorage.getItem(OLDER_BOOK_KEY)).toBeNull();
    act(() => root.unmount());
    container.remove();
    await mount();
    await settle();
    expect(container.querySelector('[data-older-verse="1"]')).toBeNull();
  });

  it('a wish for a book the shelves do not hold opens nothing and is cleared', async () => {
    requestOlderBook('NoSuchBook');
    await mount();
    await settle();
    expect(container.querySelector('[data-older-verse="1"]')).toBeNull();
    expect(peekOlderBookRequest()).toBeNull();
  });
});
