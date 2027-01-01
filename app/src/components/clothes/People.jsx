// The people: who they are, how we know them, when they came, and what they were given each time.
import React, { useState } from 'react';
import { STAYING, callName, dayWords, findPeople, fullName, longestWait, things } from '../../lib/clothes-ministry.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import PersonForm, { LABEL } from './PersonForm.jsx';
import { lastWords } from './GiveOut.jsx';
import Notes from './Notes.jsx';

function Person({ io, now, p, run, onGive, onBack, church, notes, people }) {
  const [edit, setEdit] = useState(false);
  const [sure, setSure] = useState(null);
  if (edit)
    return (
      <div className={CARD}>
        <PersonForm
          person={p}
          saveWords="Save the change"
          onCancel={() => setEdit(false)}
          onSave={async (change) => {
            const r = await run(() => io.changePerson(p.id, change), 'Changed.');
            if (r.ok) setEdit(false);
          }}
        />
      </div>
    );
  const about = [
    ['Part of', p.from_church ? 'Our church' : 'The community'],
    ['Phone', p.phone],
    ['Email', p.email],
    ['Address', [p.street, p.city, [p.state, p.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')],
    ['Staying', [p.staying !== 'unknown' && STAYING[p.staying], p.place].filter(Boolean).join(' · ')],
    ['How we know them', p.how_known],
    ['A way to reach them', p.reach],
    ['Wears', p.sizes],
    ['What they need', p.needs],
    ['First came', dayWords(p.met_on)],
    ['Times they were given something', String(p.days.length)],
    ['Given in all', things(p.all)],
  ].filter(([, v]) => v);
  return (
    <div className={`${CARD} space-y-3`}>
      <h3 className="text-lg font-bold">{fullName(p)}</h3>
      <p className="text-base">{lastWords(p, now)}</p>
      <dl className="text-base space-y-1">
        {about.map(([k, v]) => (
          <div key={k}>
            <dt className="inline font-semibold">{k}: </dt>
            <dd className="inline">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${MAIN} focus:outline`} onClick={() => onGive(p.id)}>
          Give {callName(p)} something
        </button>
        <button type="button" className={`${BTN} focus:outline`} onClick={() => setEdit(true)}>
          Change this
        </button>
        <button type="button" className={`${BTN} focus:outline`} onClick={onBack}>
          Everybody
        </button>
      </div>
      <h4 className="text-base font-bold">What they were given</h4>
      {!p.days.length && <p className="text-base">Nothing yet.</p>}
      {p.days.map((d) => (
        <div key={d}>
          <p className="text-base font-semibold">{dayWords(d)}</p>
          <ul>
            {p.got
              .filter((g) => g.given_on === d)
              .map((g) => (
                <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5A5751] py-1 text-base">
                  <span>
                    {g.how_many} · {g.what}
                  </span>
                  {sure === g.id ? (
                    <span className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={`${ON} focus:outline`}
                        onClick={() =>
                          run(
                            () => io.takeBack(g.id),
                            g.thing_id
                              ? `${g.what} is back on the shelf. It is kept under Taken off.`
                              : `${g.what} is off their list. It is kept under Taken off.`
                          )
                        }
                      >
                        Yes, they did not get it
                      </button>
                      <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure(null)}>
                        Keep it
                      </button>
                    </span>
                  ) : (
                    <button type="button" className={`${BTN} focus:outline`} aria-label={`${g.what} was a mistake`} onClick={() => setSure(g.id)}>
                      It was a mistake
                    </button>
                  )}
                </li>
              ))}
          </ul>
        </div>
      ))}
      {io.addNote && <Notes io={io} church={church} notes={notes} people={people} run={run} now={now} about={p.id} />}
      {sure === 'forget' ? (
        <div className="border border-[#1A1815] p-3 space-y-2">
          <p className="text-base">
            Their name, the notes about them and everything else about them goes, and cannot come back. The count of what was given stays.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={`${ON} focus:outline`}
              onClick={async () => {
                const r = await run(() => io.forget(p.id), 'Their name and everything about them is gone.');
                if (r.ok) onBack();
              }}
            >
              Yes, take them off
            </button>
            <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure(null)}>
              Keep them
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure('forget')}>
          They asked not to be on the list
        </button>
      )}
    </div>
  );
}

export default function People({ io, now, church, people, run, start, onGive, notes = [] }) {
  const [who, setWho] = useState(start || null);
  const [find, setFind] = useState('');
  const [adding, setAdding] = useState(false);
  const [many, setMany] = useState(50);
  const p = people.find((x) => x.id === who);
  if (p)
    return <Person key={p.id} io={io} now={now} p={p} church={church} notes={notes} people={people} run={run} onGive={onGive} onBack={() => setWho(null)} />;
  const found = findPeople(longestWait(people), find);
  return (
    <div className={`${CARD} space-y-3`}>
      <h3 className="text-lg font-bold">People: {people.length}</h3>
      {adding ? (
        <PersonForm
          start={find}
          people={people}
          onThem={(id) => {
            setAdding(false);
            setWho(id);
          }}
          saveWords="Save them"
          onCancel={() => setAdding(false)}
          onSave={async (x) => {
            const r = await run(() => io.addPerson(church, x), `${callName(x)} is on the list.`);
            if (!r.ok) return;
            setAdding(false);
            setWho(r.data.id);
          }}
        />
      ) : (
        <>
          <label className={LABEL}>
            Find them by name, phone or where they are staying
            <input className={`${FIELD} focus:outline`} value={find} autoComplete="off" onChange={(e) => setFind(e.target.value)} />
          </label>
          <button type="button" className={`${BTN} focus:outline`} onClick={() => setAdding(true)}>
            Somebody new
          </button>
          <p className="text-base">{people.length ? 'Whoever has waited longest is first.' : 'Nobody is written down yet.'}</p>
          <ul className="space-y-2">
            {found.slice(0, many).map((x) => (
              <li key={x.id}>
                <button type="button" className={`${BTN} w-full py-2 text-left focus:outline`} onClick={() => setWho(x.id)}>
                  <span className="block text-base font-bold">{fullName(x)}</span>
                  <span className="block font-normal">{[x.place, lastWords(x, now)].filter(Boolean).join(' · ')}</span>
                </button>
              </li>
            ))}
          </ul>
          {found.length > many && (
            <button type="button" className={`${BTN} focus:outline`} onClick={() => setMany(many + 50)}>
              Show more ({found.length - many})
            </button>
          )}
        </>
      )}
    </div>
  );
}
