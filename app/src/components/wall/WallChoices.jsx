// What may go on the wall, and how each is made (DR-2529): pictures, videos, words and a countdown.
import React, { useRef, useState } from 'react';
import { LOOKS } from './WallStage.jsx';
import WordPicker from '../WordPicker.jsx';
import { resolveChurch } from '../../lib/resolve-church.js';
import { READY_WORDS, readyCountdowns } from '../../lib/wall-ready.js';
import { BTN, FIELD, ON, RING, cover, sceneOfSlide } from './wall-look.js';
import { extractYoutubeId } from '../../lib/youtube-title-parse.js';
import { leftUntil } from '../../lib/church-wall.js';

const HEAD = 'text-sm font-semibold text-[#1A1815]';

function Looks({ value, onPick }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Background">
      {Object.entries(LOOKS).map(([k, l]) => (
        <button
          key={k}
          type="button"
          aria-pressed={value === k}
          onClick={() => onPick(k)}
          className={`${BTN} ${value === k ? 'ring-4 ring-[#B85838]' : ''}`}
          style={{ background: l.back, color: l.ink }}
        >
          {l.name}
        </button>
      ))}
    </div>
  );
}

function Kept({ list, onPick, onRemove }) {
  if (!list.length) return null;
  return (
    <ul className="space-y-2">
      {list.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center gap-2">
          <button type="button" className={`${BTN} flex-1 text-left`} onClick={() => onPick(p)}>
            {p.name}
          </button>
          <button type="button" className={BTN} aria-label={`Remove ${p.name}`} onClick={() => onRemove(p)}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Pictures({ pieces, flyers, onPick, onUpload, onRemove, busy }) {
  const file = useRef(null);
  const mine = pieces.filter((p) => p.scene?.kind === 'picture');
  return (
    <div className="space-y-3">
      <input
        ref={file}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        aria-label="Pictures from this device"
        onChange={(e) => {
          const files = [...(e.target.files || [])];
          e.target.value = '';
          if (files.length) onUpload(files);
        }}
      />
      <button type="button" className={BTN} disabled={busy} onClick={() => file.current.click()}>
        {busy ? 'Adding…' : 'Add pictures from this device'}
      </button>
      <p className="text-sm text-[#5A5751]">Made for the wall: 2560 wide by 1440 tall fills it with nothing cut.</p>
      {flyers.length > 0 && <div className={HEAD}>From the church office</div>}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {flyers.map((f) => (
          <button
            key={f.src}
            type="button"
            className={`border border-[#E8E4DC] bg-white p-1 text-left ${RING}`}
            onClick={() => onPick({ kind: 'picture', src: f.src, title: f.name, fit: 'soft' })}
          >
            <img src={f.src} alt="" loading="lazy" className="w-full aspect-video object-contain bg-black" />
            <span className="block text-sm text-[#1A1815] p-1">{f.name}</span>
          </button>
        ))}
      </div>
      {mine.length > 0 && <div className={HEAD}>Added here</div>}
      <Kept list={mine} onPick={(p) => onPick({ kind: 'picture', fit: p.scene.fit || 'soft', piece: p.id, title: p.name })} onRemove={onRemove} />
    </div>
  );
}

export function Videos({ sermons, films = [], addFiles, onRemove, onPick }) {
  const file = useRef(null);
  const [going, setGoing] = useState('');
  const [said, setSaid] = useState([]);
  const [link, setLink] = useState('');
  const [live, setLive] = useState(false);
  const id = extractYoutubeId(link.trim());
  return (
    <div className="space-y-3">
      {addFiles && (
        <>
          <input
            ref={file}
            type="file"
            multiple
            accept="video/*,.mp4,.m4v,.webm,.mov"
            className="hidden"
            aria-label="Videos from this device"
            onChange={async (e) => {
              const files = [...(e.target.files || [])];
              e.target.value = '';
              if (!files.length) return;
              setSaid([]);
              const { scenes, missed } = await addFiles(files, setGoing);
              setGoing('');
              setSaid(missed);
              if (scenes.length) onPick(scenes.at(-1));
            }}
          />
          <button type="button" className={`${BTN} focus:outline focus:outline-2`} disabled={!!going} onClick={() => file.current.click()}>
            {going || 'Add videos from this device'}
          </button>
          {said.map((w) => (
            <p key={w} role="alert" className="text-base text-[#7A1F1F]">
              {w}
            </p>
          ))}
          <Kept
            list={films}
            onPick={(p) => onPick({ kind: 'film', piece: p.id, title: p.name, seconds: p.scene.seconds, playing: true, from: 0, volume: 100 })}
            onRemove={onRemove}
          />
        </>
      )}
      <label className={`block ${HEAD}`}>
        A YouTube link
        <input className={FIELD} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" />
      </label>
      <label className="flex items-center gap-2 min-h-[44px] text-base text-[#1A1815]">
        <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} className="w-5 h-5" /> It is live right now
      </label>
      <button
        type="button"
        className={BTN}
        disabled={!id}
        onClick={() => onPick({ kind: 'video', video: id, title: live ? 'Live stream' : 'Video', live, playing: true, from: 0, volume: 100 })}
      >
        Use this video
      </button>
      {link && !id && <p className="text-sm text-[#7A1F1F]">That is not a YouTube link I can read.</p>}
      {sermons.length > 0 && <div className={HEAD}>The newest messages</div>}
      <ul className="space-y-2">
        {sermons.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              className={`${BTN} w-full text-left flex items-center gap-3 py-2`}
              onClick={() => onPick({ kind: 'video', video: m.video, title: m.title.slice(0, 200), playing: true, from: 0, volume: 100 })}
            >
              <img src={cover(m.video)} alt="" loading="lazy" className="w-24 aspect-video object-cover" />
              <span>
                {m.title}
                <span className="block font-normal text-[#5A5751]">{m.day}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ready to use: one tap fills the boxes and puts it in Next. */
function Ready({ list, onPick }) {
  return (
    <div>
      <div className={HEAD}>Ready to use, one tap</div>
      <div className="mt-1 flex flex-wrap gap-2">
        {list.map(([key, name]) => (
          <button key={key} type="button" className={BTN} onClick={() => onPick(key)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Words({ pieces, onPick, onKeep, onRemove }) {
  const [w, setW] = useState({ title: '', body: '', look: 'dark', size: 1 });
  const some = !!(w.title + w.body).trim();
  return (
    <div className="space-y-3">
      <Ready
        list={READY_WORDS.map(([title], i) => [i, title])}
        onPick={(i) => {
          const one = { ...w, title: READY_WORDS[i][0], body: READY_WORDS[i][1] };
          setW(one);
          onPick({ kind: 'words', ...one });
        }}
      />
      <label className={`block ${HEAD}`}>
        Big line
        <input className={FIELD} maxLength={200} value={w.title} onChange={(e) => setW({ ...w, title: e.target.value })} />
      </label>
      <label className={`block ${HEAD}`}>
        The rest
        <textarea className={FIELD} rows={4} maxLength={2500} value={w.body} onChange={(e) => setW({ ...w, body: e.target.value })} />
      </label>
      <Looks value={w.look} onPick={(look) => setW({ ...w, look })} />
      <label className={`flex items-center gap-3 min-h-[44px] ${HEAD}`}>
        Size
        <input type="range" min="0.5" max="1.8" step="0.1" value={w.size} onChange={(e) => setW({ ...w, size: Number(e.target.value) })} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} disabled={!some} onClick={() => onPick({ kind: 'words', ...w })}>
          Use these words
        </button>
        <button type="button" className={BTN} disabled={!some} onClick={() => onKeep((w.title || w.body).trim().slice(0, 100), { kind: 'words', ...w })}>
          Keep them for later
        </button>
      </div>
      <Kept
        list={pieces.filter((p) => p.scene?.kind === 'words')}
        onRemove={onRemove}
        onPick={(p) => {
          const { title = '', body = '', look = 'dark', size = 1 } = p.scene;
          setW({ title, body, look, size });
          onPick({ kind: 'words', title, body, look, size });
        }}
      />
    </div>
  );
}

export function Countdowns({ onPick }) {
  const [ready] = useState(() => readyCountdowns(resolveChurch(null).services));
  const fill = ({ title, until, done, look }) => ({ title, until, done, look });
  const [c, setC] = useState(() => fill(ready[0]));
  const use = (x) => onPick({ kind: 'countdown', ...x, until: new Date(x.until).toISOString() });
  const ahead = !!c.until && !!leftUntil(new Date(c.until), Date.now());
  return (
    <div className="space-y-3">
      <Ready
        list={ready.map((r) => [r.key, r.name])}
        onPick={(key) => {
          // Minutes are counted from this tap, not from when the page was opened.
          const one = fill(readyCountdowns(resolveChurch(null).services).find((r) => r.key === key) || ready[0]);
          setC(one);
          use(one);
        }}
      />
      <label className={`block ${HEAD}`}>
        Line above it
        <input className={FIELD} maxLength={120} value={c.title} onChange={(e) => setC({ ...c, title: e.target.value })} />
      </label>
      <label className={`block ${HEAD}`}>
        Counting to
        <input type="datetime-local" className={FIELD} value={c.until} onChange={(e) => setC({ ...c, until: e.target.value })} />
      </label>
      <label className={`block ${HEAD}`}>
        When it gets there
        <input className={FIELD} maxLength={120} value={c.done} onChange={(e) => setC({ ...c, done: e.target.value })} />
      </label>
      <Looks value={c.look} onPick={(look) => setC({ ...c, look })} />
      <button type="button" className={BTN} disabled={!ahead} onClick={() => use(c)}>
        Use this countdown
      </button>
      {!ahead && <p className="text-sm text-[#7A1F1F]">Choose a time that has not come yet.</p>}
    </div>
  );
}

const TABS = [
  ['picture', 'Flyers and pictures'],
  ['video', 'Videos and live'],
  ['word', 'The Word'],
  ['words', 'Your words'],
  ['countdown', 'Countdown'],
];

/** Everything that can go on the wall, one tap apart. `things`: what RunTheWall holds for all of them. */
export default function WallChoices({ things, onPick }) {
  const [tab, setTab] = useState('picture');
  const { pieces, flyers, sermons, adding, upload, remove, keepWords } = things;
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="What to put on the wall">
        {TABS.map(([k, name]) => (
          <button key={k} type="button" aria-pressed={tab === k} className={`focus:outline focus:outline-2 ${tab === k ? ON : BTN}`} onClick={() => setTab(k)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 'picture' && (
        <Pictures
          pieces={pieces}
          flyers={flyers}
          busy={adding}
          onPick={onPick}
          onRemove={remove}
          onUpload={async (files) => {
            const scene = await upload(files);
            if (scene) onPick(scene);
          }}
        />
      )}
      {tab === 'video' && (
        <Videos sermons={sermons} films={pieces.filter((p) => p.scene?.kind === 'film')} addFiles={things.addFiles} onRemove={remove} onPick={onPick} />
      )}
      {tab === 'word' && <WordPicker lineup={false} onSlide={(slide) => onPick(sceneOfSlide(slide))} />}
      {tab === 'words' && <Words pieces={pieces} onPick={onPick} onRemove={remove} onKeep={keepWords} />}
      {tab === 'countdown' && <Countdowns onPick={onPick} />}
    </>
  );
}
