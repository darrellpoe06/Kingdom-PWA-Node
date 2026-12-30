// =============================================================================
// ReadingVoiceControl — pick YOUR reading voice once; it's the default everywhere
// =============================================================================
// The global voice picker. Writes the ONE persistent preference (lib/reading-voice
// via use-read-aloud), so the floating read-aloud control and every reading page
// read in the chosen voice — no re-picking per page. Sits beside the text-size
// control in the header (the accessibility / settings slot), with a fuller panel
// variant for the About/Settings page.
//
// Grouped <select> (System / Your voices / Voices & accents) so it scales to many
// browser voices and accents. A "Test" button speaks a short sample in the pick so
// the choice is audible before it's committed. Personal (cloned) voices are
// AI-labeled; until the voice studio is live they play a stand-in (honest).
import React from 'react';
import { useReadAloud } from '../lib/use-read-aloud.js';
import { isSystemVoiceId, HOUSE_MAN_ID, HOUSE_WOMAN_ID } from '../lib/reading-voice.js';
import { genderOfPick } from '../lib/whose-voice.js';
import KeepVoiceButton from './KeepVoiceButton.jsx';
import VoiceShelf from './VoiceShelf.jsx';

const SAMPLE = 'This is your reading voice. The Lord is my shepherd; I shall not want.';

/** What one voice is called in the picker: its name and what it rides on. Pure. */
export function voiceOptionLabel(item) {
  if (!item) return '';
  return `${item.label}${item.ai ? ' · AI' : ''}${item.standIn ? ' (stand-in)' : ''}${item.deviceVoice ? ` · ${item.deviceVoice}` : ''}${!item.usable ? ' — subscriber' : ''}`;
}

export default function ReadingVoiceControl({ variant = 'header', isOwner = false, className = '' }) {
  const ra = useReadAloud({ isOwner });
  const isPanel = variant === 'panel';

  if (!ra.supported) return null; // device can't read aloud — show nothing

  // Group the catalog for the <select> (System, Your voices, Voices & accents).
  const groups = ra.catalog.reduce((acc, item) => {
    (acc[item.group] = acc[item.group] || []).push(item);
    return acc;
  }, {});
  const order = ['Default', 'Your voices', 'Voices & accents'];
  const orderedGroups = order.filter((g) => groups[g] && groups[g].length);

  const onChange = (e) => {
    const item = ra.catalog.find((c) => c.id === e.target.value);
    if (item && !item.usable) return; // entitlement-gated (subscriber voice)
    ra.setVoiceId(e.target.value);
  };

  const select = (
    <select
      aria-label="Reading voice — used everywhere read-aloud is offered"
      value={ra.voiceId}
      onChange={onChange}
      className={[
        'border-2 bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]',
        isPanel ? 'w-full text-sm border-[#E8E4DC] px-3 py-2.5 rounded-md' : 'text-[0.6875rem] border-[#E8E4DC] px-2 py-1.5 rounded-md max-w-[10rem]',
      ].join(' ')}
    >
      {orderedGroups.map((g) => (
        <optgroup key={g} label={g}>
          {groups[g].map((item) => (
            <option key={item.id} value={item.id} disabled={!item.usable}>
              {voiceOptionLabel(item)}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );

  if (!isPanel) {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <span aria-hidden="true" className="text-sm" title="Reading voice">🔊</span>
        {select}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="text-[0.625rem] uppercase tracking-[0.2em] text-[#B85838] font-semibold mb-1">🔊 Reading voice</div>
      <p className="text-[0.75rem] text-[#5A5751] mb-2 leading-relaxed">
        Pick the voice that reads to you anywhere in the app. It’s saved to your account, so it
        follows you to any device.
      </p>
      {/* The two choices most people want, one tap each; every other voice is in the list below (DR-2426). */}
      <div className="grid grid-cols-2 gap-2 mb-2" role="group" aria-label="A man’s voice or a woman’s voice">
        {[[HOUSE_MAN_ID, 'male', 'Man’s voice'], [HOUSE_WOMAN_ID, 'female', 'Woman’s voice']].map(([id, kind, label]) => {
          const on = isSystemVoiceId(ra.voiceId) && genderOfPick(ra.voiceId) === kind;
          return (
            <button key={id} type="button" aria-pressed={on} onClick={() => ra.setVoiceId(id)} data-testid={`voice-${kind}`}
              className={`min-h-[44px] px-3 text-sm border-2 focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${on ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]'}`}>
              {label}
            </button>
          );
        })}
      </div>
      <KeepVoiceButton voiceId={ra.voiceId} className="mb-3 text-[#1A1815]" />
      {select}
      {/* A phone's own picker shows one line and cuts a long voice name off ("Phone defa…", Darrell 2026-11-18). The pick is written out in full here, where it can wrap (DR-1575). */}
      {ra.currentItem && (
        <p className="text-[0.75rem] text-[#1A1815] mt-1.5 leading-snug break-words" data-testid="reading-voice-now">
          Reading in: <strong>{voiceOptionLabel(ra.currentItem)}</strong>
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {!ra.isReading ? (
          <button type="button" onClick={() => ra.read(SAMPLE)}
            className="text-[0.6875rem] uppercase tracking-wider px-3 py-1.5 border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">▶ Test</button>
        ) : (
          <button type="button" onClick={ra.stop}
            className="text-[0.6875rem] uppercase tracking-wider px-3 py-1.5 border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">⏹ Stop</button>
        )}
        {ra.currentItem && ra.currentItem.ai && <span className="text-[0.625rem] text-[#5A5751]">AI-generated voice{ra.currentItem.standIn ? ' — stand-in until the studio is live' : ''}</span>}
      </div>
      <VoiceShelf voiceId={ra.voiceId} onPick={ra.setVoiceId} className="mt-4" />
      {ra.notice && <p className="text-[0.6875rem] text-[#5A5751] mt-2">{ra.notice}</p>}
    </div>
  );
}
