// The ministry's notes: say them or type them, or take a picture of the paper (DR-2648). Darrell 2027-01-01: "He didn't feel comfortable even typing... I want
// him to be able to speak it in, and the notes be able to be taken for him."
import React, { useEffect, useState } from 'react';
import { dayWords, fullName } from '../../lib/clothes-ministry.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import ClothesPictures from './ClothesPictures.jsx';
import { LABEL } from './PersonForm.jsx';
import Speak from './Speak.jsx';

/** `about`: one person, or nobody for a note about the work. */
export default function Notes({ io, church, notes, people, run, now, about = null }) {
  const [words, setWords] = useState('');
  const [who, setWho] = useState(about || '');
  const [day, setDay] = useState(now);
  const [files, setFiles] = useState([]);
  const [find, setFind] = useState('');
  const [busy, setBusy] = useState('');
  const [open, setOpen] = useState(null); // { id, body } being changed
  const [sure, setSure] = useState(null);
  const [many, setMany] = useState(20);
  const [looks, setLooks] = useState({});
  const name = (id) => {
    const p = people.find((x) => x.id === id);
    return p ? fullName(p) : '';
  };
  const list = notes
    .filter(
      (n) =>
        (!about || n.neighbor_id === about) &&
        find
          .toLowerCase()
          .split(/\s+/)
          .every((w) => `${n.body} ${name(n.neighbor_id)}`.toLowerCase().includes(w))
    )
    .sort((a, b) => b.noted_on.localeCompare(a.noted_on) || String(b.made_at).localeCompare(String(a.made_at)));
  const shown = list.slice(0, many);
  const key = shown.flatMap((n) => n.pictures || []).join('|');
  useEffect(() => {
    let on = true;
    if (key) io.lookAt(key.split('|')).then((l) => on && setLooks((old) => ({ ...old, ...l })));
    return () => {
      on = false;
    };
  }, [io, key]);
  const save = async (e) => {
    e.preventDefault();
    setBusy('Saving…');
    const r = await run(
      () => io.addNote(church, { body: words.trim(), noted_on: day, neighbor_id: who || null }, files, (n, all) => setBusy(`Sending picture ${n} of ${all}…`)),
      'Your note is kept.'
    );
    setBusy('');
    if (!r.ok) return;
    setWords('');
    setFiles([]);
  };
  return (
    <div className={`${CARD} space-y-3`} data-testid="clothes-notes">
      <h3 className="text-lg font-bold">{about ? `Notes about ${name(about)}` : 'Notes'}</h3>
      <form className="space-y-3" onSubmit={save}>
        <Speak words="Speak a note" about="Speak your note instead of typing" onWords={(t) => setWords((w) => (w ? `${w} ${t}` : t))} />
        <label className={LABEL}>
          What you said, or type it here
          <textarea className={`${FIELD} focus:outline`} rows={4} value={words} maxLength={8000} onChange={(e) => setWords(e.target.value)} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={LABEL}>
            The day
            <input type="date" className={`${FIELD} focus:outline`} value={day} max={now} onChange={(e) => setDay(e.target.value || now)} />
          </label>
          {!about && (
            <label className={LABEL}>
              About
              <select className={`${FIELD} focus:outline`} value={who} onChange={(e) => setWho(e.target.value)}>
                <option value="">The work</option>
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {fullName(p)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <ClothesPictures files={files} setFiles={setFiles} hint="A picture of a paper list or a receipt is a note too." />
        <button type="submit" className={`${MAIN} focus:outline`} disabled={!!busy || (!words.trim() && !files.length)}>
          {busy || 'Keep this note'}
        </button>
      </form>
      {notes.length > 5 && (
        <label className={LABEL}>
          Find a note
          <input type="search" className={`${FIELD} focus:outline`} value={find} onChange={(e) => setFind(e.target.value)} />
        </label>
      )}
      {!list.length && <p className="text-base">{find ? 'No note says that.' : 'No notes yet.'}</p>}
      <ul className="space-y-3 list-none p-0">
        {shown.map((n) => (
          <li key={n.id} className="border-b border-[#5A5751] pb-3 space-y-2 text-base">
            <p className="font-semibold">
              {dayWords(n.noted_on)}
              {!about && n.neighbor_id ? ` · ${name(n.neighbor_id)}` : ''}
            </p>
            {open?.id === n.id ? (
              <>
                <Speak onWords={(t) => setOpen((o) => ({ ...o, body: o.body ? `${o.body} ${t}` : t }))} about="Add to this note by speaking" />
                <label className={LABEL}>
                  This note
                  <textarea
                    className={`${FIELD} focus:outline`}
                    rows={4}
                    value={open.body}
                    maxLength={8000}
                    onChange={(e) => setOpen({ id: n.id, body: e.target.value })}
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={`${MAIN} focus:outline`}
                    disabled={!open.body.trim() && !n.pictures?.length}
                    onClick={async () => {
                      const r = await run(() => io.changeNote(n.id, { body: open.body.trim() }), 'Changed. How it was is kept under Taken off.');
                      if (r.ok) setOpen(null);
                    }}
                  >
                    Save the change
                  </button>
                  <button type="button" className={`${BTN} focus:outline`} onClick={() => setOpen(null)}>
                    Not now
                  </button>
                </div>
              </>
            ) : (
              <>
                {n.body && <p className="whitespace-pre-wrap">{n.body}</p>}
                <div className="flex flex-wrap gap-2">
                  {(n.pictures || []).map((p, i) =>
                    looks[p] ? (
                      <a key={p} href={looks[p]} target="_blank" rel="noreferrer">
                        <img
                          src={looks[p]}
                          alt={`The note’s picture ${i + 1}, tap to see it large`}
                          loading="lazy"
                          className="w-32 h-32 object-cover border border-[#5A5751]"
                        />
                      </a>
                    ) : null
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={`${BTN} focus:outline`} onClick={() => setOpen({ id: n.id, body: n.body })}>
                    Change it
                  </button>
                  {sure === n.id ? (
                    <>
                      <button
                        type="button"
                        className={`${ON} focus:outline`}
                        onClick={() => run(() => io.dropNote(n.id), 'That note is off. It is kept under Taken off.')}
                      >
                        Yes, take it off
                      </button>
                      <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure(null)}>
                        Keep it
                      </button>
                    </>
                  ) : (
                    <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure(n.id)}>
                      Take it off
                    </button>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      {list.length > many && (
        <button type="button" className={`${BTN} focus:outline`} onClick={() => setMany(many + 20)}>
          Show more ({list.length - many})
        </button>
      )}
    </div>
  );
}
