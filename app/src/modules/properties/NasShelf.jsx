// =============================================================================
// FROM THE NAS -- every family picture of a home, looked through and picked
// (DR-1002, DR-1162, DR-2304)
// =============================================================================
// Darrell, 2026-10-13: "The nas has all pictures period!!!... why not just pull
// from there?" Two shelves: this door's chat archive (0284 names it) and the
// whole library by month. The bytes come down at listing size and are filed the
// way a phone picture is; the row carries its SOURCE so the database refuses a
// second copy (0285). An unreachable NAS says so, never "none".
//
// Darrell, 2026-12-24, over 1,571 pictures of 805 with 24 on the screen:
// "Can't find the front door view of 805... we have a nas full of images... why
// can't I get them?! This red button does not help or bring in the pictures or
// even let me see what is available?! Fix it!" (DR-2304). So:
//   * LOOKING COMES FIRST. Small pictures, 48 at a time, every page reachable,
//     a month and a word to narrow by when the server can.
//   * A tap opens the picture large right under where it was tapped, with the
//     choices beside it. Nothing scrolls the screen (DR-0131, DR-0274).
//   * FILING ALL is the last thing here, not the first, and it saves as it
//     reads: a slow page is asked for again, and what landed stays landed.
// =============================================================================
import React, { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import {
  nasRoad,
  fetchChannelPhotos,
  fetchChannelMonths,
  fetchLibrary,
  fetchListingPhoto,
  fetchLibraryPhoto,
  nasSource,
  nasLibrarySource,
  thisMonth,
} from '../../lib/nas-photos.js';

export const PAGE = 48;
const TRIES = 3;
export const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#2F5D50]';
const BTN = `min-h-[44px] px-3 text-[0.8125rem] border disabled:opacity-40 ${FOCUS}`;
export const PLAIN = `${BTN} border-[#E8E4DC] bg-white text-[#1A1815]`;
export const MAIN = `${BTN} border-[#2F5D50] bg-[#2F5D50] text-white`;
export const FIELD = 'block w-full border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 text-sm min-h-[44px]';

// Where a person was on a door's shelf, kept across the gallery's own
// refreshes (filing one picture reloads the door and can remount this card).
const MEMORY = new Map();

/** "December 2024" from "2024-12". */
export function monthSaid(m) {
  const [y, mo] = String(m || '')
    .split('-')
    .map(Number);
  if (!y || !mo) return '';
  return new Date(y, mo - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

/** Any page of a long set of pictures in one choice; nothing when one page holds them. */
export function PicturePager({ id, page, total, disabled = false, onPage }) {
  if (!(total > PAGE)) return null;
  const pages = Math.ceil(total / PAGE);
  return (
    <div className="flex items-end gap-2 my-2" data-testid={`nas-pager-${id}`}>
      <button type="button" className={PLAIN} disabled={page === 0 || disabled} onClick={() => onPage(page - 1)}>
        Back
      </button>
      <label className="flex-1 min-w-0 text-[0.75rem] text-[#5A5751]">
        Page
        <select className={FIELD} value={page} disabled={disabled} data-testid={`nas-page-${id}`} onChange={(e) => onPage(Number(e.target.value))}>
          {Array.from({ length: pages }, (_, i) => (
            <option key={i} value={i}>{`${i + 1} of ${pages}`}</option>
          ))}
        </select>
      </label>
      <button type="button" className={PLAIN} disabled={page >= pages - 1 || disabled} onClick={() => onPage(page + 1)}>
        More
      </button>
    </div>
  );
}

const FRONT_SAID = 'This is the front picture of this home now. It shows to the public while the home is advertised.';
const wait = (ms) =>
  new Promise((r) => {
    setTimeout(r, ms);
  });
const words = (kind) => String(kind || '').replace(/-/g, ' ');

export default function NasShelf({
  door,
  archive = '',
  nasFiled = null,
  recordKind = 'move-in-condition',
  // What a kept picture can be, and everything else it can do (DR-2311).
  kinds = null,
  choices = null,
  frontOrder = 10,
  onAdd,
  onDone,
  onFront = null,
  pauseMs = 1500,
}) {
  const doorId = door?.id;
  const [at, setAt] = useState(() => ({
    shelf: archive ? 'archive' : 'library',
    month: archive ? '' : thisMonth(),
    word: '',
    page: 0,
    ...(MEMORY.get(doorId) || {}),
  }));
  const go = (change) => {
    const next = { ...at, ...change };
    MEMORY.set(doorId, next);
    setAt(next);
    setOpen(null);
  };
  const { shelf, month, word, page } = at;
  const inArchive = shelf === 'archive';
  const [typed, setTyped] = useState(word);
  const [months, setMonths] = useState(null); // null: this server cannot say
  const [state, setState] = useState({ status: 'idle', photos: [], total: 0, ms: 0, road: '' });
  const [open, setOpen] = useState(null); // {under, index}: the tile tapped, the picture shown
  const [big, setBig] = useState({ key: '', src: '', why: '' });
  const [keepAs, setKeepAs] = useState(recordKind);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [ticked, setTicked] = useState(() => new Set());
  const [batch, setBatch] = useState(null);
  const [landed, setLanded] = useState({}); // filed in this sitting: {source: photo id}
  const stop = useRef(false);
  const turn = useRef(0);

  const readPage = useCallback(
    (offset, limit = PAGE) =>
      inArchive
        ? fetchChannelPhotos(archive, { limit, offset, ...(month ? { month } : {}), ...(word ? { word } : {}) })
        : fetchLibrary({ month, limit, offset }),
    [inArchive, archive, month, word]
  );

  const load = useCallback(async () => {
    turn.current += 1;
    const mine = turn.current;
    setState((s) => ({ ...s, status: 'loading' }));
    const t0 = Date.now();
    const r = await readPage(page * PAGE);
    if (mine !== turn.current) return; // a later choice already asked for something else
    const ms = Date.now() - t0;
    if (!r) {
      setState({ status: 'unreachable', photos: [], total: 0, ms, road: nasRoad() });
      return;
    }
    // Past the last page (a shelf that shrank, or a place remembered from before):
    // go to the last one there is, never an empty page under a count of 66.
    if (!(r.photos || []).length && r.total > 0 && page > 0) { go({ page: Math.max(0, Math.ceil(r.total / PAGE) - 1) }); return; }
    setState({ status: 'ready', photos: r.photos || [], total: r.total || 0, ms, road: nasRoad() });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- go() is used only when the page is not there
  }, [readPage, page]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    let live = true;
    if (!archive) return undefined;
    Promise.resolve(fetchChannelMonths(archive))
      .then((m) => {
        if (live) setMonths(m);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [archive]);

  const keyOf = (p) => (inArchive ? nasSource(archive, p.id) : nasLibrarySource(p.name || p.id));
  const filed = (p) => {
    const k = keyOf(p);
    return (k && (landed[k] || nasFiled?.[k])) || null;
  };
  const reasonText = (reason) => {
    if (reason === 'unreachable') return 'the NAS could not be reached by either road';
    if (reason === 'no-key') return 'no NAS key on this phone';
    if (/source/i.test(String(reason || ''))) return 'the database is still being updated for this; try again in a minute';
    return String(reason || 'unknown');
  };
  const fetchBig = (p) => (inArchive ? fetchListingPhoto(archive, p.id) : fetchLibraryPhoto(p.name || p.id));

  // One picture, filed: the bytes from the NAS, the row with its source. Every
  // button and the batch come through here, so there is one way a NAS picture
  // becomes a record. `quiet` keeps the refresh out of a batch (DR-0947).
  const fileOne = async (p, kind, { quiet = false, front = false } = {}) => {
    const key = keyOf(p);
    if (!key) return { ok: false, reason: 'this picture has no usable name' };
    const got = await fetchBig(p);
    if (!got.ok) return { ok: false, reason: reasonText(got.reason) };
    let thumb = p.thumb || '';
    if (!thumb && !inArchive) {
      const small = await fetchLibraryPhoto(p.name || p.id, { max: 480 });
      if (small.ok) thumb = small.image;
    }
    const res = await onAdd?.({
      instance_id: door?.instance_id,
      rental_ref: doorId,
      room_id: null,
      kind,
      caption: String(p.text || '').trim(),
      storage_path: got.image,
      thumb_path: thumb || got.image,
      taken_at: p.date ? `${p.date}T12:00:00Z` : null,
      source: key,
      ...(front ? { sort_order: frontOrder } : {}),
    });
    if (!res?.ok) return { ok: false, reason: reasonText(`${res?.reason || ''} ${res?.error || ''}`.trim()) };
    setLanded((l) => ({ ...l, [key]: res.photo?.id || true }));
    if (!quiet) onDone?.();
    return { ok: true };
  };
  const file = async (p, kind, opts = {}) => {
    setBusy(p.id);
    setNote('');
    const r = await fileOne(p, kind, opts);
    setBusy('');
    if (!r.ok) setNote(`Not filed: ${r.reason}.`);
    else if (opts.front) setNote(FRONT_SAID);
    else setNote(kind === 'listing' ? 'On the listing.' : `Kept as ${words(kind)}.`);
  };
  const makeFront = async (p) => {
    const id = filed(p);
    if (!id) {
      await file(p, 'listing', { front: true });
      return;
    }
    if (id === true || !onFront) {
      setNote('It is on this home already. Make it the front picture from the pictures below.');
      return;
    }
    setBusy(p.id);
    setNote('');
    const r = await onFront(id, frontOrder);
    setBusy('');
    setNote(r?.ok === false ? `Not saved: ${reasonText(r.reason)}.` : FRONT_SAID);
  };

  // Write one list, counting real writes (DR-0961). Returns nothing; `b` is the
  // running count shared by every page of a long run.
  const writeEach = async (list, kind, b) => {
    for (const p of list) {
      if (stop.current) return;
      const r = await fileOne(p, kind, { quiet: true });
      b.done += 1;
      if (r.ok) b.saved += 1;
      else b.failed += 1;
      setBatch({ ...b });
    }
  };
  const said = (b, kind) =>
    `${b.saved} of ${b.total} filed as ${kind === 'listing' ? 'listing pictures' : words(kind)}${b.failed ? `; ${b.failed} did not land` : ''}.`;
  const fileTicked = async (kind) => {
    const todo = state.photos.filter((p) => ticked.has(p.id) && !filed(p));
    if (!todo.length) {
      setNote('Nothing to file: every picture here is on this door already.');
      return;
    }
    stop.current = false;
    setNote('');
    const b = { done: 0, total: todo.length, saved: 0, failed: 0 };
    setBatch({ ...b });
    await writeEach(todo, kind, b);
    setBatch(null);
    setTicked(new Set());
    setNote(said(b, kind));
    onDone?.();
  };
  // EVERY PICTURE, SAVED AS IT IS READ. It used to read the whole archive before
  // saving anything, so one slow page out of thirty-three lost all of it, and it
  // stopped at 1,200. Each page is asked for up to three times; what landed
  // stays landed, and pressing again goes on from there.
  const fileAll = async (kind) => {
    stop.current = false;
    setNote('');
    const seen = new Set();
    const b = { done: 0, total: state.total, saved: 0, failed: 0 };
    setBatch({ ...b });
    let lost = false;
    let already = 0;
    for (let offset = 0; !stop.current; offset += PAGE) {
      let r = null;
      for (let t = 0; t < TRIES && !r && !stop.current; t += 1) {
        if (t) await wait(pauseMs * t);
        r = await readPage(offset);
      }
      if (!r) {
        lost = !stop.current;
        break;
      }
      const fresh = (r.photos || []).filter((p) => !seen.has(p.id));
      fresh.forEach((p) => seen.add(p.id));
      const todo = fresh.filter((p) => !filed(p));
      already += fresh.length - todo.length;
      b.total = Math.max((r.total || 0) - already, b.done + todo.length);
      await writeEach(todo, kind, b);
      if (!fresh.length || seen.size >= (r.total || 0)) break;
    }
    setBatch(null);
    setTicked(new Set());
    if (!b.done && lost) setNote('Not filed: the NAS could not be reached by either road.');
    else if (!b.done && !stop.current) setNote('Nothing to file: every picture here is on this door already.');
    else setNote(`${said(b, kind)}${lost ? ' The NAS stopped answering; press it again and it goes on from here.' : ''}${stop.current ? ' Stopped.' : ''}`);
    onDone?.();
  };

  const tick = (id) =>
    setTicked((t) => {
      const n = new Set(t);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const nTicked = state.photos.filter((p) => ticked.has(p.id) && !filed(p)).length;
  const shown = open ? state.photos[open.index] : null;
  const shownKey = shown ? keyOf(shown) || shown.id : '';
  useEffect(() => {
    if (!shown) return undefined;
    let live = true;
    setBig({ key: shownKey, src: '', why: '' });
    fetchBig(shown).then((g) => {
      if (live) setBig({ key: shownKey, src: g.ok ? g.image : '', why: g.ok ? '' : reasonText(g.reason) });
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one read per picture opened
  }, [shownKey]);

  const from = page * PAGE + 1;
  // SENT, BUT NOT FOUND (DR-2304): a phone that renames a picture as it is sent
  // leaves nothing to look it up by. They are one line, not a wall of file names.
  const missing = state.photos.filter((p) => !p.thumb).length;
  const [showMissing, setShowMissing] = useState(false);
  const pager = (where) => <PicturePager id={where} page={page} total={state.total} disabled={!!batch} onPage={(n) => go({ page: n })} />;

  const bigPanel = shown && (
    <li className="col-span-full border-2 border-[#2F5D50] bg-white p-2" data-testid="nas-big" aria-live="polite">
      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          type="button"
          className={PLAIN}
          disabled={open.index === 0}
          data-testid="nas-big-prev"
          onClick={() => setOpen({ ...open, index: open.index - 1 })}
        >
          Previous
        </button>
        <span className="text-[0.75rem] text-[#5A5751] text-center">
          {from + open.index} of {state.total}
          {shown.date ? ` · ${shown.date}` : ''}
        </span>
        <button
          type="button"
          className={PLAIN}
          disabled={open.index >= state.photos.length - 1}
          data-testid="nas-big-next"
          onClick={() => setOpen({ ...open, index: open.index + 1 })}
        >
          Next
        </button>
      </div>
      {/* One height for every picture, so Previous and Next never move the page. */}
      <div className="h-[60vh] max-h-[30rem] bg-white flex items-center justify-center overflow-hidden">
        {(big.key === shownKey && big.src) || shown.thumb ? (
          <img
            src={(big.key === shownKey && big.src) || shown.thumb}
            alt={shown.text || `Picture sent ${shown.date || 'with no date'}`}
            className="w-full h-full object-contain"
          />
        ) : (
          <span className="text-sm text-[#5A5751] px-3 text-center">{big.why ? '' : 'Opening the picture…'}</span>
        )}
      </div>
      {big.key === shownKey && big.why && <p className="text-sm text-[#8C2F2F] mt-1">The large picture did not open: {big.why}.</p>}
      {shown.text && <p className="text-sm text-[#1A1815] mt-1 break-words">{shown.text}</p>}
      <div className="grid gap-2 mt-2 sm:grid-cols-2">
        <button type="button" className={MAIN} disabled={!!busy || !!batch} data-testid={`nas-front-${shown.id}`} onClick={() => makeFront(shown)}>
          {busy === shown.id ? 'Saving…' : 'Make this the front picture'}
        </button>
        {filed(shown) ? (
          <p className="text-sm text-[#2F5D50] self-center" data-testid={`nas-tile-${shown.id}-filed`}>
            On this door already.
          </p>
        ) : (
          <>
            <button type="button" className={PLAIN} disabled={!!busy || !!batch} data-testid={`nas-use-${shown.id}`} onClick={() => file(shown, 'listing')}>
              Use on the listing
            </button>
            <button type="button" className={PLAIN} disabled={!!busy || !!batch} data-testid={`nas-keep-${shown.id}`} onClick={() => file(shown, kinds ? keepAs : recordKind)}>
              Keep as a record ({words(kinds ? keepAs : recordKind)})
            </button>
            {kinds && (
              <label className="text-[0.75rem] text-[#5A5751]">
                A record of what
                <select className={FIELD} value={keepAs} data-testid="nas-keep-as" onChange={(e) => setKeepAs(e.target.value)}>
                  {kinds.map((k) => (
                    <option key={k} value={k}>
                      {words(k)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </>
        )}
        <button type="button" className={PLAIN} data-testid="nas-big-close" onClick={() => setOpen(null)}>
          Close
        </button>
      </div>
      {choices &&
        choices({ key: shownKey, caption: shown.text || '' }, async () => {
          if (big.key === shownKey && big.src) return big.src;
          const g = await fetchBig(shown);
          return g.ok ? g.image : '';
        })}
      {note && (
        <p className="text-sm mt-2 text-[#1A1815]" data-testid="nas-big-note">
          {note}
        </p>
      )}
    </li>
  );

  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3">
      <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">From the NAS</h3>
      <p className="text-[0.8125rem] text-[#5A5751] mb-2">Tap a picture to see it large, then choose what it is for.</p>
      <div className="grid grid-cols-2 gap-2 mb-2" data-testid="nas-shelf">
        <label className="text-[0.75rem] text-[#5A5751] min-w-0">
          Pictures from
          <select
            className={FIELD}
            value={shelf}
            disabled={!!batch}
            data-testid="nas-shelf-pick"
            onChange={(e) => go({ shelf: e.target.value, month: e.target.value === 'archive' ? '' : thisMonth(), word: '', page: 0 })}
          >
            {archive && <option value="archive">This home ({archive})</option>}
            <option value="library">The whole library</option>
          </select>
        </label>
        {!inArchive && (
          <label className="text-[0.75rem] text-[#5A5751] min-w-0">
            Month
            <input
              type="month"
              className={FIELD}
              value={month}
              disabled={!!batch}
              data-testid="nas-month"
              onChange={(e) => go({ month: e.target.value, page: 0 })}
            />
          </label>
        )}
        {inArchive && months && (
          <label className="text-[0.75rem] text-[#5A5751] min-w-0">
            Month
            <select className={FIELD} value={month} disabled={!!batch} data-testid="nas-archive-month" onChange={(e) => go({ month: e.target.value, page: 0 })}>
              <option value="">Every month</option>
              {months.map((m) => (
                <option key={m.month} value={m.month}>{`${monthSaid(m.month)} (${m.count})`}</option>
              ))}
            </select>
          </label>
        )}
        {inArchive && months && (
          <form
            className="col-span-2 flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              go({
                word: typed
                  .replace(/[^A-Za-z0-9 ]/g, ' ')
                  .trim()
                  .slice(0, 40),
                page: 0,
              });
            }}
          >
            <label className="flex-1 min-w-0 text-[0.75rem] text-[#5A5751]">
              A word written with the picture
              <input
                type="search"
                className={FIELD}
                value={typed}
                disabled={!!batch}
                placeholder="front, porch, roof"
                data-testid="nas-word"
                onChange={(e) => setTyped(e.target.value)}
              />
            </label>
            <button type="submit" className={PLAIN} disabled={!!batch}>
              Find
            </button>
          </form>
        )}
      </div>
      {state.status === 'loading' && <p className="text-sm text-[#5A5751]">Reading the NAS&hellip;</p>}
      {state.status === 'unreachable' && (
        <div data-testid="nas-shelf-unreachable">
          <p className="text-sm text-[#8C2F2F]">
            The NAS could not be reached by either road just now &mdash; this is not the same as there being no pictures.
          </p>
          <button type="button" className={`${PLAIN} mt-2`} onClick={load}>
            Try again
          </button>
        </div>
      )}
      {(state.status === 'ready' || (state.status === 'loading' && state.photos.length > 0)) && (
        <>
          <p className="text-[0.75rem] text-[#5A5751]" data-testid="nas-shelf-timing">
            {state.total > PAGE
              ? `${from} to ${from + state.photos.length - 1} of ${state.total} pictures`
              : `${state.total} picture${state.total === 1 ? '' : 's'}`}{' '}
            &middot; read in {(state.ms / 1000).toFixed(1)} s over the {state.road} road
          </p>
          {state.photos.length === 0 && (
            <p className="text-sm text-[#5A5751]">
              Nothing here{word ? ` with the word “${word}”` : ''}
              {month ? ` for ${monthSaid(month)}` : ''}.
            </p>
          )}
          {pager('top')}
          {inArchive && missing > 0 && (
            <p className="text-[0.8125rem] text-[#5A5751] my-2" data-testid="nas-missing">
              {missing === state.photos.length ? 'None' : missing} of the {state.photos.length} on this page {missing === state.photos.length ? 'can be shown yet' : 'cannot be shown yet'}: the phone renamed them when they were sent, and the NAS has not found the picture by its new name.{' '}
              <button type="button" className={`underline min-h-[44px] ${FOCUS}`} onClick={() => setShowMissing(!showMissing)}>{showMissing ? 'Hide their names' : 'Show their names'}</button>
            </p>
          )}
          <ul className="grid grid-cols-3 sm:grid-cols-6 gap-1 grid-flow-row-dense" style={{ overflowAnchor: 'none' }}>
            {state.photos.map((p, i) => (!p.thumb && inArchive && !showMissing ? null : (
              <Fragment key={p.id}>
                <li className={`relative border ${open?.index === i ? 'border-2 border-[#2F5D50]' : 'border-[#E8E4DC]'}`} data-testid={`nas-tile-${p.id}`}>
                  <button
                    type="button"
                    className={`block w-full ${FOCUS}`}
                    aria-label={`See ${p.text || `the picture sent ${p.date || p.name || p.id}`} large`}
                    aria-expanded={open?.index === i}
                    data-testid={`nas-open-${p.id}`}
                    onClick={() => {
                      setNote('');
                      setOpen(open?.under === i && open.index === i ? null : { under: i, index: i });
                    }}
                  >
                    {p.thumb ? (
                      <img src={p.thumb} alt="" className="w-full aspect-square object-cover" loading="lazy" />
                    ) : (
                      <span className="w-full aspect-square bg-white text-[0.6875rem] text-[#5A5751] flex items-center justify-center p-1 text-center break-all">
                        {p.name || p.id}
                      </span>
                    )}
                    <span className="block text-[0.6875rem] text-[#5A5751] py-1">{p.date || 'No date'}</span>
                  </button>
                  {filed(p) ? (
                    <span className="absolute top-0 left-0 bg-[#2F5D50] text-white text-[0.625rem] px-1.5 py-0.5" data-testid={`nas-tile-${p.id}-here`}>
                      On this home
                    </span>
                  ) : (
                    <label className="absolute top-0 left-0 w-9 h-9 flex items-center justify-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-5 h-5"
                        checked={ticked.has(p.id)}
                        onChange={() => tick(p.id)}
                        disabled={!!batch}
                        aria-label={`Tick ${p.text || p.name || p.id} to file it`}
                        data-testid={`nas-tick-${p.id}`}
                      />
                    </label>
                  )}
                </li>
                {open?.under === i && bigPanel}
              </Fragment>
            )))}
          </ul>
          {pager('bottom')}
          {nTicked > 0 && !batch && (
            <div className="grid gap-2 mt-2 sm:grid-cols-2" data-testid="nas-batch">
              <button
                type="button"
                className={PLAIN}
                data-testid="nas-use-ticked"
                onClick={() => fileTicked('listing')}
              >{`Use ${nTicked} ticked on the listing`}</button>
              <button
                type="button"
                className={PLAIN}
                data-testid="nas-file-ticked"
                onClick={() => fileTicked(recordKind)}
              >{`Keep ${nTicked} ticked as records`}</button>
            </div>
          )}
          {batch && (
            <div className="mt-2" data-testid="nas-batch-progress">
              <div
                className="h-2 w-full bg-[#E8E4DC]"
                role="progressbar"
                aria-valuenow={batch.done}
                aria-valuemin={0}
                aria-valuemax={batch.total}
                aria-label="Filing the pictures to this door"
              >
                <div className="h-2 bg-[#2F5D50]" style={{ width: `${Math.round((batch.done / Math.max(batch.total, 1)) * 100)}%` }} />
              </div>
              <p className="text-[0.8125rem] text-[#5A5751] my-1">{`Filing ${batch.done} of ${batch.total}. Stay on this screen.${batch.failed ? ` ${batch.failed} did not land.` : ''}`}</p>
              <button
                type="button"
                className={PLAIN}
                onClick={() => {
                  stop.current = true;
                }}
              >
                Stop
              </button>
            </div>
          )}
          {inArchive && !batch && state.photos.length > 0 && (
            <details className="mt-3 text-[0.8125rem] text-[#5A5751]">
              <summary className={`cursor-pointer min-h-[44px] flex items-center ${FOCUS}`}>Put every one of these on this home</summary>
              <p className="my-2">
                You do not need this to look at or use a picture. It copies all {state.total} onto this home&rsquo;s record so your workers can see them, and it
                takes a while.
              </p>
              <button
                type="button"
                className={PLAIN}
                data-testid="nas-file-all"
                onClick={() => fileAll(recordKind)}
              >{`Copy all ${state.total} as records`}</button>
            </details>
          )}
        </>
      )}
      {note && !shown && (
        <p className="text-sm mt-2 text-[#1A1815]" data-testid="nas-shelf-note" aria-live="polite">
          {note}
        </p>
      )}
    </section>
  );
}
