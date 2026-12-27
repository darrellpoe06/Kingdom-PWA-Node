// Who the bus team is, for the people who ride: a title, a name, a face, and what each one does (DR-2454).
import React, { useEffect, useState } from 'react';
import { JOB_DUTIES, driverRoleLabel, whatToExpect } from '../lib/bus-ministry.js';
import { loadBusTeam } from '../lib/bus-ministry-sync.js';
import { ProfileAvatar } from './ProfileCard.jsx';

/** The team, read again whenever a ride moves, since a rider then sees who is coming. */
export function useBusTeam(moved = '', load = loadBusTeam) {
  const [team, setTeam] = useState([]);
  useEffect(() => {
    let alive = true;
    Promise.resolve(load())
      .then((t) => alive && t && setTeam(t))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [moved]); // eslint-disable-line react-hooks/exhaustive-deps
  return team;
}

const Face = ({ p, size }) => <ProfileAvatar profile={{ displayName: p.name, photoThumb: p.picture }} size={size} />;

/** Under a rider's own request: who is coming, their face, and what happens next. */
export function YourDriver({ ride, team = [] }) {
  const d = team.find((x) => x.id === ride.assignedDriverId) || (ride.assignedDriverName ? { name: ride.assignedDriverName, picture: null } : null);
  const next = whatToExpect(ride.status, d?.name);
  if (!next) return null;
  return (
    <div className="flex items-center gap-3 mt-2" data-testid="your-driver">
      {d && <Face p={d} size={64} />}
      <p className="text-sm text-[#1A1815]">{next}</p>
    </div>
  );
}

export default function BusTeam({ team = [] }) {
  if (!team.length) return null;
  return (
    <section className="border border-[#E8E4DC] bg-white p-3" aria-label="Your bus team">
      <h3 className="text-base font-semibold text-[#1A1815]" style={{ fontFamily: 'Fraunces, serif' }}>
        Your bus team
      </h3>
      <ul className="mt-2 space-y-3">
        {team.map((p) => (
          <li key={p.id} className="flex items-start gap-3">
            <Face p={p} size={56} />
            <div className="min-w-0">
              <p className="text-base text-[#1A1815]">
                <b>{p.name}</b> · {driverRoleLabel(p.job)}
              </p>
              <p className="text-sm text-[#5A5751]">{JOB_DUTIES[p.job]}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
