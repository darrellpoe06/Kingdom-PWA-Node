// The map: what you want to do, where you do it, what happens next, and why (DR-2701). Only the places this person has.
import React, { useState } from 'react';
import { Btn, Card, Empty } from './tab-kit.jsx';
import { howItWorks, THE_ROAD } from './how-it-works.js';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';

function Line({ line, onGo }) {
  return (
    <li className="border-t border-[#E8E4DC] py-3" data-testid={`how-${line.tab}`}>
      <p className="text-[0.9375rem] font-semibold text-[#1A1815]">{line.want}</p>
      <p className="text-sm text-[#1A1815] mt-1">{line.next}</p>
      <p className={`${SMALL} mt-1 mb-2`}>Why: {line.why}</p>
      {onGo && (
        <Btn
          onClick={() => onGo(line.tab)}
          className="text-sm px-3 min-h-[44px] border border-[#2F5D50] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
        >
          Go to {line.label}
        </Btn>
      )}
    </li>
  );
}

/** The whole map, for the person reading it. */
export default function HowItWorks({ role, tabs, onGo, onClose }) {
  const [find, setFind] = useState('');
  const lines = howItWorks(role, tabs, find);
  const has = new Map(tabs.filter((t) => !t.locked).map((t) => [t.id, t.label]));
  const road = THE_ROAD.filter(([, tab]) => has.has(tab));
  return (
    <div data-testid="how-it-works">
      <Card title="How everything works" right={<Btn onClick={onClose}>Close</Btn>}>
        {road.length === THE_ROAD.length && (
          <div className="mb-4">
            <p className="text-sm text-[#1A1815] mb-2">A home, from start to finish. Tap a step to go there.</p>
            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {road.map(([words, tab], i) => (
                <li key={tab}>
                  <button
                    type="button"
                    onClick={() => onGo(tab)}
                    className="w-full h-full text-left border border-[#E8E4DC] bg-white px-3 py-2 min-h-[44px] text-sm text-[#1A1815] hover:border-[#2F5D50] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
                  >
                    <b>{i + 1}.</b> {words}
                    <span className={`block ${SMALL}`}>{has.get(tab)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
        <label className={SMALL}>
          What do you want to do?
          <input
            type="search"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="A word, like rent or broken"
            className="block w-full text-base border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] mt-1 mb-2 focus:outline focus:outline-2 focus:outline-[#2F5D50]"
          />
        </label>
        {lines.length === 0 && <Empty>Nothing with that word. Try another, or clear the box to see all of it.</Empty>}
        <ul>
          {lines.map((l) => (
            <Line key={l.tab} line={l} onGo={onGo} />
          ))}
        </ul>
      </Card>
    </div>
  );
}

/** On each page: what this page is for, folded to one line until it is wanted. */
export function HowThisPageWorks({ role, tabs, tab, onAll }) {
  const line = howItWorks(role, tabs).find((l) => l.tab === tab);
  if (!line) return null;
  return (
    <details className="mb-3 border border-[#E8E4DC] bg-white px-3" data-testid="how-this-page-works">
      <summary className="cursor-pointer min-h-[44px] py-3 text-sm text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#2F5D50]">
        How {line.label} works
      </summary>
      <ul>
        <Line line={line} />
      </ul>
      <p className="pb-3">
        <Btn onClick={onAll}>How everything works</Btn>
      </p>
    </details>
  );
}
