// A home's History: what is waiting, the box to write in, and what happened, before anything else (DR-2701).
//
// Darrell, 2027-01-02, on a home with twelve people who applied listed above its history: "it's buried beneath other things on that tab.
// Make things that we need to do often in the places at the top."
import React, { useState } from 'react';
import { Btn, Card, Empty } from './tab-kit.jsx';

const serif = { fontFamily: '"Fraunces", serif' };
const THEIRS = ['tenant', 'household'];

/** The last word between us and the tenant: whose it was, and when. Null when nobody has written. */
export function lastWord(messages = []) {
  const last = [...messages].filter((m) => m?.sent_at).sort((a, b) => String(b.sent_at).localeCompare(String(a.sent_at)))[0];
  return last ? { at: last.sent_at, waiting: THEIRS.includes(last.from_role) } : null;
}

export default function HomeHistory({
  history,
  labels,
  when,
  onNote,
  unread = null,
  unseen = [],
  family = false,
  office = false,
  messages = [],
  onAnswer = null,
}) {
  const [body, setBody] = useState('');
  const [familyOnly, setFamilyOnly] = useState(false);
  const [kind, setKind] = useState('');
  const word = office ? lastWord(messages) : null;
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
      {word?.waiting && (
        <div className="bg-white border-2 border-[#8C2F2F] p-3 mb-3 flex flex-wrap items-center gap-3" role="status" data-testid="tenant-waiting">
          <p className="text-sm text-[#1A1815]">The tenant wrote {when(word.at)}, and nobody has answered here.</p>
          {onAnswer && (
            <Btn tone="primary" onClick={onAnswer}>
              Read and answer
            </Btn>
          )}
        </div>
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
