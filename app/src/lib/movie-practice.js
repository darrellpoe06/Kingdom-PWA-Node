// A practice movie night (DR-2622). Darrell 2026-12-31: "we need to be able to test that before we have a movie night."
// It answers the way the church's list does, from this page's memory only: nothing is saved, nobody is told, no seat or gift is real.
import { COUNTED, countRoom } from './movie-night.js';

const DAY = 86400000;

/** The same four questions the real night asks, and `giftCame`, which the office does on a real one. */
export function practiceNight({ now = Date.now(), giftCents = 500, room = COUNTED['north-sanctuary'] } = {}) {
  const starts = new Date(now + 7 * DAY);
  starts.setMinutes(0, 0, 0);
  const night = {
    id: 'practice',
    title: 'Practice movie night',
    about: '',
    starts_at: starts.toISOString(),
    place: 'Main sanctuary',
    room,
    min_cents: giftCents,
    status: 'open',
    cause: null,
  };
  // A few seats are already held, so a taken seat can be seen and tried.
  const before = ['2-3-4', '2-3-5', '3-1-1', '3-1-2', '3-1-3'].filter((id) => countRoom(room, [id]).open < countRoom(room).open);
  const holds = new Map();
  const taken = () => [
    ...before,
    ...[...holds.values()].filter((h) => h.state === 'waiting' || h.state === 'kept' || h.state === 'got').flatMap((h) => h.seats),
  ];
  const set = (code, state) => {
    if (!holds.has(code)) return false;
    holds.set(code, { ...holds.get(code), state });
    return true;
  };
  return {
    openNights: async () => ({ ok: true, data: [{ ...night, taken: taken() }] }),
    askForSeats: async ({ name, reach, seats, people, giftCents: cents }) => {
      if (!String(name || '').trim() || !String(reach || '').trim()) return { ok: false, why: 'who' };
      if (seats.length > 10) return { ok: false, why: 'many' };
      const gone = seats.filter((s) => taken().includes(s));
      if (gone.length) return { ok: false, why: 'taken', seats: gone };
      if (cents < seats.length * giftCents) return { ok: false, why: 'gift' };
      const code = `TRY${String(holds.size + 1).padStart(3, '0')}`;
      const state = seats.length && giftCents ? 'waiting' : 'kept';
      holds.set(code, {
        code,
        title: night.title,
        starts_at: night.starts_at,
        place: night.place,
        room,
        people,
        seats,
        gift_cents: cents,
        until: new Date(now + DAY).toISOString(),
        state,
      });
      return { ok: true, code };
    },
    mySeats: async (code) => ({ ok: true, data: holds.get(String(code).trim().toUpperCase()) || null }),
    letSeatsGo: async (code) => ({ ok: true, data: set(code, 'let_go') }),
    giftCame: async (code) => ({ ok: true, data: set(code, 'got') }),
  };
}
