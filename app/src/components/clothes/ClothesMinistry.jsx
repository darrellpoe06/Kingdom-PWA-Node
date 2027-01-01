// The clothes ministry (DR-2586): give something to a person, write down what came in, know the people, and see how it is spread.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import * as clothes from '../../lib/clothes-ministry.js';
import { answerGift, sayItWorks, setMeet, whyNot } from '../../lib/clothes-giving.js';
import * as store from '../../lib/clothes-store.js';
import { CARD, BTN, ON } from '../wall/wall-look.js';
import Chosen from './Chosen.jsx';
import GiveOut from './GiveOut.jsx';
import BeingGiven from './BeingGiven.jsx';
import GiveClothes from './GiveClothes.jsx';
import CameIn from './CameIn.jsx';
import People from './People.jsx';
import TheList from './TheList.jsx';
import TakenOff from './TakenOff.jsx';
import Notes from './Notes.jsx';
import Record from './Record.jsx';
import HowItIsSpread from './HowItIsSpread.jsx';

const PARTS = [
  ['mine', 'Give something'],
  ['gifts', 'Being given'],
  ['chosen', 'Chosen'],
  ['in', 'What came in'],
  ['give', 'Hand something out'],
  ['people', 'People'],
  ['notes', 'Notes'],
  ['record', 'What we gave out'],
  ['spread', 'How it is spread'],
  ['list', 'Change the list'],
  ['off', 'Taken off'],
];

const ROADS = { ...clothes, answerGift, setMeet, sayItWorks, handed: store.handed, letGo: store.letGo, openNow: store.openNow, showIt: store.showIt };

export default function ClothesMinistry({ io = ROADS, mine, now = clothes.today() }) {
  const [part, setPart] = useState('mine');
  const [had, setHad] = useState(null);
  const [said, setSaid] = useState('');
  const [lost, setLost] = useState(false); // the list did not open: that stays said on every part until it does
  const [person, setPerson] = useState(null);
  const read = useCallback(async () => {
    const r = await io.readClothes();
    setLost(!r.ok);
    if (r.ok) setHad(r);
    else setSaid(r.why === 'offline' ? 'We could not reach the list. What is on the screen may be old. Please try again.' : clothes.plainWhy(r.why));
    return r.ok;
  }, [io]);
  useEffect(() => {
    read();
  }, [read]);
  const gifts = had?.gifts || [];
  const takes = had?.takes || [];
  const waiting = { gifts: gifts.length, chosen: takes.filter((k) => k.status === 'wants').length };
  const shelf = useMemo(() => (had ? clothes.onTheShelf(had.came, had.given, had.takes) : []), [had]);
  const people = useMemo(() => (had ? clothes.withHistory(had.people, had.given, now) : []), [had, now]);
  /** Do one thing, say how it went, and read the list again so the counts are right. */
  const run = async (go, done) => {
    setSaid('');
    const r = await go();
    await read();
    setSaid(r.ok ? done : r.why === 'moved' ? store.WHY.moved : ['answered', 'pickup', 'plan-moved'].includes(r.why) ? whyNot(r.why) : clothes.plainWhy(r.why));
    return r;
  };
  const open = (id, where) => {
    setPerson(id);
    setPart(where);
    setSaid('');
  };
  const all = { io, now, church: had?.church, shelf, people, run };
  return (
    <section aria-label="Clothes ministry" className="space-y-4 text-[#1A1815]">
      <div className={CARD}>
        <h2 className="text-xl font-bold">Clothes ministry</h2>
        <p className="text-base">Only whoever runs this ministry and the church office can open this.</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {PARTS.map(([key, words]) => (
            <button key={key} type="button" aria-pressed={part === key} className={`${part === key ? ON : BTN} focus:outline`} onClick={() => open(null, key)}>
              {words}
              {waiting[key] > 0 ? ` (${waiting[key]})` : ''}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className={said ? `${CARD} text-base font-semibold` : 'sr-only'}>
        {said}
      </p>
      {part === 'mine' && <GiveClothes io={mine} signedIn onGiven={read} />}
      {part === 'list' && <TheList io={io.loadChoices ? io : undefined} />}
      {part === 'off' && <TakenOff io={io.takenOff && io.loadChoices ? io : undefined} onBack={read} />}
      {!had && !['mine', 'list', 'off'].includes(part) && (
        <div className={CARD}>
          <p className="text-base mb-2">{lost ? 'The list is not open yet. We could not reach it.' : 'Opening the list…'}</p>
          {lost && (
            <button type="button" className={`${BTN} focus:outline`} onClick={read}>
              Try again
            </button>
          )}
        </div>
      )}
      {had && part === 'give' && <GiveOut key={person || 'any'} {...all} start={person} onPerson={(id) => open(id, 'people')} />}
      {had && part === 'gifts' && <BeingGiven gifts={gifts} io={io} run={run} church={had.church} />}
      {had && part === 'chosen' && <Chosen takes={takes} io={io} run={run} church={had.church} />}
      {had && part === 'in' && <CameIn {...all} given={had.given} takes={takes} firsts={had.firsts} shows={had.shows} />}
      {had && part === 'people' && <People {...all} notes={had.notes} start={person} onGive={(id) => open(id, 'give')} />}
      {had && part === 'notes' && <Notes io={io} church={had.church} notes={had.notes || []} people={people} run={run} now={now} />}
      {had && part === 'record' && <Record had={had} now={now} />}
      {had && part === 'spread' && <HowItIsSpread {...had} now={now} withPeople={people} onPerson={(id) => open(id, 'people')} />}
    </section>
  );
}
