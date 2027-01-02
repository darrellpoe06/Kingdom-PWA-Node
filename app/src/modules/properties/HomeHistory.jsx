// A home's History: the box to write in and what happened, before anything else (DR-2701).
// Whose time each line was is said on it, by the same rule as Messages and Door history (DR-2705).
//
// Darrell, 2027-01-02, on a home with twelve people who applied listed above its history: "it's buried beneath other things on that tab.
// Make things that we need to do often in the places at the top."
import React, { useState } from 'react';
import { Btn, Card, Empty } from './tab-kit.jsx';
import { newestFirst } from '../../lib/newest-first.js';
import { timeWords } from './whose-time.js';

const serif = { fontFamily: '"Fraunces", serif' };

/** Everybody we wrote with before, each under their own name, kept when they move out (DR-2705). */
export function EarlierMessages({ groups = [], line }) {
  return groups.map((g) => (
    <details key={g.key || 'home'} className="border-t border-[#E8E4DC]" data-testid="earlier-messages">
      <summary className="cursor-pointer min-h-[44px] py-3 text-sm text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#2F5D50]">
        {g.name ? `With ${g.name}${g.left ? ', who has moved out' : ''}` : 'Kept on the home, with no tenant named'} ({g.messages.length})
      </summary>
      {newestFirst(g.messages).map(line)}
    </details>
  ));
}

export default function HomeHistory({ history, labels, when, onNote, unread = null, unseen = [], family = false, tenancies = [], home = null }) {
  const [body, setBody] = useState('');
  const [familyOnly, setFamilyOnly] = useState(false);
  const [kind, setKind] = useState('');
  const kinds = [...new Set(history.map((e) => e.kind))];
  const shown = kinds.includes(kind) ? history.filter((e) => e.kind === kind) : history;
  const name = (k) => labels[k] || k;
  return (
    <>
      {/* HISTORICAL ACCURACY (DR-0876). When something could not be READ, or this face is not PERMITTED to see part of it, the page says so:
          an absence the app created must not read as an absence of events. */}
      {unread && (
        <p className="text-xs text-[#9B2C1E] mb-2" style={serif} data-testid="history-unread">
          {unread}
        </p>
      )}
      <Card title="Add to the record">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          placeholder={familyOnly ? 'A note only the family reads' : family ? 'A note for our team. The tenant does not read it' : 'A note for the record'}
          aria-label="Add a note"
          className="w-full text-sm border border-[#E8E4DC] px-2 py-2 mb-2"
          style={serif}
        />
        {family && (
          <label className="flex items-center gap-2 text-xs py-1 mb-1 min-h-[44px]" style={serif}>
            <input type="checkbox" checked={familyOnly} onChange={(e) => setFamilyOnly(e.target.checked)} data-testid="note-family-only" />
            <span>Only the family sees this (not a manager, a 1099 worker or a tenant)</span>
          </label>
        )}
        <Btn
          tone="primary"
          disabled={!body.trim()}
          onClick={() => {
            onNote(body, family && familyOnly);
            setBody('');
          }}
        >
          Add note
        </Btn>
      </Card>
      <Card title={`History (${history.length})`}>
        {kinds.length > 1 && (
          <div className="flex flex-wrap gap-1 mb-2" role="group" aria-label="What to show">
            {['', ...kinds].map((k) => (
              <Btn
                key={k || 'all'}
                tone={(kinds.includes(kind) ? kind : '') === k ? 'primary' : 'ghost'}
                aria-pressed={(kinds.includes(kind) ? kind : '') === k}
                onClick={() => setKind(k)}
              >
                {k ? `${name(k)} (${history.filter((e) => e.kind === k).length})` : 'Everything'}
              </Btn>
            ))}
          </div>
        )}
        {history.length === 0 ? (
          <Empty>Nothing has happened on this door yet.</Empty>
        ) : (
          shown.map((e) => (
            <div key={`${e.kind}-${e.id}`} className="border-b border-[#F0EDE6] py-2">
              <div className="text-[0.625rem] uppercase tracking-wider text-[#6B665E]">
                {name(e.kind)} · {when(e.at, e.undated)}
                {e.who ? ` · ${e.who}` : ''}
                {timeWords(e, tenancies, home) ? ` · ${timeWords(e, tenancies, home)}` : ''}
              </div>
              <div className="text-sm text-[#1A1815]" style={serif}>
                {e.summary}
              </div>
            </div>
          ))
        )}
      </Card>
      {unseen.length > 0 && (
        <div className="text-xs text-[#5A5751] mb-2" style={serif} data-testid="history-unseen">
          <div className="text-[0.625rem] uppercase tracking-wider text-[#6B665E]">What this history does not include</div>
          {unseen.map((line) => (
            <div key={line}>· {line}</div>
          ))}
        </div>
      )}
    </>
  );
}
