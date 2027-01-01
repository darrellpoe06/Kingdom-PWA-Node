// The clothing store (DR-2610). Darrell 2026-12-31: "I would like it to be where the people can just literally just shop, even in the
// church... give to each other first and then give to the community." Nothing here has a price.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import * as store from '../../lib/clothes-store.js';
import { WHO_FOR, dayWords } from '../../lib/clothes-ministry.js';
import { churchDateKey } from '../../lib/home-week.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import { whoToWrite } from '../../lib/clothes-giving.js';
import { colorsOf } from '../../lib/clothes-choices.js';
import { ColorFilter } from './ColorTaps.jsx';
import { LABEL } from './PersonForm.jsx';
import WriteTo from './WriteTo.jsx';

const FEW = 24;
const KINDS = [['all', 'Everything'], ...Object.entries(WHO_FOR).filter(([k]) => k !== 'anyone')];

function Thing({ t, look, onWant, busy }) {
  const [n, setN] = useState(1);
  return (
    <li className="border border-[#5A5751] bg-white p-2 space-y-2 text-base">
      {look ? (
        <img src={look} alt={t.what} loading="lazy" className="w-full h-44 object-cover" />
      ) : (
        <div className="w-full h-44 flex items-center justify-center text-sm text-[#5A5751] border border-[#E8E4DC]">No picture</div>
      )}
      <p>
        <strong>{t.what}</strong>
        <span className="block text-sm">
          {[WHO_FOR[t.who_for], t.size && `size ${t.size}`, ...(t.colors || []), t.left > 1 && `${t.left} left`].filter(Boolean).join(' · ')}
        </span>
      </p>
      {t.church_first && <p className="text-sm text-[#5A5751]">The church chooses first until {dayWords(churchDateKey(new Date(t.church_until)))}</p>}
      {t.mine ? (
        <p className="text-sm">You are giving this.</p>
      ) : (
        <>
          {t.left > 1 && (
            <label className={LABEL}>
              How many?
              <select className={`${FIELD} focus:outline`} value={n} onChange={(e) => setN(Number(e.target.value))}>
                {Array.from({ length: Math.min(t.left, 20) }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            disabled={busy}
            aria-label={`I would like this: ${t.what}`}
            className={`${MAIN} w-full px-2 focus:outline`}
            onClick={() => onWant(t, Math.min(n, t.left))}
          >
            I would like this
          </button>
        </>
      )}
    </li>
  );
}

const ROADS = { ...store, whoToWrite };

export default function ClothesStore({ io = ROADS, signedIn, onSignIn }) {
  const [had, setHad] = useState(null);
  const [write, setWrite] = useState({ people: [] });
  const [looks, setLooks] = useState({});
  const [who, setWho] = useState('all');
  const [words, setWords] = useState('');
  const [color, setColor] = useState('');
  const [many, setMany] = useState(FEW);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const read = useCallback(async () => {
    const got = await io.readStore();
    if (got?.chosen.length) io.whoToWrite?.().then((w) => w && setWrite(w));
    if (got) setHad(got);
    else setSaid('We could not open the store. Please try again.');
  }, [io]);
  useEffect(() => {
    if (signedIn) read();
  }, [signedIn, read]);
  const found = useMemo(() => store.lookFor(had?.things || [], { who, words, color }), [had, who, words, color]);
  const shown = found.slice(0, many);
  const key = [...(had?.chosen || []), ...shown]
    .map((t) => t.pictures?.[0])
    .filter(Boolean)
    .join('|');
  useEffect(() => {
    let on = true;
    if (key) io.lookAt(key.split('|')).then((l) => on && setLooks((old) => ({ ...old, ...l })));
    return () => {
      on = false;
    };
  }, [io, key]);
  if (!signedIn)
    return (
      <section className={`${CARD} space-y-2`} aria-label="Clothing store">
        <h3 className="text-lg font-bold">Clothing store</h3>
        <p className="text-base">Everything here is free. Sign in, or make an account, to look and choose.</p>
        <button type="button" className={`${MAIN} focus:outline`} onClick={onSignIn}>
          Sign in or make an account
        </button>
      </section>
    );
  const act = async (go, done) => {
    setBusy(true);
    const r = await go();
    await read();
    setBusy(false);
    setSaid(r.ok ? done : store.WHY[r.why] || store.WHY['not-saved']);
  };
  return (
    <section className={`${CARD} space-y-3 text-[#1A1815]`} aria-label="Clothing store" data-testid="clothes-store">
      <h3 className="text-lg font-bold">Clothing store</h3>
      <p className="text-base">
        Everything here is free. Our church chooses first, and what is left goes to the community. Nobody here is told who chose what, only the clothes
        ministry.
      </p>
      <p role="status" className={said ? 'text-base font-semibold' : 'sr-only'}>
        {said}
      </p>
      {had?.chosen.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-base font-bold">What you chose</h4>
          <ul className="space-y-2">
            {had.chosen.map((k) => (
              <li key={k.id} className="flex items-start gap-3 border-b border-[#5A5751] pb-2 text-base">
                {looks[k.pictures?.[0]] && <img src={looks[k.pictures[0]]} alt="" className="w-16 h-16 object-cover border border-[#5A5751]" />}
                <span className="flex-1 min-w-0">
                  <strong>
                    {k.what}
                    {k.how_many > 1 ? ` (${k.how_many})` : ''}
                  </strong>
                  <span className="block">{store.whereMineIs(k)}</span>
                </span>
                {k.status === 'wants' && (
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Let go of ${k.what}`}
                    className={`${BTN} focus:outline`}
                    onClick={() => act(() => io.letGo(k.id), `${k.what} is there for somebody else.`)}
                  >
                    Let it go
                  </button>
                )}
              </li>
            ))}
          </ul>
          <WriteTo people={write.people} church={write.church} about="About what I chose in the store: " />
        </div>
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Who is it for?">
        {KINDS.map(([k, w]) => (
          <button key={k} type="button" aria-pressed={who === k} className={`${who === k ? ON : BTN} focus:outline`} onClick={() => setWho(k)}>
            {w}
          </button>
        ))}
      </div>
      <ColorFilter colors={colorsOf(had?.things || [])} at={color} onColor={setColor} />
      <label className={LABEL}>
        What are you looking for?
        <input type="search" className={`${FIELD} focus:outline`} value={words} placeholder="Coat, or size 10" onChange={(e) => setWords(e.target.value)} />
      </label>
      {had && found.length === 0 && (
        <p className="text-base">
          {had.things.length ? 'Nothing like that right now. Try another kind.' : 'The store is empty right now. Be the first to give something, just below.'}
        </p>
      )}
      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {shown.map((t) => (
          <Thing
            key={t.id}
            t={t}
            look={looks[t.pictures?.[0]]}
            busy={busy}
            onWant={(x, n) => act(() => io.want(x.id, n), `${x.what} is kept for you. The clothes ministry is told.`)}
          />
        ))}
      </ul>
      {found.length > many && (
        <button type="button" className={`${BTN} focus:outline`} onClick={() => setMany(many + FEW)}>
          Show more ({found.length - many})
        </button>
      )}
    </section>
  );
}
