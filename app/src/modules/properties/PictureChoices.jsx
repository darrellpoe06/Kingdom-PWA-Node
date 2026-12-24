// EVERYTHING A PICTURE CAN DO, WHEREVER IT IS OPENED (DR-2311).
//
// Darrell, 2026-12-24, on a picture of the building opened large, with two
// buttons under it: "Not a lot of options once you click on it either... you
// would minimize and limit us as opposed to giving us options and opportunities
// of stuff that's literally sitting in there". The app could already open a
// picture full screen, save it with our name on it, change what it says, place it
// on any home of the building and keep it on a job. Each of those lived on a
// different screen. This is the one set, used by every place a picture opens.
import React, { useEffect, useState } from 'react';
import Lightbox from '../../components/Lightbox.jsx';
import { homeName } from './homes.js';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import { PICTURE_OPS } from './picture-choices-cloud.js';

const blobOf = async (url) => (await fetch(url)).blob();

/** The phone's own Send sheet (text, email, any app). False when it has none. */
export async function sendPicture(url, name, text, nav = typeof navigator === 'undefined' ? null : navigator) {
  const file = new File([await blobOf(url)], name, { type: 'image/jpeg' });
  if (!nav?.share || !nav.canShare?.({ files: [file] })) return false;
  await nav.share({ files: [file], text });
  return true;
}

export function savePicture(url, name) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function PictureChoices({
  photo,
  caption = '',
  getImage,
  rentalId,
  fileName = 'poe-properties.jpg',
  stamp = null,
  editor = null,
  onRemove = null,
  onChanged = null,
  role = 'landlord',
  ops = PICTURE_OPS,
}) {
  const [show, setShow] = useState(null); // 'words' | 'homes' | 'job'
  const [full, setFull] = useState(null);
  const [homes, setHomes] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [job, setJob] = useState('');
  const [title, setTitle] = useState('');
  const [line, setLine] = useState('');
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const [made, setMade] = useState(''); // our copy, once made, so a second tap is instant
  const row = photo?.rental_ref ? photo : null; // a picture already on a home's record

  // Read when a person asks for them, never for every picture looked at.
  useEffect(() => {
    let live = true;
    if (show === 'homes' && !homes && row) ops.homes(row).then((r) => live && setHomes(r));
    if (show === 'job' && !jobs) ops.jobs(rentalId).then((r) => live && setJobs(r));
    return () => {
      live = false;
    };
  }, [show, homes, jobs, row, rentalId, ops]);

  const run = async (what, fn) => {
    if (busy) return;
    setBusy(what);
    setSaid('');
    try {
      setSaid((await fn()) || '');
    } catch (e) {
      // Closing the phone's Send sheet is a choice, not a failure.
      // A phone allows Send only right after a tap; a large picture can take longer.
      const late = e?.name === 'NotAllowedError' ? 'It is ready. Tap Text or email it once more.' : 'That did not work. Try it once more.';
      setSaid(e?.name === 'AbortError' ? '' : late);
    }
    setBusy('');
  };
  const picture = async () => {
    const src = await getImage();
    if (!src) throw new Error('no picture');
    return src;
  };
  // What leaves here carries our name and the way to this home (DR-0941).
  const ours = async () => {
    if (made) return made;
    const src = await picture();
    const out = stamp ? await stamp({ src }) : src;
    if (!out) throw new Error('no stamp');
    setMade(out);
    return out;
  };
  const place = (h, use) =>
    run(h.id, async () => {
      const r = await ops.putOnHome(h, row.id, use);
      if (!r.ok) return `Not saved: ${r.reason}.`;
      setHomes((s) => ({ ...s, homes: s.homes.map((x) => (x.id === h.id ? { ...x, on: use } : x)) }));
      onChanged?.();
      return use ? `On ${homeName(h)} now.` : `Off ${homeName(h)} now.`;
    });
  const keepOnJob = () =>
    run('job', async () => {
      const on = (jobs?.jobs || []).find((j) => j.id === job) || null;
      const r = await ops.putOnJob({ rentalId, job: on, title, role, image: await picture(), note: line });
      if (r.job && !on) {
        setJobs((s) => ({ ...s, jobs: [r.job, ...(s?.jobs || [])] }));
        setJob(r.job.id);
      }
      if (!r.ok) return `Not saved: ${r.reason}.`;
      setTitle('');
      setLine('');
      onChanged?.();
      return `On the job "${r.job.title}" now.`;
    });
  const tab = (id, text) => (
    <button
      type="button"
      className={`${show === id ? MAIN : PLAIN} focus:outline focus:outline-2`}
      aria-expanded={show === id}
      data-testid={`pic-${id}`}
      onClick={() => setShow(show === id ? null : id)}
    >
      {text}
    </button>
  );
  return (
    <div className="mt-2" data-testid="picture-choices">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <button type="button" className={PLAIN} data-testid="pic-full" disabled={!!busy} onClick={() => run('full', async () => setFull(await picture()))}>
          {busy === 'full' ? 'Opening…' : 'Full screen'}
        </button>
        <button
          type="button"
          className={PLAIN}
          data-testid="pic-send"
          disabled={!!busy}
          onClick={() =>
            run('send', async () => {
              const url = await ours();
              if (await sendPicture(url, fileName, caption)) return '';
              savePicture(url, fileName);
              return 'This browser has no Send, so it is saved on this device instead.';
            })
          }
        >
          {busy === 'send' ? 'Getting it ready…' : 'Text or email it'}
        </button>
        <button
          type="button"
          className={PLAIN}
          data-testid="pic-save"
          disabled={!!busy}
          onClick={() =>
            run('save', async () => {
              savePicture(await ours(), fileName);
              return 'Saved on this device.';
            })
          }
        >
          {busy === 'save' ? 'Saving…' : 'Save to this device'}
        </button>
        {tab('job', 'Put it on a job')}
        {row && tab('homes', 'Which homes use it')}
        {row && editor && tab('words', 'Name, room, kind, date')}
        {row && onRemove && (
          <button type="button" className={PLAIN} data-testid="pic-remove" disabled={!!busy} onClick={() => onRemove(row)}>
            Take it out of the gallery
          </button>
        )}
      </div>
      {show === 'words' && editor && <div className="border border-[#E8E4DC] p-2 mt-2">{editor(row)}</div>}
      {show === 'homes' && (
        <div className="border border-[#E8E4DC] p-2 mt-2" data-testid="pic-homes-list">
          {!homes && <p className="text-sm text-[#5A5751]">Reading the homes…</p>}
          {homes && !homes.ok && <p className="text-sm text-[#8C2F2F]">The homes could not be read just now. Close this and open it again.</p>}
          {homes?.ok && homes.homes.length < 2 && <p className="text-sm text-[#5A5751]">This building is one home, and the picture is on it.</p>}
          {homes?.ok &&
            homes.homes.length > 1 &&
            homes.homes.map((h) => (
              <label key={h.id} className="flex items-center gap-3 min-h-[44px] text-sm text-[#1A1815]">
                <input
                  type="checkbox"
                  className="w-5 h-5"
                  checked={h.lives || h.shares || h.on}
                  disabled={h.lives || h.shares || !!busy}
                  data-testid={`pic-home-${h.id}`}
                  onChange={(e) => place(h, e.target.checked)}
                />
                <span>
                  {homeName(h)}
                  {h.lives ? ' · it lives here' : h.shares ? ' · shares this apartment, so it shows there already' : ''}
                </span>
              </label>
            ))}
        </div>
      )}
      {show === 'job' && (
        <div className="border border-[#E8E4DC] p-2 mt-2" data-testid="pic-job-form">
          {jobs && !jobs.ok && <p className="text-sm text-[#8C2F2F]">The open jobs could not be read just now. You can still start a new one.</p>}
          <label className="block text-[0.75rem] text-[#5A5751]">
            Which job
            <select className={FIELD} value={job} data-testid="pic-job-pick" onChange={(e) => setJob(e.target.value)}>
              <option value="">Start a new job</option>
              {(jobs?.jobs || []).map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </label>
          {!job && (
            <label className="block text-[0.75rem] text-[#5A5751] mt-2">
              What needs doing
              <input
                type="text"
                className={FIELD}
                value={title}
                data-testid="pic-job-title"
                placeholder="Fix the cabinet door"
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
          )}
          <label className="block text-[0.75rem] text-[#5A5751] mt-2">
            About this picture, if anything
            <input type="text" className={FIELD} value={line} data-testid="pic-job-line" onChange={(e) => setLine(e.target.value)} />
          </label>
          {jobs?.tenanted && <p className="text-[0.75rem] text-[#5A5751] mt-1">The tenant here sees this home&rsquo;s jobs and their pictures.</p>}
          <button type="button" className={`${MAIN} mt-2`} data-testid="pic-job-save" disabled={!!busy || (!job && !title.trim())} onClick={keepOnJob}>
            {busy === 'job' ? 'Saving…' : job ? 'Put it on this job' : 'Start the job with this picture'}
          </button>
        </div>
      )}
      {said && (
        <p className="text-sm text-[#1A1815] mt-2" role="status" data-testid="pic-said">
          {said}
        </p>
      )}
      {full && <Lightbox items={[{ src: full, alt: caption || 'Picture', caption, fileName }]} index={0} onClose={() => setFull(null)} stamp={stamp} />}
    </div>
  );
}
