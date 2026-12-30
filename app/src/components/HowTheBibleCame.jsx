// HowTheBibleCame — how the Bible came to us, on the timeline (DR-2355).
// Darrell, 2026-12-24: explain the Bibles and when and how they came about, the
// thousand years for the Qumran scrolls, their weight, their non-clarity, and
// the rank. The data and its limits live in lib/how-the-bible-came.js. Shown in
// The Whole Story (Learn) and inside the Bible itself, so no lesson is needed.
import React, { useState } from 'react';
import { BIBLE_CAME, WITNESS_KINDS, BEFORE_THE_LIST, AS_HISTORY, thousandYears } from '../lib/how-the-bible-came.js';

const serif = { fontFamily: '"Fraunces", serif' };
const KIND = Object.fromEntries(WITNESS_KINDS.map((k) => [k.id, k]));
const focus = 'focus:outline focus:outline-2 focus:outline-[#B85838]';

function Fact({ name, children }) {
  return (
    <p className="text-[0.8125rem] text-[#1A1815] mt-1.5" style={serif}>
      <strong>{name}:</strong> {children}
    </p>
  );
}

export default function HowTheBibleCame({ startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  const [kind, setKind] = useState('all');
  const [line, setLine] = useState(null);
  const years = thousandYears();
  const rows = BIBLE_CAME.filter((e) => kind === 'all' || e.kind === kind);
  return (
    <section className="mt-5 mb-3 border border-[#E8E4DC]" aria-label="How the Bible came to us" data-testid="how-the-bible-came">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`w-full flex items-center justify-between px-3 py-2 min-h-[44px] text-left hover:bg-[#FAF8F4] ${focus}`}
      >
        <span className="text-sm font-semibold text-[#1A1815]" style={serif}>
          How the Bible came to us: the copies, the tongues and the stones
        </span>
        <span className="text-sm text-[#5A5751]" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && (
        <div className="px-3 pb-3">
          <p className="text-[0.8125rem] text-[#1A1815]" style={serif}>
            {BEFORE_THE_LIST}
          </p>
          <div className="mt-2 border-l-4 border-[#5A6E3D] bg-[#FAF8F4] pl-3 py-2" data-testid="thousand-years">
            <h3 className="text-sm font-semibold text-[#1A1815]" style={serif}>
              The thousand years
            </h3>
            <p className="text-[0.8125rem] text-[#1A1815] mt-1" style={serif}>
              The Isaiah scroll from the caves is about {years.toAleppo.toLocaleString('en-US')} years older than the Aleppo Codex and about{' '}
              {years.toLeningrad.toLocaleString('en-US')} years older than the Leningrad Codex. Laid side by side, it is the same Isaiah, with many small
              differences, most of them spelling and grammar.
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Show">
            {[{ id: 'all', label: 'All of them' }, ...WITNESS_KINDS].map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setKind(k.id)}
                aria-pressed={kind === k.id}
                className={`min-h-[44px] px-3 text-xs border ${focus} ${kind === k.id ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'border-[#5A5751] text-[#1A1815]'}`}
              >
                {k.label}
              </button>
            ))}
          </div>
          {kind !== 'all' && (
            <p className="text-xs text-[#5A5751] mt-2" style={serif}>
              {KIND[kind].why}
            </p>
          )}
          <ol className="mt-2 border-l-2 border-[#5A6E3D]">
            {rows.map((e) => (
              <li key={e.id} className="pl-3 border-b border-[#E8E4DC]" data-line={e.id}>
                <button
                  type="button"
                  onClick={() => setLine(line === e.id ? null : e.id)}
                  aria-expanded={line === e.id}
                  className={`w-full text-left py-2 min-h-[44px] ${focus}`}
                >
                  <span className="block text-xs font-semibold text-[#5A6E3D]">{e.when}</span>
                  <span className="block text-sm font-semibold text-[#1A1815]" style={serif}>
                    {e.name}
                  </span>
                  <span className="block text-xs text-[#5A5751]">{KIND[e.kind].label}</span>
                </button>
                {line === e.id && (
                  <div className="pb-3">
                    <p className="text-[0.8125rem] text-[#1A1815]" style={serif}>
                      {e.what}
                    </p>
                    <Fact name="Where">{e.found}</Fact>
                    <Fact name="Why it counts">{e.weight}</Fact>
                    <Fact name="What it cannot settle">{e.limit}</Fact>
                    <Fact name="Read with it">{e.refs.join('; ')}</Fact>
                    <p className="text-xs text-[#5A5751] mt-1.5">Source: {e.source}</p>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <h3 className="text-sm font-semibold text-[#1A1815] mt-4" style={serif}>
            Is it history?
          </h3>
          <ul className="list-disc pl-4 mt-1 space-y-1">
            {AS_HISTORY.map((t) => (
              <li key={t} className="text-[0.8125rem] text-[#1A1815]" style={serif}>
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
