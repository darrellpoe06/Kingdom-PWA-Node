// The worker's side of a job given to them: who is with them, the day we would like, and the day they can do (DR-2656). Darrell,
// 2027-01-01: "If you need more time, can you please let us know right away, before you start a job."
import React, { useState } from 'react';
import { answerWork, dayWords, namesOf, needsMoreTime } from '../../lib/work-given.js';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2F5D50]';
const BTN = `text-[0.8125rem] px-3 min-h-[44px] border disabled:opacity-50 ${FOCUS}`;
const FULL = `${BTN} border-[#2F5D50] bg-[#2F5D50] text-white`;
const LINE = `${BTN} border-[#1A1815] bg-white text-[#1A1815]`;

export default function MyDay({ work, alone = false, onDone = () => {}, answer = answerWork }) {
  const [on, setOn] = useState('');
  const [word, setWord] = useState('');
  const [change, setChange] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const send = async (what, words) => {
    setBusy(true);
    const r = await answer(work.id, { word, ...what });
    setBusy(false);
    if (!r.ok) return setSaid(`Not sent: ${r.reason}. Try again.`);
    setSaid(words);
    setWord('');
    setOn('');
    setChange(false);
    return onDone();
  };
  const asking = !work.expected_on || change;
  const late = on && work.wanted_by && on > work.wanted_by;
  return (
    <div className="border border-[#2F5D50] p-2 mt-2 space-y-2" data-testid="my-day">
      {work.with?.length > 0 && <p className="text-[0.8125rem] text-[#1A1815]">On this with you: {namesOf(work.with)}</p>}
      {work.wanted_by && (
        <p className="text-[0.8125rem] text-[#1A1815]">
          We would like it done by <strong>{dayWords(work.wanted_by)}</strong>.{asking ? ' If you need more time, please tell us before you start.' : ''}
        </p>
      )}
      {work.expected_on && (
        <p className="text-[0.8125rem] text-[#1A1815]" data-testid="my-day-given">
          You said you will be done <strong>{dayWords(work.expected_on)}</strong>.{needsMoreTime(work) ? ' They have been asked if that is all right.' : ''} It
          is on your calendar.{' '}
          {!change && (
            <button type="button" className={`underline min-h-[44px] ${FOCUS}`} onClick={() => setChange(true)}>
              Change the day
            </button>
          )}
        </p>
      )}
      {asking && (
        <>
          {work.wanted_by && !work.expected_on && (
            <button
              type="button"
              disabled={busy}
              className={FULL}
              onClick={() => send({ on: work.wanted_by }, `Sent. ${dayWords(work.wanted_by)} is on your calendar.`)}
              data-testid="i-can"
            >
              I can have it done by {dayWords(work.wanted_by)}
            </button>
          )}
          <label className="flex flex-wrap items-center gap-2 text-[0.8125rem] text-[#1A1815]">
            {work.wanted_by ? 'Or I can be done by' : 'What day do you expect to be done?'}
            <input
              type="date"
              value={on}
              onChange={(e) => setOn(e.target.value)}
              className={`border border-[#E8E4DC] bg-white px-2 min-h-[44px] text-base ${FOCUS}`}
            />
          </label>
        </>
      )}
      <textarea
        rows={2}
        value={word}
        onChange={(e) => setWord(e.target.value)}
        aria-label="Something to tell them, if you want"
        placeholder={late ? 'What do you need the time for? (if you want to say)' : 'Something to tell them, if you want'}
        className={`w-full border border-[#E8E4DC] bg-white px-2 py-2 text-base ${FOCUS}`}
      />
      <div className="flex flex-wrap gap-2">
        {(on || word.trim()) && (
          <button
            type="button"
            disabled={busy}
            className={`${on ? FULL : LINE} focus:outline focus:outline-2`}
            onClick={() => send({ on }, on ? `Sent. ${dayWords(on)} is on your calendar.` : 'Sent.')}
            data-testid="send-day"
          >
            {late ? `Ask for more time, until ${dayWords(on)}` : on ? `Tell them ${dayWords(on)}` : 'Send that to them'}
          </button>
        )}
        {alone && (
          <button type="button" disabled={busy} className={LINE} onClick={() => send({ done: true }, 'Sent. They will check it.')}>
            My part is done
          </button>
        )}
      </div>
      {said && (
        <p role="status" className="text-[0.8125rem] text-[#1A1815]">
          {said}
        </p>
      )}
    </div>
  );
}
