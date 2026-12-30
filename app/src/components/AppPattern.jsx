// One app, one kind of person at a time: what they open most, when they come, where it broke, and what nobody opened (DR-2536).
import React, { useEffect, useState } from 'react';
import SectionTabs from './SectionTabs.jsx';
import { busyLine, notOpened, propertyPage, roleWords, whereItIs } from '../lib/app-patterns.js';
import { saidOf } from './PersonVisits.jsx';
import { dayLabel } from '../lib/person-onboarding.js';

const LINE = 'text-sm text-[#1A1815] mt-1';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const said = (x, role) => propertyPage(x.name, role) || saidOf(x);

function Names({ list, role, door }) {
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, 6);
  return (
    <>
      <ol className="list-decimal pl-5">
        {shown.map((x) => {
          const to = whereItIs({ name: x.name, kind: /^lesson\/|\//.test(x.name) || !x.name.includes('.') ? 'view' : 'use', door });
          return (
            <li key={x.name} className="text-sm text-[#1A1815] py-1">
              {to ? (
                <a href={to} className="underline focus:outline focus:outline-2 focus:outline-[#B85838]">
                  {said(x, role)}
                </a>
              ) : (
                said(x, role)
              )}
              <span className={SMALL}>
                , {plural(x.n, 'time')} by {plural(x.people, 'person', 'people')}
              </span>
            </li>
          );
        })}
      </ol>
      {list.length > 6 && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          className="min-h-[44px] text-sm underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
        >
          {all ? 'Show the first 6' : `Show all ${list.length}`}
        </button>
      )}
    </>
  );
}

function Group({ g, door, since }) {
  const unused = notOpened(door, g.role, g.opened);
  return (
    <div data-testid={`group-${g.role}`}>
      <p className={LINE}>
        {plural(g.people, 'person', 'people')}, {plural(g.visits, 'visit')}. {busyLine(g.hours)}
      </p>
      {door === 'tlc' ? (
        <p className={SMALL}>What someone opens in the therapy app is private, so it is not shown.</p>
      ) : (
        <>
          <h5 className="text-sm font-semibold text-[#1A1815] mt-2">Opened most</h5>
          {g.opened.length ? <Names list={g.opened} role={g.role} door={door} /> : <p className={SMALL}>Which pages was not counted in this time.</p>}
          <h5 className="text-sm font-semibold text-[#1A1815] mt-2">Where it broke for them</h5>
          {g.trouble.length ? (
            <Names list={g.trouble} role={g.role} door={door} />
          ) : (
            <p className={SMALL}>{since ? `No error since ${dayLabel(since)}, when counting began.` : 'Errors have only just begun to be counted.'}</p>
          )}
          {unused.length > 0 && (
            <p className={`${SMALL} mt-2`} data-testid="nobody-opened">
              Nobody here opened: {unused.join(', ')}.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default function AppPattern({ door, days, ask, token }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let alive = true;
    setGot(null);
    ask('admin_app_pattern', { p_door: door, p_days: days }, token)
      .then(({ data, error }) => alive && setGot(error || !data ? { why: true } : data))
      .catch(() => alive && setGot({ why: true }));
    return () => {
      alive = false;
    };
  }, [ask, door, days, token]);
  if (!got) return <p className={SMALL}>Reading&hellip;</p>;
  if (got.why) return <p className={SMALL}>What each kind of person opens could not be read just now.</p>;
  if (!got.groups?.length) return null;
  return (
    <div className="mt-2" data-testid={`pattern-${door}`}>
      <SectionTabs
        variant="sub"
        ariaLabel="One kind of person at a time"
        idBase={`kind-${door}`}
        defaultId={(got.groups.find((g) => !['owner', 'admin'].includes(g.role)) || got.groups[0]).role}
        sections={got.groups.map((g) => ({
          id: g.role,
          label: `${roleWords(g.role)} (${g.people})`,
          render: () => <Group g={g} door={door} since={got.trouble_since} />,
        }))}
      />
    </div>
  );
}
