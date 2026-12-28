// The boxes behind that button (DR-2473): only what is missing, saved to the one profile the person already has.
import React, { useState } from 'react';
import { photoThumbFromFile, loadMyProfile, saveMyProfile } from '../lib/profiles-sync.js';
import { isLikelyImageFile } from '../lib/image.js';
import { addWords } from '../lib/my-details.js';
import { saveMyName } from '../lib/person-name.js';
import WaysIn from './WaysIn.jsx';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]';
const FIELD = `mt-1 w-full border border-[#1A1815] px-3 py-2 min-h-[44px] text-base text-[#1A1815] bg-white ${FOCUS}`;
const BTN = `min-h-[44px] px-4 border-2 border-[#1A1815] text-base font-semibold disabled:opacity-50 ${FOCUS}`;

export default function FinishDetailsForm({ profile, missing, onSaved, onClose }) {
  const needs = (k) => missing.some((m) => m.key === k);
  const [first, setFirst] = useState((profile && profile.firstName) || '');
  const [last, setLast] = useState((profile && profile.lastName) || '');
  const [photo, setPhoto] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const askName = needs('first') || needs('last');
  const changed =
    photo || (askName && first.trim() && (first.trim() !== ((profile && profile.firstName) || '') || last.trim() !== ((profile && profile.lastName) || '')));
  const pick = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!isLikelyImageFile(file)) {
      setSaid('That file does not look like a picture.');
      return;
    }
    try {
      setPhoto(await photoThumbFromFile(file));
      setSaid('');
    } catch (err) {
      setSaid((err && err.message) || 'That picture could not be read.');
    }
  };
  const save = async (e) => {
    e.preventDefault();
    if (!changed) return;
    setBusy(true);
    let ok = true;
    if (askName && first.trim()) ok = await saveMyName(first.trim(), last.trim());
    if (ok && photo) {
      const now = await loadMyProfile(); // the profile as it stands, so nothing else on it changes
      if (now && !now.fromDevice) {
        const r = await saveMyProfile({ ...now, photoThumb: photo, ministries: now.ministries.join(', ') });
        ok = r.saved;
      } else ok = false;
    }
    setBusy(false);
    setSaid(ok ? 'Saved.' : 'That did not save. Check the connection and try again.');
    if (ok) {
      setPhoto(null);
      onSaved();
    }
  };
  return (
    <>
      <h2 className="text-lg font-semibold">{addWords(missing)}</h2>
      <p>
        This is for you, the person signed in.{' '}
        {(needs('phone') || needs('email')) && 'A cell phone and an email each open this same account, so you still get in if you lose one. '}
        {needs('photo') && 'Your picture shows beside your name. '}
        You can leave it as it is.
      </p>
      {(askName || needs('photo')) && (
        <form onSubmit={save} className="mt-2 space-y-3" data-testid="finish-details-form">
          {askName && (
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                First name
                <input className={FIELD} value={first} onChange={(e) => setFirst(e.target.value)} maxLength={60} autoComplete="given-name" />
              </label>
              <label className="block">
                Last name
                <input className={FIELD} value={last} onChange={(e) => setLast(e.target.value)} maxLength={60} autoComplete="family-name" />
              </label>
            </div>
          )}
          {needs('photo') && (
            <div className="flex flex-wrap items-center gap-3">
              {photo && <img src={photo} alt="Your picture" className="w-16 h-16 object-cover border border-[#1A1815]" />}
              <label className={`${BTN} inline-flex items-center cursor-pointer`}>
                {photo ? 'Choose another picture' : 'Take or choose a picture'}
                <input type="file" accept="image/*" className="sr-only" onChange={pick} />
              </label>
            </div>
          )}
          <button type="submit" disabled={busy || !changed} className={`${BTN} bg-[#1A1815] text-white`}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </form>
      )}
      {said && (
        <p role="status" className="mt-2">
          {said}
        </p>
      )}
      {(needs('phone') || needs('email')) && (
        <div className="mt-3">
          <WaysIn onAdded={onSaved} />
        </div>
      )}
      <button type="button" onClick={onClose} className={`mt-2 min-h-[44px] underline ${FOCUS}`}>
        Close
      </button>
    </>
  );
}
