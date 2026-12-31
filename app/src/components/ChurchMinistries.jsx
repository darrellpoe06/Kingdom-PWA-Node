// =============================================================================
// ChurchMinistries — the ministries of the house, and the door into each one.
// =============================================================================
// Declared by Darrell 2026-09-11, working the app with the COLG leadership:
// "after a certain what different ministries we have and organize around that."
//
// It is the surface the room was already describing:
//   "So it looks like they've got all these different categories. They can just
//    go to the category they wanna go to... and then work that category."
//   "Now the members see bus ministry, they see different things... so I wanna
//    join the choir if I wanna do this."
//
// The list is NOT painted here — it comes from lib/church-ministries.js, the one
// registry the feedback picker and the staff ops list read too, so there is no
// second copy to go stale (the exact failure scripts/feedback-area-guard.mjs
// exists to catch).
//
// TWO HONESTIES this surface is built to keep (DR-0061 reality-trace, DR-0076):
//   1. A ministry with a page in the app SAYS SO and opens it. A ministry that
//      has no page yet says THAT, and offers the only thing that is actually
//      true today — tell us what it needs. A tile that looks like a door and
//      goes nowhere is the painted number this project refuses.
//   2. This roster is what the church has told us so far, not the whole house.
//      The surface says it in plain words rather than implying completeness.
// =============================================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SectionTitle } from './shared.jsx';
import { MINISTRY_ROSTER_NOTE, matchesMinistry, ministryName, shownMinistries } from '../lib/church-ministries.js';
import { MinistryRoster } from './MinistryRoster.jsx';
import { MinistryLeaders } from './MinistryLeads.jsx';
import { loadMinistryLeaders } from '../lib/ministry-roster.js';
import { loadArranges, loadAsks, loadTeams, signedInNow } from '../lib/ministry-join.js';
import TeamFaces from './ministry/TeamFaces.jsx';
import { JoinBoard, JoinForm } from './ministry/JoinMinistry.jsx';
import AuthModal from './AuthModal.jsx';
import { groupedMinistries } from '../lib/ministry-groups.js';
import { isChurchOfficeRole, useChurchAccess } from '../lib/church-access-store.js';
import { opensClothes } from '../lib/church-areas.js';

const CARD = 'border border-[#E8E4DC] bg-white p-3';
const FIELD = 'w-full p-2 border border-[#E8E4DC] text-sm bg-white focus:outline focus:outline-2 focus:outline-[#B85838]';
const BTN = 'text-xs uppercase tracking-wider px-3 py-2 min-h-[36px] focus:outline focus:outline-2 focus:outline-[#B85838]';

export function ChurchMinistries({ onOpen = null, onFeedback = null }) {
  const [query, setQuery] = useState('');
  const [openRoster, setOpenRoster] = useState(null);
  // Who leads each ministry, in one read for every tile, and again when a team is closed after a change (0418).
  const [leaders, setLeaders] = useState({});
  // Everybody on each team (0472). Null until it is read; the leaders alone stand in for it.
  const [teams, setTeams] = useState(null);
  const [mayMove, setMayMove] = useState(() => () => false); // which teams the person signed in may arrange (0474)
  const [asks, setAsks] = useState([]);
  const [signedIn, setSignedIn] = useState(false);
  const [asking, setAsking] = useState(''); // the ministry somebody is asking to join
  const [sent, setSent] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const readAsks = useCallback(() => loadAsks().then((a) => a && setAsks(a)), []);
  const readPeople = useCallback(() => {
    signedInNow().then(setSignedIn);
    loadMinistryLeaders()
      .then(setLeaders)
      .catch(() => {});
    loadTeams().then((t) => t && setTeams(t));
    loadArranges().then((may) => setMayMove(() => may));
    return readAsks();
  }, [readAsks]);
  useEffect(() => {
    if (!openRoster) readPeople();
  }, [openRoster, readPeople]);
  // A page kept for a few opens for them; everybody else is told whose it is, never that it does not exist.
  const access = useChurchAccess();
  const mayOpen = opensClothes(isChurchOfficeRole(access.role), access.capabilities);
  const all = useMemo(() => shownMinistries().map((m) => (m.keptFor && !mayOpen ? { ...m, surface: null, kept: true } : m)), [mayOpen]);
  const shown = useMemo(() => all.filter((m) => matchesMinistry(m, query)), [all, query]);
  // The people come first: a ministry somebody leads, then the rest that open (Darrell 2026-12-31, DR-2591).
  const inside = (m) => [m.id, ...(m.groups || []).map(([id]) => id)];
  const led = (m) => (inside(m).some((id) => (teams?.[id] || leaders[id])?.length) ? 0 : 1);
  // A group shows under its own name; people filed under the whole ministry come first, with no name over them.
  const sections = (m) => (m.groups ? [[m.id, ''], ...m.groups] : [[m.id, '']]);
  const onIt = (m) => !m.groups && Boolean(teams?.[m.id]?.some((p) => p.mine));
  const withPage = shown.filter((m) => m.surface || m.kept || !led(m)).sort((a, b) => led(a) - led(b));
  const namedOnly = shown.filter((m) => !withPage.includes(m));
  // THE LANDING (2026-11-12 redesign, DR-1458): the same registry sorted into
  // four families, each a card of doors. A ministry with a page opens it; one
  // without says so in the same words the tiles below use. Hidden while a
  // search narrows the list, so the search result is what the eye sees.
  const families = useMemo(() => groupedMinistries(all), [all]);

  const tile = (m) => (
    <div key={m.id} className={`${CARD} space-y-1.5`}>
      <div className="text-sm font-medium text-[#1A1815]" style={{ fontFamily: 'Fraunces, serif' }}>
        {m.name}
      </div>
      {sections(m).map(([id, title]) =>
        teams ? (
          <TeamFaces key={id} rows={teams[id]} title={title} name={m.name} ministry={id} mayMove={mayMove(id)} onMoved={readPeople} />
        ) : leaders[id]?.length ? (
          <div key={id} className="space-y-2">
            {title && <h4 className="text-base font-semibold text-[#1A1815]">{title}</h4>}
            <MinistryLeaders leaders={leaders[id]} />
          </div>
        ) : null
      )}
      <p className="text-xs text-[#5A5751]">{m.blurb}</p>
      <p className="text-xs text-[#1A1815]">{m.join}</p>
      <div className="flex flex-wrap gap-2 pt-1">
        {!onIt(m) && (
          <button
            type="button"
            aria-expanded={asking === m.id}
            onClick={() => (setSent(''), setAsking((a) => (a === m.id ? '' : m.id)))}
            className={`${BTN} bg-[#1A1815] text-white hover:bg-[#B85838]`}
          >
            Ask to join
          </button>
        )}
        {m.surface ? (
          <button type="button" onClick={() => onOpen && onOpen(m.surface)} className={`${BTN} bg-[#1A1815] text-white hover:bg-[#B85838]`}>
            Open {m.name}
          </button>
        ) : (
          <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] self-center">
            {m.kept ? 'Opens for whoever runs it' : 'No page in the app yet'}
          </span>
        )}
        <button
          type="button"
          onClick={() => onFeedback && onFeedback(m.feedbackKey)}
          className={`${BTN} border border-[#B85838] text-[#B85838] hover:bg-[#B85838] hover:text-white`}
        >
          {m.surface || m.kept ? 'Tell us about it' : 'Tell us what it needs'}
        </button>
        {/* EVERY ministry gets this, not only the ones with a page (DR-1052).
            A team without its own surface still has people on it, and before
            0296 only the choir could say who. The roster is read on demand so
            23 tiles do not each open a query on first paint. */}
        {sections(m)
          .filter(([id, title]) => title || !m.groups || teams?.[id]?.length)
          .map(([id, title]) => (
            <button
              key={id}
              type="button"
              onClick={() => setOpenRoster((o) => (o === id ? null : id))}
              aria-expanded={openRoster === id}
              className={`${BTN} border border-[#E8E4DC] text-[#1A1815] hover:border-[#B85838]`}
            >
              {`${openRoster === id ? "Hide who's on this team" : "Who's on this team"}${title ? `: ${title}` : ''}`}
            </button>
          ))}
      </div>
      {asking === m.id && (
        <JoinForm
          ministry={m.id}
          name={m.name}
          groups={m.groups}
          signedIn={signedIn}
          onSignIn={() => setLoginOpen(true)}
          onClose={() => setAsking('')}
          onSent={() => (setAsking(''), setSent(m.id), readAsks())}
        />
      )}
      {sent === m.id && (
        <p role="status" className="text-base text-[#1A1815]">
          Sent. The team, whoever leads it, and the church office have it. What they write back is at the top of this page.
        </p>
      )}
      {inside(m).includes(openRoster) && (
        <MinistryRoster
          key={openRoster}
          ministry={openRoster}
          ministryName={sections(m).find(([id, title]) => id === openRoster && title)?.[1] || ministryName(m.id)}
          onChanged={readPeople}
        />
      )}
    </div>
  );

  return (
    <div className="w-full p-4 space-y-3">
      <SectionTitle>Ministries</SectionTitle>
      {/* The control is sized, not the surface: tab content stretches full width
          (CONSISTENCY-STANDARD rule 1, DR-0246). */}
      <label className="block">
        <span className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] block mb-1">Find a ministry</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${FIELD} sm:w-80`}
          aria-label="Find a ministry by name"
          placeholder="e.g. bus, choir, band, ushers"
        />
      </label>

      {!query && <JoinBoard asks={asks} read={readAsks} />}
      {loginOpen && (
        <AuthModal open onClose={() => setLoginOpen(false)} onSignedIn={() => (setLoginOpen(false), setSignedIn(true), readPeople())} mode="signup" />
      )}

      {shown.length === 0 && (
        <p className="text-sm text-[#5A5751]">
          Nothing by that name yet. Clear the search to see them all — and if the church has a ministry that is missing here, tell us and it gets added.
        </p>
      )}

      {withPage.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-[#1A1815]">Who to go to</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{withPage.map(tile)}</div>
        </div>
      )}

      {!query && (
        <div className="lc-home" data-testid="ministry-landing">
          <div className="lc-mins lc-mins-landing">
            {families.map((f) => (
              <section key={f.key} aria-labelledby={`fam-${f.key}`} className="lc-fam" data-testid={`ministry-family-${f.key}`}>
                <i className="lc-min-bar" aria-hidden="true" />
                <h2 id={`fam-${f.key}`} className="lc-h3">
                  {f.title}
                </h2>
                <p className="lc-small">{f.caption}</p>
                <ul className="lc-fam-list">
                  {f.ministries.map((m) => (
                    <li key={m.id}>
                      {m.surface ? (
                        <button
                          type="button"
                          onClick={() => onOpen && onOpen(m.surface)}
                          className="lc-fam-door focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
                          data-testid={`ministry-door-${m.id}`}
                        >
                          {m.name} <span aria-hidden="true">→</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onFeedback && onFeedback(m.feedbackKey)}
                          className="lc-fam-named focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
                          title={m.kept ? 'Opens for whoever runs it. Ask us about it.' : 'No page in the app yet. Tell us what it needs.'}
                          data-testid={`ministry-named-${m.id}`}
                        >
                          {m.name} <small>{m.kept ? 'for whoever runs it' : 'no page yet'}</small>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}

      {namedOnly.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-[#1A1815]">Named, not built yet</h3>
          <p className="text-xs text-[#5A5751]">
            These are real ministries of the house with no page of their own in the app so far. Saying that plainly is the point — what each one needs is what
            decides which gets built next.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{namedOnly.map(tile)}</div>
        </div>
      )}

      <p className="text-xs text-[#5A5751] italic">
        &quot;And he gave some, apostles; and some, prophets; and some, evangelists; and some, pastors and teachers; For the perfecting of the saints, for the
        work of the ministry, for the edifying of the body of Christ.&quot; — Ephesians 4:11-12 (KJV)
      </p>

      <p className="text-xs text-[#5A5751] italic border-t border-[#E8E4DC] pt-2">{MINISTRY_ROSTER_NOTE}</p>
    </div>
  );
}

export default ChurchMinistries;
