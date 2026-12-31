// A team by name and picture: each leader, and the people who serve with them right beneath (DR-2593).
import React, { useState } from 'react';
import { ProfileAvatar } from '../ProfileCard.jsx';
import { howManyLead, jobWords } from '../../lib/ministry-roster.js';
import { arrangeTeam, readSlid, slid, slideRows, teamTree } from '../../lib/ministry-join.js';
import SlideToOrder from './SlideToOrder.jsx';

const FEW = 8;

function Faces({ people, label }) {
  const [all, setAll] = useState(false);
  if (!people.length) return null;
  return (
    <div>
      <ul className="flex flex-wrap gap-x-4 gap-y-2" aria-label={label}>
        {(all ? people : people.slice(0, FEW)).map((p) => (
          <li key={p.id} className="flex items-center gap-2 min-w-0">
            <ProfileAvatar profile={{ displayName: p.name, photoThumb: p.picture }} size={36} />
            <span className="text-sm text-[#1A1815] min-w-0">
              {p.name}
              {(p.job === 'assistant' || p.part) && (
                <span className="block text-sm text-[#5A5751]">{[p.job === 'assistant' && 'Assistant', p.part].filter(Boolean).join(' · ')}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {people.length > FEW && (
        <button
          type="button"
          className="mt-1 min-h-[44px] text-sm underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
          onClick={() => setAll((x) => !x)}
        >
          {all ? 'Show fewer' : `See all ${people.length}`}
        </button>
      )}
    </div>
  );
}

/** Who each row now stands under, read from where it is. */
const lay = (list) => {
  const { ids, under } = readSlid(list);
  return list.map((r) => (r.fixed ? r : { ...r, depth: under[ids.indexOf(r.id)] ? 1 : 0 }));
};

export default function TeamFaces({ rows = [], title = '', name = '', ministry = '', mayMove = false, onMoved = null }) {
  const [moving, setMoving] = useState(false);
  if (!rows.length) return null;
  const { top, led, rest } = teamTree(rows);
  const move = mayMove && rows.length > 1 && (
    <button
      type="button"
      aria-expanded={moving}
      onClick={() => setMoving((x) => !x)}
      className="min-h-[44px] px-3 text-sm border border-[#1A1815] text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
    >
      {moving ? 'Done moving' : 'Move people'}
    </button>
  );
  if (moving)
    return (
      <div className="space-y-2" data-testid="team-faces">
        {title && <h4 className="text-base font-semibold text-[#1A1815]">{title}</h4>}
        <SlideToOrder
          label={`Where everybody on ${title || name} stands`}
          hint={`Hold the dots and slide anybody anywhere. ${
            led.length > 1
              ? 'The leader at the top is in the lead right now, and every leader is still a leader. Whoever is right beneath a leader serves with that leader, and goes along when that leader moves.'
              : ''
          }`.trim()}
          rows={slideRows(rows)}
          lay={lay}
          move={slid}
          onOrder={async (list) => {
            const ok = await arrangeTeam(ministry, list);
            if (ok) onMoved?.();
            return ok;
          }}
        />
        {move}
      </div>
    );
  const n = howManyLead(rows);
  return (
    <div className="space-y-3" data-testid="team-faces">
      {title && <h4 className="text-base font-semibold text-[#1A1815]">{title}</h4>}
      {top.length > 0 && <Faces people={top} label="First on the team" />}
      {led.map(({ leader, people }) => (
        <div key={leader.id} className="space-y-2">
          <div className="flex items-start gap-3">
            <ProfileAvatar profile={{ displayName: leader.name, photoThumb: leader.picture }} size={48} />
            <div className="min-w-0">
              <p className="text-base text-[#1A1815]">
                <b>{leader.name}</b> · {jobWords('leader', n)[1]}
              </p>
              <p className="text-sm text-[#5A5751]">{leader.part || jobWords('leader', n)[2]}</p>
            </div>
          </div>
          {people.length > 0 && (
            <div className="ml-4 pl-4 border-l-2 border-[#E8E4DC]">
              <Faces people={people} label={`On ${leader.name}’s team`} />
            </div>
          )}
        </div>
      ))}
      {rest.length > 0 && (
        <div>
          <p className="text-sm text-[#5A5751] mb-1">On the team</p>
          <Faces people={rest} label="On the team" />
        </div>
      )}
      {move}
    </div>
  );
}
