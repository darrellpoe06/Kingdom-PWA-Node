// =============================================================================
// TlcPublicDoor — the TLC Therapy Solutions app (client door + staff login)
// =============================================================================
// poetech.us/tlc → ?tlc=1. A prospective CLIENT meets "Find your therapist"
// (clinical-team match + services + insurance + Book). But TLC STAFF need to
// LOG IN from this door — before/without installing — and then reach the office
// (the Assistant + workspace). So the door carries a menu with a Sign in
// (Darrell, repeatedly: "a menu so we can login before downloading"), mirroring
// the Moore door's Admin/User login. Signed-out = the client booking page only;
// signed-in staff = a menu with the Assistant. The install manifest swap stays
// so "Add to Home Screen" still installs "TLC Therapy" standalone.
//
// PRIVACY (the TLC bright line): the client view renders ONLY tlc-practice.js
// (public marketing facts). The Assistant tab renders only after a real login;
// RLS + the Assistant's own governor gate are the real enforcement.
// =============================================================================
import React, { useEffect, useState, useRef } from 'react';
import { TLC_INSURANCE, TLC_BRAND, TLC_SERVICES } from '../lib/tlc-practice.js';
import { useTlcRoster } from '../lib/tlc-roster.js';
import { TLC_DOOR_BRAND, TLC_SHARE_URL } from '../lib/tlc-door.js';
import { onAuthChange } from '../lib/supabase.js';
import { useOfficeInstanceRole, canManageTeam } from '../lib/instance-role.js';
import FloatingPlayer from './FloatingPlayer.jsx';
import AppShareQR from './AppShareQR.jsx';
import PasswordAuth from './PasswordAuth.jsx';
import TTSControl from './TTSControl.jsx';
import { motionBehavior } from '../lib/gentle-motion.js';
import HeaderAuthButton, { headerName } from './HeaderAuthButton.jsx';
import { loadMyProfile } from '../lib/profiles-sync.js';
import TlcHome from './TlcHome.jsx';
import { TlcMark } from './TlcArt.jsx';
import { careCards } from '../lib/tlc-home-cards.js';
import TlcWelcome from './TlcWelcome.jsx';
import TlcDoorDock from './TlcDoorDock.jsx';
import { readEntered, writeEntered, welcomeShows } from '../lib/tlc-welcome.js';
import SectionTabs from './SectionTabs.jsx';
import LiveCalendar from './calendar/LiveCalendar.jsx';
import { notChurch, onlyTlc } from '../lib/live-calendar.js';
import TlcAssistant from './TlcAssistant.jsx';
import { useTextSize } from '../lib/text-size.js';
import { THEME_CSS, TLC_DEFAULT_THEME, useThemePref } from '../lib/theme-css.js';
import { TLC_CARD, TLC_BTN_PRIMARY, TLC_BTN_SECONDARY, TLC_EYEBROW, TLC_CHIP, TLC_ICON_WELL, TLC_PORTRAIT } from '../lib/tlc-ui.js';
import { useAutoHideHeader } from '../lib/use-auto-hide-header.js';
import { readHeaderCollapsed, writeHeaderCollapsed, nextCollapsed } from '../lib/header-hideaway.js';
import { TextSizeEscapeHatch } from './TextSizeControl.jsx';
import UiIcon from './UiIcon.jsx';
import BrowserDarkNote from './BrowserDarkNote.jsx';
import { readOnboardTokenFromUrl } from '../lib/tlc-onboarding.js';
import { parseTlcLessonLink, resolveTlcLesson } from '../lib/tlc-lesson-links.js';
import { pendingShareToken, reportShareLanded } from '../lib/lesson-share-record.js';
import { parseJobsLink } from '../lib/tlc-hiring.js';
import { JoinTheTeam } from './TlcHiring.jsx';
import TlcOnboardingForm from './TlcOnboardingForm.jsx';
import TlcOnboarding from './TlcOnboarding.jsx';
import TlcTeamResources from './TlcTeamResources.jsx';
import { PracticeLearn } from './PracticeLearn.jsx';
import { Practice } from './Practice.jsx';
import { useTlcOfficeData, addInquiry, updateInquiry, deleteInquiry, addLead, updateLead, deleteLead } from '../lib/tlc-office-data.js';
import { myPacketStatus } from '../lib/tlc-onboarding-sync.js';
import { TLC_APP_PATH } from '../lib/tlc-onboarding.js';
import DoorMapButton from './shell/DoorMapButton.jsx';
import { doorMapGroup } from '../lib/app-map.js';

// A colleague arriving on Christina's one-time link (?onboard=TOKEN, DR-0344):
// signed out, they meet a sign-in / create-login card that says what the link
// is for; signed in, the intake packet itself. The client booking page is
// never shown under an invite — the person came to join the team, not to book.
function OnboardingDoor({ token, signedIn }) {
  return (
    <div className="w-full px-4 sm:px-6 py-6 space-y-4">
      <section className={TLC_CARD}>
        <div className={TLC_EYEBROW}>Join the clinical team</div>
        <h2 className="text-xl mb-1" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>You have been invited to onboard with TLC Therapy Solutions.</h2>
        <p className="text-sm text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
          {signedIn
            ? 'Work through each section at your pace; your answers save as you go. Submit when it is complete.'
            : 'Create a login (or sign in if you already have one) so your packet is yours to come back to. Then the intake opens right here.'}
        </p>
      </section>
      {signedIn
        ? <>
            <TlcOnboardingForm token={token} />
            <p className="text-xs text-[#5A5751]">Once your packet is approved, the TLC app opens your Training and Team sections: <a href={`${TLC_APP_PATH}?tlc=1`} className="underline text-[#B85838] focus:outline focus:outline-2 focus:outline-[#B85838]">open the TLC app</a>.</p>
          </>
        : <div className={`${TLC_CARD} sm:w-96`}><PasswordAuth mode="signup" embedded brand={{ name: 'TLC Therapy Solutions', eyebrow: 'TLC Therapy Solutions' }} /></div>}
    </div>
  );
}

// The client-facing booking page (the sendable front door a prospect meets).
// THE LOOK (DR-1156, Darrell's reference): a welcome band on the ivory field,
// then the clinical team as rounded paper cards with a round portrait, the
// services as cards with a forest Book pill, and insurance as one quiet card
// with its mark. Every fact still comes from tlc-practice.js + the roster;
// nothing here is new content — the same names, links and insurance line,
// drawn the way the reference draws them.
// A clinician's photograph, large. Initials stand underneath, so a slow or missing picture is never a broken box.
// The practice's image host serves any size: ask for one that stays sharp at this size.
function Portrait({ person }) {
  const initials = person.name.replace(/^Dr\.\s+|,.*$/g, '').split(/[\s-]+/).map((w) => w[0]).slice(0, 2).join('');
  return (
    <span className="tlc-gold-ring relative inline-flex w-28 h-28 sm:w-40 sm:h-40 shrink-0 items-center justify-center rounded-full bg-[#E8E4DC]">
      <span aria-hidden="true" className="text-2xl text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>{initials}</span>
      {person.photo ? <img src={person.photo.replace('w=200,h=200', 'w=480,h=480')} alt={person.name} loading="lazy" width="160" height="160" onError={(e) => { e.currentTarget.hidden = true; }} className={`${TLC_PORTRAIT} absolute inset-0 w-full h-full`} /> : null}
    </span>
  );
}

// A long section a phone can open when it wants it; from sm up it is simply there. Nothing is removed: the
// content stays in the page, and the care-team card opens it before scrolling to it.
function Fold({ id, eyebrow, title, show, band = false, children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e) => { if (e.detail === id) setOpen(true); };
    window.addEventListener('tlc-open-section', on);
    return () => window.removeEventListener('tlc-open-section', on);
  }, [id]);
  return (
    <section id={id} className={band ? 'rounded-[2rem] bg-[#E8E4DC] p-4 sm:p-10' : 'px-1'}>
      <div className={TLC_EYEBROW}>{eyebrow}</div>
      <h2 className="text-2xl sm:text-4xl leading-tight" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' }}>{title}</h2>
      <span className="tlc-champagne block w-14 border-t-2 border-[#B85838] mt-3" aria-hidden="true" />
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="sm:hidden mt-4 w-full min-h-[3rem] flex items-center justify-between gap-2 rounded-2xl bg-white border border-[#E8E4DC] px-4 text-sm font-semibold text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">
        <span>{open ? 'Hide' : show}</span><UiIcon name={open ? 'chevronUp' : 'chevronDown'} />
      </button>
      <div className={`${open ? 'block' : 'hidden'} sm:block mt-5 sm:mt-8`}>{children}</div>
    </section>
  );
}

// THE FACES FIRST (DR-2601). Darrell 2026-12-31: "The therapist's faces really are going to motivate people to want to actually click."
// Right after the welcome, always open on every screen, two across on a phone; every card and the office's tools come after them.
function CareTeam() {
  const team = useTlcRoster(); // seed cards + approved colleagues (DR-0344)
  return (
    <section id="tlc-find-team" className="rounded-[2rem] bg-[#E8E4DC] px-3 py-4 sm:px-8 sm:py-6">
      <div className={TLC_EYEBROW}>Clinical Team</div>
      <h2 className="text-2xl sm:text-4xl leading-tight" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' }}>Match a Preferred Provider</h2>
      <span className="tlc-champagne block w-14 border-t-2 border-[#B85838] mt-2 mb-4" aria-hidden="true" />
      <div className="flex flex-wrap justify-center gap-3 sm:gap-6">
        {team.map((t) => (
          <a
            key={t.name}
            href={t.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${TLC_CARD} basis-[calc(50%-0.375rem)] min-w-0 !px-2 sm:!px-5 sm:basis-[calc(33.333%-1rem)] lg:basis-[calc(25%-1.125rem)] flex flex-col items-center text-center hover:-translate-y-0.5 transition focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]`}
          >
            <Portrait person={t} />
            <h3 className="mt-3 text-base sm:text-lg min-w-0 break-words leading-tight" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{t.name}</h3>
            <span className="mt-1.5 text-[0.625rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold">{t.role}</span>
            <span className="tlc-champagne block w-8 border-t-2 border-[#B85838] my-3" aria-hidden="true" />
            <ul className="flex flex-wrap justify-center gap-1.5" aria-label="Specialties">
              {String(t.specialty || '').split('·').map((x) => x.trim()).filter(Boolean).map((x) => <li key={x} className={TLC_CHIP}>{x}</li>)}
            </ul>
            <span className="mt-auto pt-4 inline-flex items-center gap-1 text-[0.6875rem] uppercase tracking-wider text-[#B85838] font-semibold">View profile <span aria-hidden="true">→</span></span>
          </a>
        ))}
      </div>
      <p className="text-sm sm:text-base text-[#5A5751] mt-5">{TLC_BRAND.blurb}</p>
    </section>
  );
}

function ClientDoor() {
  return (
    <div className="pt-6 pb-10 sm:pb-12 space-y-12 sm:space-y-16">
      {/* Services — each books directly into Acuity. */}
      <Fold id="tlc-services" eyebrow="Therapy Services" title="All Options · Direct Online Intake" show={`See our ${TLC_SERVICES.length} services`}>
        <div className="ts-grid-collapse grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {TLC_SERVICES.map((s) => (
            <div key={s.name} className={`${TLC_CARD} flex flex-col gap-2 hover:border-[#B85838] transition-colors`}>
              <div className="flex items-start gap-3">
                <span className={TLC_ICON_WELL} aria-hidden="true"><UiIcon name="calendar" /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base min-w-0 break-words leading-tight" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{s.name}</h3>
                  <div className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] mt-1">{s.desc}</div>
                </div>
              </div>
              <p className="text-xs leading-snug text-[#5A5751]">{s.for}</p>
              <a href={TLC_BRAND.bookingUrl} target="_blank" rel="noopener noreferrer" className={`${TLC_BTN_PRIMARY} self-start mt-1 min-h-[2.5rem] px-4 text-xs`}>Book <span aria-hidden="true">→</span></a>
            </div>
          ))}
        </div>
      </Fold>

      {/* Insurance accepted. */}
      <section className={`${TLC_CARD} flex items-start gap-4`}>
        <span className={TLC_ICON_WELL} aria-hidden="true"><UiIcon name="shield" /></span>
        <div className="min-w-0">
          <div className={TLC_EYEBROW}>Insurance Accepted</div>
          <p className="text-sm text-[#1A1815] leading-relaxed">{TLC_INSURANCE}</p>
        </div>
      </section>
    </div>
  );
}

export default function TlcPublicDoor() {
  const [signedIn, setSignedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  // A CLIENT CREATES AN ACCOUNT FROM THE DOOR (Darrell 2026-09-10: "A client
  // should be able to create an account!!!! that's the point!!!!"). One
  // button on the bar, "Sign in", opens the same entry every PoeTech door
  // uses, with its own "New here? Create a profile" switch; "Create an
  // account" under a lesson opens it straight on sign-up. The account is a
  // client's until the office grants a seat (0193: the office role comes only
  // from a therapy-practice membership).
  const [authMode, setAuthMode] = useState('signin');
  const authPanelRef = useRef(null);
  const openAuth = (mode) => { setAuthMode(mode); setShowLogin(true); setAuthScrollPending(true); };
  const [authScrollPending, setAuthScrollPending] = useState(false);
  useEffect(() => {
    if (!authScrollPending || !showLogin) return;
    setAuthScrollPending(false);
    try { authPanelRef.current && authPanelRef.current.scrollIntoView({ block: 'start', behavior: motionBehavior() }); } catch { /* non-browser */ }
  }, [authScrollPending, showLogin]);
  // Captured ONCE at first render, before nav-history rewrites the URL (the
  // same rule the ?tlc=1 door context follows). Non-empty = a colleague
  // arriving on Christina's onboarding link (DR-0344).
  const [onboardToken] = useState(() => readOnboardTokenFromUrl());
  // A LESSON SERVED BY LINK (Darrell 2026-09-10: "a link to serve the lessons
  // like the Love Corner App does... so people can taste and see"). Read ONCE
  // at first render, resolved against the mounted curriculum; a stale link is
  // null and the door opens normally. Signed out it is served as a taste on
  // the door; signed in it opens Training on that lesson.
  const [deepLink] = useState(() => resolveTlcLesson(parseTlcLessonLink(
    (typeof window !== 'undefined' && window.location && window.location.search) || '',
  )));
  // A SHARED link whose lesson no longer resolves says so now, with the
  // reason, instead of waiting out the watchdog (DR-0698). A link that does
  // resolve is reported by PracticeLearn once the lesson is on screen.
  useEffect(() => {
    if (deepLink || !pendingShareToken()) return;
    const raw = parseTlcLessonLink((typeof window !== 'undefined' && window.location && window.location.search) || '');
    if (raw.courseId || raw.lessonId) reportShareLanded({ ok: false, reason: `lesson not found: ${raw.lessonId || raw.courseId}` });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [activeTab, setActiveTab] = useState(deepLink ? 'training' : 'find'); // a jobs link lands a client on Join the team below, once the role is known
  // The website's careers link lands on Join the team (DR-0350).
  const [jobsLink] = useState(() => parseJobsLink((typeof window !== 'undefined' && window.location && window.location.search) || ''));
  // THE VISITOR'S SLIDER (Darrell 2026-09-10: "The lessons should be on
  // another tab for those who are not signed in... we like the sliders"):
  // signed out, the door is the same one-row slider as signed in — Find your
  // therapist · Learn (the client lessons, free to read; a shared lesson lands
  // here) · Join the team (the open positions). A link picks the tab.
  const [visitorTab, setVisitorTab] = useState(deepLink ? 'learn' : jobsLink.jobs ? 'jobs' : 'find');
  // THE WELCOME SCREEN (DR-1197): a guest on a fresh open meets the brand
  // alone with Sign in / Create an account / Continue, in FRONT of the door
  // (lib/tlc-welcome.js says when). Going past it is remembered for the
  // session; signing in lowers it too (welcomeShows reads signedIn).
  const [entered, setEntered] = useState(() => readEntered());
  const enter = () => { writeEntered(); setEntered(true); };
  const visitorSections = [
    // THE FIRST SECTION IS THE HOME (DR-1171, DR-2601): the welcome card, then
    // Match a Preferred Provider, then the quick actions — the reference's first screen
    // over the door's first section, one tab, so every deep link and every
    // test that lands on 'find' still lands on the providers.
    { id: 'find', label: 'Find your therapist', dockLabel: 'Home', icon: 'home', render: () => <><TlcHome signedIn={false} tiles={visitorTiles} team={<CareTeam />} /><ClientDoor /></> },
    // "Maybe a mental skill building place tab" (Darrell 2026-09-10).
    { id: 'learn', label: 'Mental skills', dockLabel: 'Resources', icon: 'bookOpen', render: () => <div className="pt-3 pb-6"><PracticeLearn email="" isStaff={false} deepLink={deepLink} guest readAloud={false} onFindTherapist={() => setVisitorTab('find')} onCreateAccount={() => openAuth('signup')} /></div> },
    { id: 'jobs', label: 'Careers', dockLabel: 'Careers', icon: 'pencil', render: () => <div className="pt-3 pb-6"><JoinTheTeam lead={jobsLink.jobs} jobId={jobsLink.jobId} interest={jobsLink.interest} /></div> },
  ]; // the one slider, controlled so Team can send you to a sister tab
  // THE CARE CARDS (DR-2471): the approved six, each drawn only where it has
  // a real place to open (lib/tlc-home-cards.js), then the door's own extras.
  const toCareTeam = () => { try { window.dispatchEvent(new CustomEvent('tlc-open-section', { detail: 'tlc-find-team' })); document.getElementById('tlc-find-team')?.scrollIntoView({ behavior: motionBehavior(), block: 'start' }); } catch { /* non-browser */ } };
  const visitorTiles = [
    ...careCards({ bookingUrl: TLC_BRAND.bookingUrl, portalUrl: TLC_BRAND.portalUrl, onCareTeam: toCareTeam, onResources: () => setVisitorTab('learn') }),
  ];
  const [showShare, setShowShare] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  // Comfort controls — the SAME theme + text-size the whole PoeTech app uses
  // (shared libs; a per-device choice that follows the user between shells).
  // These are platform staples: every surface must be resizable + re-themeable.
  // ONE CHOICE, EVERY SURFACE (DR-0878). Darrell, 2026-10-10: "can't change
  // the color of the system using the reader controller... fix it".
  //
  // This door used to hold its OWN copy of the theme — useState(readThemePref)
  // plus an effect that saved it — and never subscribed to the shared
  // preference. The reader's color picker calls setThemePref, which publishes
  // to every subscriber, and this door was not one: it had read the value once
  // at mount and had no way to learn it had changed. So the picker genuinely
  // set the preference, the preference was genuinely saved, and the screen the
  // reader was looking at never repainted. The PoeTech shell
  // used useThemePref and therefore worked, which
  // is exactly why this read as "the reader can't change the system" rather
  // than "the picker is broken" — it depended on which door you were standing
  // in. useThemePref both subscribes and saves, so the effect goes with it.
  // THE DOOR OPENS IN TLC'S OWN COLORS (DR-1156): ivory and forest by its own
  // fallback, the same shape as the church door's; a device that chose keeps
  // its choice (DR-0524) and every palette stays one tap away below.
  const [theme] = useThemePref(TLC_DEFAULT_THEME);
  const [sizeKey, setSizeKey, sizeSteps] = useTextSize();
  // The standard PoeTech collapsing top bar: the header drops up out of the way
  // while you read down the page, and comes back down the moment you scroll up.
  const headerHidden = useAutoHideHeader();
  // The header HIDEAWAY (the PoeTech shell's own control of the top space):
  // tucked away or shown per device, the same key the shell writes, so one
  // choice follows the reader between shells.
  // ON A PHONE THE TOP SPACE STARTS TUCKED (DR-1197): the slim bar only, so
  // the first screen is the reference's home and not the tagline, the blurb
  // and a control row stacked above it; the chevron brings it all back and
  // the choice persists. Wider screens keep it open, as the door's tests pin.
  const [headerCollapsed, setHeaderCollapsed] = useState(() => readHeaderCollapsed(undefined, true));
  const toggleHeaderChrome = () => setHeaderCollapsed((prev) => { const next = nextCollapsed(prev); writeHeaderCollapsed(next); return next; });
  const loginOpen = showLogin && !signedIn;

  // Title + theme-color carry TLC's brand while the door is mounted. The
  // manifest-link swap that used to live here is RETIRED (DR-0261/DR-0258):
  // install identity is a page-load property, and TLC's manifest now has its
  // own disjoint scope (/tlc/) linked STATICALLY by its served page
  // (app/tlc/app/index.html) — a runtime swap on a /poetech-app/ page would
  // make that page un-installable as anything (the linked manifest's scope
  // wouldn't contain the page).
  // The theme-color meta is NOT written here any more (DR-1156): the theme
  // itself paints the phone's bars (syncThemeChrome, DR-0744), so the status
  // bar wears ivory on the TLC palette and black on Midnight, never a fixed
  // ink that fought the palette the reader chose.
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${TLC_BRAND.name} — ${TLC_BRAND.tagline}`;
    document.documentElement.setAttribute('data-tlc-door', '1');
    return () => { document.title = prevTitle; document.documentElement.removeAttribute('data-tlc-door'); };
  }, []);

  // Track sign-in so staff get the office menu; clients get the booking page.
  const [sessionEmail, setSessionEmail] = useState(''); const [sessionMeta, setSessionMeta] = useState(null);
  const [sessionUserId, setSessionUserId] = useState(null);
  const [colleague, setColleague] = useState(null); // the signed-in person's own intake packet, if any
  useEffect(() => onAuthChange((s) => { setSignedIn(!!s); setSessionEmail(s?.user?.email || ''); setSessionMeta(s?.user?.user_metadata || null); setSessionUserId(s?.user?.id || null); if (s) myPacketStatus().then(setColleague); else setColleague(null); }), []);
  // The greeting's name (DR-1171): the chosen profile name, else the sign-in's
  // own handle — the same rule the bar's chip uses (headerName).
  const [profile, setProfile] = useState(null);
  useEffect(() => { if (!signedIn) { setProfile(null); return; } let live = true; loadMyProfile().then((p) => { if (live) setProfile(p || null); }).catch(() => {}); return () => { live = false; }; }, [signedIn]);
  const greetName = headerName(profile, { user: { email: sessionEmail, user_metadata: sessionMeta } });


  // The signed-in person's REAL role, from the database (DR-0271 / DR-0220 P3)
  // — never a hardcoded grant. An owner/admin/member of their space operates
  // their office workspace; a granted 'assistant' operates Christina's shared
  // one (TlcAssistant resolves that itself); RLS is the wall underneath either
  // way, so this prop is presentation, not security (DR-0074).
  const roleState = useOfficeInstanceRole(); // the office's own instance (0193, DR-0351), never the family
  const operatorRole = ['owner', 'admin', 'member'].includes(roleState.role || '');
  // An approved colleague is staff for the TLC Learn space (the therapist +
  // training audiences) even before any membership grant — their packet says so.
  const staff = operatorRole || (colleague && colleague.status === 'approved');
  const newHire = !staff && !!(colleague && colleague.status); // hired, in onboarding (DR-0350 §6)
  // The office's own records (Darrell 2026-09-10: "there are tabs inside the
  // PoeTech App that are not inside the TLC Therapy Solutions App?!"): the
  // SAME inquiries + leads rows the PoeTech TLC tab edits, read through the
  // standalone office store — never the family books store. Staff only.
  const office = useTlcOfficeData();
  const roster = useTlcRoster();
  const providers = roster.map((t, i) => ({ id: t.id || `seed-${i}`, name: t.name, direction: 'outbound' }));
  const officeSection = (id, label, icon, section) => (staff ? [{ id, label, icon, render: () => (
    <div className="pt-3"><Practice inquiries={office.inquiries} contractors={providers} addInquiry={addInquiry} updateInquiry={updateInquiry} deleteInquiry={deleteInquiry} practiceLeads={office.practiceLeads} addLead={addLead} updateLead={updateLead} deleteLead={deleteLead} email={sessionEmail} isStaff section={section} /></div>
  ) }] : []);
  // ONE slider, side by side, no second row (Darrell 2026-09-10).
  const sections = [
    { id: 'find', label: 'Find your therapist', dockLabel: 'Home', icon: 'home', render: () => <><TlcHome signedIn name={greetName} photo={(profile && profile.photoThumb) || ''} tiles={memberTiles} team={<CareTeam />} /><ClientDoor /></> },
    ...officeSection('inquiries', 'Inquiries', 'phone', 'inquiries'),
    ...officeSection('growth', 'Client Growth', 'chart', 'growth'),
    ...officeSection('revenue', 'Revenue', 'coins', 'revenue'),
    // The TLC Learn space (PracticeLearn) — TLC's own, not the church Learn
    // space (Darrell 2026-09-10). Clients see psychoeducation; staff see the
    // therapist + training audiences with the session scripts and courses.
    // A CLIENT ACCOUNT SEES ONLY WHAT A CLIENT NEEDS (Darrell 2026-09-10:
    // "when a user creates an account they can see?" / "only what is
    // necessary"): signed in without an office role or an approved packet,
    // the slider is Find your therapist · Mental skills (their lessons and
    // For you) · Join the team. Team (the office documents, the launch board)
    // and the Assistant workspace are the office's, for staff only — the same
    // rule the governance chart's client seat reads (doorTabsFor('client')).
    // A new colleague (a packet exists, not yet approved) reads the office
    // documents on Team while they sign them, and trains; the workspace
    // waits for approval (doorTabsFor('newhire')).
    { id: 'training', label: staff || newHire ? 'Training' : 'Mental skills', icon: 'bookOpen', render: () => <div className="pt-3"><PracticeLearn email={sessionEmail} isStaff={!!staff} deepLink={deepLink} readAloud={false} /></div> },
    ...(staff || newHire ? [
      { id: 'team', label: 'Team', icon: 'book', render: () => <TlcTeamResources staff={!!staff} onOpen={(id) => setActiveTab(id)} roleState={roleState} userId={sessionUserId} /> },
    ] : []),
    ...(staff ? [
      { id: 'calendar', label: 'Calendar', icon: 'calendar', render: () => <LiveCalendar id="tlc" title="Practice calendar" only={onlyTlc} placeOk={notChurch} area="tlc" /> },
      { id: 'assistant', label: 'Assistant', icon: 'chat', render: () => <TlcAssistant isGovernor={operatorRole} /> },
    ] : []),
    ...(!staff && !newHire ? [
      { id: 'jobs', label: 'Careers', dockLabel: 'Careers', icon: 'pencil', render: () => <div className="pt-3 pb-6"><JoinTheTeam lead={jobsLink.jobs} jobId={jobsLink.jobId} interest={jobsLink.interest} /></div> },
    ] : []),
    // The office owner/admin brings colleagues on board from the TLC app
    // itself (DR-0344); the panel re-checks the role from the database.
    ...(canManageTeam(roleState) ? [{ id: 'onboarding', label: 'Onboarding', icon: 'pencil', render: () => <TlcOnboarding /> }] : []),
  ];

  // The quick actions of the home (DR-1171): the sections this person has,
  // Book, and (staff) the Assistant — each a tile that opens the same tab.
  if (staff) sections.filter((x) => x.id !== 'find').forEach((x, i) => { x.admin = true; if (i === 0) x.groupStart = 'Practice administration'; });

  // The quick actions' second lines.
  const tileSub = { inquiries: 'New and open inquiries', growth: 'The client funnel', revenue: "The practice's numbers", training: staff || newHire ? 'Scripts, courses, sessions' : 'Your lessons', team: 'Documents and the launch board', assistant: 'The referral desk', jobs: 'Open positions', onboarding: 'Invite a colleague' };
  // A client's Resources card IS their Mental skills tab, so that tab draws no
  // second tile; staff and new colleagues keep Training as its own tile.
  const clientSeat = !staff && !newHire;
  const memberTiles = [
    ...careCards({ bookingUrl: TLC_BRAND.bookingUrl, portalUrl: TLC_BRAND.portalUrl, onCareTeam: toCareTeam, onResources: clientSeat ? () => setActiveTab('training') : null }),
    ...sections.filter((x) => x.id !== 'find' && x.id !== 'jobs' && !(clientSeat && x.id === 'training')).map((x) => ({ admin: !!x.admin, id: x.id, label: x.label, sub: tileSub[x.id] || '', icon: x.icon, onOpen: () => setActiveTab(x.id) })),
  ];
  // The bottom bar on a phone (DR-1171): the first four sections, then More.
  const dockItems = (signedIn ? sections : visitorSections).map((x) => ({ id: x.id, label: x.label, dockLabel: x.dockLabel, icon: x.icon, admin: x.admin }));
  const dockMore = [
    { id: 'book', label: 'Book an appointment', icon: 'calendar', href: TLC_BRAND.bookingUrl },
    { id: 'share', label: showShare ? 'Hide QR' : 'Share · QR', icon: 'link', onSelect: () => { setShowShare((v) => !v); if (headerCollapsed) toggleHeaderChrome(); } },
    ...(signedIn ? [] : [{ id: 'signin', label: 'Sign in', icon: 'lock', onSelect: () => openAuth('signin') }]),
  ];
  return (
    <div data-theme={theme === 'cream' ? undefined : theme} className="min-h-screen overflow-x-clip bg-[#FAF8F4] text-[#1A1815]">
      <style>{THEME_CSS}</style>
      <FloatingPlayer />
      {welcomeShows({ signedIn, entered, onboardToken, deepLink, jobs: jobsLink.jobs }) && (
        <TlcWelcome
          onSignIn={() => { enter(); openAuth('signin'); }}
          onCreateAccount={() => { enter(); openAuth('signup'); }}
          onContinue={enter}
        />
      )}
      {/* THE TOP SPACE, controlled like PoeTech's header (Darrell 2026-09-10:
          "want to have the control of the top space like PoeTech for the
          Header"). Two layers, both the platform's own primitives:
            1. The COMPACT BAR — brand name (the h1), Book, Staff log in / Log
               out, and the hideaway chevron. Always present.
            2. The HIDEAWAY — tagline, blurb, comfort controls, Learn more and
               Share · QR, the QR card. The chevron tucks it away per device
               (lib/header-hideaway.js, the SAME key PoeTech's shell uses, so
               one choice follows the reader between shells) and brings it back.
          Sticky + auto-hide on top of that (the collapsing bar): the whole
          header slides up as you read down and back the instant you scroll up.
          When the login form is open it stays pinned and never collapses, so it
          cannot vanish mid-type. */}
      {/* ts-safe-sticky: at big text sizes the header caps to the viewport and
          scrolls within itself, so the size controls (the escape hatch back to
          Normal) are ALWAYS reachable — a reader can never be trapped in big
          text (2026-08-05 incident; measured by chrome-layout-probe in BOTH
          header states). Collapsed above Normal, TextSizeEscapeHatch keeps the
          way out on screen exactly as the PoeTech shell does. */}
      <header
        className={`ts-safe-sticky sticky top-0 z-40 rounded-none bg-white border-b border-[#E8E4DC] transition-transform duration-300 will-change-transform ${headerHidden && !loginOpen ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <div className="px-4 sm:px-6 lg:px-10">
          {/* 1 · the compact bar */}
          <div className="flex items-center justify-between gap-2 py-2.5 sm:py-3">
            {/* The brand is CHROME: .ts-chrome-region caps it (font + box) so
                raising text size grows the BODY copy, never the wordmark. The
                name never cuts off mid-word (whitespace-nowrap + truncate). */}
            <div className="min-w-0 ts-chrome-region flex items-center gap-2.5">
              {/* Every section this person has, as one searchable sheet (DR-1627): the same list the dock and the tabs read. */}
              <DoorMapButton appName={TLC_DOOR_BRAND.name} theme={theme} themeFallback={TLC_DEFAULT_THEME} className="rounded-full" groups={[...doorMapGroup(TLC_DOOR_BRAND.name, dockItems.filter((x) => !x.admin), signedIn ? activeTab : visitorTab), ...doorMapGroup('Practice administration', dockItems.filter((x) => x.admin), activeTab, { key: 'admin' })]} onGo={(it) => (signedIn ? setActiveTab : setVisitorTab)(it.id)} />
              {/* The mark: a heart in the forest well — the brand's own sign,
                  painted by the theme so it reads in every palette. */}
              <span className="tlc-gold-ring hidden sm:inline-flex shrink-0 items-center justify-center w-9 h-9 rounded-full bg-white" aria-hidden="true"><TlcMark className="w-6 h-6" /></span>
              {/* THE WHOLE NAME, ON EVERY PHONE (DR-2471): it wraps to a second
                  line below sm instead of cutting off; one line from sm up. */}
              <h1 className="text-[0.9375rem] max-[379px]:text-[0.8125rem] sm:text-xl leading-[1.1] sm:leading-none sm:whitespace-nowrap min-w-0" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' }}>{TLC_DOOR_BRAND.name}</h1>
            </div>
            <div className="shrink-0 flex items-center gap-1.5 sm:gap-2 ts-chrome-region">
              {/* Book stays in the bar: for a client it is THE action, reachable
                  from every scroll position. */}
              <a href={TLC_BRAND.bookingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[2.25rem] px-3.5 max-[379px]:px-2 py-2 rounded-full bg-[#B85838] text-white text-[0.625rem] font-semibold uppercase tracking-wider hover:bg-[#1A1815] transition-colors whitespace-nowrap focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]">
                Book
              </a>
              {/* Staff log in / out — lets TLC staff sign in from the door itself,
                  before or without installing (Darrell's ask). */}
              {/* USER PHOTO (Darrell 2026-09-10: "User photo for all apps
                  especially this one"): signed in, the bar wears the person's
                  picture (or their initials with "+ photo" until they add one);
                  tapping it opens My profile — picture, name — the same one
                  every app reads (DR-0342). Log out rides with it. */}
              {signedIn ? (
                <span className="max-sm:[&_.truncate]:hidden max-sm:[&_.truncate+span]:hidden max-sm:[&_[data-header-account]>button]:px-1.5 max-sm:[&_[data-header-account]>button]:tracking-normal"><HeaderAuthButton /></span>
              ) : (
                <button type="button" onClick={() => (showLogin ? setShowLogin(false) : openAuth('signin'))} aria-expanded={showLogin} aria-label="Sign in or create an account" className="text-[0.625rem] uppercase tracking-wider min-h-[2.25rem] px-3.5 py-2 rounded-full border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white font-semibold whitespace-nowrap transition-colors focus:outline focus:outline-2 focus:outline-[#B85838]">
                  Sign in
                </button>
              )}
              {/* The hideaway chevron — UP to tuck the top space away, DOWN to
                  bring it back; the choice persists per device. No hover FILL:
                  on a touch screen hover sticks after a tap, and a filled box
                  with a same-tone icon read as an empty cream square on the
                  midnight theme (Darrell's tablet, 2026-09-10). Ink on the bar,
                  rust on hover, in every theme. */}
              <button
                type="button"
                onClick={toggleHeaderChrome}
                aria-expanded={!headerCollapsed}
                aria-label={headerCollapsed ? 'Show the full header (tagline, comfort controls, share)' : 'Hide the top space — keep only the bar for more room'}
                title={headerCollapsed ? 'Show the full header' : 'Hide the top space (keep the bar)'}
                className="shrink-0 min-h-[2.25rem] min-w-[2.25rem] flex items-center justify-center rounded-full border border-[#1A1815] bg-transparent text-[#1A1815] hover:border-[#B85838] hover:text-[#B85838] transition-colors focus:outline focus:outline-2 focus:outline-[#B85838]"
              >
                <UiIcon name={headerCollapsed ? 'chevronDown' : 'chevronUp'} className="text-base" />
                <span className="sr-only">{headerCollapsed ? 'Show header' : 'Hide header'}</span>
              </button>
            </div>
          </div>

          {/* 2 · the hideaway: the door's welcome, tucked away on demand */}
          {!headerCollapsed && (
            <div className="pb-4 sm:pb-5">
              {/* Display tagline + blurb are chrome too (2026-08-05): un-capped
                  they filled a phone screen at Big Print and pushed the size
                  controls out of reach. The CONTENT below the header scales fully. */}
              <div className="ts-chrome-region">
                <p className="text-[0.625rem] uppercase tracking-[0.3em] text-[#5A5751] font-semibold mb-1.5">{TLC_BRAND.motto}</p>
                <p className="text-2xl sm:text-3xl mb-1.5 leading-tight" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' }}>{TLC_DOOR_BRAND.tagline}</p>
                <p className="text-sm sm:text-base text-[#1A1815] mb-0.5">{TLC_BRAND.care} <span className="text-[#5A5751]">· {TLC_BRAND.faithNote}</span></p>
                <p className="text-sm sm:text-base text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>{TLC_DOOR_BRAND.blurb}</p>
              </div>

              {/* Comfort controls — theme + text size, the platform staples. Same
                  shared libs (theme-css / text-size) the whole PoeTech app uses.
                  ts-chrome-region: chrome must not compound with its own setting;
                  ts-escape-hatch: pinned on screen at big sizes (index.css). */}
              {/* APPEARANCE (DR-1171): the eleven swatches and five sizes stay —
                  every surface must be re-themeable and resizable — but behind
                  one small toggle, so the top of the door reads as the
                  reference's hero and not as a control panel. The group keeps
                  its name and its place in the hideaway. */}
              <div className="mt-3 ts-chrome-region ts-escape-hatch" role="group" aria-label="Comfort controls">
                <button type="button" onClick={() => setAppearanceOpen((v) => !v)} aria-expanded={appearanceOpen} className="inline-flex items-center gap-1.5 min-h-[2.25rem] px-3 rounded-full border border-[#E8E4DC] text-xs text-[#5A5751] hover:text-[#1A1815] hover:border-[#1A1815] transition-colors focus:outline focus:outline-2 focus:outline-[#B85838]">
                  <UiIcon name="bookOpen" /> Text size <UiIcon name={appearanceOpen ? 'chevronUp' : 'chevronDown'} />
                </button>
                <div className={`${appearanceOpen ? 'flex' : 'hidden'} mt-2 flex-wrap items-center gap-1.5 bg-white rounded-2xl p-2`}>
                {sizeSteps.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-label={`Text size ${s.name}`}
                    aria-pressed={sizeKey === s.key}
                    className={`min-h-[2.25rem] min-w-[2.25rem] rounded-full border px-2 text-xs transition-colors focus:outline focus:outline-2 focus:outline-[#B85838] ${sizeKey === s.key ? 'border-[#B85838] text-[#B85838] font-semibold' : 'border-[#E8E2D8] text-[#5A5751]'}`}
                    onClick={() => setSizeKey(s.key)}
                  >
                    {s.label}
                  </button>
                ))}
                <BrowserDarkNote theme={theme} />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2.5 ts-chrome-region">
                <a href={TLC_BRAND.bookingUrl} target="_blank" rel="noopener noreferrer" className={TLC_BTN_PRIMARY}>
                  <UiIcon name="calendar" /> Book an appointment
                </a>
                <a href={TLC_BRAND.website} target="_blank" rel="noopener noreferrer" className={TLC_BTN_SECONDARY}>
                  Learn more
                </a>
                {/* Show a scannable QR right on screen — for a screen-share or an
                    in-person "point your phone at this" (Darrell 2026-07-14). It
                    shares the way in; it never grants access. */}
                <button type="button" onClick={() => setShowShare((v) => !v)} aria-expanded={showShare} className={TLC_BTN_SECONDARY}>
                  {showShare ? 'Hide QR' : 'Share · QR'}
                </button>
              </div>

              {/* The QR share card — encodes the TLC public door URL so anyone can
                  scan it to open the TLC app (no long address to type). */}
              {showShare && (
                <div className="mt-4">
                  <AppShareQR
                    url={TLC_SHARE_URL}
                    shown="poetech.us/tlc"
                    title="Share TLC Therapy Solutions"
                    blurb="Point a phone camera at this code (or share your screen) to open the TLC Therapy Solutions app — no long address to type."
                    ariaLabel="QR code to open the TLC Therapy Solutions app"
                  />
                </div>
              )}
            </div>
          )}

          {/* The login form opens right on the door — no download needed. It
              shows in BOTH header states: a tucked-away top space never hides
              the way in. */}
          {loginOpen && (
            <div ref={authPanelRef} className="mb-4 max-w-sm rounded-2xl border border-[#E8E4DC] bg-[#FAF8F4] p-4 sm:p-5">
              <div className={TLC_EYEBROW}>{authMode === 'signup' ? 'Create your account' : 'Sign in'}</div>
              <p className="text-xs text-[#5A5751] mb-3 leading-relaxed" style={{ fontFamily: '"Fraunces", serif' }}>{authMode === 'signup' ? 'Clients keep their place in Mental skills and receive the lessons their therapist assigns. Staff sign in with the account the office gave them.' : 'Clients and staff sign in here. New here? Create a profile below.'}</p>
              <PasswordAuth key={authMode} mode={authMode} embedded brand={{ name: 'TLC Therapy Solutions', eyebrow: 'TLC Therapy Solutions' }} onSignedIn={() => { setShowLogin(false); }} />
            </div>
          )}
        </div>
        {/* Collapsed above Normal: the text-size way out stays on screen. */}
        <TextSizeEscapeHatch collapsed={headerCollapsed} onShowHeader={toggleHeaderChrome} />
      </header>

      {/* Signed-in staff get the office menu (Find + Assistant); a client gets
          just the booking page. */}
      {/* ONE main for whatever the door shows: the READER (Darrell 2026-09-10,
          on Team: "we want the reader function to be added") reads from here —
          the documents, the launch board, a packet, a posting — never the bar. */}
      <main>
        {onboardToken ? (
          <OnboardingDoor token={onboardToken} signedIn={signedIn} />
        ) : signedIn ? (
          <div className="px-4 sm:px-6 lg:px-10 pt-3 pb-36 sm:pb-6">
            <SectionTabs sections={sections} ariaLabel="TLC app sections" idBase="tlc-app" defaultId="find" activeId={activeTab} onActiveChange={setActiveTab} stripClassName="hidden sm:block" />
          </div>
        ) : (
          <div className="px-4 sm:px-6 lg:px-10 pt-3 pb-36 sm:pb-6">
            <SectionTabs sections={visitorSections} ariaLabel="TLC door sections" idBase="tlc-door" defaultId="find" activeId={visitorTab} onActiveChange={setVisitorTab} stripClassName="hidden sm:block" />
          </div>
        )}
      </main>

      {/* The single floating read-aloud control for the whole door — every
          tab, signed in or out; the same reader every PoeTech surface carries. */}
      <TTSControl />

      {/* The bottom bar on a phone (DR-1171): the same sections, at the thumb.
          Not under an onboarding link — the packet is one page, no bar. */}
      {!onboardToken && (
        <TlcDoorDock items={dockItems} activeId={signedIn ? activeTab : visitorTab} onSelect={signedIn ? setActiveTab : setVisitorTab} more={dockMore} />
      )}

      <footer className="border-t border-[#E8E4DC] mt-8">
        <div className="px-4 sm:px-6 lg:px-10 py-8 text-center space-y-1">
          <a href={TLC_BRAND.website} target="_blank" rel="noopener noreferrer" className="text-xs uppercase tracking-wider text-[#5A5751] hover:text-[#B85838] transition-colors">
            {TLC_BRAND.name} · tlctherapysolutions.me
          </a>
        </div>
      </footer>
    </div>
  );
}
