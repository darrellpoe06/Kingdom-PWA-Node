// The calendar's money days come from Money itself (DR-2663). The bills, taxes, debts and paydays a family enters are kept in their own Money
// pages, not in the tables the calendar reads, so nothing of Money was ever on it. This asks the same lists "Bills Due" is made from. A name
// and a day, and no amount: a calendar is looked at with other people in the room.
import { incomeEvents, obligationEvents, parseDay, resolveScope } from './safe-to-spend.js';
import { moneySettings } from './money-plan.js';
import { readThing } from './live-calendar.js';

const KIND = { bill: 'bill', tax: 'tax', mortgage: 'bill', 'debt-min': 'owed', incident: 'owed' };
/** Which app the money is for, by the name of the household or business it belongs to. */
const appOfName = (name) => (/propert/i.test(name) ? 'properties' : /therap|\btlc\b/i.test(name) ? 'tlc' : /\bmoore\b/i.test(name) ? 'moore' : 'poetech');

/** Every dated bill, tax, debt payment and payday from one day through another, today and on. Nothing guessed: only what has a real day.
 *  Rent is not here: the homes put it on the calendar themselves. */
export function moneyDays(data, from, to, today, visibleEntities = null) {
  const start = parseDay(from < today ? today : from);
  const end = parseDay(to);
  if (!data || !start || !end || end < start) return [];
  const sc = resolveScope(data, 'all', visibleEntities);
  const settings = { ...moneySettings(data), includeInferredBills: false };
  const asOf = parseDay(today);
  const names = new Map((data.entities || []).map((e) => [e.id, e.name || '']));
  const read = (list) => {
    try {
      return list().events || [];
    } catch {
      return [];
    }
  };
  const out = [...read(() => obligationEvents(data, sc, start, end, settings, { asOf })), ...read(() => incomeEvents(data, sc, start, end, settings, asOf))];
  return out
    .filter((e) => e.date && !e.dateUnknown && e.assumed !== true && !e.inferred && e.source !== 'rental' && !e.pastDuePart)
    .map((e, i) => {
      const t = readThing({
        kind: KIND[e.kind] || (e.amount > 0 ? 'payday' : 'bill'),
        id: `money-${e.refId || i}-${e.date}`,
        title: String(e.label || '').replace(/ · minimum$| \(P&I \+ escrow\)$/, ''),
        day: e.date,
        note: e.overdue && e.dueDate ? `It was due ${e.dueDate}, and nothing shows it was paid.` : '',
      });
      return t && { ...t, app: e.kind === 'mortgage' ? 'properties' : appOfName(names.get(e.entityId) || ''), stuck: e.overdue === true };
    })
    .filter(Boolean);
}

const made = new WeakMap();
/** The same question for the same records is the same function, so a page that asks it draws once. */
export function moneyFor(data, visibleEntities = null) {
  const had = made.get(data);
  if (had && had.of === visibleEntities) return had.ask;
  const ask = (from, to, today) => moneyDays(data, from, to, today, visibleEntities);
  made.set(data, { of: visibleEntities, ask });
  return ask;
}
