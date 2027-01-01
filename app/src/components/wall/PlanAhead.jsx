// Plan what goes on the wall before the day (DR-2530): one line for each part of the service, what shows, and how it goes up.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import WallChoices from './WallChoices.jsx';
import WallPreview, { PictureFit } from './WallPreview.jsx';
import WatchPlan from './WatchPlan.jsx';
import ReadyEditor from './ReadyEditor.jsx';
import ShowInPart from './ShowInPart.jsx';
import { moveWhole, withoutPart } from '../../lib/wall-show.js';
import { comingOrders, linesOf } from '../../lib/service-ready.js';
import { GOES, loadPlans, newId, partsFrom, removePlan, sameLines, savePlan, timed } from '../../lib/church-wall-plan.js';
import { sceneName } from '../../lib/church-wall.js';
import { BTN, CARD, FIELD, MAIN } from './wall-look.js';

const two = (n) => String(n).padStart(2, '0');
const localStamp = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
const day = (iso) => new Date(iso).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const hour = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function Part({ p, n, count, show = 0, plan, setParts, open, things, onOpen, onChange, onMove, onRemove }) {
  return (
    <li className={`${CARD} space-y-3`}>
      <div className="flex flex-wrap items-start gap-2">
        <button type="button" aria-expanded={open} className={`${BTN} flex-1 text-left py-2`} onClick={onOpen}>
          <span className="block tabular-nums text-[#5A5751]">
            {hour(p.at)}, {Number(p.minutes) || 0} min
          </span>
          <span className="block text-base">{p.title || 'A part with no name'}</span>
          <span className="block font-normal">{p.scene ? `On the wall: ${sceneName(p.scene)}` : 'Nothing chosen: what was up stays up'}</span>
          {show > 0 && <span className="block font-normal">A show of {show} in this part</span>}
          {p.ready?.length > 0 && <span className="block font-normal">Ready: {p.ready.join('; ')}</span>}
          <span className="block font-normal text-[#5A5751]">{GOES.find((g) => g.key === p.goes)?.name}</span>
        </button>
      </div>
      {open && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[#1A1815]">
              Name of this part
              <input className={FIELD} maxLength={200} value={p.title} onChange={(e) => onChange({ title: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold text-[#1A1815]">
              Minutes
              <input
                className={FIELD}
                type="number"
                min="0"
                max="999"
                step="0.5"
                value={p.minutes}
                onChange={(e) => onChange({ minutes: Math.min(999, Math.max(0, Math.round((Number(e.target.value) || 0) * 100) / 100)) })}
              />
            </label>
            <label className="block text-sm font-semibold text-[#1A1815]">
              It goes up
              <select className={FIELD} value={p.goes} onChange={(e) => onChange({ goes: e.target.value })}>
                {GOES.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.key === 'time' ? `${g.name}, ${hour(p.at)}` : g.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <WallPreview
            scene={p.scene || { kind: 'black' }}
            picture={things.pictureOf(p.scene)}
            label={p.scene ? `On the wall: ${sceneName(p.scene)}` : 'Nothing chosen yet'}
          >
            <PictureFit scene={p.scene} onFit={(scene) => onChange({ scene })} onSlide={(scene) => onChange({ scene })} />
          </WallPreview>
          <WallChoices things={things} onPick={(scene) => onChange({ scene })} />
          <ShowInPart part={p} plan={plan} things={things} setParts={setParts} />
          <ReadyEditor part={p} onChange={(ready) => onChange({ ready })} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={BTN} onClick={() => onChange({ scene: { kind: 'welcome' } })}>
              Welcome screen
            </button>
            <button type="button" className={BTN} onClick={() => onChange({ scene: { kind: 'black' } })}>
              Black
            </button>
            {p.scene && (
              <button type="button" className={BTN} onClick={() => onChange({ scene: null })}>
                Leave up what was there
              </button>
            )}
            <button type="button" className={BTN} disabled={n === 0} onClick={() => onMove(-1)}>
              Move up
            </button>
            <button type="button" className={BTN} disabled={n === count - 1} onClick={() => onMove(1)}>
              Move down
            </button>
            <button type="button" className={BTN} onClick={onRemove}>
              Take this part out
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default function PlanAhead({ church, things, run, onStart }) {
  const [plans, setPlans] = useState(undefined);
  const [orders, setOrders] = useState([]);
  const [plan, setPlan] = useState(null);
  const [part, setPart] = useState('');
  const [watching, setWatching] = useState(false);
  const [said, setSaid] = useState('');
  const [fresh, setFresh] = useState(null); // the Order of Service, when its lines are not the plan's any more
  const [sure, setSure] = useState(false);
  const waiting = useRef(null);
  const held = useRef(null);
  held.current = plan;

  const reload = useCallback(async () => {
    const got = await loadPlans(church);
    setPlans(got || null);
    return got;
  }, [church]);
  useEffect(() => {
    reload();
    comingOrders(church).then(setOrders);
  }, [church, reload]);

  // Pictures of this plan are read once, so every line shows what it holds.
  const { need } = things;
  useEffect(() => {
    if (plan) need(plan.parts.map((p) => p.scene).filter(Boolean));
  }, [plan, need]);

  const save = useCallback(async () => {
    clearTimeout(waiting.current);
    waiting.current = null;
    const now = held.current;
    if (!now) return null;
    setSaid('Saving…');
    const got = await savePlan(church, now);
    if (got.ok) {
      // What was typed while it was saving is kept, and saved after.
      setPlan((p) => (p === now ? got.row : { ...p, id: got.row.id, version: got.row.version }));
      if (held.current !== now) waiting.current = setTimeout(save, 700);
      setSaid('Saved.');
      return got.row;
    }
    if (got.stale) {
      const row = (await reload())?.find((x) => x.id === now.id);
      if (row) setPlan(row);
      setSaid('Somebody else changed this plan a moment ago. Theirs is shown now.');
    } else setSaid('Not saved yet. Keep this page open; it tries again when you make a change or press Save.');
    return null;
  }, [church, reload]);
  useEffect(
    () => () => {
      if (waiting.current) save();
    },
    [save]
  );
  const change = (more) => {
    setPlan((p) => ({ ...p, ...more }));
    clearTimeout(waiting.current);
    waiting.current = setTimeout(save, 700);
  };
  const open = async (p) => {
    setSaid('');
    setPart('');
    setWatching(false);
    setFresh(null);
    setSure(false);
    setPlan(p);
    if (!p.program_id) return;
    const lines = await linesOf(p.program_id);
    if (lines?.length) {
      const next = partsFrom(lines, p.parts);
      if (!sameLines(next, p.parts)) setFresh(next);
    }
  };
  const make = async (order) => {
    if (order && !/^\d\d:\d\d/.test(order.start_time || '') && new Date(`${order.service_date}T12:00`).getDay() !== 0) {
      setSaid('That service has no start time yet. Set it in the Order of Service first.');
      return;
    }
    setSaid('Making the plan…');
    const lines = order ? await linesOf(order.id) : [];
    const at = order
      ? new Date(`${order.service_date}T${/^\d\d:\d\d/.test(order.start_time || '') ? order.start_time.slice(0, 5) : '11:00'}`)
      : new Date(Math.ceil(Date.now() / 3600000) * 3600000);
    const parts = lines?.length ? partsFrom(lines) : [{ id: newId(), title: 'Welcome', minutes: 10, goes: 'press', scene: { kind: 'welcome' } }];
    const got = await savePlan(church, {
      program_id: order?.id || null,
      name: order ? `${order.title}${order.service_slot ? `, ${order.service_slot}` : ''}`.slice(0, 160) : 'A new service',
      starts_at: at.toISOString(),
      parts,
    });
    if (!got.ok) {
      setSaid('That plan could not be made. Try again.');
      return;
    }
    await reload();
    open(got.row);
  };

  if (plans === undefined) {
    return (
      <p className={CARD} role="status">
        Opening the plans…
      </p>
    );
  }
  if (plans === null) {
    return (
      <div className={CARD} role="alert">
        <p className="text-base text-[#1A1815]">The plans could not be read just now.</p>
        <button type="button" className={BTN} onClick={reload}>
          Try again
        </button>
      </div>
    );
  }
  if (!plan) {
    const made = new Set(plans.map((p) => p.program_id).filter(Boolean));
    const today = Date.now() - 12 * 3600000;
    const row = (p) => (
      <li key={p.id}>
        <button type="button" className={`${BTN} w-full text-left py-2`} onClick={() => open(p)}>
          <span className="block text-base">{p.name}</span>
          <span className="block font-normal">
            {day(p.starts_at)}, {p.parts.length} parts, {p.parts.filter((x) => x.scene).length} with something chosen
            {p.by_itself ? ', starts by itself' : ''}
          </span>
        </button>
      </li>
    );
    const coming = plans.filter((p) => new Date(p.starts_at).getTime() >= today).reverse();
    const past = plans.filter((p) => new Date(p.starts_at).getTime() < today);
    return (
      <div className="space-y-4">
        {coming.length > 0 && (
          <div className={`${CARD} space-y-2`}>
            <h3 className="text-base font-semibold text-[#1A1815]">Planned</h3>
            <ul className="space-y-2">{coming.map(row)}</ul>
          </div>
        )}
        <div className={`${CARD} space-y-2`}>
          <h3 className="text-base font-semibold text-[#1A1815]">Plan a service</h3>
          <ul className="space-y-2">
            {orders
              .filter((o) => !made.has(o.id))
              .map((o) => (
                <li key={o.id}>
                  <button type="button" className={`${BTN} w-full text-left py-2`} onClick={() => make(o)}>
                    <span className="block text-base">{o.title}</span>
                    <span className="block font-normal">
                      {new Date(`${o.service_date}T12:00`).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}, from its Order of
                      Service
                    </span>
                  </button>
                </li>
              ))}
            <li>
              <button type="button" className={`${BTN} w-full text-left`} onClick={() => make(null)}>
                Start a blank one
              </button>
            </li>
          </ul>
          {said && <p role="status">{said}</p>}
        </div>
        {past.length > 0 && (
          <details className={CARD}>
            <summary className="text-base font-semibold text-[#1A1815] cursor-pointer min-h-[44px] focus:outline focus:outline-2">Before today</summary>
            <ul className="space-y-2 mt-2">{past.map(row)}</ul>
          </details>
        )}
      </div>
    );
  }

  const rows = timed(plan);
  const setParts = (parts) => change({ parts });
  const running = run?.plan === plan.id;
  return (
    <div className="space-y-4" data-testid="plan-ahead">
      <div className={`${CARD} space-y-3`}>
        <button
          type="button"
          className={BTN}
          onClick={async () => {
            if (waiting.current) await save();
            setPlan(null);
            setSaid('');
            reload();
          }}
        >
          All the plans
        </button>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-[#1A1815]">
            Name
            <input className={FIELD} maxLength={160} value={plan.name} onChange={(e) => e.target.value && change({ name: e.target.value })} />
          </label>
          <label className="block text-sm font-semibold text-[#1A1815]">
            Day and time it starts
            <input
              type="datetime-local"
              className={FIELD}
              value={localStamp(new Date(plan.starts_at))}
              onChange={(e) => e.target.value && change({ starts_at: new Date(e.target.value).toISOString() })}
            />
          </label>
        </div>
        <label className="flex items-center gap-2 min-h-[44px] text-base text-[#1A1815]">
          <input type="checkbox" className="w-5 h-5" checked={plan.by_itself} onChange={(e) => change({ by_itself: e.target.checked })} /> Start by itself at
          that time
        </label>
        <div className="flex flex-wrap gap-2 items-center">
          <button type="button" className={MAIN} disabled={!rows.length} onClick={() => setWatching(true)}>
            Play it and watch
          </button>
          <button
            type="button"
            className={BTN}
            disabled={!rows.length || running}
            onClick={async () => {
              if (waiting.current && !(await save())) return;
              onStart(held.current.id, held.current.parts[0].id);
            }}
          >
            {running ? 'It is running now' : 'Start it on the wall now'}
          </button>
          <button type="button" className={BTN} onClick={save}>
            Save
          </button>
          <span role="status" className="text-sm text-[#1A1815]">
            {said}
          </span>
        </div>
      </div>
      {fresh && (
        <div className={`${CARD} border-2 !border-[#B85838] space-y-2`}>
          <p className="text-base text-[#1A1815]">The Order of Service has changed since this was planned.</p>
          <button
            type="button"
            className={BTN}
            onClick={() => {
              setParts(fresh);
              setFresh(null);
            }}
          >
            Bring the changes in and keep what I chose
          </button>
        </div>
      )}
      {watching && <WatchPlan key={plan.id} plan={plan} pictureOf={things.pictureOf} onClose={() => setWatching(false)} />}
      <ol className="space-y-3">
        {rows
          .filter((p) => !p.of || !rows.some((x) => x.id === p.of))
          .map((p, n, tops) => (
            <Part
              key={p.id}
              p={p}
              n={n}
              count={tops.length}
              show={rows.filter((x) => x.of === p.id).length}
              plan={plan}
              setParts={(f) => setParts(f(held.current.parts))}
              open={part === p.id}
              things={things}
              onOpen={() => setPart(part === p.id ? '' : p.id)}
              onChange={(more) => setParts(held.current.parts.map((x) => (x.id === p.id ? { ...x, ...more } : x)))}
              onMove={(by) => setParts(moveWhole(held.current.parts, p.id, by))}
              onRemove={() => setParts(withoutPart(held.current.parts, p.id))}
            />
          ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={BTN}
          disabled={rows.length >= 200}
          onClick={() => {
            const one = { id: newId(), title: 'A new part', minutes: 5, goes: 'press', scene: null };
            setParts([...plan.parts, one]);
            setPart(one.id);
          }}
        >
          Add a part
        </button>
        {sure ? (
          <>
            <button
              type="button"
              className={BTN}
              onClick={async () => {
                clearTimeout(waiting.current);
                waiting.current = null;
                if (await removePlan(plan.id)) {
                  setPlan(null);
                  reload();
                } else setSaid('That could not be removed. Try again.');
              }}
            >
              Yes, remove this whole plan
            </button>
            <button type="button" className={BTN} onClick={() => setSure(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" className={BTN} disabled={running} onClick={() => setSure(true)}>
            Remove this plan
          </button>
        )}
      </div>
    </div>
  );
}
