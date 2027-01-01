// Bring your lesson: write or upload it, see it as the room will, change it, send it to the church (DR-2549).
// The church's wall people find it here, lined up, when the speaker stands up.
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { confirmThen } from '../lib/confirm-action.js';
import AuthModal from './AuthModal.jsx';
import {
  addTo,
  cameToSpeak,
  doneComing,
  forTheScreen,
  heldPlan,
  holdPlan,
  lessonOf,
  MAX_WORDS,
  MOST_PICTURES,
  pictureLine,
  planPresentable,
  readPlanFile,
  scripturesIn,
  speakerLink,
} from '../lib/speaker-plan.js';

const Presenter = lazy(() => import('./Presenter.jsx'));
const CHURCH = 'colg';
const rpc = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'no answer' };
  }
};
export const PLANS = {
  here: () => rpc('speaker_plans_here', { p_church: CHURCH }),
  pictures: (id) => rpc('speaker_plan_pictures_of', { p_id: id }),
  look: (id, every, pictures) => rpc('speaker_plan_look', { p_id: id, p_every: every, p_pictures: pictures }),
  keep: (p, send) =>
    rpc('speaker_plan_keep', {
      p_church: CHURCH,
      p_id: p.id || null,
      p_title: p.title,
      p_speaker: p.speaker,
      p_day: p.day || null,
      p_words: p.words,
      p_send: send,
    }),
  remove: (id) => rpc('speaker_plan_delete', { p_id: id }),
};
const NEW = Object.freeze({ id: null, title: '', speaker: '', day: '', words: '', sent: null });
const BTN =
  'text-sm px-3 py-2 min-h-[44px] border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const GO =
  'text-sm px-3 py-2 min-h-[44px] border border-[#1A1815] bg-[#1A1815] text-white font-semibold focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const BOX = 'mt-1 w-full p-2 min-h-[44px] border border-[#8A857C] bg-white text-base text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const day = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) : 'No day chosen');
const HOW = '# My first point\nWhat I will say about it.\nJohn 3:16-17\n- A short line for the screen\n- Another one\n\n# My second point\nRomans 8:28';

const STEPS = [
  'Upload your lesson, or write it in the box. Put your name and the day you speak.',
  'Each part becomes a slide. Every scripture you name is found and lined up, and the last slide lists them all.',
  'Tap “See it as the room will” to look at it on the big screen view. Change anything you like.',
  '“Keep it” saves it for you alone. “Send it to the church” puts it in front of the people who run the screen. You can still change it, or take it back.',
  'When you stand up, they open it here under “Sent by speakers” and put it on the wall.',
];
function HowItWorks() {
  return (
    <details className="text-sm" data-testid="speaker-how">
      <summary className="cursor-pointer min-h-[44px] py-2 font-semibold">How this works</summary>
      <ol className="list-decimal pl-5 space-y-1">
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </details>
  );
}

function Write({ plan, set, signedIn, onKept, onClose, io, present, read, ready = forTheScreen }) {
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const [login, setLogin] = useState(false);
  const parts = useMemo(() => lessonOf(plan.words).parts.length, [plan.words]);
  const words = useMemo(() => scripturesIn(plan.words).length, [plan.words]);
  const made = useMemo(() => planPresentable(plan), [plan]);
  const pictures = plan.pictures || [];
  const change = (k) => (e) => set({ ...plan, [k]: e.target.value });
  const upload = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setSaid('');
    let now = plan;
    const says = [];
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Reading ${i + 1} of ${files.length}…` : 'Reading it…');
      const r = await read(file);
      // What is already written is never written over: the file is added under it.
      if (r.ok) now = addTo(now, r);
      if (!r.ok || r.note) says.push(files.length > 1 ? `${file.name}: ${r.reason || r.note}` : r.reason || r.note);
    }
    setBusy('');
    if (now !== plan) set(now);
    setSaid([now !== plan ? 'It is in the box. Change anything you like.' : '', ...says].filter(Boolean).join(' '));
  };
  const addPicture = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setBusy('Adding it…');
    const got = [];
    for (const f of files) if (pictures.length + got.length < MOST_PICTURES) got.push(await ready(f));
    setBusy('');
    const good = got.filter(Boolean);
    if (good.length)
      set({
        ...plan,
        pictures: [...pictures, ...good],
        words: [plan.words.trimEnd(), ...good.map((_, i) => pictureLine(pictures.length + i + 1))].filter(Boolean).join('\n'),
      });
    setSaid(
      good.length < files.length
        ? `${good.length} added. The rest did not open, or there are already ${MOST_PICTURES}.`
        : 'Added at the end. To move a picture, move its line in the lesson to where you want it.'
    );
  };
  const keep = async (send) => {
    if (!signedIn) return setLogin(true);
    setBusy(send ? 'Sending…' : 'Keeping it…');
    const r = await io.keep({ ...plan, title: plan.title.trim() || 'My lesson' }, send);
    if (!r.ok) {
      setBusy('');
      return setSaid(`It was not kept: ${r.reason}. It is still on this phone.`);
    }
    // The pictures and how much the room sees, when there is either, or was.
    const look = pictures.length || plan.every || r.data.has || r.data.every ? await io.look(r.data.id, !!plan.every, pictures) : null;
    setBusy('');
    if (look && !look.ok) {
      set({ ...plan, ...r.data, day: r.data.day || '', pictures });
      return setSaid(`The words were kept, but not the pictures: ${look.reason}. They are still here. Try again.`);
    }
    setSaid(send ? 'Sent. It will be waiting for you at the church. You can still change it here.' : 'Kept. Only you can see it until you send it.');
    return onKept({ ...r.data, every: !!plan.every, pictures });
  };
  const hasWords = plan.words.trim().length > 0;
  return (
    <div className="space-y-3" data-testid="speaker-write">
      <HowItWorks />
      <div className="flex flex-wrap gap-2">
        <label className={`${BTN} inline-flex items-center cursor-pointer`}>
          Upload my lesson plan
          <input type="file" multiple className="sr-only" accept=".docx,.pptx,.pdf,.txt,.md,.doc,.ppt,image/*" onChange={upload} />
        </label>
        <label className={`${BTN} inline-flex items-center cursor-pointer`}>
          Add a picture
          <input type="file" multiple className="sr-only" accept="image/*" onChange={addPicture} data-testid="speaker-picture" />
        </label>
      </div>
      <p className="text-sm text-[#5A5751]">
        Word, PowerPoint, PDF, plain text, or a photo of your page. Pictures in Word and PowerPoint come along. Or write it here.
      </p>
      <label className="block text-sm">
        Title
        <input value={plan.title} maxLength={200} onChange={change('title')} className={BOX} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Your name, as the room should see it
          <input value={plan.speaker} maxLength={120} onChange={change('speaker')} className={BOX} />
        </label>
        <label className="block text-sm">
          The day you speak
          <input type="date" value={plan.day || ''} onChange={change('day')} className={BOX} />
        </label>
      </div>
      <label className="block text-sm">
        Your lesson
        <textarea rows={14} maxLength={MAX_WORDS} value={plan.words} onChange={change('words')} placeholder={HOW} className={BOX} />
      </label>
      <p className="text-sm" data-testid="speaker-counts">
        {hasWords
          ? `${parts} ${parts === 1 ? 'part' : 'parts'}, ${words} ${words === 1 ? 'scripture' : 'scriptures'} lined up.`
          : 'Start a new part with # and its title. Every scripture you name is lined up by itself.'}
      </p>
      {hasWords && (
        <fieldset className="text-sm">
          <legend className="font-semibold">What the room sees</legend>
          {[
            [false, 'The main points. My full words stay on my own screen.'],
            [true, 'Every word I wrote.'],
          ].map(([every, says]) => (
            <label key={says} className="flex items-start gap-2 min-h-[44px] py-2 cursor-pointer">
              <input type="radio" name="speaker-every" className="mt-1" checked={!!plan.every === every} onChange={() => set({ ...plan, every })} />
              <span>{says}</span>
            </label>
          ))}
          <p data-testid="speaker-made">
            {`It makes ${made.scenes.length} slides${made.shown ? `, with ${made.shown} ${made.shown === 1 ? 'picture' : 'pictures'}` : ''}. `}
            {made.kept ? `${made.kept} of your sentences ${made.kept === 1 ? 'is' : 'are'} only on your own screen.` : 'Nothing you wrote is left out.'}
          </p>
        </fieldset>
      )}
      {pictures.length > 0 && (
        <ul className="flex flex-wrap gap-2" data-testid="speaker-pictures">
          {pictures.map((src, i) => (
            <li key={i} className="text-sm">
              <img src={src} alt={`Picture ${i + 1}`} className="h-20 w-auto border border-[#1A1815]" />
              Picture {i + 1}
              {!new RegExp(`\\[picture ${i + 1}(?::|\\])`, 'i').test(plan.words) && (
                <button type="button" className={`${BTN} block mt-1`} onClick={() => set({ ...plan, words: `${plan.words.trimEnd()}\n${pictureLine(i + 1)}` })}>
                  Put it back
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {busy && (
        <p role="status" className="text-sm">
          {busy}
        </p>
      )}
      {said && (
        <p role="status" className="text-sm font-semibold">
          {said}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={GO} disabled={!hasWords || !!busy} onClick={() => present(plan)}>
          See it as the room will
        </button>
        <button type="button" className={BTN} disabled={!hasWords || !!busy} onClick={() => keep(!!plan.sent)}>
          Keep it
        </button>
        {!plan.sent && (
          <button type="button" className={BTN} disabled={!hasWords || !!busy} onClick={() => keep(true)}>
            Send it to the church
          </button>
        )}
        {plan.sent && (
          <button type="button" className={BTN} disabled={!!busy} onClick={() => keep(false)}>
            Take it back from the church
          </button>
        )}
        {plan.id && (
          <button
            type="button"
            className={BTN}
            disabled={!!busy}
            onClick={confirmThen('Delete this lesson for good?', async () => {
              const r = await io.remove(plan.id);
              if (r.ok) onClose();
              else setSaid(`It was not deleted: ${r.reason}`);
            })}
          >
            Delete it
          </button>
        )}
        <button type="button" className={BTN} onClick={() => onClose()}>
          Close
        </button>
      </div>
      {!signedIn && <p className="text-sm text-[#5A5751]">You can write and try it now. Sign in to keep it or send it.</p>}
      <AuthModal open={login} onClose={() => setLogin(false)} onSignedIn={() => setLogin(false)} mode="signup" />
    </div>
  );
}

export default function SpeakerPlans({ signedIn = false, io = PLANS, read = readPlanFile }) {
  const [came] = useState(() => cameToSpeak());
  const [got, setGot] = useState(null);
  const [plan, setPlanNow] = useState(() => (came ? heldPlan() || NEW : null));
  const [show, setShow] = useState(null);
  const [said, setSaid] = useState('');
  const setPlan = useCallback((p) => {
    setPlanNow(p);
    holdPlan(p);
  }, []);
  const load = useCallback(() => (signedIn ? io.here().then(setGot) : undefined), [signedIn, io]);
  useEffect(() => {
    load();
  }, [load]);
  if (show) {
    return (
      <Suspense fallback={<p role="status">Opening…</p>}>
        <Presenter presentable={planPresentable(show)} startOnScreen onClose={() => setShow(null)} />
      </Suspense>
    );
  }
  // A lesson on the list says how many pictures it has; they are fetched when it is opened.
  const whole = async (p, then) => {
    if (!p.has) return then(p);
    setSaid('Opening its pictures…');
    const r = await io.pictures(p.id);
    setSaid(r.ok ? '' : `Its pictures did not open: ${r.reason}. The words are here.`);
    return then({ ...p, pictures: r.ok ? r.data : [], short: !r.ok });
  };
  const mine = got?.data?.mine || [];
  const sent = got?.data?.sent || [];
  const share = async () => {
    const link = speakerLink();
    const text = `You are speaking at The Love Corner. Open this link, sign in, and put your lesson in. You can see it as the room will, and change it until you stand up.\n${link}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setSaid('Copied. Paste it into a message to the speaker.');
      }
    } catch (e) {
      if (e?.name !== 'AbortError') setSaid(link);
    }
  };
  return (
    <section className="border border-[#1A1815] bg-white p-3 mb-4 text-[#1A1815]" data-testid="speaker-plans">
      <h3 className="text-base font-semibold" style={{ fontFamily: '"Fraunces", serif' }}>
        {came ? 'Welcome. Put your lesson in here' : 'Speaking? Bring your lesson'}
      </h3>
      {got && !got.ok && (
        <p role="alert" className="text-sm">
          Your lessons did not open: {got.reason}
        </p>
      )}
      {plan ? (
        <Write
          plan={plan}
          set={setPlan}
          signedIn={signedIn}
          io={io}
          read={read}
          present={setShow}
          onKept={(p) => {
            setPlanNow({ ...p, day: p.day || '' });
            holdPlan(null);
            doneComing();
            load();
          }}
          onClose={() => {
            setPlan(null);
            load();
          }}
        />
      ) : (
        <div className="space-y-3 mt-2">
          <HowItWorks />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={GO} onClick={() => setPlanNow(heldPlan() || NEW)}>
              {heldPlan()?.words ? 'Go on with my lesson' : 'Write or upload a lesson'}
            </button>
            {got?.data?.runs && (
              <button type="button" className={BTN} onClick={share}>
                Send a speaker the link
              </button>
            )}
          </div>
          {said && (
            <p role="status" className="text-sm break-words">
              {said}
            </p>
          )}
          {mine.length > 0 && (
            <List
              name="Yours"
              list={mine}
              open={(p) => whole(p, (w) => (w.short ? null : setPlanNow({ ...w, day: w.day || '' })))}
              present={(p) => whole(p, setShow)}
            />
          )}
          {sent.length > 0 && <List name="Sent by speakers" list={sent} present={(p) => whole(p, setShow)} />}
        </div>
      )}
    </section>
  );
}

function List({ name, list, open = null, present }) {
  return (
    <div>
      <p className="text-sm font-semibold">
        {name}: {list.length}
      </p>
      <ul>
        {list.map((p) => (
          <li key={p.id} className="py-2 border-t border-[#E8E4DC] flex flex-wrap items-center justify-between gap-2" data-testid="speaker-plan">
            <span className="text-sm break-words">
              <b>{p.title}</b>
              <br />
              {[p.speaker, day(p.day), open && (p.sent ? 'Sent to the church' : 'Only you can see it')].filter(Boolean).join(' · ')}
            </span>
            <span className="flex gap-2">
              {open && (
                <button type="button" className={BTN} onClick={() => open(p)}>
                  Change it
                </button>
              )}
              <button type="button" className={GO} onClick={() => present(p)}>
                Present it
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
