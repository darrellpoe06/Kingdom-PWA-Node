// Who is on one of a home's work orders, and giving it to more people, from the home's own Work tab (DR-2656).
import React, { useCallback, useEffect, useState } from 'react';
import GiveWork from '../../components/GiveWork.jsx';
import { WORK_OPS, givenOn, givenWords } from '../../lib/work-given.js';
import { setRentDay } from './rent-day.js';

export default function JobPeople({ request, workers = [], onDone = () => {}, io = WORK_OPS }) {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const read = useCallback(async () => {
    const r = await io.load();
    if (r.ok) setRows(givenOn(r.rows, { kind: 'request', id: request.id }));
  }, [io, request.id]);
  useEffect(() => {
    read();
  }, [read]);
  const act = async (what, words) => {
    setBusy(true);
    const r = await what();
    setBusy(false);
    setSaid(r.ok ? words(r) : `Not saved: ${r.reason}`);
    if (r.ok) {
      await read();
      onDone();
    }
  };
  const on = rows.length || !request.assigned_to_label ? rows : [{ name: request.assigned_to_label }];
  return (
    <div className="mt-2">
      <GiveWork
        id={`job-${request.id}`}
        on={on}
        people={workers}
        busy={busy}
        onGive={(g) =>
          act(
            () => io.give({ kind: 'request', ref: request.id, ...g }),
            (r) =>
              givenWords(
                r.rows,
                g.people.map((p) => p.name)
              )
          )
        }
        onOff={(p) =>
          p.id &&
          act(
            () => io.off(p.id),
            () => `${p.name} is off this job.`
          )
        }
        onAgree={(p) =>
          act(
            () => io.agree(p.id),
            () => `${p.name} is told that day is good.`
          )
        }
      />
      {said && (
        <p role="status" className="text-[0.8125rem] text-[#1A1815] mt-1">
          {said}
        </p>
      )}
    </div>
  );
}

const th = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'}`;
/** The day rent is due at this home. It goes on the calendar every month, for us and for the tenant. */
export function RentDay({ tenancy, onDone = () => {}, save = setRentDay }) {
  const [day, setDay] = useState(tenancy.rent_due_day || 1);
  const [said, setSaid] = useState('');
  return (
    <p className="bg-white border border-[#E8E4DC] p-3 mb-3 text-[0.8125rem] text-[#1A1815]" data-testid="rent-day">
      <label className="inline-flex flex-wrap items-center gap-2">
        Rent is due here on the
        <select
          value={day}
          onChange={async (e) => {
            const d = Number(e.target.value);
            const was = day;
            setDay(d);
            const r = await save(tenancy.id, d);
            if (!r.ok) setDay(was);
            setSaid(r.ok ? 'Saved. It is on the calendar every month.' : `Not saved: ${r.reason}`);
            if (r.ok) onDone();
          }}
          className="border border-[#E8E4DC] bg-white px-2 min-h-[44px] text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2F5D50]"
        >
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={i + 1}>
              {th(i + 1)}
            </option>
          ))}
        </select>
        of every month.
      </label>{' '}
      <span role="status">{said}</span>
    </p>
  );
}
