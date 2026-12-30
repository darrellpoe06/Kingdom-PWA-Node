// What is ready to go on the wall with nothing typed (DR-2538).
//
// Darrell 2026-12-30: "Do I have to type everything, or should it already have pre-filled in things that I can just easily use? Or
// anybody that's working there can easily use." Every one of these is a start: each word can still be changed before it goes up.
import { nextService } from './home-week.js';

const MIN = 60000;
/** A moment, as the date and time box holds it, on this computer's own clock. */
export const boxTime = (t) => {
  const d = new Date(t);
  return new Date(d.getTime() - d.getTimezoneOffset() * MIN).toISOString().slice(0, 16);
};
const newYear = (now) => new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);

/** Pure: the countdowns one tap away, the one most likely wanted now first. */
export function readyCountdowns(services = [], now = new Date()) {
  const next = nextService(services, now);
  const list = [
    { key: 'five', name: 'We begin in 5 minutes', title: 'We begin in', done: 'Welcome!', look: 'dark', until: boxTime(now.getTime() + 5 * MIN + 59000) },
    {
      key: 'back',
      name: 'Back in 10 minutes',
      title: 'We will be back in',
      done: 'Welcome back!',
      look: 'dark',
      until: boxTime(now.getTime() + 10 * MIN + 59000),
    },
  ];
  if (next) {
    const { label, time } = next.service;
    list.unshift({
      key: 'service',
      name: `${label}, ${next.today ? 'today' : next.dayName} ${time}`,
      title: `${label} begins in`,
      done: 'Welcome!',
      look: 'wine',
      until: boxTime(Math.floor(now.getTime() / MIN) * MIN + next.delta * MIN),
    });
  }
  const year = newYear(now);
  const ny = { key: 'year', name: 'New Year', title: 'Happy New Year in', done: 'Happy New Year!', look: 'night', until: boxTime(year) };
  return year - now < 3 * 1440 * MIN ? [ny, ...list] : [...list, ny];
}

/** The words a service says every week, in the order they are usually needed. */
export const READY_WORDS = Object.freeze([
  ['Welcome', 'We are glad you are here'],
  ['Please silence your phones', 'Thank you'],
  ['Let us pray', ''],
  ['Please stand', ''],
  ['You may be seated', ''],
  ['Praise and Worship', ''],
  ['Tithes and Offering', ''],
  ['Announcements', ''],
  ['The Word', ''],
  ['Altar Call', 'Come as you are'],
  ['Communion', ''],
  ['Testimonies', ''],
  ['We will be right back', ''],
  ['Thank you for worshiping with us', 'Go in peace'],
  ['Happy New Year!', 'The Church of the Living God'],
]);
