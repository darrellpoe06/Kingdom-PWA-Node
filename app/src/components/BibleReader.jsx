// =============================================================================
// BibleReader — the whole KJV, read INSIDE PoeTech (Darrell 2026-07-04: "build a
// Logos type of Bible inside the PoeTech App so we can not need to link out to
// biblegateway"). Book -> chapter -> verses, every verse VERBATIM public-domain
// KJV served same-origin (sovereign, offline once cached). The per-verse
// highlighter (scripture-highlights) works here too — color the Word as you read.
// =============================================================================
// Accessibility mirrors the Scripture surfaces: white cards, #1A1815 body,
// #5A5751 secondary, visible #B85838 focus outline (AA). Rem sizes; no device
// emoji. The heavy book text lazy-loads (bible-kjv.loadBook); the picker uses the
// tiny bundled index, so navigation is instant and only the opened book fetches.
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  OLD_TESTAMENT, NEW_TESTAMENT, chapterVerses, chapterCount, parseRef, parseLoose, searchBooks,
  EDITIONS_ON_DISK, readerEdition, rememberReaderEdition,
} from '../lib/bible-kjv.js';
import { provenanceLine, editionById } from '../lib/bible-editions.js';
import VerseHighlighter from './VerseHighlighter.jsx';
import {
  loadHighlights, saveHighlights, getMark, setMark, cssForHighlight,
  getSpans, addSpan, clearSpans, segmentsForVerse, HIGHLIGHT_GROUPS,
} from '../lib/scripture-highlights.js';
import { crossRefsFor, XREF_SOURCE } from '../lib/bible-xref.js';
import { THEMES, themeMarkerStyle } from '../lib/scripture-themes.js';
import { scanThemeSpans, themesPresent } from '../lib/scripture-theme-scan.js';
import { VOICES, cssForVoice, voiceSpansFor, voicesPresent, loadVoiceBook, voiceBookLoaded } from '../lib/scripture-voices.js';
import ProjectWord from './ProjectWord.jsx';
import { castScript } from '../lib/scripture-voice-cast.js';
import { useCastRead } from '../lib/use-cast-read.js';
import { momentsForChapter, personOf } from '../lib/scripture-godhead-moments.js';
import { setReadTarget, clearReadTarget, requestRead } from '../lib/read-target.js';
import { BIBLE_READ_ELEMENT_ID, bibleReadOwner, chapterAfter, rangeInElement, estimatedSpeakMs } from '../lib/bible-read-target.js';
import { highlightSegment, highlightWord, charIndexAtFraction, stickyTopInset } from '../lib/read-follow.js';
import { motionBehavior } from '../lib/gentle-motion.js';
import { RATE_STEPS } from '../lib/tts.js';
import { SpanChart, FigureFrame } from './LessonFigures.jsx';
import { bookTimelineFigure } from '../lib/lesson-figures.js';
import HowTheBibleCame from './HowTheBibleCame.jsx';
import { chartDateOf, chartAuthorOf } from '../lib/progress-of-revelation.js';
import { takeBibleTimelineRequest } from '../lib/bible-timeline-link.js';
import { readBiblePlace, saveBiblePlace, clearBiblePlace, openingPlace, verseAtLine } from '../lib/bible-place.js';

// How long after a landing a scroll is the page settling (fonts, the header,
// the chapter text arriving), not the reader moving. Same guard as the lesson
// Read place (DR-1671): the reader's own touch, pointer, wheel or key ends it.
export const BIBLE_SETTLE_MS = 1500;

// The character offsets [start,end) of the current text selection WITHIN a verse
// container (its textContent), or null. Uses a Range measured from the container
// start, so it is correct even when the verse is already split into highlighted
// segments (concatenated text === the verse text).
function selectionSpanIn(containerEl) {
  try {
    const sel = (typeof window !== 'undefined') && window.getSelection && window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    const range = sel.getRangeAt(0);
    if (!containerEl.contains(range.startContainer) || !containerEl.contains(range.endContainer)) return null;
    const pre = range.cloneRange();
    pre.selectNodeContents(containerEl);
    pre.setEnd(range.startContainer, range.startOffset);
    const start = pre.toString().length;
    const selected = range.toString();
    if (!selected.trim()) return null;
    return { start, end: start + selected.length, text: selected };
  } catch { return null; }
}

// The per-verse "study" panel — Copy the verse, and the UNIONS: its cross-
// references across both testaments (Darrell 2026-07-04: "I love how the unions
// connect the old and new testament"). Cross-refs lazy-load when opened.
function VerseUnions({ refStr, text, onOpenRef, editionShort = 'KJV' }) {
  const [xrefs, setXrefs] = useState(null); // null = loading, [] = none
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let on = true;
    crossRefsFor(refStr).then((x) => { if (on) setXrefs(x); });
    return () => { on = false; };
  }, [refStr]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(`“${text}” — ${refStr} (${editionShort})`); setCopied(true); setTimeout(() => setCopied(false), 1500); }
    catch { /* clipboard blocked; no-op */ }
  };
  return (
    // A study panel is not the Word: the reader never speaks or lights it (DR-2027).
    <div data-read-skip className="ml-8 mb-2 border-l-2 border-[#5A6E3D] pl-3 pr-1 py-1.5 bg-[#FAF8F4]">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[0.6875rem] uppercase tracking-wider text-[#5A6E3D] font-semibold" style={mono}>{refStr}</span>
        <button type="button" onClick={copy}
          className="text-[0.5625rem] uppercase tracking-wider px-1.5 py-0.5 border border-[#B85838] text-[#B85838] hover:bg-[#B85838] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      {xrefs === null ? (
        <p className="text-[0.75rem] text-[#5A5751]" style={serif}>Finding the unions…</p>
      ) : xrefs.length === 0 ? (
        <p className="text-[0.75rem] text-[#5A5751]" style={serif}>No cross-references indexed for this verse.</p>
      ) : (
        <>
          <div className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] font-semibold mb-1">The unions — cross-references (OT ↔ NT)</div>
          <div className="flex flex-wrap gap-1.5">
            {xrefs.slice(0, 24).map((x) => (
              <button key={x.ref} type="button" onClick={() => onOpenRef(x.ref)}
                title={`Go to ${x.ref}`}
                className="text-[0.6875rem] px-1.5 py-0.5 border border-[#E8E4DC] bg-white text-[#5A6E3D] hover:text-[#1A1815] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]" style={serif}>
                {x.ref}
              </button>
            ))}
          </div>
          <p className="text-[0.5625rem] text-[#5A5751] mt-1.5">{XREF_SOURCE.name} · {XREF_SOURCE.license}</p>
        </>
      )}
    </div>
  );
}

const serif = { fontFamily: 'Georgia, "Times New Roman", serif' };
const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };

// Resolve a rendered segment's style key to css. A key is either a highlight/theme
// key (cssForHighlight) or a voice key (cssForVoice); the namespaces don't overlap,
// so try highlight first and fall through to voice. 'none' resolves to {} (plain).
function segCss(style) {
  const hi = cssForHighlight(style);
  return Object.keys(hi).length ? hi : cssForVoice(style);
}

// The parchment chips stay light in every look, so their inks are the daylight ones.
const ON_PARCHMENT = { '--voice-red': '#B01E1E', '--hl-on': '#1A1815', '--hl-sky': '#1F5AA6', '--hl-coral': '#C2410C', '--hl-royal': '#6D28A8', '--hl-emerald': '#2F6B33', '--hl-slate': '#4A4640', '--hl-line': '#B85838', '--hl-box': '#C9BFA8' };
// A whole-verse pen starts at the verse number and runs into the words, one stroke (DR-2427).
function numberCss(mark) {
  const css = cssForHighlight(mark);
  if (!css.backgroundColor) return null;
  return {
    backgroundColor: css.backgroundColor, backgroundImage: css.backgroundImage, color: css.color,
    borderRadius: '0.45rem 0 0 0.5rem / 0.75rem 0 0 0.65rem',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end',
    width: '2.6rem', height: '1.19rem', marginTop: '0.1rem', marginRight: '-1.1rem', paddingRight: '1.1rem',
  };
}

// Theme-chip marker css: the abbr marker always sits on a PARCHMENT PLATE when
// its palette style carries no background of its own, so it reads "as it looks
// on the page" on ANY surface. Root cause (Darrell's 2026-07-23 screenshot,
// REV: dark Church theme): ink-only styles like Box/#1A1815 (Judgment) and
// Struck/#4A4640 (Sin) are reader inks for parchment — rendered raw on the
// dark theme the Jdg chip was invisible and Sin nearly so. The plate fixes
// every ink-only marker in both themes; styles with their own background
// (Grace/Love/Spirit/…) keep it.
function markerChipCss(styleKey) {
  const css = cssForHighlight(styleKey);
  if (css.color && !css.backgroundColor) return { ...css, ...ON_PARCHMENT, backgroundColor: '#FAF8F4' };
  return css;
}

// The Godhead together — where the Father, the Son (the Word / the Light), and the
// Holy Spirit are shown working as One in this chapter (Darrell 2026-07-04: "we
// should be able to see when the GodHead is working together... in the beginning
// Let there be Light... Jesus is the Light of the World, the Spirit and the Father
// right from the beginning verses"). Each Person wears the voices color (the Son in
// red — the Blood); every union reference opens verbatim in the reader. Taught, not
// debated (DR-0098); anchors verified (scripture-godhead-moments).
function GodheadTogether({ moments, onOpenRef }) {
  const [open, setOpen] = useState(true);
  if (!moments || !moments.length) return null;
  return (
    <div className="mb-3 border border-[#5A6E3D] bg-[#FAF8F4]">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#F2F4EC] focus:outline focus:outline-2 focus:outline-[#B85838]">
        <span className="text-[0.625rem] uppercase tracking-[0.2em] text-[#5A6E3D] font-semibold">The Godhead together — the Father, the Son &amp; the Spirit, at work</span>
        <span className="text-sm text-[#5A5751] leading-none" style={mono}>{open ? '−' : '+'}</span>
      </button>
      {open && moments.map((m) => (
        <div key={m.id} className="px-3 pb-3">
          <p className="text-[0.8125rem] text-[#1A1815]" style={{ ...serif, fontWeight: 600 }}>{m.title}</p>
          <p className="text-[0.75rem] text-[#5A5751] mb-2 leading-relaxed" style={serif}>{m.lead}</p>
          <div className="space-y-2">
            {m.roles.map((r, i) => {
              const p = personOf(r.person);
              const color = cssForVoice(p ? p.voice : '').color || '#5A6E3D';
              return (
                <div key={`${m.id}-${i}`} className="pl-2 border-l-2" style={{ borderColor: color }}>
                  <p className="text-[0.75rem]" style={serif}>
                    <span style={cssForVoice(p ? p.voice : '')} className="font-semibold">{p ? p.label : r.person}</span>
                    <span className="text-[#5A5751]"> — {r.role}</span>
                  </p>
                  <p className="text-[0.75rem] text-[#1A1815] leading-relaxed" style={serif}>{r.note}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {r.refs.map((ref) => (
                      <button key={ref} type="button" onClick={() => onOpenRef(ref)} title={`Open ${ref}`}
                        className="text-[0.625rem] px-1.5 py-0.5 border border-[#E8E4DC] bg-white text-[#5A6E3D] hover:text-[#1A1815] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]" style={serif}>{ref}</button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[0.5625rem] text-[#5A5751] mt-2" style={serif}>The Word explains the Word — taught, not debated. Every reference verified against the KJV.</p>
        </div>
      ))}
    </div>
  );
}

// Study by theme — the Inductive / Precept THEMATIC MARKERS (Darrell 2026-07-04,
// from his Logos "Inductive / Precept" screenshots). Each theme runs through the
// whole Word in one consistent marker color (scripture-themes); tap a theme to
// see its meaning, then a reference to open that verse VERBATIM in the reader.
// Collapsed by default so it never crowds the read. `onOpenRef` navigates.
function ThemesIndex({ onOpenRef }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const theme = active ? THEMES.find((t) => t.key === active) : null;
  return (
    <div className="mb-3 border border-[#E8E4DC]">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]">
        <span className="text-[0.625rem] uppercase tracking-[0.2em] text-[#5A6E3D] font-semibold">Study by theme — the markers that run through the whole Word</span>
        <span className="text-sm text-[#5A5751] leading-none" style={mono}>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="px-3 pb-3">
          <p className="text-[0.6875rem] text-[#5A5751] mb-2" style={serif}>
            Inductive marking: each theme wears one color everywhere it appears. Tap a theme for what it means, then a reference to open it here — verbatim, in the Word.
          </p>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {THEMES.map((t) => {
              const on = active === t.key;
              return (
                <button key={t.key} type="button" onClick={() => setActive(on ? null : t.key)} aria-pressed={on}
                  aria-label={`${t.label} — ${t.definition}`} title={t.definition}
                  className={`inline-flex items-center gap-1 px-2 py-1 border text-[0.6875rem] focus:outline focus:outline-2 focus:outline-[#B85838] ${on ? 'border-[#1A1815] bg-[#FAF8F4]' : 'border-[#E8E4DC] hover:border-[#1A1815]'}`} style={serif}>
                  <span aria-hidden="true" className="inline-flex items-center justify-center px-1 text-[0.5625rem] font-semibold" style={markerChipCss(themeMarkerStyle(t.key))}>{t.abbr}</span>
                  <span className="text-[#1A1815]">{t.label}</span>
                </button>
              );
            })}
          </div>
          {theme && (
            <div className="border-l-2 border-[#5A6E3D] pl-3 py-1">
              <p className="text-[0.8125rem] text-[#1A1815] mb-1.5" style={serif}>{theme.definition}</p>
              <div className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] font-semibold mb-1">Anchors — tap to open</div>
              <div className="flex flex-wrap gap-1.5">
                {theme.anchors.map((r) => (
                  <button key={r} type="button" onClick={() => onOpenRef(r)} title={`Open ${r}`}
                    className="text-[0.6875rem] px-1.5 py-0.5 border border-[#E8E4DC] bg-white text-[#5A6E3D] hover:text-[#1A1815] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]" style={serif}>{r}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// WHEN EACH BOOK WAS WRITTEN — the writing-order timeline, in the Bible itself
// (Darrell 2026-11-03: "I want this to be inside the bible we already have so
// users can see the timeline with or without the lesson so it's accessible to
// all users"). The same chart L270 teaches from, drawn from the same data
// (lib/progress-of-revelation.js via bookTimelineFigure), so the Bible and the
// lesson can never disagree. Every book is a button that opens it here, and
// the book being read is marked "reading now". Folded until asked for, like the
// themes index: the reading comes first.
const BIBLE_TIMELINE = bookTimelineFigure({ id: 'bible-timeline' });

function BookTimeline({ open, setOpen, current, onPick }) {
  const boxRef = React.useRef(null);
  // Opened (by a tap, or on arrival from a lesson): bring the book being read
  // into view, so a long chart starts where the reader is.
  useEffect(() => {
    if (!open || !boxRef.current) return;
    const row = boxRef.current.querySelector('[data-current="true"]');
    if (row && typeof row.scrollIntoView === 'function') {
      try { row.scrollIntoView({ block: 'center' }); } catch (e) { /* older engines: no options */ }
    }
  }, [open]);
  return (
    <div className="mb-3 border border-[#E8E4DC]" data-testid="bible-timeline" ref={boxRef}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2 min-h-[44px] text-left hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]"
        data-testid="bible-timeline-toggle">
        <span className="text-[0.625rem] uppercase tracking-[0.2em] text-[#5A6E3D] font-semibold">When each book was written — all 66 on one timeline</span>
        <span className="text-sm text-[#5A5751] leading-none" style={mono}>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="px-2 pb-2">
          <p className="text-[0.6875rem] text-[#5A5751] px-1 mb-1" style={serif}>
            Tap a book to open it here.
          </p>
          <FigureFrame figure={BIBLE_TIMELINE}>
            <SpanChart figure={BIBLE_TIMELINE} current={current} onPick={onPick} />
          </FigureFrame>
        </div>
      )}
    </div>
  );
}

// One line under the chapter heading: this book's place on the timeline, with
// the chart's own words ("Unknown", "Anonymous", "(?)") kept exactly.
function BookWritten({ book, onShow }) {
  const date = chartDateOf(book);
  const author = chartAuthorOf(book);
  if (!date && !author) return null;
  const when = date === 'Unknown' ? 'The chart gives no date' : `Written ${date}`;
  return (
    <p className="text-[0.75rem] text-[#5A5751] mb-2 flex flex-wrap items-center gap-x-1.5" style={serif} data-testid="bible-book-written">
      <span>{when}{author ? ` · ${author}` : ''}</span>
      <button type="button" onClick={onShow}
        className="text-[0.6875rem] min-h-[44px] px-1.5 text-[#5A6E3D] underline underline-offset-2 hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
        data-testid="bible-book-written-show">
        On the timeline
      </button>
    </p>
  );
}

const VIEW_KEY = 'poetech:bible-view';
/** The view the Word opens in: the reader's own pick on this device, else the voices in red. */
export function openingView() {
  try { const v = window.localStorage.getItem(VIEW_KEY); return ['off', 'themes', 'voices'].includes(v) ? v : 'voices'; } catch { return 'voices'; }
}
const keepView = (v) => { try { window.localStorage.setItem(VIEW_KEY, v); } catch { /* this visit still has it */ } };

export default function BibleReader({ email = null }) {
  // Opened from a lesson's "See all 66 books on the timeline": the wish is read
  // once, here, and cleared (lib/bible-timeline-link.js). A named book opens at
  // that book; any other wish opens the timeline over the usual first page.
  const [arrival] = useState(() => takeBibleTimelineRequest());
  // THE BIBLE KEEPS ITS PLACE (Darrell 2026-11-26: "It should keep its
  // locations."). A deliberate jump (the lesson's timeline link naming a book)
  // opens there; otherwise the place this device last read; otherwise Genesis 1
  // (lib/bible-place.js). Whatever opens becomes the remembered place.
  const [start] = useState(() => openingPlace({
    jump: arrival && chartDateOf(arrival) ? { book: arrival, chapter: 1 } : null,
    saved: readBiblePlace(),
  }));
  const [book, setBook] = useState(start.book);
  const [chapter, setChapter] = useState(start.chapter);
  const [pickedUp, setPickedUp] = useState(start.restored ? start : null);
  const [timelineOpen, setTimelineOpen] = useState(arrival !== null);
  // THE SECOND READABLE EDITION (Darrell 2026-09-06: "we want kjv and esv" —
  // the ESV cannot be carried, so the modern-English public-domain WEB already
  // on disk is the second). Remembered per device; the chapter reloads from the
  // chosen corpus; the header, the copy label and the provenance line follow.
  const [edition, setEdition] = useState(() => readerEdition());
  const chooseEdition = (e) => { setEdition(e); rememberReaderEdition(e); };
  const editionMeta = editionById(edition.toUpperCase()) || editionById('KJV');
  const editionShort = (editionMeta && editionMeta.short) || 'KJV';
  // WORD-LEVEL spans are offsets into a verse's TEXT, and the two editions word
  // a verse differently — a KJV span painted over WEB words would mark the wrong
  // words. Spans are therefore scoped to the edition they were made in (the
  // KJV keeps its existing keys); whole-verse marks are per VERSE and shared.
  const spanRef = (ref) => (edition === 'kjv' ? ref : `${ref}@${edition}`);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(true);
  // Which chapter the loaded verses belong to, so a turn never offers the last chapter's words.
  const [loadedFor, setLoadedFor] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [jumpError, setJumpError] = useState('');
  const [focusVerse, setFocusVerse] = useState(start.verse);
  const [openVerse, setOpenVerse] = useState(null); // verse whose unions panel is open
  const [marks, setMarks] = useState(() => loadHighlights(email));
  // One-click "Highlighted Bible" (Darrell 2026-07-04). Two color codes the reader
  // LEARNS over time, each a VIEW computed on the fly (never touches saved marks):
  //   'themes' — every verse auto-colors by the theme key/color code (patterns).
  //   'voices' — the red-letter code: who is SPEAKING. Yahweh's voices — the
  //     Father, the Son, the Holy Spirit — in red; the tempter cold (DR-1103).
  // 'off' reads plain. The mode stays on as you read chapter to chapter.
  // RED-LETTER IS HOW IT OPENS (Darrell 2026-12-23, "Default the red voices";
  // DR-2282). A reader who picks another view keeps it on this device.
  const [autoMode, setAutoMode] = useState(openingView); // 'off' | 'themes' | 'voices'
  // Dramatized reading: play the chapter with each speaker in their own voice
  // (Darrell 2026-07-04). Cast from the same verified attribution that colors it.
  const cast = useCastRead();

  const chapters = chapterCount(book);

  // A live legend of what the current view is showing on THIS chapter's real text
  // (P15). Themes are scanned from the words; voices are the verified speakers of
  // the verses on screen.
  const chapterThemes = useMemo(
    () => (autoMode === 'themes' ? themesPresent(verses.map((x) => x.text).join(' ')) : []),
    [autoMode, verses],
  );
  // The book's voices load on demand the first time the voices view meets it; the
  // view redraws when they land (voicesReady), and reads the hand-verified set until then.
  const [voicesReady, setVoicesReady] = useState(() => voiceBookLoaded(book, edition));
  useEffect(() => {
    if (autoMode !== 'voices') return undefined;
    let on = true;
    setVoicesReady(voiceBookLoaded(book, edition));
    loadVoiceBook(book, edition).then((ok) => { if (on) setVoicesReady(ok); });
    return () => { on = false; };
  }, [autoMode, book, edition]);
  const chapterVoices = useMemo(
    // each edition carries its own marks, on its own words (DR-2266)
    () => (autoMode === 'voices' ? voicesPresent(verses.map((x) => `${book} ${chapter}:${x.v}`), edition) : []),
    // voicesReady re-reads the attributions once the book's voices have loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [autoMode, verses, book, chapter, voicesReady, edition],
  );
  // The whole chapter as one utterance for the plain read-aloud.
  const chapterText = useMemo(() => verses.map((x) => x.text).join(' '), [verses]);
  // Where the Godhead is shown working together in THIS chapter (Darrell 2026-07-04).
  const godheadMoments = useMemo(() => momentsForChapter(book, chapter), [book, chapter]);

  useEffect(() => {
    let on = true;
    setLoading(true);
    chapterVerses(book, chapter, edition).then((vs) => {
      if (!on) return;
      setVerses(vs);
      setLoadedFor(bibleReadOwner(book, chapter, edition));
      setLoading(false);
    });
    return () => { on = false; };
  }, [book, chapter, edition]);

  // ---- The place: remembered as the reader moves, landed on when it opens ----
  const versesRoot = useRef(null);
  const chapterHead = useRef(null);         // where a turn from the foot of the page lands
  const placeVerse = useRef(start.verse);   // the verse the reader is on now
  const landTo = useRef(start.verse);       // a verse to bring into view once the chapter is on screen
  const settleUntil = useRef(0);
  const readerMoved = useRef(false);
  const [landTick, setLandTick] = useState(0); // a jump inside the open chapter lands too
  const bookRef = useRef(book);
  const chapterRef = useRef(chapter);
  const loadingRef = useRef(loading);
  bookRef.current = book;
  chapterRef.current = chapter;
  loadingRef.current = loading;
  // Book or chapter changed (or first open): that is the place now.
  useEffect(() => {
    saveBiblePlace({ book, chapter, verse: placeVerse.current });
  }, [book, chapter]);
  // Land on the verse once its chapter is rendered, and again as the page
  // settles (a late font or header can push it), unless the reader has moved.
  useEffect(() => {
    if (loading || !landTo.current) return undefined;
    const v = landTo.current;
    landTo.current = null;
    readerMoved.current = false;
    settleUntil.current = Date.now() + BIBLE_SETTLE_MS;
    const land = () => {
      if (readerMoved.current) return;
      const el = document.getElementById(`v-${v}`);
      if (!el) return;
      // Centre the verse on the screen by measurement: the reading line is the
      // middle of the window, so a landing reads back as this same verse.
      // (scrollIntoView honours the app's scroll-padding and can stop short.)
      try {
        const r = el.getBoundingClientRect();
        window.scrollBy({ top: r.top + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
      } catch (e) {
        if (typeof el.scrollIntoView === 'function') { try { el.scrollIntoView({ block: 'center' }); } catch (e2) { /* older engines */ } }
      }
    };
    land();
    const timers = [setTimeout(land, 350), setTimeout(land, 1100)];
    return () => timers.forEach(clearTimeout);
  }, [loading, verses, landTick]);
  // Follow the reader: the verse at the middle of the screen is the place. A
  // scroll while the page is settling from a landing is not the reader moving.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const moved = () => { readerMoved.current = true; settleUntil.current = 0; };
    let queued = false;
    const measure = () => {
      queued = false;
      if (Date.now() < settleUntil.current || loadingRef.current) return;
      const root = versesRoot.current;
      if (!root) return;
      const rows = [...root.querySelectorAll('[data-verse]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { v: Number(el.getAttribute('data-verse')), top: r.top, bottom: r.bottom };
      });
      const v = verseAtLine(rows, window.innerHeight / 2);
      if (v === placeVerse.current) return;
      placeVerse.current = v;
      saveBiblePlace({ book: bookRef.current, chapter: chapterRef.current, verse: v });
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      (window.requestAnimationFrame || ((f) => setTimeout(f, 16)))(measure);
    };
    const opts = { passive: true };
    ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach((t) => window.addEventListener(t, moved, opts));
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach((t) => window.removeEventListener(t, moved, opts));
      document.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, []);
  const openAt = (bk, ch, v = null) => {
    placeVerse.current = v;
    landTo.current = v;
    if (bk === book && ch === chapter) saveBiblePlace({ book: bk, chapter: ch, verse: v });
    setBook(bk);
    setChapter(ch);
    setFocusVerse(v);
    setPickerOpen(false);
    setPickedUp(null);
    if (v) setLandTick((n) => n + 1);
  };
  const turnFromFoot = (d) => {
    openAt(book, chapter + d);
    try {
      if (chapterHead.current && chapterHead.current.scrollIntoView) chapterHead.current.scrollIntoView({ block: 'start' });
    } catch { /* scrolling is a comfort, never a failure */ }
  };
  // THE CHAPTER IS THE APP READER'S READING (DR-2027). Darrell 2026-12-17: the
  // Bible reader had stop and play and nothing else. The chapter registers with
  // the one reader the lessons use, so it gets pause, back and next by verse,
  // speed, the floating window and the lock screen, and it reads on into the
  // next chapter and the next book by itself until Stop.
  const readOwner = bibleReadOwner(book, chapter, edition);
  const readOn = useRef(null);
  readOn.current = () => {
    const after = chapterAfter(book, chapter);
    if (!after) return false;
    openAt(after.book, after.chapter);
    return true;
  };
  useEffect(() => {
    if (loading || loadedFor !== readOwner || !chapterText) return undefined;
    setReadTarget(readOwner, {
      label: 'this chapter',
      title: `${book} ${chapter}`,
      text: chapterText,
      elementId: BIBLE_READ_ELEMENT_ID,
      next: () => readOn.current(),
    });
    return () => clearReadTarget(readOwner);
  }, [readOwner, loadedFor, loading, chapterText, book, chapter]);
  // THE VOICES READER FOLLOWS THE WORD AND READS ON (DR-2027). The verse being
  // spoken is lit and kept in view, and each word is lit as it is said: from the
  // device's own word marks where it gives them, else from the pace of the voice.
  const castPlace = useRef({ index: -1, ref: '', start: 0, end: 0 });
  const castOn = useRef(false); // true while the reading should carry into the next chapter
  useEffect(() => {
    const a = cast.at;
    if (!a) { if (castPlace.current.index !== -1) { highlightSegment(null); highlightWord(null); castPlace.current = { index: -1, ref: '', start: 0, end: 0 }; } return undefined; }
    const row = typeof document !== 'undefined' ? document.getElementById(`v-${String(a.ref).split(':').pop()}`) : null;
    const para = row ? row.querySelector('p') : null;
    if (!para) return undefined;
    const full = para.textContent || '';
    const said = String(a.text || '').trim();
    const lead = String(a.text || '').length - String(a.text || '').trimStart().length;
    let place = castPlace.current;
    let timer = null;
    const lightWord = (charInSaid) => {
      let ws = place.start + Math.max(0, charInSaid);
      while (ws < place.end && full[ws] === ' ') ws++;
      let we = ws;
      while (we < place.end && full[we] !== ' ') we++;
      if (we > ws) highlightWord(rangeInElement(para, ws, we));
    };
    if (place.index !== a.index) {
      const from = place.ref === a.ref && a.index > place.index ? place.end : 0;
      let start = full.indexOf(said, from);
      if (start < 0) start = full.indexOf(said);
      if (start < 0) start = Math.min(from, full.length);
      place = { index: a.index, ref: a.ref, start, end: Math.min(full.length, start + said.length) };
      castPlace.current = place;
      highlightSegment(rangeInElement(para, place.start, place.end));
      highlightWord(null);
      try { row.scrollIntoView({ block: 'center', behavior: motionBehavior() }); } catch { /* following is a comfort */ }
    }
    if (a.charIndex >= 0) {
      lightWord(a.charIndex - lead);
    } else if (!cast.paused) {
      // No word mark from the device yet: move through the words at the voice's pace.
      const began = Date.now();
      const total = estimatedSpeakMs(said, cast.rate);
      timer = setInterval(() => {
        const f = Math.min(1, (Date.now() - began) / total);
        const at = charIndexAtFraction(said, f);
        if (at >= 0) lightWord(at);
        if (f >= 1) clearInterval(timer);
      }, 120);
    }
    return () => { if (timer) clearInterval(timer); };
  }, [cast.at, cast.paused, cast.rate]);
  const playVoices = () => {
    castOn.current = true;
    cast.play(castScript(verses, (vv) => `${book} ${chapter}:${vv}`, edition), {
      onDone: () => { if (castOn.current && !readOn.current()) castOn.current = false; },
    });
  };
  const stopVoices = () => { castOn.current = false; cast.stop(); };
  // The next chapter has loaded while the voices were reading on: keep reading.
  useEffect(() => {
    if (!castOn.current || cast.playing || loading || loadedFor !== readOwner || !verses.length) return;
    playVoices();
  }, [loadedFor, readOwner, loading]); // eslint-disable-line react-hooks/exhaustive-deps
  const startOver = () => {
    clearBiblePlace();
    openAt('Genesis', 1);
  };

  // Type-ahead: what's typed lists matching books (Darrell 2026-07-04: "a J
  // should list all J books"); a trailing chapter/verse is respected on select.
  const matches = useMemo(() => searchBooks(query).slice(0, 12), [query]);
  const tail = useMemo(() => {
    const m = query.trim().match(/\s+(\d+)(?::(\d+))?$/);
    return m ? { chapter: +m[1], verse: m[2] ? +m[2] : null } : null;
  }, [query]);

  const openBook = (b) => {
    const ch = tail ? Math.min(Math.max(1, tail.chapter), chapterCount(b.name)) : 1;
    setQuery('');
    setJumpError('');
    openAt(b.name, ch, tail ? tail.verse : null);
  };

  // Jump to a cross-reference (the union chip) — parse it and open there.
  const goToRef = (r) => {
    const p = parseRef(r);
    if (p) { setOpenVerse(null); openAt(p.book, p.chapter, p.v1); }
  };

  const jump = () => {
    const q = query.trim();
    const p = parseRef(q);            // full verse, e.g. "John 3:16"
    if (p) { setQuery(''); setJumpError(''); openAt(p.book, p.chapter, p.v1); return; }
    const loose = parseLoose(q);      // "John", "John 3", "1 John 2"
    if (loose) { setQuery(''); setJumpError(''); openAt(loose.book, loose.chapter, loose.verse); return; }
    const ms = searchBooks(q);        // fall back to the first matching book
    if (ms.length) { openBook(ms[0]); return; }
    setJumpError('Not a book or reference I can find — try a book name, or "John 3:16".');
  };

  const pick = (ref, key) => {
    const next = setMark(loadHighlights(email), ref, key);
    saveHighlights(email, next);
    setMarks(next);
  };

  // Word / phrase highlighting: capture a text selection within a verse, then
  // color just that span (Darrell 2026-07-04: "I can't highlight a word inside
  // of a scripture only the whole verse").
  const [pendingSel, setPendingSel] = useState(null); // { ref, start, end, text }
  const onSelect = (ref, el) => {
    const sp = selectionSpanIn(el);
    if (sp) setPendingSel({ ref: spanRef(ref), ...sp });
  };
  const applySpan = (style) => {
    if (!pendingSel) return;
    const next = addSpan(loadHighlights(email), pendingSel.ref, pendingSel.start, pendingSel.end, style);
    saveHighlights(email, next);
    setMarks(next);
    setPendingSel(null);
    try { window.getSelection().removeAllRanges(); } catch { /* noop */ }
  };
  const eraseSpan = () => {
    if (!pendingSel) return;
    const next = clearSpans(loadHighlights(email), pendingSel.ref, pendingSel.start, pendingSel.end);
    saveHighlights(email, next);
    setMarks(next);
    setPendingSel(null);
    try { window.getSelection().removeAllRanges(); } catch { /* noop */ }
  };

  const BookButton = ({ b }) => (
    <button type="button" onClick={() => openAt(b.name, 1)}
      className={`text-[0.6875rem] px-2 py-1 border text-left focus:outline focus:outline-2 focus:outline-[#B85838] ${b.name === book ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#5A5751] border-[#E8E4DC] hover:text-[#1A1815] hover:border-[#1A1815]'}`}
      style={serif}>
      {b.name}
    </button>
  );

  return (
    <div>
      <div className="bg-[#1A1815] text-[#FAF8F4] p-3 mb-3">
        <p className="text-[0.6875rem] uppercase tracking-[0.25em] text-[#B89838] mb-1">The Word · {editionMeta ? editionMeta.label : 'King James Version'}</p>
        {/* Two public-domain editions, read verbatim — the reader chooses, and the device remembers. */}
        <div role="radiogroup" aria-label="Edition" className="flex flex-wrap gap-1.5 mb-2">
          {EDITIONS_ON_DISK.map((e) => {
            const meta = editionById(e.toUpperCase());
            const on = e === edition;
            return (
              <button key={e} type="button" role="radio" aria-checked={on} onClick={() => chooseEdition(e)}
                title={meta ? meta.label : e.toUpperCase()}
                className={`min-h-[44px] px-3 text-[0.6875rem] uppercase tracking-wider font-semibold border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B89838] ${on ? 'bg-[#B89838] on-gold text-[#1A1815] border-[#B89838]' : 'bg-transparent text-[#FAF8F4] border-[#4A453D] hover:border-[#B89838]'}`}
                style={mono}>
                {meta ? `${meta.short} · ${meta.modernEnglish ? 'modern English' : '1611'}` : e.toUpperCase()}
              </button>
            );
          })}
        </div>
        <p className="text-[0.625rem] text-[#CFC9BD] mb-1" data-testid="edition-provenance" style={mono}>{provenanceLine(edition.toUpperCase())}</p>
        <p className="text-sm leading-relaxed" style={serif}>
          The whole Bible, hosted inside PoeTech — verbatim public-domain {editionShort}, served from here, no link-out. Read it, and mark it in your own colors; your highlights are private to this device — kept in your browser, never sent anywhere.
        </p>
      </div>

      {/* Jump to a reference. */}
      <div className="flex gap-2 items-start mb-3 flex-wrap">
        <div className="flex-1 min-w-[12rem]">
          <label htmlFor="bible-jump" className="sr-only">Go to a reference</label>
          <div className="flex gap-1.5">
            <input id="bible-jump" type="text" value={query}
              onChange={(e) => { setQuery(e.target.value); setJumpError(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') jump(); }}
              placeholder="Type a book — e.g. J, John, or John 3:16"
              autoComplete="off"
              className="flex-1 text-sm px-2 py-1 border border-[#E8E4DC] text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]" style={serif} />
            <button type="button" onClick={jump}
              className="text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#B85838] text-[#B85838] hover:bg-[#B85838] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]">Go</button>
          </div>
          {/* Type-ahead book list — filtered by what you type (the initial letter
              lists every book with that letter). */}
          {query.trim() && matches.length > 0 && (
            <ul className="mt-1 border border-[#E8E4DC] bg-white max-h-56 overflow-y-auto divide-y divide-[#F2EFE9]" aria-label="Matching books">
              {matches.map((b) => (
                <li key={b.file}>
                  <button type="button" onClick={() => openBook(b)}
                    className="w-full text-left px-2 py-1.5 text-sm text-[#1A1815] hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]" style={serif}>
                    {b.name}
                    {tail && <span className="text-[0.6875rem] text-[#5A6E3D] ml-1" style={mono}>{tail.chapter}{tail.verse ? `:${tail.verse}` : ''}</span>}
                    <span className="text-[0.625rem] text-[#5A5751] ml-1">· {b.chapters.length} ch</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {jumpError && <p className="text-[0.6875rem] text-[#B85838] mt-1" style={serif}>{jumpError}</p>}
        </div>
        <button type="button" onClick={() => setPickerOpen((v) => !v)} aria-expanded={pickerOpen}
          className="text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#E8E4DC] text-[#5A5751] hover:text-[#1A1815] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">
          {pickerOpen ? 'Close books' : 'All 66 books'}
        </button>
      </div>

      {/* Where it picked up — the reader can tell a landing from a fresh start. */}
      {pickedUp && (
        <div className="mb-3 border-l-2 border-[#5A6E3D] bg-[#FAF8F4] px-3 py-2 flex flex-wrap items-center gap-2" role="status" data-testid="bible-picked-up">
          <p className="text-[0.8125rem] text-[#1A1815] flex-1 min-w-[12rem]" style={serif}>
            Picked up where you left off: <strong>{pickedUp.book} {pickedUp.chapter}{pickedUp.verse ? `:${pickedUp.verse}` : ''}</strong>
          </p>
          <button type="button" onClick={() => { setPickedUp(null); setPickerOpen(true); }}
            className="min-h-[44px] text-[0.625rem] uppercase tracking-wider px-2 border border-[#E8E4DC] text-[#5A5751] hover:text-[#1A1815] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Books</button>
          <button type="button" onClick={startOver}
            className="min-h-[44px] text-[0.625rem] uppercase tracking-wider px-2 border border-[#E8E4DC] text-[#5A5751] hover:text-[#1A1815] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Start at Genesis 1</button>
        </div>
      )}

      {/* Book picker (OT / NT), from the bundled index — instant. */}
      {pickerOpen && (
        <div className="mb-3 border border-[#E8E4DC] p-2">
          <div className="text-[0.5625rem] uppercase tracking-[0.25em] text-[#5A5751] font-semibold mb-1.5">Old Testament</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 mb-3">{OLD_TESTAMENT.map((b) => <BookButton key={b.file} b={b} />)}</div>
          <div className="text-[0.5625rem] uppercase tracking-[0.25em] text-[#5A5751] font-semibold mb-1.5">New Testament</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">{NEW_TESTAMENT.map((b) => <BookButton key={b.file} b={b} />)}</div>
        </div>
      )}

      {/* Study by theme — the inductive markers across the whole Word. */}
      <ThemesIndex onOpenRef={goToRef} />

      {/* When each book was written — the timeline, for every reader. */}
      <BookTimeline
        open={timelineOpen}
        setOpen={setTimelineOpen}
        current={book}
        onPick={(bk) => { setTimelineOpen(false); setOpenVerse(null); openAt(bk, 1); }}
      />
      <HowTheBibleCame />

      {/* Current book + chapter nav. */}
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <h3 ref={chapterHead} className="text-xl text-[#1A1815] scroll-mt-24" style={{ ...serif, fontWeight: 600 }}>{book} {chapter}</h3>
        <div className="flex items-center gap-1.5">
          {/* Listen: hands the chapter to the app's reader, which carries every
              control and reads on chapter to chapter (DR-2027). */}
          <button type="button" disabled={loading || !chapterText} data-testid="bible-listen"
            onClick={() => requestRead(readOwner)}
            title="Listen to this chapter. The reader bar has pause, back, next and speed, and reads on into the next chapter."
            aria-label={`Listen to ${book} ${chapter}, and read on from here`}
            className="min-h-[44px] text-[0.625rem] uppercase tracking-wider px-3 py-1 border border-[#B85838] text-[#B85838] hover:bg-[#FAF8F4] disabled:opacity-40 focus:outline focus:outline-2 focus:outline-[#B85838]">
            ▶ Listen
          </button>
          <button type="button" disabled={chapter <= 1} onClick={() => openAt(book, chapter - 1)}
            className="text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#E8E4DC] text-[#5A5751] disabled:opacity-40 hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">‹ Prev</button>
          <span className="text-[0.6875rem] text-[#5A5751]" style={mono}>ch {chapter} / {chapters}</span>
          <button type="button" disabled={chapter >= chapters} onClick={() => openAt(book, chapter + 1)}
            className="text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#E8E4DC] text-[#5A5751] disabled:opacity-40 hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Next ›</button>
        </div>
      </div>
      <ProjectWord passage={`${book} ${chapter}${openVerse ? `:${openVerse}` : ''}`} />
      <BookWritten book={book} onShow={() => setTimelineOpen(true)} />

      {/* Chapter number grid. */}
      <div className="flex flex-wrap gap-1 mb-3">
        {Array.from({ length: chapters }, (_, i) => i + 1).map((c) => (
          <button key={c} type="button" onClick={() => openAt(book, c)} aria-current={c === chapter}
            className={`text-[0.625rem] w-7 h-7 border focus:outline focus:outline-2 focus:outline-[#B85838] ${c === chapter ? 'bg-[#5A6E3D] text-white border-[#5A6E3D]' : 'bg-white text-[#5A5751] border-[#E8E4DC] hover:text-[#1A1815] hover:border-[#1A1815]'}`} style={mono}>
            {c}
          </button>
        ))}
      </div>

      {/* Selection palette — color the highlighted word/phrase. */}
      {pendingSel && (
        <div className="sticky top-0 z-20 bg-white border border-[#B85838] p-2 mb-2 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[0.6875rem] text-[#5A5751] truncate" style={serif}>
              Color “{pendingSel.text.length > 34 ? `${pendingSel.text.slice(0, 34)}…` : pendingSel.text}” in {pendingSel.ref}
            </span>
            <button type="button" onClick={() => setPendingSel(null)}
              className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Cancel</button>
          </div>
          {/* Grouped like Logos: colored text · highlighter · emphasis. Each
              chip previews its own look on a sample so the pick is obvious. */}
          <div className="space-y-1.5">
            {HIGHLIGHT_GROUPS.map((g) => (
              <div key={g.kind} className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] w-[4.5rem] shrink-0" title={g.hint}>{g.label}</span>
                {g.styles.map((s) => (
                  <button key={s.key} type="button" onClick={() => applySpan(s.key)}
                    title={`${s.label} — ${s.meaning}`} aria-label={`Highlight selection: ${s.label} (${s.meaning})`}
                    className="inline-flex items-center justify-center min-w-[2rem] h-7 px-1.5 rounded border border-[#E8E4DC] bg-white hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">
                    <span aria-hidden="true" className="text-[0.8125rem] leading-none" style={{ ...cssForHighlight(s.key), ...serif }}>Aa</span>
                  </button>
                ))}
              </div>
            ))}
            <div className="flex items-center gap-1.5 pt-0.5">
              <span className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] w-[4.5rem] shrink-0">Erase</span>
              <button type="button" onClick={eraseSpan} aria-label="Clear highlight on the selection"
                className="inline-flex items-center justify-center min-w-[2rem] h-7 px-1.5 rounded border border-[#C9BFA8] text-[#5A5751] hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]" style={mono}>&times;</button>
            </div>
          </div>
        </div>
      )}

      {/* One-click "Highlighted Bible" — two color codes the reader learns over
          time: PATTERNS (by theme) and VOICES (red-letter, who is speaking). */}
      <div className="mb-2">
        <div className="inline-flex items-center gap-0 border border-[#5A6E3D]" role="group" aria-label="Highlighted Bible mode">
          {[
            { id: 'off', label: 'Plain' },
            { id: 'themes', label: 'Yahweh’s patterns' },
            { id: 'voices', label: 'The voices (red-letter)' },
          ].map((m) => (
            <button key={m.id} type="button" onClick={() => { setAutoMode(m.id); keepView(m.id); }} aria-pressed={autoMode === m.id}
              className={`text-[0.625rem] uppercase tracking-wider px-3 py-1.5 focus:outline focus:outline-2 focus:outline-[#B85838] ${autoMode === m.id ? 'bg-[#5A6E3D] text-white' : 'bg-white text-[#5A6E3D] hover:bg-[#FAF8F4]'}`}>
              {m.label}
            </button>
          ))}
        </div>
        {autoMode === 'themes' && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751]">In this chapter:</span>
            {chapterThemes.length === 0 ? (
              <span className="text-[0.6875rem] text-[#5A5751]" style={serif}>no theme words here — the pattern is the quiet.</span>
            ) : chapterThemes.map((k) => {
              const t = THEMES.find((x) => x.key === k);
              return (
                <span key={k} className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#E8E4DC]" title={t.definition}>
                  <span aria-hidden="true" className="inline-flex items-center justify-center px-1 text-[0.5625rem] font-semibold" style={markerChipCss(themeMarkerStyle(k))}>{t.abbr}</span>
                  <span className="text-[0.625rem] text-[#1A1815]" style={serif}>{t.label}</span>
                </span>
              );
            })}
          </div>
        )}
        {autoMode === 'voices' && (
          <div className="mt-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751]">Voices here:</span>
              {chapterVoices.length === 0 ? (
                <span className="text-[0.6875rem] text-[#5A5751]" style={serif}>no one speaks here in the Godhead’s own words — only the narration.</span>
              ) : chapterVoices.map((k) => {
                const vc = VOICES.find((x) => x.key === k);
                return (
                  <span key={k} className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#E8E4DC]" title={vc.meaning}>
                    <span aria-hidden="true" className="text-[0.6875rem] leading-none" style={cssForVoice(k)}>Aa</span>
                    <span className="text-[0.625rem] text-[#1A1815]" style={serif}>{vc.label}</span>
                  </span>
                );
              })}
            </div>
            <p className="text-[0.5625rem] text-[#5A5751] mt-1" style={serif}>Red-letter: Yahweh’s voices in red — the Father, the Son and the Holy Spirit, wherever the Word itself says He is speaking. The tempter reads cold. Only the spoken words are colored; the narration reads plain.</p>
            {/* Dramatized read — hear each speaker in their own voice. */}
            <div className="mt-1.5 flex items-center gap-2 flex-wrap">
              <button type="button" disabled={!cast.supported} data-testid="bible-voices-play"
                onClick={() => (cast.playing ? stopVoices() : playVoices())}
                className={`min-h-[44px] text-[0.625rem] uppercase tracking-wider px-3 py-1.5 border focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-40 ${cast.playing ? 'bg-[#B85838] text-white border-[#B85838]' : 'bg-white text-[#B85838] border-[#B85838] hover:bg-[#FAF8F4]'}`}>
                {cast.playing ? 'Stop the reading' : 'Play the voices — dramatized read'}
              </button>
              {!cast.supported && <span className="text-[0.5625rem] text-[#5A5751]" style={serif}>This device can’t read aloud.</span>}
            </div>
          </div>
        )}
      </div>

      {/* The Godhead together — the Trinity at work in this chapter. */}
      <GodheadTogether moments={godheadMoments} onOpenRef={goToRef} />

      {/* The voices reader's own controls, kept in reach while it reads (DR-2027). */}
      {cast.playing && (
        <div className="sticky z-20 bg-white border border-[#B85838] p-1.5 mb-2 shadow-sm flex items-center gap-1.5 flex-wrap" style={{ top: stickyTopInset() }} role="group" aria-label="Voices reading controls" data-testid="bible-voices-controls" data-read-skip>
          <button type="button" onClick={cast.back} aria-label="Back a verse. Tap again for the verse before."
            className="min-h-[44px] min-w-[44px] px-2 text-[0.6875rem] uppercase tracking-wider border border-[#1A1815] text-[#1A1815] bg-white hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]">↩ Back</button>
          <button type="button" onClick={cast.paused ? cast.resume : cast.pause} aria-label={cast.paused ? 'Resume the reading' : 'Pause the reading'} data-testid="bible-voices-pause"
            className="min-h-[44px] min-w-[44px] px-3 text-[0.6875rem] uppercase tracking-wider border border-[#1A1815] text-white bg-[#1A1815] hover:bg-[#5A6E3D] focus:outline focus:outline-2 focus:outline-[#B85838]">{cast.paused ? '▶ Resume' : '❚❚ Pause'}</button>
          <button type="button" onClick={cast.next} aria-label="Next verse"
            className="min-h-[44px] min-w-[44px] px-2 text-[0.6875rem] uppercase tracking-wider border border-[#1A1815] text-[#1A1815] bg-white hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]">Next ↪</button>
          <label className="flex items-center">
            <span className="sr-only">Reading speed</span>
            <select value={String(cast.rate)} onChange={(e) => cast.setRate(Number(e.target.value))} aria-label="Reading speed" data-testid="bible-voices-speed"
              className="min-h-[44px] border border-[#1A1815] bg-white text-[#1A1815] text-sm px-1 focus:outline focus:outline-2 focus:outline-[#B85838]">
              {(RATE_STEPS.some((x) => x.value === cast.rate) ? RATE_STEPS : [...RATE_STEPS, { value: cast.rate, label: `${cast.rate}×` }]).map((x) => <option key={x.value} value={String(x.value)}>{x.label}</option>)}
            </select>
          </label>
          <button type="button" onClick={stopVoices} aria-label="Stop the reading"
            className="min-h-[44px] px-3 text-[0.6875rem] uppercase tracking-wider border border-[#B85838] text-[#B85838] bg-white hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]">Stop</button>
          <span className="text-[0.6875rem] text-[#5A5751]" style={serif} aria-live="polite">{cast.at ? cast.at.ref : `${book} ${chapter}`}</span>
        </div>
      )}

      {/* The verses. */}
      {loading ? (
        <p className="text-sm text-[#5A5751]" style={serif}>Opening {book} {chapter}…</p>
      ) : verses.length === 0 ? (
        <p className="text-sm text-[#5A5751]" style={serif}>Could not load {book} {chapter}. Check your connection and try again.</p>
      ) : (
        <div className="space-y-1" ref={versesRoot} id={BIBLE_READ_ELEMENT_ID}>
          {verses.map(({ v, text }) => {
            const ref = `${book} ${chapter}:${v}`;
            const mark = getMark(marks, ref);
            const open = openVerse === v;
            // The auto color code for this view: theme words, or the verified
            // speaker (voices), UNDER the reader's own spans (which win on overlap).
            const autoSpans = autoMode === 'themes' ? scanThemeSpans(text)
              : autoMode === 'voices' ? voiceSpansFor(ref, text, edition) : [];
            const spans = autoSpans.length ? [...autoSpans, ...getSpans(marks, spanRef(ref))] : getSpans(marks, spanRef(ref));
            return (
              <React.Fragment key={v}>
                <div id={`v-${v}`} data-verse={v}
                  className={`flex items-start gap-2 py-0.5 ${focusVerse === v ? 'bg-[#F2F4EC]' : ''}`}>
                  {/* Tap the verse number for its study panel: Copy + the unions. */}
                  <button type="button" onClick={() => setOpenVerse(open ? null : v)} aria-expanded={open}
                    title={`${ref} — cross-references & copy`}
                    className="text-[0.625rem] text-[#5A6E3D] font-semibold mt-1 w-6 shrink-0 text-right hover:text-[#B85838] focus:outline focus:outline-2 focus:outline-[#B85838]" style={{ ...mono, ...numberCss(mark) }}>{v}</button>
                  <p className="text-sm text-[#1A1815] leading-relaxed flex-1" style={serif}
                    onMouseUp={(e) => onSelect(ref, e.currentTarget)} onTouchEnd={(e) => onSelect(ref, e.currentTarget)}>
                    {/* Auto spans (theme or voice) render UNDER the reader's own
                        spans — a personal highlight always wins on overlap. */}
                    <span style={cssForHighlight(mark)}>
                      {segmentsForVerse(text, spans).map((seg, i) => (
                        seg.style === 'none'
                          ? <React.Fragment key={i}>{seg.text}</React.Fragment>
                          : <span key={i} style={segCss(seg.style)}>{seg.text}</span>
                      ))}
                    </span>
                  </p>
                  <VerseHighlighter value={mark} onPick={(k) => pick(ref, k)} refLabel={ref} />
                </div>
                {open && <VerseUnions refStr={ref} text={text} onOpenRef={goToRef} editionShort={editionShort} />}
              </React.Fragment>
            );
          })}
          {/* Turn the chapter from the foot of the page (Darrell 2026-12-16: a next
              chapter button on the bottom, so the reader need not go back up). */}
          <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-[#E8E4DC]" data-testid="bible-foot-nav">
            <button type="button" disabled={chapter <= 1} onClick={() => turnFromFoot(-1)}
              aria-label="Previous chapter, from the foot of the page"
              className="min-h-[44px] px-3 text-[0.6875rem] uppercase tracking-wider border border-[#E8E4DC] text-[#5A5751] disabled:opacity-40 hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">‹ Prev chapter</button>
            <button type="button" disabled={chapter >= chapters} onClick={() => turnFromFoot(1)}
              aria-label="Next chapter, from the foot of the page"
              className="min-h-[44px] px-3 text-[0.6875rem] uppercase tracking-wider border border-[#5A6E3D] text-[#5A6E3D] disabled:opacity-40 hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Next chapter ›</button>
          </div>
        </div>
      )}
    </div>
  );
}
