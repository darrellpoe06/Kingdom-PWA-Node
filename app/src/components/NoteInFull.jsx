// A note somebody sent, with everything that came with it: who, when, where, on what, every word, and the pictures (DR-2672).
// Darrell 2027-01-02: "Before we didn't have the words. Now we have the words without the screenshots. We literally need all context. Give me everything."
import React, { useEffect, useState } from 'react';
import { noteParts } from '../lib/intake-outcome.js';
import FeedbackScreenshots from './FeedbackScreenshots.jsx';

const FELT = {
  love: 'They liked it',
  bug: 'Something is broken',
  'feature-request': 'They want something new',
  confused: 'They were confused',
  frustrated: 'They were frustrated',
};
const sentAt = (d) => new Date(d).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** The page's own name. The long list of pages lives with the feedback form, and is fetched only when a note is read. */
function usePage(key) {
  const [name, setName] = useState('');
  useEffect(() => {
    let here = true;
    if (key)
      import('./FeedbackCenter.jsx').then(
        (m) => here && setName(m.feedbackAreaName(key)),
        () => {}
      );
    return () => {
      here = false;
    };
  }, [key]);
  return name || key || '';
}

/** What we know about a note beside its words, one plain line each. Pure. */
export function noteFacts(item, page = item.where) {
  const p = noteParts({ text: item.words || '' });
  return [
    ['Page', page],
    ['App', item.app],
    ['Sent from', item.device],
    ['Version', item.version],
    ['How they felt', FELT[item.feeling] || FELT[p.rating] || p.rating || item.feeling],
    ['They marked it', p.tags.join(', ')],
    ['Private', item.private ? 'Yes. Only the owners and managers read it' : ''],
    ['Talked about here', item.talk > 0 ? `${item.talk} ${item.talk === 1 ? 'time' : 'times'}. Press “Ask or talk about it” to read it` : ''],
  ].filter(([, v]) => v);
}

function Words({ text }) {
  const p = noteParts({ text });
  const said = [
    ['Not working', p.not],
    ['Missing', p.missing],
    ['Working', p.working],
  ].filter(([, v]) => v);
  // One plain request has no boxes to name.
  if (!/(^|\s\|\s)(Working|Not working|Missing):/i.test(text)) return <p className="whitespace-pre-wrap break-words">{p.not || text}</p>;
  return said.map(([k, v]) => (
    <p key={k} className="whitespace-pre-wrap break-words">
      <b>{k}:</b> {v}
    </p>
  ));
}

export default function NoteInFull({ item, shots }) {
  const before = item.answers;
  const page = usePage(item.where);
  return (
    <div className="space-y-2 text-base text-[#1A1815]" data-testid="note-in-full">
      <p className="font-semibold break-words">{[item.broken && 'Reported broken', item.who, sentAt(item.at)].filter(Boolean).join(' · ')}</p>
      <Words text={item.words} />
      {item.pictures > 0 && <FeedbackScreenshots id={item.id} count={item.pictures} {...(shots ? { fetchImages: shots } : {})} />}
      {item.pictures === 0 && <p className="text-sm text-[#5A5751]">No picture came with this one.</p>}
      <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-1" data-testid="note-facts">
        {noteFacts(item, page).map(([k, v]) => (
          <React.Fragment key={k}>
            <dt className="text-[#5A5751]">{k}</dt>
            <dd className="break-words min-w-0">{v}</dd>
          </React.Fragment>
        ))}
      </dl>
      {before && (
        <div className="border-l-4 border-[#8A857C] pl-3" data-testid="note-before">
          <p className="text-sm text-[#5A5751]">This answers the note they sent {sentAt(before.at)}:</p>
          <Words text={before.words || ''} />
          {before.pictures > 0 && <FeedbackScreenshots id={before.id} count={before.pictures} {...(shots ? { fetchImages: shots } : {})} />}
        </div>
      )}
      {item.came_of_it && (
        <p className="text-sm whitespace-pre-wrap break-words">
          <b>What we said or did{item.came_at ? `, ${sentAt(item.came_at)}` : ''}:</b> {item.came_of_it}
        </p>
      )}
    </div>
  );
}
