// =============================================================================
// LikeButton — tap the heart, or hold it for the whole set (DR-2379)
// =============================================================================
// Darrell 2026-12-25: "easy, kind of like a Facebook... Instagram... these likes and
// hearts... We want quality." Tap: the heart fills and pops, and the count moves with it.
// Hold: a row opens above the finger; slide to one and let go, or lift and tap. The plus
// opens the same row for a mouse or a keyboard. "All" shows every reaction the app has,
// each with its verse. The set and its Scripture live in lib/reactions.js; nothing is
// typed twice here. Signed out, the tap opens the sign-in and then keeps what was meant.
// The star in the reader's bar is a bookmark and stays one.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import UiIcon from './UiIcon.jsx';
import ReactionIcon from './ReactionIcon.jsx';
import AuthModal from './AuthModal.jsx';
import { REACTION_GROUPS, reactionsInGroup, reactionDef } from '../lib/reactions.js';
import { useLike, react, loadLikes, whoLikes, likesOf } from '../lib/likes.js';
import './reactions-live.css';

const HEART = 'love';
export const QUICK = ['love', 'thumbs-up', 'lion', 'lamb', 'crown', 'dove', 'fire'];
// Each its own color. True red is the Blood's (DR-0099): only the Lamb wears it.
const COLOR = {
  love: '#d9486e',
  like: '#2f6fde',
  'thumbs-up': '#a8700f',
  'thumbs-down': '#6b6560',
  lamb: '#a3121a',
  lion: '#b8650f',
  crown: '#9a7410',
  fire: '#c94f0e',
  dove: '#3578b0',
  bread: '#96632d',
  vine: '#4f7a3a',
  water: '#1f7796',
  star: '#5a55a8',
  sun: '#b8650f',
  sword: '#55606b',
  shepherd: '#4f7a3a',
  wind: '#4b7f8c',
  oil: '#8a6d1a',
  light: '#9a7410',
};
const colorOf = (k) => ({ '--rx': COLOR[k] || '#5a55a8' });
const HOLD_MS = 350;
const SPARKS = [0, 60, 120, 180, 240, 300].map((d) => ({
  '--dx': `${Math.round(Math.cos((d * Math.PI) / 180) * 34)}px`,
  '--dy': `${Math.round(Math.sin((d * Math.PI) / 180) * 34)}px`,
}));

export function Bubble({ k, label = false }) {
  const def = reactionDef(k);
  return (
    <span className="rx-bubble" style={colorOf(k)}>
      {k === HEART ? <UiIcon name="heartFilled" /> : <ReactionIcon name={(def && def.icon) || 'like'} title={label && def ? def.label : undefined} />}
    </span>
  );
}

function Tray({ at, mine, over, pick, close }) {
  const [all, setAll] = useState(false);
  const [look, setLook] = useState(null);
  const [place, setPlace] = useState({ left: 8, top: 8, visibility: 'hidden' });
  const box = useRef(null);
  useLayoutEffect(() => {
    const r = at.current && at.current.getBoundingClientRect();
    // Its full size, not the size it has while it is still rising.
    const b = box.current && { width: box.current.offsetWidth, height: box.current.offsetHeight };
    if (!r || !b) return;
    const w = document.documentElement.clientWidth;
    const above = r.top - b.height - 10;
    setPlace({
      left: Math.max(8, Math.min(r.left - 8, w - b.width - 8)),
      top: above >= 8 ? above : Math.max(8, Math.min(r.bottom + 10, window.innerHeight - b.height - 8)),
    });
  }, [at, all]);
  useEffect(() => {
    const out = (e) => {
      if (box.current && !box.current.contains(e.target) && !(at.current && at.current.contains(e.target))) close();
    };
    const key = (e) => {
      if (e.key === 'Escape') {
        close();
        if (at.current) at.current.focus();
      }
    };
    const gone = (e) => {
      if (!(box.current && box.current.contains(e.target))) close();
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', gone, true);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('keydown', key);
      window.removeEventListener('scroll', gone, true);
    };
  }, [at, close]);
  const def = reactionDef(over || look || mine);
  const tile = (k, named) => {
    const d = reactionDef(k);
    return (
      <button
        key={k}
        type="button"
        role="menuitemradio"
        aria-checked={mine === k}
        aria-pressed={mine === k}
        aria-label={d.label}
        data-rx={k}
        className={`rx-tile focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85838] ${over === k ? 'on' : ''}`}
        onClick={() => pick(k)}
        onMouseEnter={() => setLook(k)}
        onFocus={() => setLook(k)}
      >
        <Bubble k={k} />
        {named && <small>{d.label}</small>}
      </button>
    );
  };
  return createPortal(
    <div
      ref={box}
      role="menu"
      aria-label="Choose a reaction"
      className={`rx-tray ${all ? 'rx-tray--all' : ''}`}
      style={place}
      data-testid="rx-tray"
      data-read-skip=""
    >
      <p className="rx-says" aria-live="polite">
        {def ? (
          <>
            <b>{def.label}</b>
            {def.scripture ? ` · ${def.scripture.ref}` : ''}
          </>
        ) : (
          'Slide to one, or tap it'
        )}
      </p>
      {all && def && def.scripture && <p className="rx-says">{def.scripture.text}</p>}
      {all ? (
        REACTION_GROUPS.map((g) => (
          <div key={g.key}>
            <p className="rx-group-name">{g.label}</p>
            <div className="rx-group">{reactionsInGroup(g.key).map((r) => tile(r.key, true))}</div>
          </div>
        ))
      ) : (
        <div className="rx-row">
          {QUICK.map((k) => tile(k, false))}
          <button
            type="button"
            role="menuitem"
            data-rx="all"
            className={`rx-tile justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85838] ${over === 'all' ? 'on' : ''}`}
            onClick={() => setAll(true)}
          >
            <small>
              <b>All</b>
            </small>
          </button>
        </div>
      )}
    </div>,
    document.body
  );
}

/** What a tap means and who is asked to sign in. One road for the button and the double-tap. */
export function useReact(kind, id, save = react) {
  const [signIn, setSignIn] = useState(null); // the reaction meant while signed out
  const [said, setSaid] = useState('');
  const go = async (key) => {
    setSaid('');
    const r = await save(kind, id, key);
    if (r.ok) return;
    if (r.reason === 'signed-out') setSignIn(key || HEART);
    else setSaid('That did not save. Please try again.');
  };
  const modal = signIn && (
    <AuthModal
      open
      mode="signin"
      onClose={() => setSignIn(null)}
      onSignedIn={async () => {
        setSignIn(null);
        await loadLikes(kind, { again: true });
        go(signIn);
      }}
    />
  );
  return { go, said, modal };
}

/** look: '' in full, 'card' on a picture, 'row' in a list. */
export default function LikeButton({ kind = 'lesson', id, what = 'this lesson', className = '', look = '', save = react }) {
  const row = useLike(kind, id);
  const { go, said, modal } = useReact(kind, id, save);
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(null);
  const [pop, setPop] = useState(0);
  const heart = useRef(null);
  const press = useRef({ timer: null, held: false });
  useEffect(() => () => clearTimeout(press.current.timer), []);
  const close = React.useCallback(() => {
    setOpen(false);
    setOver(null);
  }, []);
  const pick = (key) => {
    close();
    const next = row.key === key ? null : key;
    if (next) {
      setPop((n) => n + 1);
      try {
        navigator.vibrate?.(12);
      } catch {
        /* no buzz on this device */
      }
    }
    go(next);
  };
  const under = (e) => {
    const el = document.elementFromPoint?.(e.clientX, e.clientY);
    return el?.closest?.('[data-rx]')?.getAttribute('data-rx') || null;
  };
  const down = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    press.current.held = false;
    clearTimeout(press.current.timer);
    const { pointerId } = e;
    press.current.timer = setTimeout(() => {
      press.current.held = true;
      setOpen(true);
      // A mouse lets go over the row, not over the heart: the heart keeps hearing it.
      try {
        heart.current.setPointerCapture(pointerId);
      } catch {
        /* a finger is kept already */
      }
    }, HOLD_MS);
  };
  const up = (e) => {
    clearTimeout(press.current.timer);
    if (!press.current.held) return;
    setTimeout(() => {
      press.current.held = false;
    }, 60); // the click that follows is not a tap
    const k = under(e);
    if (k && k !== 'all') pick(k);
  };
  const tops = Object.entries(row.kinds || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k]) => k);
  const words = whoLikes(row);
  const mineDef = row.key ? reactionDef(row.key) : null;
  const all = Object.values(row.kinds || {}).reduce((n, c) => n + c, 0);
  return (
    <div className={`rx ${look ? `rx--${look}` : ''} ${className}`} data-read-skip="" data-testid="like">
      <button
        ref={heart}
        type="button"
        data-testid="like-button"
        aria-pressed={row.mine}
        aria-label={`${row.mine ? `You gave ${what} ${mineDef ? mineDef.label : 'a like'}. Tap to take it back` : `Like ${what}`}. ${all ? `${all} ${all === 1 ? 'person has' : 'people have'}` : 'Be the first'}`}
        className="rx-heart focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85838]"
        onPointerDown={down}
        onPointerUp={up}
        onPointerMove={(e) => press.current.held && setOver(under(e))}
        onPointerCancel={() => clearTimeout(press.current.timer)}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (press.current.held) {
            press.current.held = false;
            return;
          }
          pick(row.key || HEART);
        }}
      >
        <span key={pop} className={`rx-ico ${pop ? 'rx-pop' : ''}`}>
          {row.key && row.key !== HEART ? (
            <Bubble k={row.key} />
          ) : (
            <span style={row.mine ? { color: COLOR.love } : undefined}>
              <UiIcon name={row.mine ? 'heartFilled' : 'heart'} />
            </span>
          )}
        </span>
        {!look && (
          <b className="rx-say" data-testid="like-say">
            {mineDef && row.key !== HEART ? mineDef.label : row.mine ? 'Liked' : 'Like'}
          </b>
        )}
        {pop > 0 && row.mine && SPARKS.map((s, i) => <span key={`${pop}-${i}`} className="rx-spark" style={{ ...s, ...colorOf(row.key) }} />)}
      </button>
      {!look && (
        <button
          type="button"
          className="rx-more focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85838]"
          aria-label="More reactions"
          aria-haspopup="menu"
          aria-expanded={open}
          data-testid="like-more"
          onClick={() => setOpen(!open)}
        >
          <span aria-hidden="true">+</span>
        </button>
      )}
      {!look && tops.length > 0 && (
        <span className="rx-bubbles" aria-hidden="true" data-testid="like-kinds">
          {tops.map((k) => (
            <Bubble key={k} k={k} />
          ))}
        </span>
      )}
      {(words || !look) && (
        <span className="rx-words" data-testid="like-count" aria-hidden={look ? 'true' : undefined}>
          {look ? (all ? <span key={all} className="rx-tick">{all}</span> : '') : words || 'Be the first. Hold for more'}
        </span>
      )}
      {said && (
        <p role="alert" className="rx-words">
          {said}
        </p>
      )}
      {open && <Tray at={heart} mine={row.key} over={over} pick={pick} close={close} />}
      {modal}
    </div>
  );
}

/** Double-tap a lesson's picture to like it. A second double-tap never takes it back. */
export function useDoubleTapLike(id, kind = 'lesson') {
  const { go, modal } = useReact(kind, id);
  const [big, setBig] = useState(0);
  const onDoubleClick = () => {
    if (!id) return;
    setBig((n) => n + 1);
    if (!likesOf(kind, id).mine) go(HEART);
  };
  const burst = (
    <>
      {big > 0 && (
        <span key={big} className="rx-big" aria-hidden="true" data-testid="like-burst">
          <UiIcon name="heartFilled" />
        </span>
      )}
      {modal}
    </>
  );
  return { onDoubleClick, burst };
}
