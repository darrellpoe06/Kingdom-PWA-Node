// What the children asked Ari that no lesson answers yet (DR-2447). Each one can become a lesson.
import React, { useCallback, useEffect, useState } from 'react';
import { loadQuestions, decideQuestion } from '../../lib/church-class-sync.js';
import { relayThought } from '../../lib/agent-inbox-sync.js';
import { BANDS } from '../../lib/church-class.js';
import { Btn, Card, Note, Say } from './ui.jsx';

const age = (band) => (BANDS.find((b) => b.key === band) || { label: band === 'senior' ? 'Seniors' : 'Adults' }).label;

/** The words sent to the lesson door. It waits there for Darrell, as every member's lesson does (DR-0635). */
export const lessonRequest = (q) =>
  `A question asked in our classes, ages ${age(q.band)}, that no lesson answers yet: ${q.question}\n\nPlease make a lesson that answers it, the Word first.`;

export default function QuestionsAsked({ instanceId, me, load = loadQuestions, decide = decideQuestion, send = relayThought, classes = [], onMake = null }) {
  const [rows, setRows] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [all, setAll] = useState(false);
  const [which, setWhich] = useState('');
  const make = (q, c) => {
    setWhich('');
    onMake(q, c);
  };
  const read = useCallback(async () => {
    const r = await load(instanceId);
    setRows(r.ok ? r.questions : (was) => was || false);
  }, [load, instanceId]);
  useEffect(() => {
    if (instanceId) read();
  }, [read, instanceId]);
  const act = async (q, state, said) => {
    if (busy) return;
    setBusy(q.id);
    setNote('');
    try {
      if (state === 'lesson') {
        const sent = await send({ body: lessonRequest(q), tags: ['lesson'], source: 'class-question' });
        if (!sent || !sent.ok) throw new Error('not sent');
      }
      const r = await decide(q.id, state, me);
      if (!r.ok) throw new Error('not saved');
      setRows((was) => was.filter((x) => x.id !== q.id));
      setNote(said);
    } catch {
      setNote('That did not save. Check the connection and tap it again.');
    }
    setBusy('');
  };
  if (rows === null) return null;
  return (
    <Card title="Questions the children asked" data-testid="questions-asked">
      <Say>Ari had no lesson that answers these. No name is kept with a question.</Say>
      <Note>{note}</Note>
      {rows === false && <Say>The questions could not be read just now. Open this page again to see them.</Say>}
      {rows && !rows.length && <Say>None are waiting.</Say>}
      <ul className="space-y-3">
        {(rows || []).slice(0, all ? undefined : 5).map((q) => (
          <li key={q.id} className="border border-[#E8E4DC] p-3 space-y-2">
            <p className="text-base text-[#1A1815] [overflow-wrap:anywhere]">{q.question}</p>
            <Say>
              {age(q.band)}
              {q.times > 1 ? ` · asked ${q.times} times` : ''}
            </Say>
            <div className="flex gap-2 flex-wrap">
              {onMake && classes.length > 0 && (
                <Btn main disabled={!!busy} onClick={() => (classes.length === 1 ? make(q, classes[0]) : setWhich(which === q.id ? '' : q.id))}>
                  Make it with a class
                </Btn>
              )}
              <Btn
                main={!onMake || !classes.length}
                disabled={!!busy}
                onClick={() => act(q, 'lesson', 'Sent to become a lesson. It waits for approval first.')}
              >
                Ask for a lesson for everyone
              </Btn>
              <Btn disabled={!!busy} onClick={() => act(q, 'answered', 'Good. It is off the list.')}>
                We answered it in class
              </Btn>
              <Btn disabled={!!busy} onClick={() => act(q, 'set-aside', 'It is off the list.')}>
                Not one for us
              </Btn>
            </div>
            {which === q.id && (
              <div className="flex gap-2 flex-wrap" role="group" aria-label="Which class will make it?">
                <Say>Which class will make it?</Say>
                {classes.map((c) => (
                  <Btn key={c.id} onClick={() => make(q, c)}>
                    {c.name}
                  </Btn>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
      {rows && rows.length > 5 && !all && <Btn onClick={() => setAll(true)}>Show all {rows.length}</Btn>}
    </Card>
  );
}
