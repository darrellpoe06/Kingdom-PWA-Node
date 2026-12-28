// Beside the app, a text: to whom, who sends it, and whether the managers are told (DR-2487).
//
// Darrell, 2026-12-28: "Sometimes we just may want the managers to be informed that we actually text everybody, or sometimes
// we want the managers to text everybody."
import React from 'react';

const ROW = 'flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]';

export const NO_TEXT = Object.freeze({ to: 'missed', by: '', tell: false });

export default function TextToo({ choice, setChoice, managers = [], missed = 0 }) {
  const set = (more) => setChoice({ ...choice, ...more });
  const radio = (group, value, words, onPick) => (
    <label key={value || 'me'} className={ROW}>
      <input
        type="radio"
        name={`text-${group}`}
        className="w-5 h-5"
        checked={choice[group] === value}
        data-testid={`text-${group}-${value || 'me'}`}
        onChange={onPick || (() => set({ [group]: value }))}
      />
      <span>{words}</span>
    </label>
  );
  return (
    <div className="border border-[#E8E4DC] p-2 my-2" data-testid="text-too">
      <fieldset>
        <legend className="text-sm font-semibold text-[#1A1815]">Text them too?</legend>
        {radio('to', 'missed', `Only the ones the app will not reach (${missed})`)}
        {radio('to', 'all', 'Everyone it goes to')}
        {radio('to', 'none', 'No texts')}
      </fieldset>
      {choice.to !== 'none' && (
        <>
          <fieldset className="mt-1">
            <legend className="text-sm font-semibold text-[#1A1815]">Who sends the texts</legend>
            {radio('by', '', 'I will')}
            {managers.map((m) => (
              <React.Fragment key={m.id}>{radio('by', m.id, m.label)}</React.Fragment>
            ))}
          </fieldset>
          {!choice.by && (
            <label className={ROW}>
              <input type="checkbox" className="w-5 h-5" checked={choice.tell} data-testid="text-tell" onChange={() => set({ tell: !choice.tell })} />
              <span>Let the managers know we are texting them</span>
            </label>
          )}
        </>
      )}
    </div>
  );
}
