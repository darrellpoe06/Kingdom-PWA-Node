// =============================================================================
// OlderBooksShelf -- the books earlier Bibles printed beside the 66, read on
// their own shelf (DR-1925; Darrell 2026-12-15: keep them separate so they can
// be compared inside our own house).
// =============================================================================
// It sits below the Bible reader, closed until the reader opens it on purpose.
// It has its own heading, its own book list and its own plain text. It never
// wears the Word's header, colours or study tools, and it says on its face that
// these books are not part of the 66 (the house position, DR-1234).
import React, { useEffect, useState } from 'react';
import { OLDER_SHELVES, olderChapterVerses, loadOlderBook, olderCite } from '../lib/older-books.js';

const serif = { fontFamily: 'Georgia, "Times New Roman", serif' };
const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };
const btn = 'min-h-[44px] px-3 text-[0.6875rem] border focus:outline focus:outline-2 focus:outline-[#B85838]';

export default function OlderBooksShelf() {
  const shelf = OLDER_SHELVES[0];
  const [open, setOpen] = useState(false);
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

  const pick = (b) => {
    setBook(b);
    setChapter(b.firstChapter);
  };
  const last = book ? book.firstChapter + book.chapters.length - 1 : 0;

  return (
    <section className="mt-6 border border-[#E8E4DC] bg-white" data-testid="older-books-shelf" aria-label="Older books, not part of the 66">
      <div className="p-3 flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-[14rem]">
          <p className="text-[0.6875rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold" style={mono}>
            Older books · a separate shelf
          </p>
          <p className="text-sm text-[#1A1815]" style={serif} data-testid="older-books-line">
            {shelf.line}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`${btn} uppercase tracking-wider border-[#E8E4DC] text-[#5A5751] hover:text-[#1A1815] hover:border-[#1A1815]`}
        >
          {open ? 'Close the shelf' : `Open the ${shelf.books.length} books`}
        </button>
      </div>
      {open && (
        <div className="border-t border-[#E8E4DC] p-3">
          <p className="text-[0.8125rem] text-[#5A5751] mb-2" style={serif}>
            Doctrine here rests on the 66. These are set beside them to be read and compared, word for word as the 1611 printed them.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 mb-3">
            {shelf.books.map((b) => (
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
          {book && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-lg text-[#1A1815]" style={{ ...serif, fontWeight: 600 }} data-testid="older-books-heading">
                  {book.name} {chapter}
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
                    {chapter} of {book.firstChapter}–{last}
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
              {state === 'loading' && (
                <p className="text-sm text-[#5A5751]" role="status" style={serif}>
                  Opening {book.name} {chapter}…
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
                  {verses.map(({ v, text }) => (
                    <div key={v} className="flex items-start gap-2 py-0.5" data-older-verse={v} title={olderCite(book.file, chapter, v, shelf.id)}>
                      <span className="text-[0.625rem] text-[#5A5751] font-semibold mt-1 w-6 shrink-0 text-right" style={mono}>
                        {v}
                      </span>
                      <p className="text-sm text-[#1A1815] leading-relaxed flex-1" style={serif}>
                        {text}
                      </p>
                    </div>
                  ))}
                  <p className="text-[0.625rem] text-[#5A5751] mt-2" style={mono}>
                    {shelf.source}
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
