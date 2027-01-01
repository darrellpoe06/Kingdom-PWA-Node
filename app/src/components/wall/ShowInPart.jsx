// A show inside one part of the service (DR-2636): many pictures and videos in order, each waiting for Next or going on by itself.
// Every one is a part of the plan that belongs to this one (`of`), so Next, Back, the clicker and the wall's own copy all already know it.
import React, { useRef, useState } from 'react';
import { BTN } from './wall-look.js';
import { STEADY, addToShow, paceOf, setPace } from '../../lib/wall-show.js';

const SECONDS = [5, 8, 10, 15, 20, 30, 60];

export default function ShowInPart({ part, plan, things, setParts }) {
  const file = useRef(null);
  const [going, setGoing] = useState('');
  const [said, setSaid] = useState([]);
  const show = plan.parts.filter((p) => p.of === part.id);
  const pace = paceOf(show);
  const change = (id, more) => setParts((all) => all.map((p) => (p.id === id ? { ...p, ...more, scene: { ...p.scene, ...more.scene } } : p)));
  const swap = (n, by) =>
    setParts((all) => {
      const a = all.findIndex((p) => p.id === show[n].id);
      const b = all.findIndex((p) => p.id === show[n + by].id);
      const next = [...all];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  const add = async (files) => {
    setSaid([]);
    const { scenes, missed } = await things.addFiles(files, setGoing);
    setGoing('');
    setSaid(missed);
    if (scenes.length) setParts((all) => addToShow(all, part.id, scenes, pace));
  };
  return (
    <div className="space-y-3 border-t border-[#E8E4DC] pt-3" role="group" aria-label={`The show in ${part.title}`}>
      <h4 className="text-base font-semibold text-[#1A1815]">A show: pictures and videos in order</h4>
      <input
        ref={file}
        type="file"
        multiple
        accept="image/*,video/*,.mp4,.m4v,.webm,.mov"
        className="hidden"
        aria-label={`Pictures and videos for ${part.title}`}
        onChange={(e) => {
          const files = [...(e.target.files || [])];
          e.target.value = '';
          if (files.length) add(files);
        }}
      />
      <button type="button" className={`${BTN} focus:outline`} disabled={!!going} onClick={() => file.current.click()}>
        {going || 'Add pictures and videos, as many as you want'}
      </button>
      <p className="text-sm text-[#5A5751]">
        They go in order of their names, and you can move them. From PowerPoint: File, Save As, choose JPEG, All Slides, then add that whole folder here.
      </p>
      {said.map((w) => (
        <p key={w} role="alert" className="text-base text-[#7A1F1F]">
          {w}
        </p>
      ))}
      {show.length > 0 && (
        <>
          <label className="block text-sm font-semibold text-[#1A1815]">
            Going from one to the next
            <select
              className="block w-full min-h-[44px] px-3 border border-[#5A5751] bg-white text-[#1A1815] text-base focus:outline focus:outline-2"
              value={pace}
              onChange={(e) => setParts((all) => setPace(all, part.id, e.target.value === STEADY ? STEADY : Number(e.target.value)))}
            >
              <option value={STEADY}>When I press Next</option>
              {SECONDS.map((s) => (
                <option key={s} value={s}>
                  By itself, every {s} seconds (a video plays to its end)
                </option>
              ))}
            </select>
          </label>
          <ol className="space-y-2">
            {show.map((p, n) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2 border border-[#E8E4DC] p-2">
                <span className="tabular-nums text-base w-8 text-right">{n + 1}</span>
                {things.pictureOf(p.scene) ? (
                  <img src={things.pictureOf(p.scene)} alt="" className="w-24 aspect-video object-cover bg-black" />
                ) : (
                  <span className="w-24 aspect-video bg-black" />
                )}
                <span className="flex-1 min-w-[8rem] text-base text-[#1A1815] break-words">
                  {p.title}
                  {p.scene?.kind === 'film' && (
                    <span className="block text-sm text-[#5A5751]">Video{p.scene.seconds ? `, ${Math.round(p.scene.seconds)} seconds` : ''}</span>
                  )}
                </span>
                {p.scene?.kind === 'film' && (
                  <>
                    <label className="flex items-center gap-2 min-h-[44px] text-base">
                      <input
                        type="checkbox"
                        className="w-5 h-5"
                        checked={p.scene.loop === true}
                        onChange={(e) => change(p.id, { scene: { loop: e.target.checked } })}
                      />
                      Play over and over
                    </label>
                    <label className="flex items-center gap-2 min-h-[44px] text-base">
                      <input
                        type="checkbox"
                        className="w-5 h-5"
                        checked={p.scene.silent !== true}
                        onChange={(e) => change(p.id, { scene: { silent: !e.target.checked } })}
                      />
                      Sound
                    </label>
                  </>
                )}
                <button type="button" className={`${BTN} focus:outline`} disabled={n === 0} aria-label={`${p.title}: earlier`} onClick={() => swap(n, -1)}>
                  ↑
                </button>
                <button
                  type="button"
                  className={`${BTN} focus:outline`}
                  disabled={n === show.length - 1}
                  aria-label={`${p.title}: later`}
                  onClick={() => swap(n, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={`${BTN} focus:outline`}
                  aria-label={`Take ${p.title} out`}
                  onClick={() => setParts((all) => all.filter((x) => x.id !== p.id))}
                >
                  Take out
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
