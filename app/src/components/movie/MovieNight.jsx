// Church > Movie Night (DR-2583). Darrell 2026-12-30: "pick the exact seat they want... we're not turning anybody away."
// A gift holds the exact seat. Somebody who cannot give says how many are coming, and sits where a seat is open.
import React, { useCallback, useEffect, useState } from 'react';
import { GIVING_CHANNELS } from '../../lib/giving.js';
import {
  WHY,
  askForSeats,
  countRoom,
  keepCode,
  keptCodes,
  letSeatsGo,
  money,
  mySeats,
  nightWords,
  openNights,
  readMoney,
  seatsWords,
} from '../../lib/movie-night.js';
import { BTN, CARD, FIELD, MAIN, ON, RING } from '../wall/wall-look.js';
import { Practice, SeeTheSeats } from './BeforeANight.jsx';
import MovieOffice from './MovieOffice.jsx';
import MovieVote from './MovieVote.jsx';
import MovieVoteOffice from './MovieVoteOffice.jsx';
import SeatMap, { WhereYouSit } from './SeatMap.jsx';

const LIVE = { openNights, askForSeats, mySeats, letSeatsGo };
const STATE = {
  waiting: 'Held for you. Give to keep them.',
  got: 'Your gift came. The seats are yours.',
  kept: 'You are on the list.',
  ran_out: 'The time to give ran out, so these seats opened again. You can pick seats again.',
  let_go: 'You let these go.',
  called_off: 'This movie night was called off. The church office can help you with a gift you already gave.',
};

export function HowToGive({ code, cents }) {
  return (
    <div data-testid="how-to-give">
      <p className="text-base text-[#1A1815]">
        Give {money(cents)} by any of these, and write <strong>{code}</strong> in the note, so the office knows it is yours:
      </p>
      <div className="flex flex-wrap gap-2 my-2">
        {GIVING_CHANNELS.map((c) => (
          <a key={c.id} href={c.url} target="_blank" rel="noreferrer" className={`${BTN} inline-flex items-center`}>
            {c.label}
          </a>
        ))}
      </div>
      <p className="text-sm text-[#5A5751]">You give on their page, not here. The office marks it when it comes.</p>
    </div>
  );
}

function MySeats({ codes, api, onChanged, practice = false }) {
  const [rows, setRows] = useState([]);
  const [typed, setTyped] = useState('');
  const [said, setSaid] = useState('');
  const [sure, setSure] = useState('');
  const load = useCallback(async () => {
    const got = await Promise.all(codes.map((c) => api.mySeats(c)));
    setRows(got.filter((r) => r.ok && r.data).map((r) => r.data));
  }, [api, codes]);
  useEffect(() => {
    load();
  }, [load]);
  const find = async (e) => {
    e.preventDefault();
    const r = await api.mySeats(typed);
    if (!r.ok) return setSaid(WHY.offline);
    if (!r.data) return setSaid('We do not see that code. Please check it.');
    setSaid('');
    setTyped('');
    onChanged(practice ? codes : keepCode(r.data.code));
  };
  const letGo = async (code) => {
    const r = await api.letSeatsGo(code);
    setSure('');
    setSaid(
      r.ok && r.data ? 'Those seats are open for somebody else now.' : 'That did not go through. If you already gave, please speak with the church office.'
    );
    await load();
    onChanged(practice ? codes : keptCodes());
  };
  // On a real night the office marks this when the gift comes.
  const giftCame = async (code) => {
    await api.giftCame(code);
    await load();
  };
  return (
    <section className={`${CARD} mt-4`} aria-label="My seats">
      <h3 className="text-lg font-bold text-[#1A1815]">My tickets</h3>
      {rows.map((r) => (
        <div key={r.code} className="border-t border-[#E8E4DC] py-3 text-[#1A1815]" data-testid="my-seats">
          <div className="border-2 border-[#1A1815] p-3 mb-2" data-testid="ticket">
            <p className="text-lg font-bold">{r.title}</p>
            <p className="text-base">
              {nightWords(r.starts_at)}
              {r.place ? ` · ${r.place}` : ''}
            </p>
            <p className="text-base font-semibold">{r.seats.length ? seatsWords(r.room, r.seats) : `${r.people} coming, any open seat`}</p>
            <p className="text-3xl font-bold tracking-widest my-1">{r.code}</p>
            <p className="text-sm mb-2">Show this at the door.</p>
            <WhereYouSit room={r.room} seats={r.seats} />
          </div>
          <p className="text-base">
            {STATE[r.state]}
            {r.state === 'waiting' && r.until ? ` Give by ${nightWords(r.until)}.` : ''}
          </p>
          {r.state === 'waiting' && !practice && <HowToGive code={r.code} cents={r.gift_cents} />}
          {r.state === 'waiting' && practice && (
            <div>
              <p className="text-base">
                On a real night, the church’s ways to give show here, with {money(r.gift_cents)} and the code {r.code}.
              </p>
              <button type="button" className={`${BTN} focus:outline my-2`} onClick={() => giftCame(r.code)}>
                Practice: the gift came
              </button>
            </div>
          )}
          {(r.state === 'waiting' || r.state === 'kept') &&
            (sure === r.code ? (
              <div className="flex flex-wrap gap-2 mt-2">
                <button type="button" className={ON} onClick={() => letGo(r.code)}>
                  Yes, let them go
                </button>
                <button type="button" className={BTN} onClick={() => setSure('')}>
                  Keep them
                </button>
              </div>
            ) : (
              <button type="button" className={`${BTN} mt-2`} onClick={() => setSure(r.code)}>
                I cannot come
              </button>
            ))}
        </div>
      ))}
      <form onSubmit={find} className="flex flex-wrap gap-2 items-end mt-2" hidden={practice}>
        <label className="text-sm font-semibold text-[#1A1815] flex-1 min-w-[180px]">
          Have a code? Look it up
          <input className={FIELD} value={typed} onChange={(e) => setTyped(e.target.value)} autoCapitalize="characters" autoComplete="off" />
        </label>
        <button type="submit" className={BTN} disabled={!typed.trim()}>
          Find my seats
        </button>
      </form>
      {said && (
        <p role="status" className="text-base text-[#1A1815] mt-2">
          {said}
        </p>
      )}
    </section>
  );
}

function OneNight({ night, api, onHeld, reload }) {
  const [way, setWay] = useState('seat');
  const [step, setStep] = useState('seats'); // pick the seats, then who it is and the gift, as at a theater (DR-2588)
  const [picked, setPicked] = useState([]);
  const [people, setPeople] = useState(1);
  const [gift, setGift] = useState('');
  const [name, setName] = useState('');
  const [reach, setReach] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const free = night.min_cents === 0;
  const count = countRoom(night.room, night.taken);
  const least = night.min_cents * picked.length;
  const cents = gift.trim() ? readMoney(gift) : least;
  const tap = (s) => {
    setSaid(picked.length >= 10 && !picked.includes(s.id) ? WHY.many : '');
    setPicked((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : p.length >= 10 ? p : [...p, s.id]));
  };
  const send = async (e) => {
    e.preventDefault();
    if (way === 'seat' && !picked.length) return setSaid('Tap the seats you want first.');
    if (way === 'seat' && (cents === null || cents < least))
      return setSaid(`The gift for ${picked.length} ${picked.length === 1 ? 'seat is' : 'seats is'} ${money(least)} or more.`);
    setBusy(true);
    const r = await api.askForSeats({
      night: night.id,
      name,
      reach,
      seats: way === 'seat' ? picked : [],
      people: way === 'seat' ? picked.length : people,
      giftCents: way === 'seat' ? cents : 0,
    });
    setBusy(false);
    if (r?.ok) {
      setPicked([]);
      setGift('');
      setStep('seats');
      return onHeld(r.code);
    }
    if (r?.why === 'taken') {
      setStep('seats');
      setPicked((p) => p.filter((s) => !(r.seats || []).includes(s)));
      reload();
    }
    setSaid(WHY[r?.why] || WHY.offline);
  };
  const c = night.cause;
  const paying = way === 'come' || step === 'you';
  const chosen = `${picked.length} ${picked.length === 1 ? 'seat' : 'seats'}: ${seatsWords(night.room, picked)}`;
  const held = count.all - count.open;
  const steps = way === 'come' ? null : ['Seats', 'You', 'Ticket'];
  return (
    <section className={CARD} data-testid="movie-night">
      <h3 className="text-xl font-bold text-[#1A1815]">{night.title}</h3>
      <p className="text-base text-[#1A1815]">
        {nightWords(night.starts_at)}
        {night.place ? ` · ${night.place}` : ''}
      </p>
      {night.about && <p className="text-base text-[#1A1815] whitespace-pre-line mt-1">{night.about}</p>}
      {c && (
        <div className="mt-2 text-base text-[#1A1815]" data-testid="movie-cause">
          <strong>What your gift does:</strong> {c.name}. {c.why}
          {c.goal_cents > 0 && (
            <p>
              {money(c.got_cents)} received of {money(c.goal_cents)}.
            </p>
          )}
        </div>
      )}
      {night.status === 'called_off' ? (
        <p role="status" className="text-lg font-bold text-[#1A1815] mt-3">
          This movie night was called off.
        </p>
      ) : (
        <form onSubmit={send} className="mt-3">
          <div className="border border-[#5A5751] h-3 mb-1" role="img" aria-label={`${held} of ${count.all} seats are held`}>
            <div className="h-full bg-[#1A1815]" style={{ width: `${count.all ? (held / count.all) * 100 : 0}%` }} />
          </div>
          <p className="text-base text-[#1A1815]">
            {count.open ? `${count.open} of ${count.all} seats are open.` : `Every seat is held. All ${count.all} are taken.`}{' '}
            {free ? 'Seats are free.' : `A gift of ${money(night.min_cents)} or more for each seat holds the exact seat you pick.`}
          </p>
          {!free && step === 'seats' && (
            <div className="flex flex-wrap gap-2 my-3" role="group" aria-label="How you are coming">
              <button type="button" aria-pressed={way === 'seat'} className={`${way === 'seat' ? ON : BTN} focus:outline`} onClick={() => setWay('seat')}>
                Give and pick my seat
              </button>
              <button type="button" aria-pressed={way === 'come'} className={`${way === 'come' ? ON : BTN} focus:outline`} onClick={() => setWay('come')}>
                Come without giving
              </button>
            </div>
          )}
          {steps && (
            <ol className="flex border border-[#1A1815] my-3" aria-label="Steps">
              {steps.map((w, i) => {
                const now = (step === 'you' ? 1 : 0) === i;
                return (
                  <li key={w} aria-current={now ? 'step' : undefined} className={`flex-1 text-center py-2 text-sm font-bold ${now ? 'bg-[#1A1815] text-white' : 'text-[#5A5751]'}`}>
                    {i + 1}. {w}
                  </li>
                );
              })}
            </ol>
          )}
          {way === 'seat' ? (
            <>
              {step === 'seats' && (
                <>
                  <SeatMap room={night.room} taken={night.taken} picked={picked} onTap={tap} />
                  <div className="sticky bottom-0 z-10 bg-white border-2 border-[#1A1815] p-3 my-3 flex items-center justify-between gap-2" data-testid="seat-cart">
                    <p role="status" className="min-w-0 text-base font-semibold text-[#1A1815]">
                      {picked.length ? chosen : 'Tap the seats you want'}
                      {picked.length > 0 && !free && <span className="block">Gift: {money(least)} or more</span>}
                    </p>
                    <button type="button" className={`${MAIN} focus:outline`} disabled={!picked.length} onClick={() => setStep('you')}>
                      Continue
                    </button>
                  </div>
                </>
              )}
              {step === 'you' && (
                <div className="border border-[#1A1815] p-3 my-3">
                  <p className="text-base font-semibold text-[#1A1815]">{chosen}</p>
                  <button type="button" className={`${BTN} focus:outline mt-2`} onClick={() => setStep('seats')}>
                    Change my seats
                  </button>
                </div>
              )}
              {!free && step === 'you' && (
                <label className="block text-sm font-semibold text-[#1A1815] my-2">
                  Your gift{picked.length ? ` (${money(least)} or more)` : ''}
                  <input
                    className={FIELD}
                    inputMode="decimal"
                    value={gift}
                    placeholder={money(least || night.min_cents)}
                    onChange={(e) => setGift(e.target.value)}
                  />
                </label>
              )}
            </>
          ) : (
            <div className="my-2">
              <p className="text-base text-[#1A1815]">
                Everybody is welcome. You sit where a seat is open when you come. If every seat is held, there may not be one, so please come early.
              </p>
              <label className="block text-sm font-semibold text-[#1A1815] my-2">
                How many are coming
                <select className={FIELD} value={people} onChange={(e) => setPeople(Number(e.target.value))}>
                  {Array.from({ length: 10 }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {paying && (
            <>
          <label className="block text-sm font-semibold text-[#1A1815] my-2">
            Your name
            <input className={FIELD} value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block text-sm font-semibold text-[#1A1815] my-2">
            Your cell number or email
            <input className={FIELD} value={reach} autoComplete="tel" onChange={(e) => setReach(e.target.value)} />
          </label>
          <p className="text-sm text-[#5A5751] mb-2">Only the people running movie night see your name and number.</p>
          <button type="submit" className={MAIN} disabled={busy}>
            {busy ? 'One moment' : way === 'seat' ? 'Hold my seats' : 'Tell them we are coming'}
          </button>
            </>
          )}
          {said && (
            <p role="alert" className="text-base font-semibold text-[#1A1815] mt-2">
              {said}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

export default function MovieNight({ canRun = false, church = null, isOffice = false, api = LIVE, office, vote }) {
  const [nights, setNights] = useState(null);
  const [failed, setFailed] = useState(false);
  const [codes, setCodes] = useState(keptCodes);
  const [held, setHeld] = useState('');
  const [looked, setLooked] = useState(0); // the church changed the list, so the vote reads it again
  const load = useCallback(async () => {
    const r = await api.openNights();
    setFailed(!r.ok);
    if (r.ok) setNights(r.data || []);
  }, [api]);
  useEffect(() => {
    load();
    const t = setInterval(() => document.visibilityState !== 'hidden' && load(), 30000);
    return () => clearInterval(t);
  }, [load]);
  const onHeld = (code) => {
    setHeld(code);
    setCodes(keepCode(code));
    load();
  };
  // A ticket just made comes before the seats, so nobody has to look for it.
  const tickets = <MySeats codes={codes} api={api} onChanged={setCodes} />;
  return (
    <div>
      <h2 className="text-2xl font-bold text-[#1A1815] mb-1">Movie Night</h2>
      {held && (
        <div role="status" className={`${CARD} mb-4 border-2`} data-testid="held">
          <p className="text-lg font-bold text-[#1A1815]">You are on the list. Your code is {held}.</p>
          <p className="text-base text-[#1A1815]">Please keep it. Your ticket is next, and stays under “My tickets” on this phone.</p>
          <button type="button" className={`${BTN} mt-2`} onClick={() => setHeld('')}>
            OK
          </button>
        </div>
      )}
      {held && <div className="mb-4">{tickets}</div>}
      {failed && (
        <div role="alert" className="text-base text-[#1A1815] my-3">
          We could not reach the church’s list.{' '}
          <button type="button" className={`min-h-[44px] underline font-semibold ${RING}`} onClick={load}>
            Try again
          </button>
        </div>
      )}
      {nights?.length === 0 && <p className="text-base text-[#1A1815] my-3">No movie night is open yet. When the church sets one, you pick your seats here.</p>}
      {nights?.length === 0 && <SeeTheSeats />}
      {canRun && <Practice Night={OneNight} Tickets={MySeats} />}
      <div className="space-y-4">
        {(nights || []).map((n) => (
          <OneNight key={n.id} night={n} api={api} onHeld={onHeld} reload={load} />
        ))}
      </div>
      {!held && tickets}
      <MovieVote fresh={looked} {...(vote ? { api: vote } : {})} />
      {canRun && <MovieVoteOffice onChanged={() => setLooked((n) => n + 1)} {...(vote ? { api: vote } : {})} />}
      {canRun && <MovieOffice isOffice={isOffice} church={church} onChanged={load} {...(office ? { api: office } : {})} />}
    </div>
  );
}
