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
//   1. A ministry says where it really works: every tab its people use, by the
//      tab's own name, and only the ones this person can open (DR-2604). Every
//      ministry has its card, its team and a way in, so none of them is ever
//      told it has "no page". A door that goes nowhere is never drawn.
//   2. This roster is what the church has told us so far, not the whole house.
//      The surface says it in plain words rather than implying completeness.
// =============================================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SectionTitle } from './shared.jsx';
import { CHURCH_MINISTRIES, MINISTRY_ROSTER_NOTE, doorsOf, flyersByMinistry, matchesMinistry, shownMinistries } from '../lib/church-ministries.js';
import { loadMinistries } from '../lib/church-ministries-sync.js';
import { requestChurchHomeSection } from '../lib/church-home-section.js';
import { CHURCH_TAB_WORDS } from '../lib/church-tabs.jsx';
import { MinistryRoster } from './MinistryRoster.jsx';
import { MinistryLeaders } from './MinistryLeads.jsx';
import { COLG_DEFAULT_CHURCH } from '../lib/default-church.js';
import { loadMinistryLeaders, loadWhoLeads } from '../lib/ministry-roster.js';
import { loadArranges, loadAsks, loadTeams, signedInNow } from '../lib/ministry-join.js';
import MinistryFlyers from './ministry/MinistryFlyers.jsx';
import { loadChurchSite } from '../lib/church-site.js';
import ClothesStore from './clothes/ClothesStore.jsx';
import GiveClothes from './clothes/GiveClothes.jsx';
import MinistrySpace from './ministry/MinistrySpace.jsx';
import { useHistoryValue } from '../lib/nav-history.js';
import ServingBoard from './ministry/ServingBoard.jsx';
import TeamFaces from './ministry/TeamFaces.jsx';
import { JoinBoard, JoinForm } from './ministry/JoinMinistry.jsx';
import AuthModal from './AuthModal.jsx';
import { motionBehavior } from '../lib/gentle-motion.js';
import { groupedMinistries } from '../lib/ministry-groups.js';
import { isChurchOfficeRole, useChurchAccess } from '../lib/church-access-store.js';
import { opensClothes } from '../lib/church-areas.js';

const CARD = 'border border-[#E8E4DC] bg-white p-3';
const FIELD = 'w-full p-2 border border-[#E8E4DC] text-sm bg-white focus:outline focus:outline-2 focus:outline-[#B85838]';
const BTN = 'text-xs uppercase tracking-wider px-3 py-2 min-h-[36px] focus:outline focus:outline-2 focus:outline-[#B85838]';
const DOOR =
  'inline-flex items-center gap-1 min-h-[44px] px-3 text-sm border border-[#1A1815] text-[#1A1815] hover:border-[#B85838] focus:outline focus:outline-2 focus:outline-[#B85838]';

export function ChurchMinistries({ onOpen = null, onFeedback = null, tabs = null }) {
  const [query, setQuery] = useState('');
  // The office's own list over the one the app ships with, so a ministry it adds, renames or retires is right here too.
  const [house, setHouse] = useState(CHURCH_MINISTRIES);
  const [posted, setPosted] = useState({}); // the flyers on the church's website, by ministry (DR-2605)
  useEffect(() => {
    let here = true;
    loadMinistries().then((r) => here && setHouse(r.list));
    loadChurchSite().then((d) => here && setPosted(flyersByMinistry(d?.events?.flyers)));
    return () => {
      here = false;
    };
  }, []);
  const [openRoster, setOpenRoster] = useState(null);
  // Who leads each ministry, in one read for every tile, and again when a team is closed after a change (0418).
  const [leaders, setLeaders] = useState({});
  // Everybody on each team (0472). Null until it is read; the leaders alone stand in for it.
  const [teams, setTeams] = useState(null);
  const [lead, setLead] = useState({}); // who leads each, for anybody (0488)
  const [mayMove, setMayMove] = useState(() => () => false); // which teams the person signed in may arrange (0474)
  const [asks, setAsks] = useState([]);
  const [signedIn, setSignedIn] = useState(false);
  const [asking, setAsking] = useState(''); // the ministry somebody is asking to join
  const [sent, setSent] = useState('');
  const [space, setSpace] = useState(''); // the ministry whose own space is open (0476); the phone's Back comes back here
  useHistoryValue(space, setSpace, { base: '', key: 'ministry-space' });
  const [loginOpen, setLoginOpen] = useState(false);
  const readAsks = useCallback(() => loadAsks().then((a) => a && setAsks(a)), []);
  const readPeople = useCallback(() => {
    signedInNow().then(setSignedIn);
    loadMinistryLeaders()
      .then(setLeaders)
      .catch(() => {});
    loadWhoLeads()
      .then(setLead)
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
  const all = useMemo(
    () =>
      shownMinistries(house).map((m) => {
        const doors = doorsOf(m);
        // Its own page always opens, and says whose it is there. The other tabs are named to whoever has them.
        const open = doors.filter((d) => (d.href ? true : d.sub === 'clothes' ? mayOpen : !tabs || d.sub === m.surface?.sub || tabs.includes(d.sub)));
        const own = open.find((d) => d.sub === m.surface?.sub) || null; // a page of its own: the door its name opens
        return { ...m, doors: open, more: open.filter((d) => d !== own), own, kept: doors.length > 0 && !open.length };
      }),
    [house, mayOpen, tabs]
  );
  const shown = useMemo(() => all.filter((m) => matchesMinistry(m, query)), [all, query]);
  // The people come first: a ministry somebody leads, then the rest that open (Darrell 2026-12-31, DR-2591).
  const inside = (m) => [m.id, ...(m.groups || []).map(([id]) => id)];
  const led = (m) => (inside(m).some((id) => (teams?.[id] || leaders[id])?.length || lead[id]?.length) ? 0 : 1);
  // A group shows under its own name; people filed under the whole ministry come first, with no name over them.
  const sections = (m) => (m.groups ? [[m.id, ''], ...m.groups] : [[m.id, '']]);
  const onIt = (m) => !m.groups && Boolean(teams?.[m.id]?.some((p) => p.mine));
  const withPage = shown.filter((m) => m.doors.length || m.kept || !led(m)).sort((a, b) => led(a) - led(b));
  const namedOnly = shown.filter((m) => !withPage.includes(m));
  // THE LANDING (2026-11-12 redesign, DR-1458): the same registry sorted into families. A ministry with a page of its own opens it;
  // every other name opens that ministry's own space (DR-2607). Hidden while a search
  // narrows the list, so the search result is what the eye sees.
  const families = useMemo(() => groupedMinistries(all), [all]);

  // Every team by its own name, a group inside a ministry included, for planning who serves when (DR-2606).
  const everyTeam = all.flatMap((m) => (m.groups ? m.groups : [[m.id, m.name]]));
  const nameOf = (id) => everyTeam.find(([x]) => x === id)?.[1] || all.find((m) => m.id === id)?.name || id;
  const plans = everyTeam.filter(([id]) => mayMove(id));

  const go = (d) => {
    if (d.section) requestChurchHomeSection(d.section);
    onOpen?.({ view: 'church', sub: d.sub });
  };
  const enter = (id) => {
    setOpenRoster(null);
    setSpace(id);
    document.getElementById('ministries-top')?.scrollIntoView?.({ behavior: motionBehavior(), block: 'start' });
  };

  const tile = (m) => (
    <div key={m.id} id={`ministry-${m.id}`} tabIndex={-1} className={`${CARD} space-y-1.5 scroll-mt-32 focus:outline focus:outline-2 focus:outline-[#B85838]`}>
      <div className="text-sm font-medium text-[#1A1815]" style={{ fontFamily: 'Fraunces, serif' }}>
        {m.name}
      </div>
      {sections(m).map(([id, title]) =>
        teams && (teams[id]?.length || !lead[id]?.length) ? (
          <TeamFaces key={id} rows={teams[id]} title={title} name={m.name} ministry={id} mayMove={mayMove(id)} onMoved={readPeople} />
        ) : (leaders[id] || lead[id])?.length ? (
          <div key={id} className="space-y-2">
            {title && <h4 className="text-base font-semibold text-[#1A1815]">{title}</h4>}
            <MinistryLeaders leaders={leaders[id] || lead[id]} />
          </div>
        ) : null
      )}
      <p className="text-xs text-[#5A5751]">{m.blurb}</p>
      <p className="text-xs text-[#1A1815]">{m.join}</p>
      <MinistryFlyers flyers={posted[m.id]} name={m.name} />
      {m.more.length > 0 && (
        <div role="group" aria-label={`Where ${m.name} works in the app`} className="space-y-1 pt-1">
          <p className="text-sm text-[#5A5751]">{m.own ? 'Also works in' : 'Where this team works'}</p>
          <div className="flex flex-wrap gap-2">
            {m.more.map((d) =>
              d.href ? (
                <a key={d.href} href={d.href} className={DOOR}>
                  {d.words} <span aria-hidden="true">→</span>
                </a>
              ) : (
                <button key={`${d.sub}-${d.section || ''}`} type="button" onClick={() => go(d)} className={DOOR}>
                  {d.words || CHURCH_TAB_WORDS[d.sub]} <span aria-hidden="true">→</span>
                </button>
              )
            )}
          </div>
        </div>
      )}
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
        {m.id === 'clothes' && space !== m.id && (
          <button type="button" onClick={() => enter(m.id)} className={`${BTN} bg-[#1A1815] text-white hover:bg-[#B85838]`}>
            Shop or give clothes
          </button>
        )}
        {space !== m.id && (
          <button
            type="button"
            aria-label={`${m.name}: its space`}
            onClick={() => enter(m.id)}
            className={`${BTN} border border-[#1A1815] text-[#1A1815] hover:border-[#B85838]`}
          >
            Its space
          </button>
        )}
        {m.own && (
          <button type="button" onClick={() => go(m.own)} className={`${BTN} bg-[#1A1815] text-white hover:bg-[#B85838]`}>
            Open {m.name}
          </button>
        )}
        {m.kept && (
          <span className="text-sm text-[#5A5751] self-center">
            {signedIn ? 'Its pages open for whoever serves there' : 'Its pages open when whoever serves there signs in'}
          </span>
        )}
        <button
          type="button"
          onClick={() => onFeedback && onFeedback(m.feedbackKey || 'church-ministries')}
          className={`${BTN} border border-[#B85838] text-[#B85838] hover:bg-[#B85838] hover:text-white`}
        >
          Tell us about it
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
          ministryName={sections(m).find(([id, title]) => id === openRoster && title)?.[1] || m.name}
          onChanged={readPeople}
          signedIn={signedIn}
          leads={lead[openRoster]}
        />
      )}
    </div>
  );

  const login = loginOpen && (
    <AuthModal open onClose={() => setLoginOpen(false)} onSignedIn={() => (setLoginOpen(false), setSignedIn(true), readPeople())} mode="signup" />
  );
  const inIt = space && all.find((m) => m.id === space);
  if (inIt) {
    const here = asks.filter((a) => inside(inIt).includes(a.ministry));
    return (
      <div id="ministries-top" className="scroll-mt-32">
        {login}
        <MinistrySpace
          m={inIt}
          sections={sections(inIt).filter(([id, title]) => title || !inIt.groups || teams?.[id]?.length)}
          teams={teams}
          plans={plans}
          nameOf={nameOf}
          onBack={() => setSpace('')}
        >
          {here.length > 0 && <JoinBoard asks={here} read={readAsks} />}
          {tile(inIt)}
          {inIt.id === 'clothes' && <ClothesStore signedIn={signedIn} onSignIn={() => setLoginOpen(true)} />}
          {inIt.id === 'clothes' && <GiveClothes signedIn={signedIn} onSignIn={() => setLoginOpen(true)} />}
        </MinistrySpace>
      </div>
    );
  }

  return (
    <div id="ministries-top" className="w-full p-4 space-y-3 scroll-mt-32">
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
      {!query && signedIn && <ServingBoard nameOf={nameOf} teams={teams} plans={plans} />}
      {login}

      {shown.length === 0 && (
        <p className="text-sm text-[#5A5751]">
          Nothing by that name yet. Clear the search to see them all — and if the church has a ministry that is missing here, tell us and it gets added.
        </p>
      )}

      {withPage.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-[#1A1815]">Who to go to</h3>
          <p className="text-base text-[#1A1815]">
            <b>{COLG_DEFAULT_CHURCH.pastor}</b> is our pastor. Each ministry below names who leads it. Not sure who to ask? Call the church office,{' '}
            <a
              href={`tel:${COLG_DEFAULT_CHURCH.phone}`}
              className="underline inline-flex items-center min-h-[44px] focus:outline focus:outline-2 focus:outline-[#B85838]"
            >
              {COLG_DEFAULT_CHURCH.phone}
            </a>
            . {COLG_DEFAULT_CHURCH.officeHours}.
          </p>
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
                      <button
                        type="button"
                        onClick={() => (m.own ? go(m.own) : enter(m.id))}
                        className="lc-fam-door focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
                        data-testid={`ministry-door-${m.id}`}
                      >
                        {m.name} {m.own && <span aria-hidden="true">→</span>}
                      </button>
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
          <h3 className="text-sm font-medium text-[#1A1815]">More of our ministries</h3>
          <p className="text-xs text-[#5A5751]">Ask to join one, or tell us who serves there now.</p>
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
