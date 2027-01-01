// What the church office keeps putting up on its website, in one place in the church app (DR-2587): this week's Bible study class
// points, the Bible trivia with every week behind it, the Bible reading, the calendar, letter and flyers, and the pages that stand.
// Every picture is the office's own, read when this opens. What cannot be read says so and links to the page.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { assetSrc, classPointsOf, loadChurchSite, readPage, triviaWeeks } from '../../lib/church-site.js';
import { churchDateKey } from '../../lib/home-week.js';
import { longDate } from '../../lib/church-calendar.js';
import { BTN, CARD, MAIN } from '../wall/wall-look.js';
import StudySheet from './StudySheet.jsx';
import ChurchOfficeBoard, { FullPicture, useChurchSite } from './ChurchOfficeBoard.jsx';

const SITE = 'https://www.thechurchofthelivinggod.com';
const STAND = [
  ['broadcasts', 'Services to watch again, by month', 'broadcast.html'],
  ['serve', 'Ways to serve', 'ministry-opportunities.html'],
  ['openings', 'Openings', 'employment-opportunities.html'],
  ['creed', 'The Givers Creed', 'givers-creed.html'],
  ['previous-events', 'Events that have passed', 'previous-events.html'],
];
const LINK = 'inline-flex items-center min-h-[44px] underline font-semibold text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';

/** Reads one page of the site: undefined while it is being read, null when it could not be. */
function usePage(read, name, on = true) {
  const [page, setPage] = useState(undefined);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!on) return undefined;
    let here = true;
    setPage(undefined);
    read(name).then((p) => here && setPage(p));
    return () => {
      here = false;
    };
  }, [read, name, on, tries]);
  return [page, useCallback(() => setTries((n) => n + 1), [])];
}

function NotRead({ path, onAgain }) {
  return (
    <div>
      <p className="text-base mb-2">We could not read this from the church’s website just now.</p>
      <div className="flex flex-wrap gap-3 items-center">
        <button type="button" className={`${BTN} focus:outline`} onClick={onAgain}>
          Try again
        </button>
        <a className={LINK} href={`${SITE}/${path}`} target="_blank" rel="noopener noreferrer">
          Open it on the website
        </a>
      </div>
    </div>
  );
}
function Shot({ src, alt, onOpen }) {
  return (
    <button
      type="button"
      className="block w-full border border-[#5A5751] bg-white focus:outline focus:outline-2 focus:outline-[#B85838]"
      aria-label={`${alt}: open full size`}
      onClick={() => onOpen({ src, alt })}
    >
      <img src={src} alt={alt} loading="lazy" decoding="async" className="block w-full h-auto" />
    </button>
  );
}

function ClassPoints({ read, onOpen }) {
  const [page, again] = usePage(read, 'class-points');
  const points = classPointsOf(page);
  return (
    <section className={`${CARD} space-y-3`} aria-labelledby="posts-points">
      <h3 id="posts-points" className="text-lg font-bold">
        Bible study class points
      </h3>
      <StudySheet>
      {page === undefined && <p className="text-base">Opening…</p>}
      {page === null && <NotRead path="bible-study-class-points1.html" onAgain={again} />}
      {page && !points && <p className="text-base">The office has not put this week’s points up yet.</p>}
      {points && (
        <>
          {points.date && <p className="text-base font-semibold">{longDate(points.date)}</p>}
          <Shot src={points.src} alt={`Bible study class points${points.date ? `, ${longDate(points.date)}` : ''}`} onOpen={onOpen} />
        </>
      )}
      </StudySheet>
    </section>
  );
}

function Week({ week, onOpen, open }) {
  const [shown, setShown] = useState(false);
  const when = longDate(week.date);
  const body = (
    <div className="space-y-3">
      {(week.question || []).map((p) => (
        <Shot key={p.path} src={p.src} alt={`Bible trivia question, ${when}`} onOpen={onOpen} />
      ))}
      {!week.answer && <p className="text-base">The answer is not up yet.</p>}
      {week.answer && !shown && (
        <button type="button" className={`${MAIN} focus:outline`} onClick={() => setShown(true)}>
          Show the answer
        </button>
      )}
      {shown && week.answer.map((p) => <Shot key={p.path} src={p.src} alt={`Bible trivia answer, ${when}`} onOpen={onOpen} />)}
    </div>
  );
  if (open)
    return (
      <div className="space-y-3">
        <p className="text-base font-semibold">{when}</p>
        {body}
      </div>
    );
  return (
    <details className="border-b border-[#5A5751]">
      <summary className="min-h-[44px] flex items-center cursor-pointer text-base font-semibold after:ml-auto after:text-xl after:content-['+']">
        {when}
      </summary>
      <div className="pb-3">{body}</div>
    </details>
  );
}

/** Posts a page at a time: the newest page now, and one older page for each push. */
function usePosts(read, name) {
  const [posts, setPosts] = useState([]);
  const [next, setNext] = useState(null);
  const [state, setState] = useState('reading');
  const more = useCallback(
    async (at) => {
      setState('reading');
      const p = await read(name, at);
      if (!p) return setState('no');
      setPosts((had) => [...had, ...p.posts.filter((x) => !had.some((h) => h.title === x.title && h.pictures[0] === x.pictures[0]))]);
      // Each older page also links back to newer ones, so only a larger number is older.
      setNext(p.older && p.older > (at || 1) ? p.older : null);
      return setState('ok');
    },
    [read, name]
  );
  useEffect(() => {
    more(null);
  }, [more]);
  return { posts, next, state, more };
}

function Trivia({ read, onOpen }) {
  const { posts, next, state, more } = usePosts(read, 'trivia');
  const [latest, ...before] = triviaWeeks(posts);
  return (
    <section className={`${CARD} space-y-3`} aria-labelledby="posts-trivia">
      <h3 id="posts-trivia" className="text-lg font-bold">
        Bible trivia
      </h3>
      {latest && <Week key={latest.date} week={latest} onOpen={onOpen} open />}
      {before.length > 0 && <h4 className="text-base font-bold pt-2">Weeks before</h4>}
      {before.map((w) => (
        <Week key={w.date} week={w} onOpen={onOpen} />
      ))}
      {state === 'reading' && <p className="text-base">Opening…</p>}
      {state === 'no' && <NotRead path="trivia.html" onAgain={() => more(posts.length ? next : null)} />}
      {state === 'ok' && next && (
        <button type="button" className={`${BTN} focus:outline`} onClick={() => more(next)}>
          Show older weeks
        </button>
      )}
    </section>
  );
}

function BibleReading({ read, onOpen }) {
  const { posts, next, state, more } = usePosts(read, 'bible-reading');
  return (
    <section className={`${CARD} space-y-3`} aria-labelledby="posts-reading">
      <h3 id="posts-reading" className="text-lg font-bold">
        Bible reading challenge 2026
      </h3>
      {posts.map((p) => (
        <details key={p.title} className="border-b border-[#5A5751]">
          <summary className="min-h-[44px] flex items-center cursor-pointer text-base font-semibold after:ml-auto after:text-xl after:content-['+']">
            {p.title.replace(/^bible reading /i, '').replace(/^./, (c) => c.toUpperCase())}
            {p.date && <span className="font-normal">&nbsp;· {longDate(p.date)}</span>}
          </summary>
          <div className="pb-3 space-y-3">
            {p.pictures.map((path) => (
              <Shot key={path} src={assetSrc(path)} alt={p.title} onOpen={onOpen} />
            ))}
          </div>
        </details>
      ))}
      {state === 'reading' && <p className="text-base">Opening…</p>}
      {state === 'no' && <NotRead path="bible-reading-challenge-2026.html" onAgain={() => more(posts.length ? next : null)} />}
      {state === 'ok' && next && (
        <button type="button" className={`${BTN} focus:outline`} onClick={() => more(next)}>
          Show the weeks before
        </button>
      )}
    </section>
  );
}

function Standing({ read, name, words, path, onOpen }) {
  const [on, setOn] = useState(false);
  const [page, again] = usePage(read, name, on);
  const pictures = page ? [...new Set([...page.slides, ...page.pictures.map((p) => p.path)])] : [];
  const empty = page && !page.paragraphs.length && !pictures.length && !page.videos.length;
  return (
    <details className="border-b border-[#5A5751]" onToggle={(e) => e.currentTarget.open && setOn(true)}>
      <summary className="min-h-[44px] flex items-center cursor-pointer text-base font-semibold after:ml-auto after:text-xl after:content-['+']">
        {words}
      </summary>
      <div className="pb-3 space-y-3">
        {on && page === undefined && <p className="text-base">Opening…</p>}
        {(page === null || empty) && <NotRead path={path} onAgain={again} />}
        {name !== 'broadcasts' &&
          page?.paragraphs.map((t, i) => (
            <p key={i} className="text-base whitespace-pre-line">
              {t}
            </p>
          ))}
        <div className="flex flex-wrap gap-x-4">
          {page?.videos.map((v) => (
            <a key={v.url + v.words} className={LINK} href={v.url} target="_blank" rel="noopener noreferrer">
              {v.words}
            </a>
          ))}
        </div>
        {pictures.map((p, i) => (
          <Shot key={p} src={assetSrc(p)} alt={`${words}, picture ${i + 1}`} onOpen={onOpen} />
        ))}
      </div>
    </details>
  );
}

const readOne = (name, older) => readPage(name, undefined, undefined, undefined, older);

export default function OfficePosts({ read = readOne, load = loadChurchSite, events = [], now = new Date() }) {
  const [open, setOpen] = useState(null);
  const closeRef = useRef(null);
  const digest = useChurchSite(SITE, load);
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);
  return (
    <div className="space-y-4 text-[#1A1815]" data-testid="office-posts">
      <div className={CARD}>
        <h2 className="text-xl font-bold">From the church office</h2>
        <p className="text-base">What the office puts on the church’s website, here in the app. Tap a picture to make it larger.</p>
      </div>
      <ClassPoints read={read} onOpen={setOpen} />
      <Trivia read={read} onOpen={setOpen} />
      <ChurchOfficeBoard digest={digest} events={events} todayKey={churchDateKey(now)} heading="Calendar, letter and flyers" />
      <BibleReading read={read} onOpen={setOpen} />
      <section className={CARD} aria-labelledby="posts-more">
        <h3 id="posts-more" className="text-lg font-bold">
          More from the website
        </h3>
        {STAND.map(([name, words, path]) => (
          <Standing key={name} read={read} name={name} words={words} path={path} onOpen={setOpen} />
        ))}
      </section>
      {open && <FullPicture open={open} onClose={() => setOpen(null)} closeRef={closeRef} />}
    </div>
  );
}
