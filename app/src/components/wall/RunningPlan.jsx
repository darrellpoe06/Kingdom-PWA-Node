// The service that is on the wall now (DR-2530): the part that is up, the part after it, and one button that moves it along.
import React, { useEffect, useState } from 'react';
import { loadPlans, stepFrom } from '../../lib/church-wall-plan.js';
import { leftUntil, sceneName } from '../../lib/church-wall.js';
import WordPicker from '../WordPicker.jsx';
import { BTN, CARD, MAIN } from './wall-look.js';

export default function RunningPlan({ church, run, time, busy, onGo, onHold, onEnd, onPut }) {
  const [plan, setPlan] = useState(null);
  const [, tick] = useState(0);
  const version = run.load?.id === run.plan ? run.load.version : 0;
  useEffect(() => {
    let over = false;
    loadPlans(church).then((all) => !over && all && setPlan(all.find((p) => p.id === run.plan) || null));
    return () => {
      over = true;
    };
  }, [church, run.plan, version]);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  if (!plan) return null;
  const name = (id) => plan.parts.find((p) => p.id === id);
  const next = name(stepFrom(plan, run.part, 1));
  const back = name(stepFrom(plan, run.part, -1));
  const due = run.due?.plan === run.plan ? run.due : null;
  const left = due && leftUntil(due.at, time());
  return (
    <div className={`${CARD} space-y-3`} role="region" aria-label="The service on the wall">
      <p className="text-sm text-[#5A5751]">{plan.name}</p>
      <p className="text-lg font-semibold text-[#1A1815]">
        Now: {name(run.part)?.title || 'a part that was taken out'} ({plan.parts.findIndex((p) => p.id === run.part) + 1} of {plan.parts.length})
      </p>
      <p className="text-base text-[#1A1815]">{next ? `Next: ${next.title}${next.scene ? `, ${sceneName(next.scene)}` : ''}` : 'This is the last part.'}</p>
      {run.held && <p className="text-base font-semibold text-[#7A1F1F]">Holding. Nothing goes up by itself until you press Go on.</p>}
      {due && (
        <p className="text-base text-[#1A1815] tabular-nums">
          {name(due.part)?.title} goes up by itself {left ? `in ${left}` : 'now'}.
        </p>
      )}
      <button type="button" className={`${MAIN} w-full`} disabled={!next || busy} onClick={() => onGo(run.plan, next.id)}>
        {next ? `Next: ${next.title}` : 'Nothing after this'}
      </button>
      {onPut && name(run.part) && (
        <details open={!!name(run.part).ready?.length} key={run.part}>
          <summary className="min-h-[44px] cursor-pointer text-base font-semibold text-[#1A1815] focus:outline focus:outline-2">
            Scriptures and words for this part
          </summary>
          <WordPicker
            lineup={false}
            part={name(run.part)}
            onSlide={(slide) => onPut(slide.big ? { kind: 'words', title: slide.title, body: '' } : { kind: 'word', slide })}
          />
        </details>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} disabled={!back || busy} onClick={() => onGo(run.plan, back.id)}>
          Back
        </button>
        <button type="button" className={BTN} onClick={() => onHold(!run.held)}>
          {run.held ? 'Go on' : 'Hold it here'}
        </button>
        <button type="button" className={BTN} onClick={onEnd}>
          End the plan, leave this up
        </button>
      </div>
      <label className="block text-sm font-semibold text-[#1A1815]">
        Go to any part
        <select
          className="block w-full min-h-[44px] px-3 border border-[#5A5751] bg-white text-[#1A1815] text-base focus:outline focus:outline-2"
          value={run.part || ''}
          onChange={(e) => onGo(run.plan, e.target.value)}
        >
          {plan.parts.map((p, n) => (
            <option key={p.id} value={p.id}>
              {n + 1}. {p.title}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
