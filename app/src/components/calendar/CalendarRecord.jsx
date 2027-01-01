// What Ari put on the calendar, what people changed, and what was taken off and left off (DR-2630).
// Darrell 2026-12-31: "And then there'll be a log or record for that as well."
import React, { useEffect, useState } from 'react';
import { readRecord } from '../../lib/live-calendar-sync.js';
import { longDate } from '../../lib/church-calendar.js';
import { BTN } from '../wall/wall-look.js';

const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function CalendarRecord({ instance, read = readRecord }) {
  const [open, setOpen] = useState(false);
  const [got, setGot] = useState(null); // null: reading; false: not read; else the rows
  const [more, setMore] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    let here = true;
    read(instance).then((r) => {
      if (!here) return;
      setGot(r.ok ? r.rows : false);
      setMore(r.rows.length === 100);
    });
    return () => {
      here = false;
    };
  }, [open, instance, read]);
  const older = async () => {
    const r = await read(instance, got.at(-1).id);
    if (!r.ok) return;
    setGot([...got, ...r.rows]);
    setMore(r.rows.length === 100);
  };
  return (
    <section data-testid="calendar-record">
      <button type="button" aria-expanded={open} className={`${BTN} focus:outline`} onClick={() => setOpen(!open)}>
        What changed on the calendar
      </button>
      {open && (
        <div className="border border-[#1A1815] bg-white p-3 mt-2 text-[#1A1815]">
          <p className="text-base">
            Ari puts up what the church has posted: its month, its flyers. Change one and your words stand. Delete one and he does not put it back, under any
            name. Put it on again by hand and it is wanted again.
          </p>
          {got === null && <p className="text-base mt-2">Reading it.</p>}
          {got === false && <p className="text-base mt-2">It could not be read just now. Close this and open it again.</p>}
          {got && !got.length && <p className="text-base mt-2">Nothing yet.</p>}
          {got && got.length > 0 && (
            <ul className="mt-2">
              {got.map((r) => (
                <li key={r.id} className="border-t border-[#E8E4DC] py-2 text-base">
                  <span className="font-semibold">{r.who}</span> {r.did === 'left off' ? 'left it off' : r.did}:{' '}
                  <span className="font-semibold">{r.title}</span>
                  {r.day ? `, ${longDate(r.day)}` : ''}.{r.words ? ` ${r.words[0].toUpperCase()}${r.words.slice(1)}${/[.]$/.test(r.words) ? '' : '.'}` : ''}
                  <span className="block text-sm text-[#5A5751]">{when(r.at)}</span>
                </li>
              ))}
            </ul>
          )}
          {got && more && (
            <button type="button" className={`${BTN} focus:outline mt-2`} onClick={older}>
              Show earlier
            </button>
          )}
        </div>
      )}
    </section>
  );
}
