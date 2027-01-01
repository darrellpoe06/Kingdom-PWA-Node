// What people see before a movie night is set (DR-2622): the room and its seats, for anybody, signed in or not.
// Whoever runs movie night can also go through a practice one, from the first tap to the ticket.
import React, { useMemo, useState } from 'react';
import { COUNTED, countRoom, seatsWords } from '../../lib/movie-night.js';
import { practiceNight } from '../../lib/movie-practice.js';
import { planOf } from '../../lib/room-plan.js';
import { BTN, CARD, MAIN } from '../wall/wall-look.js';
import RoomPicture from './RoomPicture.jsx';
import SeatMap from './SeatMap.jsx';

const ROOM = COUNTED['north-sanctuary'];

export function SeeTheSeats() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState([]);
  const plan = useMemo(() => planOf(ROOM), []);
  const tap = (s) => setPicked((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : p.length >= 10 ? p : [...p, s.id]));
  return (
    <section className={`${CARD} my-4`} data-testid="see-the-seats">
      <h3 className="text-xl font-bold text-[#1A1815]">The seats</h3>
      <p className="text-base text-[#1A1815] mb-3">
        {countRoom(ROOM).all} seats in the main sanctuary. Look around and see where you would like to sit. Nothing is held until a movie night is set.
      </p>
      {open ? (
        <>
          <SeatMap room={ROOM} picked={picked} onTap={tap} />
          <p role="status" className="text-base font-semibold text-[#1A1815] my-3">
            {picked.length ? `You would sit in ${seatsWords(ROOM, picked)}.` : 'Tap a seat to see what it is called.'}
          </p>
          <button type="button" className={`${BTN} focus:outline`} onClick={() => setOpen(false)}>
            Close the seats
          </button>
        </>
      ) : (
        <>
          <RoomPicture plan={plan} onPart={() => setOpen(true)} />
          <button type="button" className={`${MAIN} focus:outline`} onClick={() => setOpen(true)}>
            See the seats
          </button>
        </>
      )}
    </section>
  );
}

/** `Night` and `Tickets` are the real ones, so what is practiced is what people will get. */
export function Practice({ Night, Tickets }) {
  const [api, setApi] = useState(null);
  const [night, setNight] = useState(null);
  const [codes, setCodes] = useState([]);
  const read = async (a) => setNight((await a.openNights()).data[0]);
  const start = (giftCents) => {
    const a = practiceNight({ giftCents });
    setCodes([]);
    setApi(a);
    read(a);
  };
  const keep = (code) => setCodes((c) => [code, ...c.filter((x) => x !== code)]);
  return (
    <section className={`${CARD} my-4`} data-testid="practice-night">
      <h3 className="text-xl font-bold text-[#1A1815]">Try it before a movie night</h3>
      <p className="text-base text-[#1A1815] mb-3">
        Pick seats, give a name, and get a ticket, the way people will. Nothing is saved, nobody is told, and no gift is taken. Only people who run movie night
        see this.
      </p>
      {!night ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`${MAIN} focus:outline`} onClick={() => start(500)}>
            Practice with a $5 gift
          </button>
          <button type="button" className={`${BTN} focus:outline`} onClick={() => start(0)}>
            Practice with free seats
          </button>
        </div>
      ) : (
        <>
          {codes.length > 0 && <Tickets codes={codes} api={api} practice onChanged={() => read(api)} />}
          <div className="mt-4">
            <Night
              night={night}
              api={api}
              reload={() => read(api)}
              onHeld={(code) => {
                keep(code);
                read(api);
              }}
            />
          </div>
          <button
            type="button"
            className={`${BTN} focus:outline mt-3`}
            onClick={() => {
              setNight(null);
              setApi(null);
              setCodes([]);
            }}
          >
            End the practice
          </button>
        </>
      )}
    </section>
  );
}
