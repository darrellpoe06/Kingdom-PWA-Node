// The office sends a flyer to everybody in the church's app, with a short word (DR-2640). Nothing goes until somebody presses send.
import React, { useCallback, useEffect, useState } from 'react';
import * as word from '../../lib/church-word.js';
import { longDate } from '../../lib/church-calendar.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';

const LABEL = 'block text-sm font-semibold text-[#1A1815]';

export function WordForm({ o, today, sent = [], onSend, onCancel }) {
  const [way, setWay] = useState(() => word.firstWay(o, today, sent));
  const [words, setWords] = useState(() => word.startWords(o, word.firstWay(o, today, sent), today));
  const [from, setFrom] = useState('office');
  const [yes, setYes] = useState(false);
  const [busy, setBusy] = useState(false);
  const pick = (k) => {
    setWay(k);
    setWords(word.startWords(o, k, today));
  };
  const text = words.trim();
  return (
    <form
      className="space-y-3 border-2 border-[#1A1815] p-3 mt-2"
      aria-label={`Send ${o.title} to everybody`}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSend(text, from);
        setBusy(false);
      }}
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="How it starts">
        {Object.entries(word.WAYS).map(([k, w]) => (
          <button key={k} type="button" aria-pressed={way === k} className={`${way === k ? ON : BTN} focus:outline`} onClick={() => pick(k)}>
            {w}
          </button>
        ))}
      </div>
      <label className={LABEL}>
        The words
        <textarea
          className={`${FIELD} focus:outline font-normal py-2`}
          rows={3}
          maxLength={word.LONGEST}
          value={words}
          onChange={(e) => setWords(e.target.value)}
        />
      </label>
      <fieldset>
        <legend className={LABEL}>Who is it from?</legend>
        {Object.entries(word.FROM).map(([k, w]) => (
          <label key={k} className="flex items-center gap-3 min-h-[44px] text-base">
            <input type="radio" name={`word-from-${o.id}`} className="w-5 h-5 focus:outline" checked={from === k} onChange={() => setFrom(k)} />
            {w}
          </label>
        ))}
        {from === 'bishop' && (
          <label className="flex items-center gap-3 min-h-[44px] text-base">
            <input type="checkbox" className="w-5 h-5 focus:outline" checked={yes} onChange={(e) => setYes(e.target.checked)} />
            Bishop Gwin has said yes to these words
          </label>
        )}
      </fieldset>
      <p className="text-sm">Everybody in the church’s app sees it with the flyer, and the phones of everybody who said yes to notifications ring.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy || text.length < 3 || (from === 'bishop' && !yes)}>
          {busy ? 'Sending…' : 'Send it to everybody'}
        </button>
        <button type="button" className={`${BTN} focus:outline`} onClick={onCancel}>
          Not now
        </button>
      </div>
    </form>
  );
}

/** On the church calendar, for the church office only: each flyer still to come, when it went out, and the button to send it. */
export default function SendToEverybody({ instance, flyers, today, io = word }) {
  const [had, setHad] = useState(null);
  const [open, setOpen] = useState('');
  const [said, setSaid] = useState('');
  const read = useCallback(async () => setHad(await io.officeWords(instance)), [io, instance]);
  useEffect(() => {
    read();
  }, [read]);
  if (!had?.ok) return null;
  const waiting = flyers.filter((o) => !word.sentAbout(had.sent, o).length).length;
  const done = async (ok, words) => {
    setSaid(ok ? words : 'That did not go through, and nothing was sent. Please try again.');
    if (ok) setOpen('');
    await read();
  };
  return (
    <details className={CARD} data-testid="send-to-everybody">
      <summary className="min-h-[44px] flex items-center text-base font-semibold cursor-pointer focus:outline">
        Send a flyer to everybody{waiting > 0 ? ` (${waiting} not sent yet)` : ''}
      </summary>
      <p role="status" className={said ? 'text-base font-semibold my-2' : 'sr-only'}>
        {said}
      </p>
      {!flyers.length && <p className="text-base">There is no flyer still to come. Look ahead a month to see more.</p>}
      <ul className="list-none p-0 m-0">
        {flyers.map((o) => {
          const sent = word.sentAbout(had.sent, o);
          return (
            <li key={o.id} className="border-b border-[#E8E4DC] py-3">
              <div className="flex gap-3">
                <img src={o.picture} alt="" loading="lazy" className="w-16 h-20 object-cover border border-[#E8E4DC] shrink-0" />
                <div className="min-w-0">
                  <p className="text-base font-semibold">{o.title}</p>
                  <p className="text-sm">{longDate(o.on)}</p>
                  {!sent.length && <p className="text-sm">Not sent yet.</p>}
                  {sent.map((w) => (
                    <p key={w.id} className="text-sm">
                      Sent {word.whenSent(w.at)}
                      {w.by_itself ? ', by itself' : w.from === 'bishop' ? ', from Bishop Gwin' : ''}: {w.words}{' '}
                      <button
                        type="button"
                        className="underline min-h-[44px] focus:outline"
                        aria-label={`Take back: ${w.words}`}
                        onClick={async () => done(await io.takeWordBack(w.id), 'It is taken back. A phone that already rang cannot be un-rung.')}
                      >
                        Take it back
                      </button>
                    </p>
                  ))}
                </div>
              </div>
              {open === o.id ? (
                <WordForm
                  o={o}
                  today={today}
                  sent={sent}
                  onCancel={() => setOpen('')}
                  onSend={async (words, from) => done((await io.sendWord(instance, o, words, from)).ok, `${o.title} went to everybody.`)}
                />
              ) : (
                <button type="button" className={`${BTN} focus:outline mt-2`} aria-label={`Send ${o.title} to everybody`} onClick={() => setOpen(o.id)}>
                  {sent.length ? 'Send it again' : 'Send it to everybody'}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <label className="flex items-start gap-3 min-h-[44px] text-base py-2">
        <input
          type="checkbox"
          className="w-5 h-5 mt-1 focus:outline"
          checked={had.bySelf}
          onChange={async (e) => {
            const on = e.target.checked;
            await done(await io.goByThemselves(instance, on), on ? 'From now on each new flyer goes out by itself.' : 'New flyers wait for you to send them.');
          }}
        />
        <span>
          Send each new flyer by itself, from the church office: once when it is put up, and again the day before. Between 9 in the morning and 8 at night, and
          never in Bishop Gwin’s name.
        </span>
      </label>
    </details>
  );
}
