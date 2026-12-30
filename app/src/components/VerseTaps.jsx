// Tap the book, tap the chapter, tap the verse, and it is on the screen (DR-2540).
//
// Darrell 2026-12-30: "Why would we need to type it? A person up there speaking would like to just click on Genesis or Revelation or
// Malachi, and then click to where they're going, and it pops up." Counts come from the Bible the app carries, so no verse is offered
// that is not there.
import React, { useState } from 'react';
import { NEW_TESTAMENT, OLD_TESTAMENT, chapterCount, verseCount } from '../lib/bible-kjv.js';

const RING = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const TAP = `min-h-[44px] px-2 text-sm font-semibold border border-[#1A1815] ${RING}`;
const PLAIN = `${TAP} bg-white text-[#1A1815]`;
const PICKED = `${TAP} bg-[#1A1815] text-white`;
const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);

const Numbers = ({ count, now, to, label, onPick }) => (
  <div
    className="mt-2 grid gap-1.5 max-h-[40vh] overflow-y-auto"
    style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))' }}
    role="group"
    aria-label={label}
  >
    {upTo(count).map((n) => (
      <button
        key={n}
        type="button"
        aria-pressed={n >= now && n <= (to || now)}
        className={n >= now && n <= (to || now) ? PICKED : PLAIN}
        onClick={() => onPick(n)}
      >
        {n}
      </button>
    ))}
  </div>
);

/** `range`: a first and a last verse are tapped, for a whole section. `at`: { book, chapter, from, to }, what is up now. */
export default function VerseTaps({ at = null, range = false, folded = false, onPick }) {
  const [open, setOpen] = useState(at || folded ? '' : 'book');
  const [book, setBook] = useState(at?.book || '');
  const [chapter, setChapter] = useState(at?.chapter || 0);
  const [first, setFirst] = useState(0);
  // What went up some other way (typed, or Next past the end of a chapter) is what the buttons say.
  const [seen, setSeen] = useState(at);
  if (at && at !== seen) {
    setSeen(at);
    if (at.book !== book || at.chapter !== chapter) setOpen(''); // it came up another way: the list is not in front of it
    setBook(at.book);
    setChapter(at.chapter);
  }
  const here = at && at.book === book && at.chapter === chapter ? at : null;
  const verse = (n) => {
    if (range && !first) {
      setFirst(n);
      onPick({ book, chapter, from: n, to: n });
    } else if (range) {
      onPick({ book, chapter, from: Math.min(first, n), to: Math.max(first, n) });
      setFirst(0);
      setOpen('');
    } else {
      onPick({ book, chapter, from: n, to: n });
      setOpen('');
    }
  };
  const steps = [
    ['book', book || 'Book', true],
    ['chapter', chapter ? `Chapter ${chapter}` : 'Chapter', !!book],
    ['verse', here ? `Verse ${here.from}${here.to > here.from ? `-${here.to}` : ''}` : 'Verse', !!chapter],
  ];
  return (
    <div data-testid="verse-taps">
      <div className="flex flex-wrap gap-2">
        {steps.map(([k, words, can]) => (
          <button
            key={k}
            type="button"
            disabled={!can}
            aria-expanded={open === k}
            className={`${open === k ? PICKED : PLAIN} ${RING} flex-1 min-w-[6rem] disabled:opacity-40`}
            onClick={() => setOpen(open === k ? '' : k)}
          >
            {words}
          </button>
        ))}
      </div>
      {open === 'book' && (
        <div className="max-h-[45vh] overflow-y-auto">
          {[
            ['Old Testament', OLD_TESTAMENT],
            ['New Testament', NEW_TESTAMENT],
          ].map(([name, books]) => (
            <div key={name} className="mt-2">
              <div className="text-sm font-semibold text-[#1A1815]">{name}</div>
              <div className="mt-1 grid gap-1.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))' }}>
                {books.map((b) => (
                  <button
                    key={b.name}
                    type="button"
                    aria-pressed={b.name === book}
                    className={`${b.name === book ? PICKED : PLAIN} ${RING}`}
                    onClick={() => {
                      setBook(b.name);
                      setFirst(0);
                      const one = chapterCount(b.name) === 1;
                      setChapter(one ? 1 : 0);
                      setOpen(one ? 'verse' : 'chapter');
                    }}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {open === 'chapter' && (
        <Numbers
          count={chapterCount(book)}
          now={chapter}
          label={`Chapters of ${book}`}
          onPick={(n) => {
            setChapter(n);
            setFirst(0);
            setOpen('verse');
          }}
        />
      )}
      {open === 'verse' && (
        <>
          {range && <p className="mt-2 text-sm text-[#1A1815]">{first ? 'Now tap the last verse.' : 'Tap the first verse, then the last.'}</p>}
          <button
            type="button"
            className={`${PLAIN} mt-2`}
            onClick={() => {
              onPick({ book, chapter, from: 1, to: verseCount(book, chapter), start: true });
              setFirst(0);
              setOpen('');
            }}
          >
            The whole chapter
          </button>
          <Numbers
            count={verseCount(book, chapter)}
            now={first || here?.from || 0}
            to={first || here?.to}
            label={`Verses of ${book} ${chapter}`}
            onPick={verse}
          />
        </>
      )}
    </div>
  );
}
