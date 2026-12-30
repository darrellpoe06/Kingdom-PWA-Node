// Every line of the order, changed right where it stands (DR-2558).
// Darrell 2026-12-30: "Edit the master only lets you edit the top section... you can't say another person, like maybe it's not Sister
// Kristy this week... what are we editing if we're not saying who's doing what each week, and... whatever that media is behind the wall."
import React, { useId, useState } from 'react';
import { peopleOf, sectorShort } from '../lib/service-program.js';
import { confirmThen } from '../lib/confirm-action.js';

const BTN =
  'text-xs px-3 py-2 min-h-[44px] border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-40';
const FIELD = 'mt-1 w-full p-2 min-h-[44px] border border-[#8A857C] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The people on a line: take one off, put another on. */
function People({ names, known, onChange, line }) {
  const [text, setText] = useState('');
  const list = useId();
  const add = (v) => {
    const n = v.trim();
    if (!n) return;
    setText('');
    if (!names.some((x) => same(x, n))) onChange([...names, n]);
  };
  return (
    <div role="group" aria-label={`Who is doing ${line}`}>
      <p className="text-xs text-[#5A5751]">Who is doing it</p>
      <div className="flex flex-wrap gap-2 mt-1">
        {names.map((n) => (
          <span key={n} className="inline-flex items-center border border-[#1A1815] bg-white">
            <span className="text-sm text-[#1A1815] px-2">{n}</span>
            <button
              type="button"
              aria-label={`Take ${n} off ${line}`}
              className="min-h-[44px] min-w-[44px] text-sm bg-white text-[#1A1815] border-l border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
              onClick={() => onChange(names.filter((x) => x !== n))}
            >
              ✕
            </button>
          </span>
        ))}
        <span className="flex gap-2 flex-1 min-w-[14rem]">
          <input
            aria-label={`Put somebody on ${line}`}
            placeholder={names.length ? 'Add somebody' : 'Who is it this week?'}
            list={list}
            value={text}
            className={`${FIELD} mt-0`}
            onChange={(e) => {
              // Picking a name from the list is the whole answer; no second tap.
              const picked = known.find((k) => k === e.target.value);
              if (picked && !e.nativeEvent?.inputType?.startsWith('insertText')) add(picked);
              else setText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add(text);
              }
            }}
            onBlur={() => add(text)}
          />
          <datalist id={list}>
            {known
              .filter((k) => !names.some((n) => same(n, k)))
              .map((k) => (
                <option key={k} value={k} />
              ))}
          </datalist>
        </span>
      </div>
    </div>
  );
}

function Words({ label, value, onKeep, rows = 0, ...rest }) {
  const [text, setText] = useState(null); // null: not being changed here, so another person's change shows
  const Box = rows ? 'textarea' : 'input';
  return (
    <label className="block text-xs text-[#5A5751]">
      {label}
      <Box
        {...(rows ? { rows } : {})}
        {...rest}
        className={FIELD}
        value={text ?? value}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text !== null && text !== value) onKeep(text);
          setText(null);
        }}
      />
    </label>
  );
}

/** One line. What was changed here stays shown until the church's copy says the same. */
export function OrderLine({ seg, clock = '', known = [], groups = [], onSave, onMove, onDelete, first, last, children = null }) {
  const [mine, setMine] = useState({});
  const [state, setState] = useState('');
  const now = { ...seg, ...mine };
  const aux = useId();
  const keep = async (patch) => {
    const next = { ...now, ...patch };
    setMine((m) => ({ ...m, ...patch }));
    setState('Saving…');
    const r = await onSave(next);
    if (r?.skipped) return setState('Not saved. Check the connection and change it again.');
    // The church's copy has it now; let that show, unless it was changed again meanwhile.
    setMine((m) => Object.fromEntries(Object.entries(m).filter(([k, v]) => !(k in patch) || v !== patch[k])));
    return setState('Saved');
  };
  const cue = (now.cues && now.cues.media) || '';
  return (
    <div className="border-l-4 border-[#B85838] bg-[#FAF8F4] p-3 mb-2 space-y-3" data-testid="order-line">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-sm font-semibold text-[#1A1815]">
          {clock ? `${clock} · ` : ''}
          {now.title}
        </p>
        <span className="flex gap-2">
          <button type="button" aria-label={`Move ${now.title} up`} disabled={first} className={BTN} onClick={() => onMove(-1)}>
            ↑
          </button>
          <button type="button" aria-label={`Move ${now.title} down`} disabled={last} className={BTN} onClick={() => onMove(1)}>
            ↓
          </button>
        </span>
      </div>
      <People names={peopleOf(now)} known={known} line={now.title} onChange={(names) => keep({ personnel: names, ownerName: names[0] || '' })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Words label="This part is called" value={now.title || ''} onKeep={(v) => v.trim() && keep({ title: v.trim() })} />
        <Words
          label="Minutes"
          type="number"
          min="0"
          inputMode="numeric"
          value={String(now.plannedMinutes ?? '')}
          onKeep={(v) => v !== '' && Number(v) >= 0 && keep({ plannedMinutes: Number(v) })}
        />
        <Words label={`Group (${sectorShort(now.sector)})`} list={aux} value={now.auxiliary || ''} onKeep={(v) => keep({ auxiliary: v.trim() || null })} />
        <datalist id={aux}>
          {groups.map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>
        <Words label="Scripture" value={now.scriptureRef || ''} placeholder="John 3:16-18" onKeep={(v) => keep({ scriptureRef: v.trim() })} />
      </div>
      <Words
        label="What they are doing"
        rows={2}
        value={now.notes || ''}
        placeholder="Song, topic, who they will introduce"
        onKeep={(v) => keep({ notes: v.trim() })}
      />
      <Words
        label="Media: what goes on the wall, and what to watch"
        rows={2}
        value={cue}
        placeholder="Slides, video, words on the wall, which mics"
        onKeep={(v) => keep({ cues: { ...(now.cues || {}), media: v.trim() } })}
      />
      {children}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p role="status" className="text-sm text-[#1A1815]">
          {state}
        </p>
        <button type="button" className={BTN} onClick={confirmThen(`Take "${now.title}" out of this service?`, onDelete)}>
          Take this part out
        </button>
      </div>
    </div>
  );
}
