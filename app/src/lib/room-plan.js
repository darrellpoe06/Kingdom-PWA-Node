// The room as it looks (DR-2614). Darrell 2026-12-31: "Make the room look like it does... so people know where they are."
// One unit is one chair. The screen is at the top, as somebody in a seat faces it. A part of the room says where its front row stands
// (`at`), how far it is turned toward the platform (`turn`, in degrees) and after which row people walk across (`cross`).
import { drawRoom } from './movie-night.js';

const ROW = 1.3; // from one row to the next
const WALK = 1.7; // a way across between two rows

/** What people see around the chairs, so they can tell where they are. From the photos of December 31, 2026. */
export const AROUND = Object.freeze({
  sanctuary: [
    { is: 'floor', x: -12, y: -7.2, w: 24, h: 5.4, words: '' },
    { is: 'screen', x: -6, y: -8, w: 12, h: 1.5, words: 'Big screen' },
    { is: 'screen', x: -21, y: -7, w: 7.5, h: 1.3, words: 'Screen' },
    { is: 'screen', x: 13.5, y: -7, w: 7.5, h: 1.3, words: 'Screen' },
    { is: 'thing', x: -2, y: -4.4, w: 4, h: 1.4, words: 'Pulpit' },
    { is: 'thing', x: 6.2, y: -5.6, w: 5.2, h: 2, words: 'Band' },
    { is: 'door', x: -25, y: -4.2, w: 3.8, h: 1.2, words: 'Door' },
    { is: 'door', x: 21.2, y: -4.2, w: 3.8, h: 1.2, words: 'Door' },
    { is: 'thing', x: -5, y: 19.6, w: 10, h: 1.8, words: 'Sound booth' },
    { is: 'rail', x: -25, y: 23.4, w: 50, h: 0.3, words: '' },
    { is: 'words', x: -5, y: 23.9, w: 10, h: 1.4, words: 'Balcony' },
    // Darrell marked these on the picture: a door on each side wall, and the main doors, where most people come in, on the floor below
    // the balcony. The front restrooms are outside the side doors, one each side, and not behind the platform; the other two are at the back.
    { is: 'door', x: -23.1, y: -1, w: 1.6, h: 4.6, words: 'Door', turn: -90 },
    { is: 'door', x: 21.5, y: -1, w: 1.6, h: 4.6, words: 'Door', turn: 90 },
    { is: 'thing', x: -25.2, y: -1, w: 1.8, h: 8.4, words: 'Restrooms', turn: -90 },
    { is: 'thing', x: 23.4, y: -1, w: 1.8, h: 8.4, words: 'Restrooms', turn: 90 },
    { is: 'thing', x: -25, y: 32.2, w: 8.4, h: 1.8, words: 'Restrooms' },
    { is: 'thing', x: 16.6, y: 32.2, w: 8.4, h: 1.8, words: 'Restrooms' },
    { is: 'door', x: -25, y: 28.4, w: 8.4, h: 1.8, words: 'Main doors' },
    { is: 'words', x: -25, y: 30.4, w: 8.4, h: 1.2, words: 'under the balcony', small: true },
    { is: 'door', x: 16.6, y: 28.4, w: 8.4, h: 1.8, words: 'Main doors' },
    { is: 'words', x: 16.6, y: 30.4, w: 8.4, h: 1.2, words: 'under the balcony', small: true },
  ],
});

/** Every seat with its middle (x, y) and turn; each part with where its name goes. Null for a room nobody has described. */
export function planOf(room, taken = []) {
  const around = AROUND[room?.look];
  if (!around) return null;
  const told = room.sections || [];
  let extra = 0;
  const parts = drawRoom(room, taken).map((p, i) => {
    const s = told[i] || {};
    const wide = Math.max(1, ...p.rows.map((r) => r.seats.length));
    // A part the office added by hand stands behind the rest until somebody says where it is.
    const [cx, cy] = Array.isArray(s.at) ? s.at : [0, 31 + extra];
    if (!Array.isArray(s.at)) extra += p.rows.length * ROW + 2;
    const turn = Number(s.turn) || 0;
    const a = (turn * Math.PI) / 180;
    const place = (dx, dy) => ({ x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) });
    let down = 0;
    const seats = p.rows.flatMap((r, ri) => {
      if (ri) down += ROW + (s.cross === ri ? WALK : 0);
      const n = r.seats.length;
      return r.seats.map((seat, k) => ({ ...seat, ...place(k - (n - 1) / 2, down), turn, letter: r.letter, first: k === 0 }));
    });
    return { ...p, i, seats, turn, name: p.name, says: place(0, down + 1.5), box: { ...place(0, down / 2), w: wide + 0.6, h: down + 1.6 } };
  });
  const xs = [...parts.flatMap((p) => p.seats.flatMap((s) => [s.x - 1.4, s.x + 1])), ...around.flatMap((o) => [o.x, o.x + o.w])];
  const ys = [...parts.flatMap((p) => p.seats.map((s) => s.y + 2.4)), ...around.flatMap((o) => [o.y, o.y + o.h])];
  const left = Math.min(...xs) - 0.5;
  const top = Math.min(...ys) - 0.5;
  return { parts, around, left, top, wide: Math.max(...xs) + 0.5 - left, high: Math.max(...ys) + 0.5 - top };
}
