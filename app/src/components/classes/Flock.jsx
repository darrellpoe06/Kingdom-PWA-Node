// The whole flock for the church office: every class, who to call, and where a class is set up.
// "Be thou diligent to know the state of thy flocks, and look well to thy herds." (Proverbs 27:23)
import React, { useState } from 'react';
import { BANDS, flockView } from '../../lib/church-class.js';
import { addClass, changeClass, seatTeacher, unseatTeacher } from '../../lib/church-class-sync.js';
import { Btn, Card, FIELD, Say, many } from './ui.jsx';

export default function Flock({ classes, people, instanceId, act, onOpen }) {
  const [f, setF] = useState({ name: '', band: 'child', meets: '' });
  const v = flockView(classes);
  return (
    <div className="space-y-3" data-testid="flock">
      <Card title="The flock">
        <Say>“Be thou diligent to know the state of thy flocks, and look well to thy herds.” Proverbs 27:23 (KJV)</Say>
        {classes.length > 0 ? (
          <p className="text-base text-[#1A1815]">
            {many(v.children, 'child', 'children')} in {many(classes.length, 'class', 'classes')}, {many(v.lessons, 'lesson')} read.
          </p>
        ) : (
          <Say>No class yet. Name the first one below, then seat its teacher.</Say>
        )}
        {v.call.length > 0 && (
          <div data-testid="flock-call">
            <p className="text-sm font-semibold text-[#1A1815]">Give them a call</p>
            <ul>
              {v.call.map((s) => (
                <li key={s.id} className="text-sm text-[#1A1815]">
                  <b>{s.name}</b>, {s.className}: {s.lastSeen ? `not seen in ${s.days} days` : 'added, not seen yet'}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
      {v.rows.map((r) => {
        const c = classes.find((x) => x.id === r.id);
        return (
          <Card key={r.id} title={r.name}>
            <Say>
              {many(r.together.children, 'child', 'children')}
              {r.last.day ? ` · ${r.last.present} came last time` : ''} · {many(r.together.lessons, 'lesson')} read
              {r.together.average !== null ? ` · ${r.together.average}% together` : ''}
            </Say>
            {r.again.length > 0 && (
              <Say>
                Worth teaching again:{' '}
                {r.again
                  .slice(0, 3)
                  .map((l) => l.title || 'a lesson')
                  .join('; ')}
                .
              </Say>
            )}
            <Btn main onClick={() => onOpen(r.id)}>
              Open this class
            </Btn>
            <p className="text-sm text-[#1A1815]">{c.teachers.length ? 'Teachers' : 'No teacher seated yet.'}</p>
            {c.teachers.map((t) => (
              <div key={t.userId} className="flex items-center justify-between gap-2 text-sm text-[#1A1815]">
                {t.name}
                <Btn onClick={() => act(() => unseatTeacher(c.id, t.userId), `${t.name} no longer sees this class.`)}>Take off</Btn>
              </div>
            ))}
            <select
              className={FIELD}
              value=""
              aria-label={`Seat a teacher for ${c.name}`}
              onChange={(e) => {
                const p = people.find((x) => x.userId === e.target.value);
                if (p) act(() => seatTeacher(c.id, p), `${p.name} can see ${c.name}, and only that class.`);
              }}
            >
              <option value="">Seat a teacher…</option>
              {people
                .filter((p) => !c.teachers.some((t) => t.userId === p.userId))
                .map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.name}
                  </option>
                ))}
            </select>
            <Btn onClick={() => act(() => changeClass(c.id, { active: false }), `${c.name} is put away. Its records are kept.`)}>Put this class away</Btn>
          </Card>
        );
      })}
      <Card title="Start a class">
        <form
          className="space-y-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (f.name.trim() && (await act(() => addClass(instanceId, f), `${f.name.trim()} is ready.`))) setF({ ...f, name: '', meets: '' });
          }}
        >
          <input
            className={FIELD}
            maxLength={80}
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
            placeholder="Name of the class"
            aria-label="Name of the class"
          />
          <select className={FIELD} value={f.band} aria-label="Ages" onChange={(e) => setF({ ...f, band: e.target.value })}>
            {BANDS.map((b) => (
              <option key={b.key} value={b.key}>
                {b.label}
              </option>
            ))}
          </select>
          <input
            className={FIELD}
            maxLength={80}
            value={f.meets}
            onChange={(e) => setF({ ...f, meets: e.target.value })}
            placeholder="When it meets (Sundays, 10 AM)"
            aria-label="When it meets"
          />
          <button
            type="submit"
            disabled={!f.name.trim()}
            className="w-full min-h-[44px] bg-[#1A1815] text-white text-sm disabled:opacity-60 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            Start the class
          </button>
        </form>
        <Say>A teacher needs to have signed in to the church app once, so their name is on this list.</Say>
      </Card>
    </div>
  );
}
