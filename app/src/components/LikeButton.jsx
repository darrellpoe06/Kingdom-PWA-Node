// =============================================================================
// LikeButton — a plain Like, with how many people like it (DR-2379)
// =============================================================================
// Darrell 2026-12-25: "it's there users can't tell". The star in the reader is a
// bookmark. This says Like, in words, and says how many. Signed out, the tap opens the
// sign-in and then keeps the like that was meant.
import React, { useState } from 'react';
import UiIcon from './UiIcon.jsx';
import AuthModal from './AuthModal.jsx';
import { useLikes, setLike, loadLikes } from '../lib/likes.js';

const people = (n) => `${n} ${n === 1 ? 'person likes' : 'people like'} this`;

export default function LikeButton({ kind = 'lesson', id, what = 'this lesson', className = '', save = setLike }) {
  const rows = useLikes(kind);
  const { likes, mine } = rows[id] || { likes: 0, mine: false };
  const [signIn, setSignIn] = useState(false);
  const [said, setSaid] = useState('');
  const go = async (on) => {
    setSaid('');
    const r = await save(kind, id, on);
    if (r.ok) return;
    if (r.reason === 'signed-out') setSignIn(true);
    else setSaid('That did not save. Please try again.');
  };
  return (
    <div className={`like ${className}`} data-read-skip="" data-testid="like">
      <button
        type="button"
        aria-pressed={mine}
        aria-label={`${mine ? 'You like' : 'Like'} ${what}. ${likes ? people(likes) : 'Be the first'}`}
        onClick={() => go(!mine)}
        data-testid="like-button"
        className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full border-2 text-base font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] ${
          mine ? 'bg-[#B85838] border-[#B85838] text-white' : 'bg-white border-[#1A1815] text-[#1A1815]'
        }`}
      >
        <UiIcon name={mine ? 'heartFilled' : 'heart'} className="text-xl" />
        {mine ? 'Liked' : 'Like'}
        {likes > 0 && <span data-testid="like-count">{likes}</span>}
      </button>
      {said && (
        <p role="alert" className="text-sm mt-1">
          {said}
        </p>
      )}
      {signIn && (
        <AuthModal
          open
          mode="signin"
          onClose={() => setSignIn(false)}
          onSignedIn={async () => {
            setSignIn(false);
            await loadLikes(kind, { again: true });
            go(true);
          }}
        />
      )}
    </div>
  );
}
