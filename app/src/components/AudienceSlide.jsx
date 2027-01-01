// =============================================================================
// AudienceSlide — the CLEAN slide body the room sees (no controls, no notes)
// =============================================================================
// The projector-styled rendering of one slide, shared by BOTH ways the audience
// content reaches a room:
//   • AudienceWindow (?audience=1) — a second window/display, synced over the
//     BroadcastChannel (a real two-screen setup).
//   • Presenter's "Present on this screen" mode — the SAME clean view rendered
//     inline on the presenter's own device, so a solo presenter on one screen
//     (a tablet held up, or one cast to a TV) can present with NO popup, no
//     second browser, and no second person (Darrell 2026-07-16: the window dance
//     "would open what the audience can see and not your notes... then ask the
//     other to open in browser then redo everything in front of those you are
//     presenting to").
//
// It is PURELY presentational: give it a `slide` (from buildSlideForScene / the
// broadcast) or a `hold` (the holding placeholder). No channel, no state, no
// controls a viewer could trip over — the caller owns the frame + any chrome.
//
// Contrast (WCAG AA, on #14110E near-black): #FAF8F4 body (>16:1), #CFC9BD
// secondary (~9:1), #C9D9A6 green + #EBA77E orange accents (>=4.5:1).
import SlideFilm from './SlideFilm.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import WordSlide from './WordSlide.jsx';
import ScriptureRail from './ScriptureRail.jsx';
import { useFit } from '../lib/slide-fit.js';
import { refLines } from '../lib/ref-lines.js';
import { verseText } from '../lib/bible-kjv.js';

// Invite-the-room corner card (Darrell 2026-07-24): while the congregation
// broadcast is live, the projected screen shows a scannable QR (the follow
// link WITH the code baked in — scan = joined, zero typing) plus the code in
// large type for phones without a camera shortcut. White-backed QR with a
// quiet zone so cameras lock from the pews; presenter-controlled (it appears
// only while "live for congregation" is on, and drops the moment it stops).
// THE ROOM'S TEXT SIZE IS THE PRESENTER'S TO SET (DR-0451). Every size on this
// slide was viewport math — clamp(px, vw, px) — so it answered the projector's
// width and NOTHING else. The app's own text-size control (A / A+ / A++ / A44)
// could not touch it, and there was no control inside the presenting view
// either: Darrell 2026-09-17, "Need to be able to work the text sizes on the
// PowerPoint." A pastor holding up a tablet, or casting to a TV across a hall,
// has to be able to make the words bigger for the room in front of him.
//
// Every font size now rides one multiplier the presenter sets on an ancestor
// (--slide-scale, default 1 so an unset surface renders exactly as before).
// calc() around clamp() is valid CSS and keeps the responsive floor and
// ceiling intact — the slide still answers the screen, then answers the room.
const SLIDE_FS = (clampExpr) => `calc(${clampExpr} * var(--slide-scale, 1) * var(--room-fit, 1))`;
// THE SMALLEST WORDS HAVE THEIR OWN SIZE (DR-2660), the presenter's second dial. When a slide is full the title and the line under it
// give way first, down to seven tenths; only then do these.
const SMALL_FS = (clampExpr) => `calc(${clampExpr} * var(--slide-scale, 1) * var(--small, 1) * var(--small-fit, 1))`;
// The space around the words never grows with either dial, and shrinks with the words, so it never outweighs them.
const ROOM = (clampExpr) => `calc(${clampExpr} * min(1, var(--slide-scale, 1)) * var(--room-fit, 1))`;

function InviteCorner({ invite }) {
  if (!invite || !invite.url) return null;
  return (
    <div className="bg-white text-[#1A1815]" style={{ position: 'fixed', right: 'clamp(16px, 2vw, 40px)', bottom: 'clamp(16px, 2vw, 40px)', zIndex: 5, borderRadius: 10, padding: 'clamp(10px, 1vw, 16px)', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.45)' }}>
      <QRCodeSVG value={invite.url} size={132} level="M" role="img" aria-label="Scan to follow along on your phone" style={{ display: 'block', width: 'clamp(96px, 10vw, 180px)', height: 'auto' }} />
      <div style={{ fontSize: SLIDE_FS('clamp(11px, 1vw, 15px)'), letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 8, fontWeight: 600 }}>Follow along</div>
      {invite.code && (
        <div style={{ fontSize: SLIDE_FS('clamp(14px, 1.4vw, 22px)'), fontFamily: '"JetBrains Mono", monospace', letterSpacing: '0.22em', fontWeight: 700 }}>{invite.code}</div>
      )}
    </div>
  );
}

export default function AudienceSlide({ slide = null, hold = null, invite = null, quiet = false }) {
  const showHold = !!hold || !slide;
  const box = useRef(null);

  // Resolve any Scripture the slide CITES to its VERBATIM KJV text (from the sovereign
  // in-app corpus), so the room reads the Word directly, in context (Darrell 2026-07-19).
  // Fail-soft: a ref that doesn't resolve is simply dropped, never invented (DR-0076).
  const citedRefs = (slide && Array.isArray(slide.citedRefs)) ? slide.citedRefs : null;
  const citedKey = citedRefs ? citedRefs.join('|') : '';
  const [cited, setCited] = useState([]);
  useEffect(() => {
    let alive = true;
    if (!citedRefs || !citedRefs.length) { setCited([]); return undefined; }
    Promise.all(citedRefs.map(async (ref) => ({ ref, text: await verseText(ref).catch(() => '') })))
      .then((rows) => { if (alive) setCited(rows.filter((r) => r.text)); })
      .catch(() => { if (alive) setCited([]); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citedKey]);

  const fit = useFit(box, slide ? `${slide.id}|${slide.index}|${slide.title}|${slide.revealCount}|${slide.slideScale || ''}|${slide.smallScale || ''}|${cited.length}` : '', { clear: 0.16, own: true });
  const top = Math.max(fit, 0.7 * Math.min(1, fit / 0.6)); // the title is never down to nothing: past seven tenths, everything shrinks together
  const soFar = (slide && !slide.refList && Array.isArray(slide.scripturesSoFar)) ? slide.scripturesSoFar : [];
  if (showHold) {
    return (
      <div style={{ textAlign: 'center', margin: 'auto' }}>
        <InviteCorner invite={invite} />
        <div style={{ fontSize: SLIDE_FS('clamp(13px, 1.4vw, 18px)'), letterSpacing: '0.35em', textTransform: 'uppercase', color: '#EBA77E', marginBottom: 24 }}>
          {hold?.kicker || 'The Church of the Living God'}
        </div>
        <h1 style={{ fontSize: SLIDE_FS('clamp(40px, 7vw, 104px)'), fontWeight: 600, lineHeight: 1.04, letterSpacing: '-0.02em', margin: 0 }}>
          {hold?.title || 'Welcome'}
        </h1>
        <p style={{ fontSize: SLIDE_FS('clamp(16px, 1.8vw, 24px)'), color: '#CFC9BD', marginTop: 28 }}>
          {slide ? 'Ready when you are.' : 'We will begin shortly.'}
        </p>
      </div>
    );
  }
  // THE WORD ITSELF (DR-2268): a passage the operator put up, in place of the slide.
  if (slide.kind === 'word') {
    return (
      <>
        <InviteCorner invite={invite} />
        <WordSlide slide={slide} />
      </>
    );
  }
  if (slide.bare && slide.picture)
    return <img src={slide.picture} alt={slide.title} data-testid="slide-bare" style={{ display: 'block', width: '100%', height: 'calc(100vh - var(--bare-less, 6vw))', objectFit: 'contain', objectPosition: 'top' }} />;
  return (
    <div ref={box} data-testid="audience-slide" style={{ maxWidth: 'max(1500px, 96vw)', margin: '0 auto', width: '100%', display: 'flex', gap: 'clamp(16px, 2vw, 36px)', alignItems: 'flex-start', '--room-fit': top, '--small-fit': Math.min(1, fit / 0.6), '--small': slide.smallScale || 1 }}>
      <InviteCorner invite={invite} />
      <div style={{ flex: '1 1 auto', minWidth: 0 }}>
      {/* THE LESSON'S TITLE STAYS AT THE TOP, ON EVERY SLIDE (Darrell
          2026-09-17: the title "should stay at the top of the presentations...
          so that people can remember what we're talking about"). It sits ABOVE
          the position row and the part heading, in its own line, because the
          part heading is the h1 of THIS slide and cannot also carry the lesson.
          Quieter than the part heading on purpose -- it is orientation, not the
          point of the slide -- and it rides --slide-scale like everything else,
          so it grows with the room (DR-0451). Renders nothing when a caller
          passes no lessonTitle. */}
      {slide.lessonTitle && (
        <div
          data-testid="slide-lesson-title"
          style={{
            fontSize: SLIDE_FS('clamp(15px, 1.7vw, 26px)'),
            color: '#CFC9BD',
            fontWeight: 600,
            lineHeight: 1.25,
            marginBottom: ROOM('clamp(6px, 0.8vw, 12px)'),
            paddingBottom: ROOM('clamp(4px, 0.5vw, 8px)'),
            borderBottom: '1px solid #2A2620',
          }}
        >
          {slide.lessonTitle}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: ROOM('clamp(6px, 0.8vw, 12px)') }}>
        {/* Generic position label (indexLabel) for any surface; falls back to the
            original "Week X of Y" if an older presenter posts the legacy shape. */}
        {(slide.indexLabel || slide.week) && (
          <span style={{ fontSize: SLIDE_FS('clamp(13px, 1.4vw, 18px)'), letterSpacing: '0.3em', textTransform: 'uppercase', color: '#EBA77E' }}>
            {slide.indexLabel || `Week ${slide.week} of ${slide.total}`}
          </span>
        )}
        {slide.dateLabel && (
          <span style={{ fontSize: SLIDE_FS('clamp(12px, 1.2vw, 16px)'), color: '#CFC9BD', fontFamily: '"JetBrains Mono", monospace' }}>
            {slide.dateLabel}
          </span>
        )}
      </div>

      <h1 style={{ fontSize: SLIDE_FS('clamp(32px, 5vw, 84px)'), fontWeight: 600, lineHeight: 1.05, letterSpacing: '-0.02em', margin: 0 }}>
        {slide.title}
      </h1>

      {(slide.lead || slide.bigIdea) && (
        <p style={{ fontSize: SLIDE_FS('clamp(26px, 3.9vw, 66px)'), lineHeight: 1.22, marginTop: ROOM('clamp(10px, 1.3vw, 22px)'), marginBottom: 0 }}>
          {slide.lead || slide.bigIdea}
        </p>
      )}

      {/* A picture or a video the speaker brought (DR-2660). */}
      {slide.film?.src && <SlideFilm key={slide.film.src} film={slide.film} quiet={quiet} />}
      {slide.picture && (
        <img src={slide.picture} alt={slide.lead || slide.title || 'A picture from the speaker'} data-testid="slide-picture" style={{ display: 'block', maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain', marginTop: 'clamp(16px, 2.4vw, 32px)', borderRadius: 8 }} />
      )}

      {/* Bullet / numbered points UNDER the main idea — details for the room and for
          note-takers (Darrell 2026-07-19). Each point is its OWN visual block (a tinted
          card with an accent marker) so it STANDS ALONE, and the uniform style + column
          keeps them reading TOGETHER as one set. Full teaching stays in presenter notes. */}
      {Array.isArray(slide.points) && slide.points.length > 0 && (() => {
        // Progressive reveal: show only the points the presenter has advanced to,
        // so a point appears AFTER it's made, never before (Darrell 2026-07-28).
        // Undefined revealCount = show all (backward compatible).
        const revealCount = Number.isFinite(slide.revealCount) ? slide.revealCount : slide.points.length;
        const shown = slide.points.slice(0, Math.max(0, revealCount));
        if (shown.length === 0) return null;
        return React.createElement(
          slide.ordered ? 'ol' : 'ul',
          { style: { listStyle: 'none', margin: `${ROOM('clamp(10px, 1.3vw, 22px)')} 0 0`, padding: 0, color: '#FAF8F4', display: 'flex', flexDirection: 'column', gap: ROOM('clamp(5px, 0.6vw, 10px)') } },
          shown.map((pt, i) => (
            <li
              key={i}
              style={{
                display: 'flex', alignItems: 'baseline', gap: ROOM('clamp(10px, 1.1vw, 18px)'),
                background: 'rgba(255,255,255,0.05)', borderLeft: '4px solid #C9D9A6', borderRadius: 8,
                padding: `${ROOM('clamp(4px, 0.5vw, 8px)')} ${ROOM('clamp(10px, 1.1vw, 18px)')}`,
              }}
            >
              {slide.ordered ? (
                <span aria-hidden="true" style={{ flexShrink: 0, minWidth: '1.3em', color: '#C9D9A6', fontWeight: 700, fontFamily: '"JetBrains Mono", monospace', fontSize: SMALL_FS('clamp(20px, 2.8vw, 48px)') }}>{i + 1}</span>
              ) : (
                <span aria-hidden="true" style={{ flexShrink: 0, alignSelf: 'center', width: ROOM('clamp(9px, 1vw, 16px)'), height: ROOM('clamp(9px, 1vw, 16px)'), borderRadius: '50%', background: '#C9D9A6' }} />
              )}
              <span style={{ fontSize: SMALL_FS('clamp(22px, 3.1vw, 54px)'), lineHeight: 1.18 }}>{pt}</span>
            </li>
          )),
        );
      })()}

      {(slide.detail || slide.inApp) && (
        <p style={{ fontSize: SMALL_FS('clamp(18px, 2.4vw, 40px)'), lineHeight: 1.35, marginTop: ROOM('clamp(10px, 1.3vw, 20px)'), color: '#CFC9BD' }}>
          <span style={{ color: '#C9D9A6', fontWeight: 600 }}>{slide.detailLabel || 'In the app'}: </span>{slide.detail || slide.inApp}
        </p>
      )}

      {slide.anchorRef && (
        <p style={{ fontSize: SMALL_FS('clamp(18px, 2.4vw, 40px)'), lineHeight: 1.35, marginTop: ROOM('clamp(10px, 1.4vw, 22px)'), color: '#C9D9A6' }}>
          <strong>{slide.anchorRef}</strong>{slide.anchorTheme ? ` — ${slide.anchorTheme}` : ''}
        </p>
      )}

      {/* Verbatim Scripture the room reads — each line is one reference + its KJV
          text (built from the fetched public-domain KJV; DR-0076). */}
      {slide.scripture && (
        <div style={{ marginTop: ROOM('clamp(10px, 1.4vw, 22px)'), borderLeft: '3px solid #4A453D', paddingLeft: 'clamp(14px, 1.6vw, 22px)' }}>
          {String(slide.scripture).split('\n').filter(Boolean).map((line, i) => (
            <p key={i} style={{ fontSize: SMALL_FS('clamp(20px, 2.8vw, 48px)'), lineHeight: 1.26, margin: i === 0 ? 0 : `${ROOM('clamp(8px, 1vw, 14px)')} 0 0`, color: '#FAF8F4', fontStyle: 'italic' }}>{line}</p>
          ))}
        </div>
      )}

      {/* Everything we stood on, to write down: references in columns, whoever put them up (DR-2541). */}
      {slide.refList && (
        <ul data-testid="slide-ref-list" style={{ listStyle: 'none', margin: `${ROOM('clamp(10px, 1.4vw, 22px)')} 0 0`, padding: 0, columnWidth: '11em', columnGap: '1.6em', fontSize: SLIDE_FS(slide.refList.length > 36 ? 'clamp(15px, 1.5vw, 26px)' : 'clamp(16px, 1.9vw, 30px)'), lineHeight: 1.45, color: '#C9D9A6' }}>
          {refLines(slide.refList).map(({ text }) => <li key={text} style={{ breakInside: 'avoid' }}>{text}</li>)}
        </ul>
      )}

      {/* The Scriptures this slide CITES, shown VERBATIM so the room reads the Word
          directly, in context (Darrell 2026-07-19). Reference labelled, verse italic;
          resolved from the sovereign KJV corpus, dropped if it doesn't resolve. */}
      {cited.length > 0 && (
        <div style={{ marginTop: ROOM('clamp(10px, 1.4vw, 22px)'), borderLeft: '3px solid #C9D9A6', paddingLeft: 'clamp(14px, 1.6vw, 22px)' }}>
          {cited.map((row, i) => (
            <p key={row.ref} style={{ fontSize: SMALL_FS('clamp(20px, 2.8vw, 48px)'), lineHeight: 1.26, margin: i === 0 ? 0 : `${ROOM('clamp(8px, 1vw, 14px)')} 0 0`, color: '#FAF8F4' }}>
              <span style={{ color: '#C9D9A6', fontWeight: 700 }}>{row.ref} — </span>
              <span style={{ fontStyle: 'italic' }}>&ldquo;{row.text}&rdquo;</span>
            </p>
          ))}
        </div>
      )}
      </div>

      {/* The running Scripture index — its OWN space to the side, the list of every
          reference cited so far + the lesson total, growing to the end. The current
          slide's references glow; the rest are the trail behind them. */}
      {soFar.length > 0 && <ScriptureRail slide={slide} />}
    </div>
  );
}
