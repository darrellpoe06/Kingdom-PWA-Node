// =============================================================================
// OlderBooksShelf -- the books earlier Bibles printed beside the 66, read on
// their own shelf (DR-1925; Darrell 2026-12-15: keep them separate so they can
// be compared inside our own house).
// =============================================================================
// It has its own tab in Scripture, beside the Bible reader and never under it.
// It has its own heading, its own book list and its own plain text. It never
// wears the Word's header, colors or study tools, and it says on its face that
// these books are not part of the 66 (the house position, DR-1234). Each book
// is sorted by what it is and carries a line saying so (DR-1934).
import React, { useEffect, useRef, useState } from 'react';
import { OLDER_SHELVES, OLDER_BOOK_COUNT, OLDER_KINDS, olderNote, olderLight, olderChapterVerses, loadOlderBook, olderCite } from '../lib/older-books.js';
import { olderTimeline, jubileesYears } from '../lib/older-writings-timeline.js';
import { takeOlderBookRequest } from '../lib/older-book-link.js';
import VerseHighlighter from './VerseHighlighter.jsx';
import { loadHighlights, saveHighlights, getMark, setMark, cssForHighlight } from '../lib/scripture-highlights.js';

const serif = { fontFamily: 'Georgia, "Times New Roman", serif' };
const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };
const btn = 'min-h-[44px] px-3 text-[0.6875rem] border focus:outline focus:outline-2 focus:outline-[#B85838]';

export default function OlderBooksShelf({ startOpen = false, email = null }) {
  const first = OLDER_SHELVES[0];
  const [shelfId, setShelfId] = useState(first.id);
  const shelf = OLDER_SHELVES.find((x) => x.id === shelfId) || first;
  const [open, setOpen] = useState(!!startOpen);
  const [book, setBook] = useState(null); // index row
  const [chapter, setChapter] = useState(null);
  const [verses, setVerses] = useState([]);
  const [preface, setPreface] = useState([]);
  const [state, setState] = useState('idle'); // idle | loading | ready | missing

  useEffect(() => {
    if (!book || chapter == null) return undefined;
    let live = true;
    setState('loading');
    Promise.all([loadOlderBook(book.file, shelf.id), olderChapterVerses(book.file, chapter, shelf.id)]).then(([data, rows]) => {
      if (!live) return;
      setPreface(data && chapter === book.firstChapter && Array.isArray(data.preface) ? data.preface : []);
      setVerses(rows);
      setState(rows.length ? 'ready' : 'missing');
    });
    return () => {
      live = false;
    };
  }, [book, chapter, shelf.id]);

  // The reader's own colors, the same palette and the same private, on-device
  // store as the Bible reader (Darrell 2026-12-16: the same potential for color
  // coding). The key names this shelf, so it never lands on a verse of the 66.
  const [marks, setMarks] = useState(() => loadHighlights(email));
  const markRef = (v) => `older:${shelf.id}/${book.file} ${chapter}:${v}`;
  const color = (v, key) => {
    const next = setMark(loadHighlights(email), markRef(v), key);
    saveHighlights(email, next);
    setMarks(next);
  };
  // Turning from the foot of the page lands the reader at the chapter's head.
  const head = useRef(null);
  const turn = (d) => {
    setChapter((c) => c + d);
    try {
      if (head.current && head.current.scrollIntoView) head.current.scrollIntoView({ block: 'start' });
    } catch {
      /* scrolling is a comfort, never a failure */
    }
  };
  const pick = (b, id = first.id) => {
    setShelfId(id);
    setBook(b);
    setChapter(b.firstChapter);
  };
  // A tap on the timeline lands here on the book it named (DR-1945).
  useEffect(() => {
    const file = takeOlderBookRequest();
    if (!file) return;
    for (const sh of OLDER_SHELVES) {
      const b = sh.books.find((x) => x.file === file);
      if (b) {
        setOpen(true);
        pick(b, sh.id);
        return;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const last = book ? book.firstChapter + book.chapters.length - 1 : 0;
  const shown = book && book.chapterLabels ? book.chapterLabels[chapter - 1] : chapter;

  return (
    <section className="mt-6 border border-[#E8E4DC] bg-white" data-testid="older-books-shelf" aria-label="Older books, not part of the 66">
      <div className="p-3 flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-[14rem]">
          <p className="text-[0.6875rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold" style={mono}>
            Older books · a separate shelf
          </p>
          <p className="text-sm text-[#1A1815]" style={serif} data-testid="older-books-line">
            {first.line}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`${btn} uppercase tracking-wider border-[#E8E4DC] text-[#5A5751] hover:text-[#1A1815] hover:border-[#1A1815]`}
        >
          {open ? 'Close the shelf' : `Open the ${OLDER_BOOK_COUNT} books`}
        </button>
      </div>
      {open && (
        <div className="border-t border-[#E8E4DC] p-3">
          <p className="text-[0.8125rem] text-[#5A5751] mb-2" style={serif}>
            Doctrine here rests on the 66. These are set beside them to be read and compared, each from a public-domain printing, word for word.
          </p>
          {OLDER_KINDS.map((k) => (
            <div key={k.id} className="mb-3" data-older-kind={k.id}>
              <p className="text-[0.6875rem] uppercase tracking-[0.15em] text-[#1A1815] font-semibold" style={mono}>
                {k.label}
              </p>
              <p className="text-[0.8125rem] text-[#5A5751] mb-1" style={serif}>
                {k.line}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                {first.books
                  .filter((b) => (olderNote(b.file) || {}).kind === k.id)
                  .map((b) => (
                    <button
                      key={b.file}
                      type="button"
                      onClick={() => pick(b)}
                      aria-pressed={!!book && b.file === book.file}
                      className={`${btn} text-left ${book && b.file === book.file ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#5A5751] border-[#E8E4DC] hover:border-[#1A1815]'}`}
                      style={serif}
                    >
                      {b.name}
                    </button>
                  ))}
              </div>
            </div>
          ))}
          {OLDER_SHELVES.slice(1).map((sh) => (
            <div key={sh.id} className="mb-3 border-t border-[#E8E4DC] pt-3" data-older-shelf={sh.id}>
              <p className="text-[0.6875rem] uppercase tracking-[0.15em] text-[#1A1815] font-semibold" style={mono}>
                {sh.label}
              </p>
              <p className="text-[0.8125rem] text-[#5A5751] mb-1" style={serif}>
                {sh.line}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                {sh.books.map((b) => (
                  <button
                    key={b.file}
                    type="button"
                    onClick={() => pick(b, sh.id)}
                    aria-pressed={!!book && b.file === book.file}
                    className={`${btn} text-left ${book && b.file === book.file ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#5A5751] border-[#E8E4DC] hover:border-[#1A1815]'}`}
                    style={serif}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {book && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 ref={head} className="text-lg text-[#1A1815] scroll-mt-24" style={{ ...serif, fontWeight: 600 }} data-testid="older-books-heading">
                  {book.name} {shown}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={chapter <= book.firstChapter}
                    onClick={() => setChapter((c) => c - 1)}
                    className={`${btn} border-[#E8E4DC] text-[#5A5751] disabled:opacity-40`}
                    aria-label="Previous chapter"
                  >
                    Prev
                  </button>
                  <span className="text-[0.6875rem] text-[#5A5751]" style={mono}>
                    {book.chapterLabels ? `part ${chapter} of ${last}` : `${chapter} of ${book.firstChapter}–${last}`}
                  </span>
                  <button
                    type="button"
                    disabled={chapter >= last}
                    onClick={() => setChapter((c) => c + 1)}
                    className={`${btn} border-[#E8E4DC] text-[#5A5751] disabled:opacity-40`}
                    aria-label="Next chapter"
                  >
                    Next
                  </button>
                </div>
              </div>
              {olderNote(book.file) && (
                <p className="text-[0.8125rem] text-[#1A1815] border-l-2 border-[#1A1815] pl-2 mb-2" style={serif} data-testid="older-books-note">
                  {olderNote(book.file).note}
                </p>
              )}
              {olderLight(book.file).length > 0 && (
                <p className="text-[0.8125rem] text-[#5A5751] mb-2" style={serif} data-testid="older-books-light">
                  Open the Word first: {olderLight(book.file).join(' · ')}
                </p>
              )}
              {olderTimeline(book.file) && (
                <p className="text-[0.8125rem] text-[#5A5751] mb-2" style={serif} data-testid="older-books-timeline">
                  <strong className="text-[#1A1815]">On the timeline:</strong> {olderTimeline(book.file).when}. <strong className="text-[#1A1815]">Where:</strong>{' '}
                  {olderTimeline(book.file).where}. <strong className="text-[#1A1815]">The Word on that time:</strong> {olderTimeline(book.file).refs.join('; ')}.
                  {book.file === 'Jubilees' && ' The small years under its verses are its translator’s reckoning of its own count, not the Word’s.'}
                </p>
              )}
              {shelf.names && (
                <details className="mb-2 border border-[#E8E4DC]" data-testid="older-books-names">
                  <summary className="cursor-pointer px-2 min-h-[44px] flex items-center text-[0.6875rem] uppercase tracking-wider text-[#5A5751]" style={mono}>
                    Names as the 1611 spells them
                  </summary>
                  <p className="px-3 text-[0.8125rem] text-[#5A5751]" style={serif}>
                    The spellings are the printing&rsquo;s own, from the Greek. They are not misprints.
                  </p>
                  <ul className="px-3 pb-2 text-[0.8125rem] text-[#1A1815]" style={serif}>
                    {shelf.names.map(([old, now]) => (
                      <li key={old}>
                        {old} is {now}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {shelf.legend && shelf.legendFor === book.file && (
                <details className="mb-2 border border-[#E8E4DC]">
                  <summary className="cursor-pointer px-2 min-h-[44px] flex items-center text-[0.6875rem] uppercase tracking-wider text-[#5A5751]" style={mono}>
                    The translator&rsquo;s marks
                  </summary>
                  <ul className="px-3 pb-2 text-[0.8125rem] text-[#5A5751]" style={serif}>
                    {shelf.legend.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                    <li>Where a verse number repeats, the edition gives two readings of it.</li>
                  </ul>
                </details>
              )}
              {state === 'loading' && (
                <p className="text-sm text-[#5A5751]" role="status" style={serif}>
                  Opening {book.name} {shown}…
                </p>
              )}
              {state === 'missing' && (
                <p className="text-sm text-[#1A1815]" role="alert" style={serif}>
                  This chapter could not be opened. The text is kept in the house; try again in a moment.
                </p>
              )}
              {state === 'ready' && (
                <div>
                  {preface.map((t, i) => (
                    <p key={i} className="text-[0.8125rem] italic text-[#5A5751] mb-2" style={serif}>
                      {t}
                    </p>
                  ))}
                  {verses.map(({ v, text }, i) => (
                    <div key={i} className="flex items-start gap-2 py-0.5" data-older-verse={v} title={olderCite(book.file, chapter, v, shelf.id)}>
                      <span className="text-[0.625rem] text-[#5A5751] font-semibold mt-1 min-w-6 shrink-0 text-right" style={mono}>
                        {v}
                      </span>
                      <p className="text-sm text-[#1A1815] leading-relaxed flex-1 whitespace-pre-line" style={{ ...serif, ...cssForHighlight(getMark(marks, markRef(v))) }}>
                        {text}
                        {book.file === 'Jubilees' && jubileesYears(shown, v).length > 0 && (
                          <span className="block text-[0.6875rem] text-[#5A5751] mt-0.5" style={mono} data-testid="older-books-year">
                            Year from creation, by this book’s own count: {jubileesYears(shown, v).join(' · ')}
                          </span>
                        )}
                      </p>
                      <VerseHighlighter value={getMark(marks, markRef(v))} onPick={(k) => color(v, k)} refLabel={`${book.name} ${shown}:${v}`} />
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-[#E8E4DC]" data-testid="older-books-foot">
                    <button
                      type="button"
                      disabled={chapter <= book.firstChapter}
                      onClick={() => turn(-1)}
                      className={`${btn} border-[#E8E4DC] text-[#5A5751] disabled:opacity-40`}
                      aria-label="Previous chapter, from the foot of the page"
                    >
                      Prev chapter
                    </button>
                    <button
                      type="button"
                      disabled={chapter >= last}
                      onClick={() => turn(1)}
                      className={`${btn} border-[#1A1815] text-[#1A1815] disabled:opacity-40`}
                      aria-label="Next chapter, from the foot of the page"
                    >
                      Next chapter
                    </button>
                  </div>
                  <p className="text-[0.8125rem] text-[#5A5751] mt-2" style={serif} data-testid="older-books-credit">
                    Text: {(shelf.sources && shelf.sources[book.file]) || shelf.source}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
