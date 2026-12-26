// =============================================================================
// LessonsInOrder — the lessons themselves, first on the page, in order (DR-1661)
// =============================================================================
// Darrell 2026-11-26, on the Learn home: "Fix it!!!!!! Where is the
// lessons!!!!!!!!!!!!!!!!" The banner and the hero filled the phone; no lesson
// was on screen without scrolling. And 2026-11-25: "Show lessons in
// chronological order as the default however let them be sorted in all
// options... I want to read these in order especially the living lessons."
//
// So the first thing under the search box is the list: a course (Living
// Lessons first when it is mounted), an order (In order by default), and the
// lessons as compact rows, lesson 1 on top. Every lesson of the course is
// reachable from here; a row opens the same cover a card opens.
// =============================================================================
import React, { useMemo, useState } from 'react';
import { presentLesson } from '../../lib/learn-presentation/presentation.js';
import { LessonStanding, ReadMarkContext } from '../LessonProgressBar.jsx';
import { READING_VERSIONS } from '../../lib/learn-organize.js';
import { divisionOf } from '../../lib/lesson-sections.js';
import { courseOrders, sortLessons, offeredOrder, rememberedLessonOrder, rememberLessonOrder, defaultLessonOrder } from '../../lib/lesson-order.js';
import { listPlaces } from '../../lib/learn-resume.js';
import LikeButton from '../LikeButton.jsx';
import { useLikes, lessonLikeId } from '../../lib/likes.js';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
export const FIRST_ROWS = 5;
export const MORE_ROWS = 20;
// THE ONE SORTER (DR-1775): the orders, their labels and the sorting all come from lib/lesson-order.js,
// the sequence the classic course page has used since DR-0626. Nothing is sorted here.
/** When the reader last opened each lesson on this device (lesson id -> time). */
export function openedTimes() {
  const out = new Map();
  for (const p of listPlaces()) if (p && p.lessonId && !out.has(p.lessonId)) out.set(p.lessonId, p.at || 0);
  return out;
}
/** The orders a course can honestly offer, the one way every list computes them. Pure apart from the device's places. */
export function ordersForCourse(course, opened = openedTimes()) {
  const schedule = (course && course.schedule) || [];
  return courseOrders(schedule, { opened: schedule.some((l) => l && opened.has(l.id)), courseKey: keyOf(course) });
}
/** The kept pick if this course offers it, else the course's first order. */
export function keptOrder(course, picked) {
  return offeredOrder(ordersForCourse(course), picked);
}

const keyOf = (c) => (c && (c.key || (c.meta && c.meta.key))) || '';
const titleOf = (c) => (c && c.meta && c.meta.title) || keyOf(c);

/** The course's lessons in the chosen order, numbered by their place in the course. */
export function orderedLessons(course, index, { order = 'number', preview = false, opened = null } = {}) {
  const rows = ((course && course.schedule) || [])
    .filter((l) => l && l.id)
    .map((l, i) => ({ lesson: l, course, n: i + 1, p: presentLesson(l, course, index, { preview }) }))
    .filter((x) => x.p);
  const times = order === 'opened' ? opened || openedTimes() : null;
  return sortLessons(rows, order, {
    lessonOf: (x) => x.lesson,
    titleOf: (x) => x.lesson.title || x.p.displayTitle,
    openedAt: (id) => (times ? times.get(id) || 0 : 0),
    courseKey: keyOf(course),
  });
}

const NO_DONE = new Set();

// A choice the reader made stays made on this device (a convenience only; the
// page renders the same without storage).
export function remembered(key, fallback, allowed) {
  try {
    const v = window.localStorage.getItem(`ls-view:${key}`);
    return allowed.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}
// THE LAST CHOICES ARE KEPT (Darrell 2026-12-01: "Needs to keep our last choices... make sense?"). The
// order is kept per course in the store the classic page already uses (DR-0626, rememberedLessonOrder),
// so a course opens in the order last picked for it, on every list that shows it.
export function remember(key, value) {
  try {
    window.localStorage.setItem(`ls-view:${key}`, value);
  } catch {
    /* no storage */
  }
}
export const LESSON_SHOWS = Object.freeze([
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Not read' },
  { key: 'read', label: 'Read' },
]);
// Pictures first (Darrell 2026-11-26: "by default it should be condensed... we should see images and
// titles... and the full images with options for pictures or list"); List is the compact rows.
export const VIEWS = Object.freeze([
  { key: 'pictures', label: 'Pictures' },
  { key: 'list', label: 'List' },
]);

export const READ_AS = Object.freeze([{ key: 'ask', label: 'Ask me' }, ...READING_VERSIONS.map((b) => ({ key: b.id, label: b.label }))]);
const versionLabel = (v) => (READING_VERSIONS.find((b) => b.id === v) || { label: v }).label;
export const hasVersion = (x, v) => !!(x && x.p && Array.isArray(x.p.versions) && x.p.versions.includes(v));

/** A row of pressed/unpressed buttons: one tap, the choice is visible. */
export function Toggle({ label, options, value, onChange, testid }) {
  return (
    <div className="ls-toggle" role="group" aria-label={label} data-testid={testid}>
      <span className="ls-toggle-label">{label}</span>
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} className={`ls-toggle-btn ${RING}`} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** The smallest thumbnail: the lesson's approved cover, or its number on a panel. Never blank. */
export function MiniThumb({ image, label }) {
  return (
    <span className="ls-mini-thumb" aria-hidden="true">
      {image && image.src ? <img src={image.src} alt="" loading="lazy" decoding="async" /> : <span className="ls-mini-code">{label}</span>}
    </span>
  );
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "July 2026" from a lesson's recorded day ('YYYY-MM-DD'), or ''. Pure. */
export function monthOf(lesson) {
  const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(String((lesson && lesson.added) || ''));
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : '';
}

/**
 * props: courses, index, preview, onOpen(x), done (Set of read lesson ids),
 * fixedCourse (a course key: the course page -- no course picker, every row shown).
 */
export default function LessonsInOrder({
  courses,
  index,
  preview = false,
  onOpen,
  done = NO_DONE,
  fixedCourse = null,
  markFor = null,
  onVersion = null,
  order: orderProp = null,
  listTestId = null,
  foldable = false, // the Learn home: the list folds under its heading, closed, so the pictures lead
  renderPictures = null, // (rows, { grid }) => the full-image cards; without it the list is the only look
  onlyIds = null, // a Set: show only these lessons (a part of the course chosen above)
  here = null, // { id, words }: the lesson the reader goes on with (DR-2406)
  onListen = null, // (x) => play the lesson aloud (the classic ▶ Play)
}) {
  // One row per course key: a catalog that mounts a course twice must not list it twice (or repeat a React key).
  const list = useMemo(() => {
    const seen = new Set();
    return (Array.isArray(courses) ? courses : []).filter((c) => keyOf(c) && (c.schedule || []).length && !seen.has(keyOf(c)) && seen.add(keyOf(c)));
  }, [courses]);
  const first = useMemo(
    () => (list.find((c) => keyOf(c) === 'living-lessons') || list[0] ? keyOf(list.find((c) => keyOf(c) === 'living-lessons') || list[0]) : ''),
    [list]
  );
  const [picked, setPickedState] = useState(() => {
    try {
      return window.localStorage.getItem('ls-view:lesson-course') || '';
    } catch {
      return '';
    }
  });
  const setPicked = (v) => {
    setPickedState(v);
    remember('lesson-course', v);
  };
  const [orderPicks, setOrderPicks] = useState({});
  const [shown, setShown] = useState(fixedCourse ? Infinity : FIRST_ROWS);
  // A kept course that is no longer in the list falls back to the first one.
  const courseKey = fixedCourse || (list.some((c) => keyOf(c) === picked) ? picked : '') || first;
  const course = list.find((c) => keyOf(c) === courseKey) || null;
  // A parent that owns the order (the course page's own picker) hides this one: one control, never two.
  const order = orderProp || keptOrder(course, orderPicks[courseKey] || rememberedLessonOrder(courseKey) || defaultLessonOrder(courseKey));
  const setOrder = (v) => {
    setOrderPicks((m) => ({ ...m, [courseKey]: v }));
    rememberLessonOrder(courseKey, v);
  };
  const [show, setShowState] = useState(() =>
    remembered(
      'lesson-show',
      'all',
      LESSON_SHOWS.map((o) => o.key)
    )
  );
  const [view, setViewState] = useState(() =>
    remembered(
      // 'lesson-view-2' (DR-1686): Darrell 2026-11-26, his phone in List: "We have pictures. Why are
      // we showing words all the time?" Every device opens in Pictures again; List stays one tap away.
      'lesson-view-2',
      'pictures',
      VIEWS.map((o) => o.key)
    )
  );
  // WHO IS READING, CHOSEN ONCE FOR THE WHOLE LIST (Darrell 2026-11-30, on the list view: "the level
  // text is way bigger than the other text and can we choose the version in a way that makes this look
  // more streamlined"). Five age buttons sat under EVERY row. Now one choice sits with the list's other
  // choices, is kept on this device, and a row opens straight in that version. "Ask me" (the default)
  // opens the lesson's cover, where every version it has is offered, so nothing is taken away.
  const [readAs, setReadAsState] = useState(() =>
    remembered(
      'lesson-read-as',
      'ask',
      READ_AS.map((o) => o.key)
    )
  );
  const setReadAs = (v) => {
    setReadAsState(v);
    remember('lesson-read-as', v);
  };
  const openRow = (x) => (onVersion && readAs !== 'ask' && hasVersion(x, readAs) ? onVersion(x, readAs) : onOpen(x));
  const setShow = (v) => {
    setShowState(v);
    remember('lesson-show', v);
  };
  const setView = (v) => {
    setViewState(v);
    remember('lesson-view-2', v);
  };
  const liked = useLikes('lesson'); // Most liked re-sorts as likes come in (DR-2379)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ordered = useMemo(() => orderedLessons(course, index, { order, preview }), [course, index, order, preview, liked]);
  const rows = useMemo(() => {
    const inPart = onlyIds ? ordered.filter((x) => onlyIds.has(x.lesson.id)) : ordered;
    return show === 'read' ? inPart.filter((x) => done.has(x.lesson.id)) : show === 'unread' ? inPart.filter((x) => !done.has(x.lesson.id)) : inPart;
  }, [ordered, show, done, onlyIds]);
  // FOLD A MONTH (or a division), as the classic list does: tap its heading; Fold all folds every one.
  const [folded, setFolded] = useState(() => new Set());
  const groupOf = (x) => (order === 'divisions' ? divisionOf(x.lesson).label : order === 'number' || order === 'course' || order === 'newest' ? monthOf(x.lesson) : '');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const groups = useMemo(() => [...new Set(rows.map(groupOf).filter(Boolean))], [rows, order]);
  const toggleFold = (g) =>
    setFolded((f) => {
      const n = new Set(f);
      if (n.has(g)) n.delete(g);
      else n.add(g);
      return n;
    });
  const readHere = useMemo(() => ordered.filter((x) => done.has(x.lesson.id)).length, [ordered, done]);
  if (!course) return null;
  // THE SORTER IS ALWAYS ON TOP (DR-1775 with DR-1746; Darrell 2026-12-01: "The sorter is still at the bottom of the
  // pages?!... At times!... Why would it ever?! Fix that!"). DR-1686 had Pictures lead and the pickers
  // follow every picture; a 58-lesson course put the sorter at the very bottom. Now the pickers sit above
  // the lessons in both looks; Pictures still opens first and stays one row under the picks.
  const picturesFirst = !!renderPictures && view === 'pictures';
  const controls = (
    <>
      <div className="ls-inorder-picks">
        {!fixedCourse && (
          <label>
            <span className="sr-only">Course</span>
            <select
              className={RING}
              value={courseKey}
              onChange={(e) => {
                setPicked(e.target.value);
                setShown(FIRST_ROWS);
              }}
              data-testid="inorder-course"
            >
              {list.map((c) => (
                <option key={keyOf(c)} value={keyOf(c)}>
                  {titleOf(c)}
                </option>
              ))}
            </select>
          </label>
        )}
        {!orderProp && (
          <label>
            <span className="sr-only">Order</span>
            <select
              className={RING}
              value={order}
              onChange={(e) => {
                setOrder(e.target.value);
                setShown(FIRST_ROWS);
              }}
              data-testid="inorder-order"
            >
              {ordersForCourse(course).map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="ls-controls">
        <Toggle label="Show" options={LESSON_SHOWS} value={show} onChange={setShow} testid="inorder-show" />
        {renderPictures && <Toggle label="View" options={VIEWS} value={view} onChange={setView} testid="inorder-view" />}
        {onVersion && !picturesFirst && <Toggle label="Who is reading" options={READ_AS} value={readAs} onChange={setReadAs} testid="inorder-read-as" />}
      </div>
      {!picturesFirst && groups.length > 1 && (
        <button
          type="button"
          className={`ls-btn ls-btn--outline ls-fold-all ${RING}`}
          onClick={() => setFolded(folded.size === groups.length ? new Set() : new Set(groups))}
          data-testid="inorder-fold-all"
        >
          {folded.size === groups.length ? `Unfold all ${groups.length}` : `Fold all ${groups.length}`}
        </button>
      )}
    </>
  );
  const headKids = (
    <>
      <h2 id="ls-inorder-h">{fixedCourse ? titleOf(course) : 'Lessons'}</h2>
      <span className="ls-note">
        {ordered.length} lessons{readHere ? ` · ${readHere} read` : ''}
      </span>
    </>
  );
  const body = (
    <>
      {/* THE CONTROLS DO NOT MOVE (DR-1746). Darrell 2026-12-01: "The top of the
          sorter keeps going opening the pictures tab above the menu sorter and
          below for the list which is awkward... It's confusing!!!" They were
          rendered BELOW the grid in Pictures and ABOVE the list in List, so the
          very control you press to switch jumped from one side of the content to
          the other under your finger, and in Pictures the strip ended the page
          with nothing beneath it. One place, both views: above what they
          control. (DR-1686's "pictures first" still holds -- the fold summary and
          this strip are two short rows, and the pictures are what follows.) */}
      {controls}
      {!rows.length && (
        <p className="ls-empty" role="status" data-testid="inorder-none">
          {show === 'read' ? 'No lesson of this course is on your record yet.' : 'Every lesson of this course is read.'} Choose Show: All to see every lesson.
        </p>
      )}
      {renderPictures && view === 'pictures' ? (
        <div className="ls-inorder-pictures" data-testid="inorder-pictures">
          {renderPictures(rows.slice(0, shown), { grid: shown > FIRST_ROWS })}
        </div>
      ) : (
        <ol className="ls-inorder-list ls-inorder-list--list" data-testid={listTestId || undefined}>
          {rows.slice(0, shown).map((x, i, arr) => (
            <React.Fragment key={x.lesson.id}>
              {groupOf(x) && groupOf(x) !== (arr[i - 1] ? groupOf(arr[i - 1]) : '') && (
                <li className="ls-month">
                  <button
                    type="button"
                    className={`ls-month-btn ${RING}`}
                    aria-expanded={!folded.has(groupOf(x))}
                    onClick={() => toggleFold(groupOf(x))}
                    data-testid="inorder-group"
                  >
                    {folded.has(groupOf(x)) ? '▸' : '▾'} {groupOf(x)} · {arr.filter((y) => groupOf(y) === groupOf(x)).length}
                  </button>
                </li>
              )}
              {!folded.has(groupOf(x)) && (
                <li className={onListen ? 'ls-inorder-li--play' : 'ls-inorder-li--rx'}>
                  <button type="button" className={`ls-inorder-row ${RING}`} onClick={() => openRow(x)} data-testid={`inorder-${x.lesson.id}`}>
                    <MiniThumb image={x.p.image || x.p.standIn} label={x.n} />
                    <span className="ls-inorder-n">{x.n}</span>
                    <span className="ls-inorder-t">
                      {x.lesson.title || x.p.displayTitle}
                      <LessonStanding lesson={x.lesson} courseKey={x.p.courseKey || courseKey} here={here && here.id === x.lesson.id ? here.words : ''} always={!!fixedCourse} duration={x.p.duration} />
                    </span>
                    {readAs !== 'ask' && !hasVersion(x, readAs) && <span className="ls-inorder-noversion">no {versionLabel(readAs)} version yet</span>}
                    <span className="ls-inorder-go" aria-hidden="true">
                      ▶
                    </span>
                  </button>
                  {onListen && (
                    <button
                      type="button"
                      className={`ls-age-chip ls-play-chip ${RING}`}
                      onClick={() => onListen(x)}
                      aria-label={`Play ${x.lesson.title || x.p.displayTitle} aloud`}
                      data-testid={`inorder-play-${x.lesson.id}`}
                    >
                      ▶ Play
                    </button>
                  )}
                  <LikeButton id={lessonLikeId(x.p.courseKey || courseKey, x.lesson.id)} what={x.lesson.title || x.p.displayTitle} look="row" />
                </li>
              )}
            </React.Fragment>
          ))}
        </ol>
      )}
      {shown < rows.length && (
        <div className="ls-inorder-more">
          <button type="button" className={`ls-btn ls-btn--outline ${RING}`} onClick={() => setShown((n) => n + MORE_ROWS)} data-testid="inorder-more">
            Show {Math.min(MORE_ROWS, rows.length - shown)} more
          </button>
          <button type="button" className={`ls-btn ls-btn--outline ${RING}`} onClick={() => setShown(rows.length)} data-testid="inorder-all">
            Show all {rows.length}
          </button>
        </div>
      )}
    </>
  );
  const mark = markFor || ((l) => (done.has(l.id) ? '✓ READ' : ''));
  return (
    <ReadMarkContext.Provider value={mark}>
    <section className="ls-inorder" aria-labelledby="ls-inorder-h" data-testid="lessons-in-order">
      {foldable ? (
        // THE PICTURES COME FIRST (Darrell 2026-11-26, on the Learn home: "start with the images... should
        // be maybe a drop down defaulting closed... so the images below are showing initially"). The whole
        // list, its picks and its toggles, one tap away under its own heading.
        <details className="ls-inorder-fold" data-testid="lessons-in-order-fold">
          <summary className={`ls-inorder-head ls-inorder-summary ${RING}`} data-testid="lessons-in-order-toggle">
            {headKids}
          </summary>
          {body}
        </details>
      ) : (
        <>
          <header className="ls-inorder-head">{headKids}</header>
          {body}
        </>
      )}
    </section>
    </ReadMarkContext.Provider>
  );
}
