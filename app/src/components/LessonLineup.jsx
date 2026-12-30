// The lesson's scriptures, all lined up: tap one to put it up. All of it can be changed (DR-2550).
import React, { useEffect, useRef, useState } from 'react';
import { parsePassage } from '../lib/project-word.js';
import { isUp } from '../lib/lesson-lineup.js';
import { nameOf } from '../lib/word-lineup.js';

const TAP = 'min-h-[44px] px-3 text-sm font-semibold border border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const BOX = 'min-h-[44px] w-[11rem] px-3 text-base border border-[#5A5751] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';

/** One line being changed. It is kept when he leaves it; words that are not a verse are not kept, and it says so. */
function Change({ name, onChange, onOut }) {
  const [text, setText] = useState(name.replace('\u2013', '-'));
  const [bad, setBad] = useState(false);
  const keep = () => {
    const p = parsePassage(text);
    if (!p || !p.to) return setBad(true);
    setBad(false);
    if (nameOf(p) !== name) onChange(p);
    return undefined;
  };
  return (
    <span className="flex flex-wrap items-center">
      <input
        aria-label={`Change ${name}`}
        aria-invalid={bad}
        value={text}
        className={BOX}
        onChange={(e) => setText(e.target.value)}
        onBlur={keep}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') keep();
        }}
      />
      <button type="button" aria-label={`Take out ${name}`} className={`${TAP} border-l-0 bg-white text-[#1A1815]`} onClick={onOut}>
        ✕
      </button>
      {bad && (
        <span role="alert" className="w-full text-sm">
          That is not a verse we can find. Try: John 3:16-18
        </span>
      )}
    </span>
  );
}

export default function LessonLineup({ list, up, part, changes, onShow, onOut, onAdd, onChange, onReset }) {
  const [edit, setEdit] = useState(false);
  const [more, setMore] = useState('');
  const add = parsePassage(more);
  // A long list scrolls in its own place, and the one that is up stays in sight.
  const box = useRef(null);
  const now = up ? nameOf(list.find((x) => isUp(x, up)) || up) : '';
  useEffect(() => {
    const b = box.current;
    const on = !edit && b && b.querySelector('[aria-pressed="true"]');
    if (on) b.scrollTop = on.offsetTop - b.offsetTop - b.clientHeight / 3;
  }, [now, edit]);
  const extra = up && !list.some((x) => isUp(x, up));
  return (
    <div className="mb-3" data-testid="lesson-lineup">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
        <p className="text-sm font-semibold">This lesson’s scriptures: {list.length}</p>
        <button type="button" aria-pressed={edit} className={`${TAP} bg-white text-[#1A1815]`} onClick={() => setEdit(!edit)}>
          {edit ? 'Done' : 'Change the list'}
        </button>
      </div>
      <div ref={box} className={`flex flex-wrap gap-2 ${edit ? '' : 'max-h-[42vh] overflow-y-auto p-1'}`} role="group" aria-label="This lesson’s scriptures">
        {list.map((x) =>
          edit ? (
            <Change key={nameOf(x)} name={nameOf(x)} onChange={(p) => onChange(x, p)} onOut={() => onOut(x)} />
          ) : (
            <button
              key={nameOf(x)}
              type="button"
              aria-pressed={isUp(x, up)}
              className={`${TAP} ${isUp(x, up) ? 'bg-[#1A1815] text-white' : 'bg-white text-[#1A1815]'} ${x.part === part ? 'border-2' : ''}`}
              onClick={() => onShow(x)}
            >
              {nameOf(x)}
            </button>
          )
        )}
        {extra && (
          <button type="button" className={`${TAP} bg-white text-[#1A1815]`} onClick={() => onAdd(up)}>
            + Add {nameOf(up)}
          </button>
        )}
      </div>
      {edit && (
        <form
          className="mt-2 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (add && add.to) {
              onAdd(add);
              setMore('');
            }
          }}
        >
          <input
            aria-label="Add a scripture to this part"
            placeholder="Add: John 3:16-18"
            value={more}
            className={BOX}
            onChange={(e) => setMore(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
          />
          <button type="submit" disabled={!add || !add.to} className={`${TAP} bg-white text-[#1A1815] disabled:opacity-40`}>
            + Add
          </button>
          {changes > 0 && (
            <button type="button" className={`${TAP} bg-white text-[#1A1815]`} onClick={onReset}>
              Put the lesson’s own list back
            </button>
          )}
        </form>
      )}
    </div>
  );
}
