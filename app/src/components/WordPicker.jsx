// =============================================================================
// WordPicker — name a passage and walk it on the room's screen (DR-2268)
// =============================================================================
// Used in both places the Word goes up from: the presenter (beside the slides)
// and the Scripture page. It owns which passage and which slide of it; the caller
// owns the screen. `onSlide(slide)` is called with each slide as it is shown.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HOW_MUCH, loadPassage, parsePassage } from '../lib/project-word.js';
import { chapterCount, readerEdition, verseCount, EDITIONS_ON_DISK } from '../lib/bible-kjv.js';
import VerseTaps from './VerseTaps.jsx';
import ListenForScripture from './ListenForScripture.jsx';
import WordLineup from './WordLineup.jsx';
import ServiceReady, { ReadyChips } from './ServiceReady.jsx';
import { nameOf } from '../lib/word-lineup.js';
import LessonLineup from './LessonLineup.jsx';
import { addTo, changesIn, changeTo, keepEdits, lessonLineup, readEdits, takeOut } from '../lib/lesson-lineup.js';

const BTN =
  'min-h-[44px] px-3 text-sm font-semibold border border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-40';
// Back is at the left edge and Next at the right, wide enough for a thumb.
const SIDE = 'min-h-[56px] w-[32%] shrink-0';

export default function WordPicker({ start = '', onSlide, stepRef = null, lineup = true, running = true, part = null, lesson = null }) {
  const [text, setText] = useState(start);
  const [edition, setEdition] = useState(() => readerEdition());
  const [much, setMuch] = useState('some');
  const [deck, setDeck] = useState([]);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState('');
  const [from, setFrom] = useState(null); // the passage the deck was cut from
  const [run, setRun] = useState(false); // a verse was tapped: the rest of its chapter follows it, and the chapters after
  const asked = useRef(0);
  // THE LESSON'S OWN SCRIPTURES (DR-2550): lined up from the beginning, and Next goes from one to the one after it.
  const [edits, setEdits] = useState(() => (lesson ? readEdits(lesson.id) : null));
  const mine = useMemo(() => (lesson ? lessonLineup(lesson.refs, edits || {}) : []), [lesson, edits]);
  const [inLesson, setInLesson] = useState(null); // the one of them that is up
  const edit = (next) => setEdits(keepEdits(lesson.id, next));

  /** Load what was asked and put it up. `verse`: open the deck at the slide that holds it. */
  const show = useCallback(
    async (what, { ed = edition, size = much, verse = 0, goesOn = false, of = null, last = false } = {}) => {
      const ask = (asked.current += 1);
      const got = await loadPassage(what, { edition: ed, letters: HOW_MUCH.find((m) => m.key === size).letters, breakAt: verse });
      if (ask !== asked.current) return; // a later passage was asked for while this one loaded
      if (!got.ok) {
        setSaid(got.reason); // what is on the screen stays there
        return;
      }
      const to = last ? got.slides.length - 1 : Math.max(0, verse ? got.slides.findIndex((s) => s.verses.some((x) => x.v === verse)) : 0);
      setSaid('');
      setFrom({ ...got.passage, to: got.passage.to || got.slides.at(-1).verses.at(-1).v });
      setRun(goesOn);
      setInLesson(of);
      setDeck(got.slides);
      setAt(to);
      onSlide(got.slides[to]);
    },
    [onSlide, edition, much]
  );
  // One tap on a verse brings its whole chapter behind it, so Next and Back go on from there.
  const tapped = ({ book, chapter, from: v1, to: v2, start: all, section }) => {
    if (much === 'all' || all || (section && v2 > v1)) show({ book, chapter, from: v1, to: v2 });
    else show({ book, chapter, from: 1, to: null }, { verse: v1, goesOn: true });
  };
  const beyond = (dir) => (run && from && from.chapter + dir >= 1 && from.chapter + dir <= chapterCount(from.book) ? from.chapter + dir : 0);
  /** Past a section he picked: the verses that follow it, or the ones before it (DR-2575). */
  const rest = (dir) => {
    if (!from || run || inLesson) return null;
    if (dir > 0) return from.to < verseCount(from.book, from.chapter) ? { from: from.to + 1, to: null } : null;
    return from.from > 1 ? { from: 1, to: from.from - 1 } : null;
  };
  const nextOf = (dir) => {
    const n = inLesson ? mine.findIndex((x) => nameOf(x) === nameOf(inLesson)) : -1;
    return n < 0 ? null : mine[n + dir] || null;
  };
  const ofLesson = (x, more = {}) => show({ book: x.book, chapter: x.chapter, from: x.from, to: x.to }, { of: x, ...more });
  const canStep = (dir) => deck.length > 0 && ((at + dir >= 0 && at + dir < deck.length) || !!nextOf(dir) || !!rest(dir) || !!beyond(dir));
  const step = useCallback(
    (dir) => {
      if (!canStep(dir)) return;
      const to = at + dir;
      if (to < 0 || to >= deck.length) {
        if (nextOf(dir)) {
          ofLesson(nextOf(dir), { last: dir < 0 });
          return;
        }
        if (rest(dir)) {
          show({ book: from.book, chapter: from.chapter, ...rest(dir) }, { last: dir < 0, goesOn: dir > 0 });
          return;
        }
        const chapter = beyond(dir);
        show({ book: from.book, chapter, from: 1, to: null }, { verse: dir < 0 ? verseCount(from.book, chapter) : 1, goesOn: true });
        return;
      }
      setAt(to);
      onSlide(deck[to]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck, at, onSlide, run, from, show, mine, inLesson]
  );
  /** A title, a name, anything: what was typed goes up as it is. */
  const asTyped = (words = text) => {
    asked.current += 1;
    const slide = { type: 'slide', kind: 'word', big: true, title: String(words).trim(), verses: [] };
    setSaid('');
    setFrom(null);
    setRun(false);
    setInLesson(null);
    setDeck([slide]);
    setAt(0);
    onSlide(slide);
  };
  /** A verse opens with its chapter behind it; a run of verses is that run. */
  const putUp = (x) => (x.to > x.from ? show(x) : tapped(x));
  /** Something made ready: a scripture opens as one, anything else goes up as it is. It is in the box too, to change quickly. */
  const say = (words) => {
    setText(words);
    if (parsePassage(words) && /\d/.test(words)) show(words);
    else asTyped(words);
  };
  const again = (more) => {
    if (from && deck.length) show(from, { verse: deck[at].verses[0].v, goesOn: run, of: inLesson, ...more });
  };
  const up = useMemo(
    () => (deck[at] && from ? { book: from.book, chapter: from.chapter, from: deck[at].verses[0].v, to: deck[at].verses.at(-1).v } : null),
    [deck, at, from]
  );
  // The clicker and the arrow keys belong to whoever holds the screen.
  useEffect(() => {
    if (stepRef) stepRef.current = step;
  }, [stepRef, step]);
  useEffect(() => {
    if (start) show(start);
    // Only the passage it opened with; after that the operator chooses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The Word is opened: this part's first scripture is already up. It moves with the lesson, and never over something else he put up.
  const partOf = lesson ? lesson.part : null;
  const opened = useRef(null);
  useEffect(() => {
    if (!lesson || !running || opened.current === partOf || (deck.length && !inLesson)) return;
    opened.current = partOf;
    if (inLesson && inLesson.part === partOf) return;
    const first = mine.find((x) => x.part === partOf) || (deck.length ? null : mine.find((x) => x.part > partOf) || mine[0]);
    if (first) ofLesson(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, partOf]);

  return (
    <div className="bg-white text-[#1A1815] border border-[#1A1815] p-3 w-full" data-testid="word-picker" onClick={(e) => e.stopPropagation()}>
      {part && (
        <div className="mb-2 flex flex-wrap items-center gap-2" role="group" aria-label={`Ready for ${part.title}`}>
          <ReadyChips part={part} onSay={say} />
        </div>
      )}
      {lesson && (mine.length > 0 || changesIn(edits) > 0 || up) && (
        <LessonLineup
          list={mine}
          up={up}
          part={partOf}
          changes={changesIn(edits)}
          onShow={(x) => ofLesson(x)}
          onOut={(x) => edit(takeOut(edits, x))}
          onAdd={(x) => edit(addTo(edits, x === up && !run ? from : x, partOf))}
          onChange={(x, p) => edit(changeTo(edits, x, p))}
          onReset={() => edit({ out: [], add: [], swap: {} })}
        />
      )}
      <VerseTaps at={up} onPick={tapped} />
      <form
        className="mt-2 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          show(text);
        }}
      >
        <label className="flex-1 min-w-[11rem]">
          <span className="sr-only">Passage</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder="Or type it: John 3:16-18, or any words"
            autoComplete="off"
            data-testid="word-passage"
            className="w-full min-h-[44px] px-3 border border-[#5A5751] bg-white text-[#1A1815] text-base focus:outline focus:outline-2 focus:outline-[#B85838]"
          />
        </label>
        {/* One tap, on the very verse that is up, so two Bibles can be shown side by side in time. */}
        <span className="flex" role="group" aria-label="Bible">
          {EDITIONS_ON_DISK.map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={edition === e}
              className={`${BTN} ${edition === e ? 'bg-[#1A1815] text-white' : 'bg-white text-[#1A1815]'}`}
              onClick={() => {
                setEdition(e);
                again({ ed: e });
              }}
            >
              {e.toUpperCase()}
            </button>
          ))}
        </span>
        <select
          value={much}
          aria-label="How much at once"
          onChange={(e) => {
            setMuch(e.target.value);
            again({ size: e.target.value });
          }}
          className="min-h-[44px] px-2 border border-[#5A5751] bg-white text-[#1A1815]"
        >
          {HOW_MUCH.map((m) => (
            <option key={m.key} value={m.key}>
              {m.name}
            </option>
          ))}
        </select>
        <button type="submit" className={`${BTN} bg-[#1A1815] text-white`} data-testid="word-show">
          Show
        </button>
      </form>
      {said && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#7A1F1F]">
          <span role="alert">{said}</span>
          {text.trim() && (
            <button type="button" className={`${BTN} bg-white text-[#1A1815]`} onClick={() => asTyped()}>
              Show “{text.trim().slice(0, 40)}” just as typed
            </button>
          )}
        </div>
      )}
      {lineup && running && <ServiceReady up={deck[at]?.big ? deck[at].title : up ? nameOf(run ? up : from).replace('\u2013', '-') : ''} onSay={say} />}
      {running && <ListenForScripture onShow={putUp} />}
      {lineup && <WordLineup passage={up && !run ? from : up} running={running} onShow={putUp} />}
      {deck.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <button type="button" className={`${BTN} ${SIDE}`} onClick={() => step(-1)} disabled={!canStep(-1)}>
            ← Back
          </button>
          <span aria-live="polite" className="text-sm flex-1 text-center" data-testid="word-at">
            {deck[at].title}
            {deck.length > 1 ? ` (${at + 1} of ${deck.length})` : ''}
          </span>
          <button type="button" className={`${BTN} ${SIDE}`} onClick={() => step(1)} disabled={!canStep(1)} data-testid="word-next">
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
