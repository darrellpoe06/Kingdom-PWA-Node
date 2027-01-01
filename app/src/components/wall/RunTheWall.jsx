// The controls of the church's LED wall (DR-2529): what is on it now, what is next, and one button that puts it up.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import WallPreview, { PictureFit } from './WallPreview.jsx';
import PlanAhead from './PlanAhead.jsx';
import ServiceClock from '../ServiceClock.jsx';
import RunningPlan from './RunningPlan.jsx';
import WallChoices from './WallChoices.jsx';
import { useMonitorChoice } from '../ChooseMonitor.jsx';
import { severalMonitors } from '../../lib/monitors.js';
import { churchInstanceId } from '../../lib/church-instance.js';
import { extractYoutubeId } from '../../lib/youtube-title-parse.js';
import { compressImageFile } from '../../lib/image.js';
import { isFilm, sendFilm } from '../../lib/wall-films.js';
import { byName } from '../../lib/wall-show.js';
import { loadChurchSite } from '../../lib/church-site.js';
import { fetchPublicSermons } from '../../lib/choir-sync.js';
import { BTN, CARD, MAIN, ON, RING } from './wall-look.js';
import { stepSlide } from '../../lib/project-word.js';
import * as wall from '../../lib/church-wall.js';

const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '');
const hour = (iso) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function VideoOnTheWall({ video, there, time, steer }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const place = wall.videoAt(video, time());
  const long = there?.says?.long;
  const go = (more) => steer({ from: Math.max(0, place), ...more });
  const loud = (e) => go({ volume: Number(e.currentTarget.value) });
  const is = wall.videoOnWall(video, there);
  return (
    <div className="mt-2 space-y-2" role="group" aria-label="The video on the wall">
      <p role="status" className={`text-base font-semibold ${is.ok ? 'text-[#1A1815]' : 'text-[#7A1F1F]'}`}>
        {is.words}
      </p>
      <div className="flex flex-wrap gap-2 items-center">
        <button type="button" className={BTN} onClick={() => go({ playing: video.playing === false })}>
          {video.playing === false ? 'Play' : 'Pause'}
        </button>
        {!video.live && (
          <>
            <button type="button" className={BTN} onClick={() => go({ from: Math.max(0, place - 10) })}>
              Back 10
            </button>
            <button type="button" className={BTN} onClick={() => go({ from: place + 30 })}>
              Ahead 30
            </button>
            <button type="button" className={BTN} onClick={() => go({ from: 0 })}>
              From the start
            </button>
            <span className="text-sm text-[#1A1815] tabular-nums">
              {clock(long ? Math.min(place, long) : place)}
              {long ? ` of ${clock(long)}` : ''}
            </span>
          </>
        )}
      </div>
      <label className="flex items-center gap-3 text-sm font-semibold text-[#1A1815] min-h-[44px]">
        Sound on the wall
        <input
          key={video.volume}
          type="range"
          min="0"
          max="100"
          step="5"
          defaultValue={video.volume ?? 100}
          className="flex-1"
          onPointerUp={loud}
          onKeyUp={loud}
        />
        <span className="tabular-nums">{video.volume ?? 100}</span>
      </label>
    </div>
  );
}

/** The scripture on the wall goes on, or back, from here too (DR-2575): two wide buttons, and the arrow keys when nobody is typing. */
function WordOnTheWall({ scene, busy, steer }) {
  const [end, setEnd] = useState('');
  const step = useRef(null);
  step.current = async (dir) => {
    if (busy) return;
    const slide = await stepSlide(scene.slide, dir).catch(() => null);
    setEnd(slide ? '' : dir > 0 ? 'That is the end of the book.' : 'That is the beginning of the book.');
    if (slide) await steer({ slide });
  };
  useEffect(() => {
    const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 };
    const press = (e) => {
      if (!by[e.key] || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName || '')) return;
      e.preventDefault();
      step.current(by[e.key]);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);
  return (
    <div className="mt-2" role="group" aria-label="The scripture on the wall">
      <div className="flex justify-between gap-2">
        <button type="button" className={`${BTN} min-h-[56px] w-[48%]`} disabled={busy} onClick={() => step.current(-1)}>
          ← Back on the wall
        </button>
        <button type="button" className={`${BTN} min-h-[56px] w-[48%]`} disabled={busy} onClick={() => step.current(1)}>
          Next on the wall →
        </button>
      </div>
      <p role="status" className="text-sm text-[#5A5751]">
        {end}
      </p>
    </div>
  );
}

function TheComputer({ screens, time, busy, onOpen, onConnect, onStop, onTakeOff }) {
  return (
    <details className={CARD} open={!screens.length}>
      <summary className={`text-base font-semibold text-[#1A1815] cursor-pointer min-h-[44px] ${RING}`}>The computer that feeds the wall</summary>
      <div className="space-y-3 mt-2">
        {wall.wallKey() ? (
          <>
            <a
              href={wall.wallAddress()}
              className={`${MAIN} inline-flex items-center`}
              onClick={(e) => {
                if (!severalMonitors()) return;
                e.preventDefault();
                onOpen();
              }}
            >
              Open the wall on this computer
            </a>
            <button type="button" className={`${BTN} ml-2`} disabled={busy} onClick={onStop}>
              Stop using this computer as the wall
            </button>
            <p className="text-base text-[#1A1815]">To come back here from the wall, move the mouse and press Leave the wall, or press the Escape key.</p>
          </>
        ) : (
          <>
            <p className="text-base text-[#1A1815]">Do this once, on the computer whose picture goes to the wall and whose sound goes to the board.</p>
            <p className="text-base text-[#1A1815]">
              This page then becomes the wall. To come back, move the mouse and press Leave the wall, or press the Escape key.
            </p>
            <button type="button" className={MAIN} disabled={busy} onClick={onConnect}>
              Make this computer the wall
            </button>
          </>
        )}
        <ul className="space-y-2">
          {screens.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-2 text-base text-[#1A1815]">
              <span className="flex-1">
                {s.name}:{' '}
                {wall.isThere(s, time())
                  ? `connected${s.says?.w ? `, ${s.says.w} by ${s.says.h}` : ''}`
                  : s.seen_at
                    ? `last here ${new Date(s.seen_at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`
                    : 'not opened yet'}
              </span>
              <button type="button" className={BTN} aria-label={`Take ${s.name} off the wall`} onClick={() => onTakeOff(s)}>
                Take off
              </button>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export default function RunTheWall() {
  const [church, setChurch] = useState(undefined);
  const [now, setNow] = useState(undefined); // undefined: asking. null: not theirs to run.
  const [failed, setFailed] = useState(false);
  const [next, setNext] = useState(null);
  const [page, setPage] = useState('now');
  const [straight, setStraight] = useState(false);
  const [pieces, setPieces] = useState([]);
  const [flyers, setFlyers] = useState([]);
  const [sermons, setSermons] = useState([]);
  const [pictures, setPictures] = useState({});
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState('');
  const skew = useRef(0);
  const bell = useRef(null);

  useEffect(() => {
    let alive = true;
    churchInstanceId()
      .catch(() => null)
      .then((id) => alive && setChurch(id || null));
    return () => {
      alive = false;
    };
  }, []);
  const read = useCallback(async () => {
    if (!church) return;
    const got = await wall.readControls(church);
    setFailed(!got.ok);
    if (!got.ok) return;
    if (got.data) skew.current = new Date(got.data.at).getTime() - Date.now();
    setNow(got.data || null);
  }, [church]);
  useEffect(() => {
    if (church === null) setNow(null);
    if (!church) return undefined;
    read();
    const id = setInterval(() => document.visibilityState !== 'hidden' && read(), 4000);
    return () => clearInterval(id);
  }, [church, read]);
  useEffect(() => {
    if (!now?.bell) return undefined;
    bell.current = wall.wallBell(now.bell, read);
    return () => bell.current?.close();
  }, [now?.bell, read]);
  const mayRun = !!now;
  useEffect(() => {
    if (!mayRun) return;
    wall.loadPieces(church).then((p) => p && setPieces(p));
    loadChurchSite()
      .then((d) =>
        setFlyers([...(d.calendar ? [{ src: d.calendar.src, name: `${d.calendar.label} calendar` }] : []), ...(d.events?.flyers || [])].slice(0, 12))
      )
      .catch(() => {});
    fetchPublicSermons()
      .then((all) =>
        setSermons(
          all
            .map((s) => ({ id: s.id, title: s.title || 'Message', day: s.serviceDate || '', video: s.videoId || extractYoutubeId(s.youtubeUrl || '') }))
            .filter((s) => s.video)
            .sort((a, b) => b.day.localeCompare(a.day))
            .slice(0, 10)
        )
      )
      .catch(() => {});
  }, [mayRun, church]);

  const showing = now?.showing || null;
  const asked = useRef(new Set());
  const need = useCallback((scenes) => {
    scenes
      .filter((s) => ['picture', 'film'].includes(s?.kind) && s.piece && !asked.current.has(s.piece))
      .forEach(({ piece }) => {
        asked.current.add(piece);
        wall.pieceForStaff(piece).then((data) => setPictures((p) => ({ ...p, [piece]: p[piece] || data })));
      });
  }, []);
  useEffect(() => need([showing, next]), [need, showing, next]);
  const pictureOf = (s) => (['picture', 'film'].includes(s?.kind) ? s.src || pictures[s.piece] || '' : '');

  const time = () => Date.now() + skew.current;
  const put = async (scene) => {
    const s = ['video', 'film'].includes(scene.kind) ? { ...scene, since: scene.playing === false ? null : time() } : scene;
    setBusy('put');
    const got = await wall.putOnWall(church, s, () => bell.current?.ring());
    setBusy('');
    setSaid(
      got.ok ? '' : got.code === '42501' ? 'The office has not opened the wall to you.' : 'That did not go up. What was on the wall is still there. Try again.'
    );
    if (got.ok) await read();
  };
  const choose = (scene) => {
    setSaid('');
    setNext(scene);
    if (straight) put(scene);
  };
  const keep = async (name, scene, picture) => {
    const made = await wall.keepPiece(church, name, scene, picture);
    if (made) setPieces((p) => [made, ...p]);
    return made;
  };
  const remove = async (p) => {
    if (showing?.piece === p.id) setSaid('That one is on the wall now. Put something else up first.');
    else if (await wall.removePiece(p.id)) setPieces((all) => all.filter((x) => x.id !== p.id));
    else setSaid('That could not be removed. Try again.');
  };
  // Each one is kept, in the order chosen; the last one waits in Next.
  const upload = async (files) => {
    setBusy('add');
    setSaid('');
    let last = null;
    const missed = [];
    for (const file of files) {
      const picture = await Promise.resolve(compressImageFile(file, 2560, 0.86)).catch(() => null);
      const name = file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 100) || 'Picture';
      const made = picture ? await keep(name, { kind: 'picture', fit: 'soft' }, picture) : null;
      if (made) {
        asked.current.add(made.id);
        setPictures((p) => ({ ...p, [made.id]: picture }));
        last = { kind: 'picture', piece: made.id, title: name, fit: 'soft' };
      } else missed.push(file.name);
    }
    setBusy('');
    if (missed.length) setSaid(`Not added: ${missed.join(', ')}. Try a JPG or a PNG.`);
    return last;
  };
  // Pictures and videos together, in the order a person counts (DR-2636). One that fails says why, and the rest go on.
  const addFiles = async (files, tell = () => {}) => {
    const scenes = [];
    const missed = [];
    const list = byName(files);
    setBusy('add');
    for (const [n, file] of list.entries()) {
      const which = list.length > 1 ? `${n + 1} of ${list.length}` : file.name;
      tell(`Adding ${which}…`);
      if (isFilm(file)) {
        const got = await sendFilm(church, file, (f) => tell(`Adding ${which}: ${Math.round(f * 100)}%`));
        if (got.ok) {
          asked.current.add(got.id);
          setPictures((p) => ({ ...p, [got.id]: got.picture }));
          setPieces((p) => [{ id: got.id, name: got.name, scene: { kind: 'film', seconds: got.seconds } }, ...p]);
          scenes.push({ kind: 'film', piece: got.id, title: got.name, seconds: got.seconds, playing: true, from: 0, volume: 100 });
        } else missed.push(got.words);
      } else {
        const scene = await upload([file]);
        setBusy('add');
        if (scene) scenes.push(scene);
        else missed.push(`${file.name} was not added. Try a JPG or a PNG.`);
      }
    }
    setBusy('');
    setSaid('');
    return { scenes, missed };
  };
  const things = {
    addFiles,
    pieces,
    flyers,
    sermons,
    pictureOf,
    need,
    adding: busy === 'add',
    upload,
    remove,
    keepWords: async (name, scene) => {
      if (!(await keep(name, scene))) setSaid('Those words could not be kept. Try again.');
    },
  };
  const move = async (what) => {
    setBusy('plan');
    setSaid('');
    const got = await what();
    setBusy('');
    if (!got.ok) setSaid('That did not go through. What was on the wall is still there. Try again.');
    else bell.current?.ring();
    await read();
    return got.ok;
  };
  // This computer lets go of its key here. Its name stays in the list, with Take off beside it, until somebody presses that.
  const stop = () => {
    wall.keepWallKey('');
    setSaid('This computer is not the wall any more. Press Take off beside its name to take it out of the list.');
  };
  const [openWall, chooseMonitor] = useMonitorChoice({
    what: 'the wall',
    address: wall.wallAddress(),
    name: wall.WALL_WINDOW,
    onHere: () => window.location.assign(wall.wallAddress()),
  });
  const connect = async () => {
    setBusy('connect');
    const got = await wall.connectThisComputer(church, /mac/i.test(navigator.platform || '') ? 'The iMac' : 'The wall computer');
    setBusy('');
    if (!got.ok) {
      setSaid('This computer could not be connected. Try again.');
      return;
    }
    wall.keepWallKey(got.data);
    openWall(); // asks which monitor where there is more than one
  };

  if (church === undefined || (church && now === undefined && !failed)) {
    return (
      <p className={CARD} role="status">
        Opening the wall…
      </p>
    );
  }
  if (!now) {
    return (
      <div className={CARD} role={failed ? 'alert' : undefined} data-testid="wall-not-yours">
        {failed
          ? 'The wall could not be read just now. What is on it stays up. Trying again.'
          : 'The wall is run by the IT, AI and media departments and the church office. Ask the office to put you in one of them.'}
      </div>
    );
  }
  const screens = now.screens || [];
  const run = now.run || {};
  const there = screens.find((s) => wall.isThere(s, time()));
  return (
    <div className="space-y-4" data-testid="run-the-wall">
      <div className={`${CARD} ${there ? '' : 'border-2 !border-[#B85838]'}`} role="status">
        <p className="text-base font-semibold text-[#1A1815]">
          {there
            ? `The wall is connected: ${there.name}.${there.says?.of ? ` It has ${there.says.ready} of ${there.says.of} pictures loaded for the next service.` : ''}`
            : screens.length
              ? 'The wall computer is not answering.'
              : 'No computer is the wall yet.'}
        </p>
        {there && there.says?.sound === false && (
          <p className="text-base text-[#7A1F1F]">Somebody needs to press Start the wall on it once, for the full picture and the sound.</p>
        )}
        {!there && (
          <p className="text-base text-[#1A1815]">
            {screens.length
              ? 'On it, open the church app, go to Video Wall, and open the wall. What you put up now goes on when it is back.'
              : 'On the computer that feeds the wall, open this page and press the button at the bottom.'}
          </p>
        )}
      </div>

      <ServiceClock />
      {run.plan && (
        <RunningPlan
          church={church}
          run={run}
          time={time}
          busy={busy === 'plan'}
          onGo={(plan, part) => move(() => wall.goTo(church, plan, part))}
          onHold={(held) => move(() => wall.holdPlan(church, held))}
          onEnd={() => move(() => wall.endPlan(church))}
          onPut={put}
        />
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Now or ahead">
        {[
          ['now', 'On the wall now'],
          ['ahead', 'Plan ahead'],
        ].map(([k, name]) => (
          <button
            key={k}
            type="button"
            aria-pressed={page === k}
            className={`focus:outline focus:outline-2 ${page === k ? ON : BTN}`}
            onClick={() => setPage(k)}
          >
            {name}
          </button>
        ))}
      </div>
      {page === 'ahead' && (
        <PlanAhead
          church={church}
          things={things}
          run={run}
          onStart={async (plan, part) => (await move(() => wall.goTo(church, plan, part))) && setPage('now')}
        />
      )}

      {page === 'now' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <WallPreview scene={showing} clock={time} picture={pictureOf(showing)} label={`On the wall now: ${wall.sceneName(showing)}`}>
            {now.put_by && (
              <p className="text-sm text-[#5A5751] mt-1">
                Put up by {now.put_by}, {hour(now.put_at)}
              </p>
            )}
            {showing?.kind === 'word' && !showing.slide?.big && (
              <WordOnTheWall scene={showing} busy={busy === 'put'} steer={(more) => put({ ...showing, ...more })} />
            )}
            {['video', 'film'].includes(showing?.kind) && (
              <VideoOnTheWall video={showing} there={there} time={time} steer={(more) => put({ ...showing, ...more })} />
            )}
          </WallPreview>
          <WallPreview
            look
            scene={next || { kind: 'black' }}
            picture={pictureOf(next)}
            label={next ? `Next: ${wall.sceneName(next)}` : 'Next: choose something below'}
          >
            <PictureFit scene={next} onFit={choose} onSlide={setNext} />
            <button type="button" className={`${MAIN} w-full mt-2`} disabled={!next || busy === 'put'} onClick={() => put(next)}>
              {busy === 'put' ? 'Putting it up…' : 'Put it on the wall'}
            </button>
          </WallPreview>
        </div>
      )}
      {said && (
        <p className="text-base text-[#7A1F1F] font-semibold" role="alert">
          {said}
        </p>
      )}

      {page === 'now' && (
        <div className={`${CARD} space-y-3`}>
          <div className="flex flex-wrap gap-2 items-center">
            <button type="button" className={BTN} onClick={() => put({ kind: 'welcome' })}>
              Welcome screen now
            </button>
            <button type="button" className={BTN} onClick={() => put({ kind: 'black' })}>
              Black now
            </button>
            <label className="flex items-center gap-2 min-h-[44px] text-base text-[#1A1815]">
              <input type="checkbox" className="w-5 h-5" checked={straight} onChange={(e) => setStraight(e.target.checked)} /> Send each choice straight to the
              wall
            </label>
          </div>
          <WallChoices things={things} onPick={choose} />
        </div>
      )}

      <TheComputer
        screens={screens}
        time={time}
        busy={busy === 'connect'}
        onOpen={openWall}
        onConnect={connect}
        onStop={stop}
        onTakeOff={async (s) => (await wall.takeScreenOff(s.id)).ok && read()}
      />
      {chooseMonitor}
    </div>
  );
}
