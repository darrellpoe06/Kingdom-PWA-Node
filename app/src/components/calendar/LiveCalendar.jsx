// =============================================================================
// LiveCalendar — one calendar, drawn from what is on record (DR-2618)
// =============================================================================
// The same page in every app. What it shows is what the database lets this person read (0483), and nothing is typed twice: services,
// serving times, the bus, bills, work orders and projects are put here by the lists that keep them.
// =============================================================================
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as cloud from '../../lib/live-calendar-sync.js';
import {
  APPS,
  GROUPS,
  SCALES,
  addDays,
  appFor,
  appOfPlace,
  choose,
  clashes,
  happening,
  monthGrid,
  nextWeekday,
  partsOf,
  phoneEvents,
  rangeOf,
  rangeWords,
  stepDay,
} from '../../lib/live-calendar.js';
import { flyersToSend } from '../../lib/church-word.js';
import { ministryName } from '../../lib/church-ministries.js';
import { longDate } from '../../lib/church-calendar.js';
import { isFlyer, readFlyerCode } from '../../lib/flyer-link.js';
import { churchClock, churchDateKey } from '../../lib/home-week.js';
import { KEPT_CHANGED, asOf } from '../../lib/kept.js';
import { watchHeld } from '../../lib/held.js';
import { BTN, FIELD, MAIN, ON } from '../wall/wall-look.js';
import CalendarForm from './CalendarForm.jsx';
import CalendarRecord from './CalendarRecord.jsx';
import CalendarThing from './CalendarThing.jsx';
import SendToEverybody from './SendToEverybody.jsx';
import ComesAround from './ComesAround.jsx';
import WaitingForTheOffice from './WaitingForTheOffice.jsx';
import { useSwipe } from '../../lib/swipe.js';
import ServiceParts, { isService } from './ServiceParts.jsx';
import { FlyersView, HoursView, ListView, MonthView, TimelineView } from './CalendarViews.jsx';

const VIEWS = { month: 'Month', seven: '7 days', five: '5 days', day: 'Day', list: 'List', flyers: 'Flyers', timeline: 'Timeline' };
const STEP = { seven: 7, five: 7, day: 1 };
const LOOK = 'poetech.calendar.look';
const kept = (id) => {
  try {
    return JSON.parse(window.localStorage.getItem(`${LOOK}.${id}`) || '{}') || {};
  } catch {
    return {};
  }
};
const LIST_DAYS = 60;
const NONE = [];
const clockNow = () => {
  const c = churchClock(new Date());
  return `${String(c.hour).padStart(2, '0')}:${String(c.minute).padStart(2, '0')}`;
};

/**
 * `id`: which app this is ('poetech', 'church', 'properties', 'moore', 'tlc'); how it was left is kept for each.
 * `community`: what the church does for everybody shows to everybody, with no sign-in; signing in adds a person's own (DR-2634).
 * `only`: a rule for what belongs in this app; it opens on that, and any other app of theirs can be picked beside it (DR-2663). `placeOk`: which of a person's calendars it adds to. `area`: this app's own mark on what it adds.
 */
export default function LiveCalendar({
  id = 'poetech',
  title = 'Calendar',
  services = [],
  announced = NONE,
  foot = '',
  events = [],
  money = null,
  only = null,
  placeOk = null,
  area = '',
  onOpen = null,
  signedIn = true,
  community = false,
  io = cloud,
  now = null,
}) {
  const today = now || churchDateKey(new Date());
  const was = useMemo(() => kept(id), [id]);
  const [view, setView] = useState(VIEWS[was.view] ? was.view : was.view === 'week' ? 'seven' : 'month');
  const [scale, setScale] = useState(SCALES[was.scale] ? was.scale : 'week');
  // Somebody tapped a flyer's own link (DR-2638): open on its day, with it up.
  const [sent, setSent] = useState(() => (community ? readFlyerCode(new URLSearchParams(window.location.search).get('flyer')) : null));
  const [day, setDay] = useState(sent ? sent.day : today);
  const [pick, setPick] = useState(() => ({
    who: 'all',
    groups: [],
    area: '',
    inst: '',
    apps: Array.isArray(was.apps) ? was.apps.filter((a) => APPS[a]) : only ? [id] : NONE,
  }));
  const [got, setGot] = useState({ at: 'loading', things: [], notRead: [] });
  const [places, setPlaces] = useState([]);
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState(null);
  const [form, setForm] = useState(null); // null, or { from }
  const [said, setSaid] = useState('');
  useEffect(() => {
    try {
      window.localStorage.setItem(`${LOOK}.${id}`, JSON.stringify({ view, scale, apps: pick.apps }));
    } catch {
      /* this visit only */
    }
  }, [id, view, scale, pick.apps]);

  const range = useMemo(() => {
    if (view === 'timeline') return rangeOf(scale, day);
    if (view === 'flyers') return rangeOf('year', day);
    if (STEP[view]) return view === 'day' ? { from: day, to: day } : rangeOf('week', day);
    if (view === 'list') return { from: day, to: addDays(day, LIST_DAYS) };
    const cells = monthGrid(partsOf(day)).flat().filter(Boolean);
    return { from: cells[0], to: cells.at(-1) };
  }, [view, scale, day]);
  const again = useCallback(() => setTick((n) => n + 1), []);
  const turn = useRef(0);
  useEffect(() => {
    if (!signedIn && !community) return;
    turn.current += 1;
    const mine = turn.current;
    const open_ = community ? io.readCommunity(range.from, range.to) : Promise.resolve({ ok: true, things: NONE });
    const ask = signedIn
      ? Promise.all([io.readCalendar(range.from, range.to), open_]).then(([r, c]) => {
          const have = new Set(r.things.map((t) => t.key));
          return { ...r, things: [...r.things, ...c.things.filter((t) => !have.has(t.key))] };
        })
      : open_.then((c) => ({ ...c, notRead: NONE }));
    ask.then((r) => {
      if (mine !== turn.current) return; // a later press asked for other days
      setGot((g) =>
        r.ok
          ? { at: 'ok', things: r.things, notRead: r.notRead, kept: r.at, left: r.left }
          : { ...g, at: 'failed', things: r.things.length ? r.things : g.things }
      );
    });
  }, [io, range.from, range.to, tick, signedIn, community]);
  useEffect(() => {
    if (!signedIn) return;
    io.whereIMayAdd().then((p) => setPlaces(p));
  }, [io, tick, signedIn]);
  // It keeps itself true: another person's change, a sent one, the signal, coming back to it, and every two minutes while it is open.
  useEffect(() => {
    const seen = () => document.visibilityState !== 'hidden' && again();
    const stop = watchHeld(cloud.LIST, again);
    window.addEventListener('online', again);
    window.addEventListener(KEPT_CHANGED, again);
    document.addEventListener('visibilitychange', seen);
    const t = setInterval(seen, 120000);
    return () => {
      stop();
      window.removeEventListener('online', again);
      window.removeEventListener(KEPT_CHANGED, again);
      document.removeEventListener('visibilitychange', seen);
      clearInterval(t);
    };
  }, [again]);

  const all = useMemo(() => {
    // One written on this phone and since put on the shared calendar is shown once.
    const shared = new Set(got.things.map((t) => `${t.title}|${t.day}`));
    const things = [
      ...got.things,
      ...(money ? money(range.from, range.to, today) : NONE),
      ...phoneEvents(events).filter((t) => !shared.has(`${t.title}|${t.day}`)),
    ].filter((t) => signedIn || !only || only(t));
    return happening(things, services, range.from, range.to, announced);
  }, [got.things, events, money, today, services, announced, only, range, signedIn]);
  const appOf = useMemo(() => appFor(places), [places]);
  const list = useMemo(() => choose(all, pick, appOf), [all, pick, appOf]);
  // Every app this person belongs to can be picked, whether or not it has a thing in the days on the screen.
  const apps = Object.keys(APPS).filter((a) => a === id || places.some((p) => appOfPlace(p) === a) || all.some((o) => appOf(o) === a));
  const many = (a) => all.filter((o) => appOf(o) === a).length;
  useEffect(() => {
    if (!sent || got.at !== 'ok') return;
    const it = all.find((o) => isFlyer(o, sent) && o.on === sent.day) || all.find((o) => isFlyer(o, sent));
    if (it) setOpen(it);
    else setSaid(`That one is no longer on the calendar. Here is what is on around ${longDate(sent.day)}.`);
    setSent(null);
  }, [sent, got.at, all]);
  const double = useMemo(() => clashes(list), [list]);
  const mayAdd = useMemo(() => places.filter((p) => (p.all || p.areas.length > 0) && (!placeOk || placeOk(p))), [places, placeOk]);
  const here = choose(all, { apps: pick.apps }, appOf);
  const groups = [...new Set(here.map((o) => o.group))];
  const areas = [...new Set(here.filter((o) => o.group === 'church' && o.area).map((o) => o.area))].sort((a, b) =>
    ministryName(a).localeCompare(ministryName(b))
  );
  const office = community && signedIn ? places.find((p) => p.all && p.kind === 'church') : null;
  const overseen = community && signedIn ? places.find((p) => p.oversees && p.kind === 'church') : null;
  const spots = places.filter((p) => !pick.apps.length || pick.apps.includes(appOfPlace(p)));
  const twoOfOne = new Set(spots.map(appOfPlace)).size < spots.length;

  const move = (dir) => {
    setOpen(null);
    if (view === 'timeline') setDay(stepDay(scale, day, dir));
    else if (view === 'flyers') setDay(stepDay('year', day, dir));
    else if (view === 'month') setDay(stepDay('month', day, dir));
    else setDay(addDays(day, (STEP[view] || LIST_DAYS) * dir));
  };
  const swipe = useSwipe(move);
  const words =
    view === 'timeline'
      ? rangeWords(scale, day)
      : view === 'month' || view === 'flyers'
        ? rangeWords(view === 'month' ? 'month' : 'year', day)
        : STEP[view]
          ? rangeWords(view === 'seven' ? 'week' : view, day)
          : `${rangeWords('day', range.from)} to ${rangeWords('day', range.to)}`;
  const chip = (on, press, text) => (
    <button key={text} type="button" aria-pressed={on} className={`${on ? ON : BTN} focus:outline`} onClick={press}>
      {text}
    </button>
  );
  const off = async (o, only1) => {
    const r = await io.callOff(o.id, only1);
    setSaid(r.ok ? `${o.title} is off the calendar${only1 ? ` for ${longDate(only1)}` : ''}.` : r.words);
    if (r.ok) setOpen(null);
    again();
  };

  const gone = async (o, never) => {
    const r = await io.deleteIt(o.id, never);
    setSaid(r.ok ? `${o.title} is deleted, and its flyer with it.${never ? ' It will not come back in any year.' : ' Ari will not put it back.'}` : r.words);
    if (r.ok) setOpen(null);
    again();
    return r.ok;
  };
  const bare = async (o) => {
    const r = await io.flyerOff(o.id);
    setSaid(r.ok ? `The flyer is off. ${o.title} is still on the calendar.` : r.words);
    if (r.ok) setOpen(null);
    again();
  };

  if (!signedIn && !community)
    return (
      <section className="p-3" data-testid="live-calendar">
        <h2 className="text-2xl font-semibold text-[#1A1815]">{title}</h2>
        <p className="text-base text-[#1A1815] mt-2">Sign in to see the calendar for the ministries and places you belong to.</p>
      </section>
    );
  return (
    <section className="space-y-4 text-[#1A1815]" data-testid="live-calendar">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">{title}</h2>
        {mayAdd.length > 0 && !form && (
          <button type="button" className={`${MAIN} focus:outline`} onClick={() => setForm({ from: null })}>
            Add to the calendar
          </button>
        )}
      </div>
      {said && (
        <p role="status" className="text-base font-semibold border-l-4 border-[#2F5D50] pl-3">
          {said}
        </p>
      )}
      {form && (
        <CalendarForm
          key={form.from ? form.from.key : 'new'}
          places={mayAdd}
          day={day}
          from={form.from}
          area={area}
          io={io}
          onCancel={() => setForm(null)}
          onDone={(w, on) => {
            setSaid(w);
            setForm(null);
            setOpen(null);
            setDay(on);
            again();
          }}
        />
      )}
      {overseen && <WaitingForTheOffice instance={overseen.instance} today={today} io={io} onDone={again} />}
      {office && got.at === 'ok' && <SendToEverybody instance={office.instance} flyers={flyersToSend(all, today)} today={today} />}
      <div className="flex flex-wrap gap-2" role="group" aria-label="How to look at it">
        {Object.entries(VIEWS)
          .filter(([k]) => k !== 'flyers' || view === k || services.length > 0 || groups.includes('church'))
          .map(([k, w]) =>
            chip(
              view === k,
              () => {
                setView(k);
                setOpen(null);
              },
              w
            )
          )}
      </div>
      {view === 'timeline' && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="How much time">
          {Object.entries(SCALES).map(([k, w]) =>
            chip(
              scale === k,
              () => {
                setScale(k);
                setOpen(null);
              },
              w
            )
          )}
          {(services.length > 0 || groups.includes('church')) &&
            [
              [0, 'This Sunday'],
              [3, 'This Wednesday'],
            ].map(([dow, w]) =>
              chip(
                scale === 'day' && day === nextWeekday(today, dow),
                () => {
                  setScale('day');
                  setDay(nextWeekday(today, dow));
                  setOpen(null);
                },
                w
              )
            )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={`${BTN} focus:outline`} aria-label="Earlier" onClick={() => move(-1)}>
          ←
        </button>
        <strong className="text-lg min-w-[9rem] text-center" aria-live="polite">
          {words}
        </strong>
        <button type="button" className={`${BTN} focus:outline`} aria-label="Later" onClick={() => move(1)}>
          →
        </button>
        <button
          type="button"
          className={`${BTN} focus:outline`}
          onClick={() => {
            setDay(today);
            setOpen(null);
          }}
        >
          Today
        </button>
      </div>
      {signedIn && apps.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Which apps" data-testid="calendar-apps">
          {chip(pick.apps.length === 0, () => setPick((p) => ({ ...p, apps: NONE, inst: '' })), 'Every app')}
          {apps.map((a) =>
            chip(
              pick.apps.includes(a),
              () => setPick((p) => ({ ...p, inst: '', apps: p.apps.includes(a) ? p.apps.filter((x) => x !== a) : [...p.apps, a] })),
              got.at === 'ok' ? `${APPS[a]} (${many(a)})` : APPS[a]
            )
          )}
        </div>
      )}
      {got.at === 'ok' && signedIn && pick.apps.some((a) => many(a) === 0) && (
        <p role="status" className="text-sm text-[#5A5751]">
          Nothing in these days from{' '}
          {pick.apps
            .filter((a) => many(a) === 0)
            .map((a) => APPS[a])
            .join(' or ')}
          .
        </p>
      )}
      <details className="border border-[#E8E4DC] bg-white px-3">
        <summary className="min-h-[44px] flex items-center text-base font-semibold cursor-pointer focus:outline">What to show</summary>
        <div className="space-y-3 pb-3">
          {signedIn && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Whose">
              {[
                ['all', 'All I can see'],
                ['everybody', 'What everybody sees'],
                ['team', 'Behind the scenes'],
                ['me', 'Where I serve'],
              ].map(([k, w]) => chip(pick.who === k, () => setPick((p) => ({ ...p, who: k })), w))}
            </div>
          )}
          {groups.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="What kind">
              {groups.map((g) =>
                chip(
                  pick.groups.includes(g),
                  () => setPick((p) => ({ ...p, groups: p.groups.includes(g) ? p.groups.filter((x) => x !== g) : [...p.groups, g] })),
                  GROUPS[g]
                )
              )}
            </div>
          )}
          {areas.length > 1 && (
            <label className="block text-sm font-semibold">
              Ministry
              <select className={`${FIELD} focus:outline font-normal`} value={pick.area} onChange={(e) => setPick((p) => ({ ...p, area: e.target.value }))}>
                <option value="">Every ministry</option>
                {areas.map((a) => (
                  <option key={a} value={a}>
                    {ministryName(a)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {twoOfOne && (
            <label className="block text-sm font-semibold">
              Calendar
              <select className={`${FIELD} focus:outline font-normal`} value={pick.inst} onChange={(e) => setPick((p) => ({ ...p, inst: e.target.value }))}>
                <option value="">All of them</option>
                {spots.map((s) => (
                  <option key={s.instance} value={s.instance}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </details>
      {got.at === 'loading' && <p role="status">Reading the calendar…</p>}
      {got.at === 'failed' && (
        <div role="alert" className="border-l-4 border-[#8C2F2F] pl-3">
          <p className="text-base">The calendar could not be read just now, so something may be missing here.</p>
          <button type="button" className={`${BTN} focus:outline mt-2`} onClick={again}>
            Try again
          </button>
        </div>
      )}
      {got.at === 'ok' && got.kept && (
        <p className="text-sm text-[#5A5751]">
          No signal just now. This is what your phone last had, {asOf(got.kept)}.{got.left ? ' Money and homes show when the signal is back.' : ''}
        </p>
      )}
      {got.at === 'ok' && got.notRead.length > 0 && (
        <p role="status" className="text-sm font-semibold">
          Not read just now: {got.notRead.join(', ')}. The rest is here.
        </p>
      )}
      {double.length > 0 && (
        <div role="status" className="border-l-4 border-[#8A5A00] pl-3" data-testid="calendar-clash">
          {double.slice(0, 5).map(([a, b]) => (
            <p key={`${a.key}${b.key}${a.on}`} className="text-base">
              <strong>Same place, same time:</strong> {a.title} and {b.title}, {a.place}, {longDate(a.on)}.
            </p>
          ))}
        </div>
      )}
      {open && (
        <CalendarThing
          o={open}
          onClose={() => setOpen(null)}
          onOpen={onOpen}
          onOff={off}
          onGone={gone}
          onBare={bare}
          know={overseen && open.kind === 'church-event' ? io.howWeKnow : null}
          onChange={
            mayAdd.length || open.mine
              ? (o) => {
                  setForm({ from: o.kind === 'phone' ? { ...o, id: null, inst: '' } : o });
                  setOpen(null);
                }
              : null
          }
        />
      )}
      {/* Swiped left it goes to what is next, right to what was before, as the arrows do. */}
      <div {...swipe} data-testid="calendar-swipe" className="space-y-4">
        {got.at !== 'loading' && view === 'month' && (
          <MonthView
            list={list}
            day={day}
            today={today}
            onDay={(k) => {
              setDay(k);
              setOpen(null);
            }}
            onPick={setOpen}
          />
        )}
        {community && got.at === 'ok' && view === 'month' && day.slice(0, 7) >= today.slice(0, 7) && (
          <ComesAround month={day.slice(0, 7)} now={all} read={io.readCommunity} onGone={office ? gone : null} onOnce={overseen ? io.oneTime : null} />
        )}
        {got.at !== 'loading' && STEP[view] && (
          <HoursView
            list={list}
            look={view}
            day={day}
            today={today}
            clock={clockNow()}
            onPick={setOpen}
            onDay={(k) => {
              setDay(k);
              setOpen(null);
            }}
          />
        )}
        {got.at !== 'loading' && view === 'flyers' && <FlyersView list={list} today={today} onPick={setOpen} />}
        {got.at !== 'loading' && view === 'list' && <ListView list={list} from={range.from} to={range.to} onPick={setOpen} />}
        {got.at !== 'loading' && view === 'timeline' && (
          <TimelineView
            list={list}
            scale={scale}
            day={day}
            today={today}
            clock={clockNow()}
            onPick={setOpen}
            onDay={(k) => {
              setScale('day');
              setDay(k);
              setOpen(null);
            }}
          />
        )}
      </div>
      {/* One day, looked at by itself: the service is opened up, part by part. */}
      {got.at !== 'loading' &&
        !open &&
        (view === 'day' || (view === 'timeline' && scale === 'day')) &&
        list.filter((o) => o.on === day && !o.off && isService(o)).map((o) => <ServiceParts key={o.key} o={o} />)}
      {!signedIn && <p className="text-base text-[#1A1815]">Sign in to add your own ministries, when you serve, and what your team is working on.</p>}
      {foot && <p className="text-base text-[#1A1815]">{foot}</p>}
      {signedIn && places.filter((p) => p.oversees && (!placeOk || placeOk(p))).map((p) => <CalendarRecord key={p.instance} instance={p.instance} />)}
    </section>
  );
}
