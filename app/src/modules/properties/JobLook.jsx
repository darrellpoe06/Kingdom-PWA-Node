// =============================================================================
// JobLook — the job, seen before anyone goes (DR-2293)
// =============================================================================
// What a 1099 worker's link opens: what is wrong, where, the pictures and the
// video, what was done there before, and three questions back. No login. The
// tenant's name and number, the rent and the messages are never sent here (0367).
// =============================================================================
import React, { useEffect, useState } from 'react';
import { FactsList } from './JobFacts.jsx';
import { KeepCopy, SignYes } from './SignYes.jsx';
import { myCopyLines, signingWords, storedWords } from './sign-form.js';
import { answerJobLook, answerLine, jobLookMedia, openJobLook } from './job-crew.js';

const CLOUD = Object.freeze({ openJobLook, jobLookMedia, answerJobLook });
const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#2F5D50]';
const URGENT = { urgent: 'Urgent: same day', high: 'Within three days', normal: 'This week', low: 'When convenient' };
const day = (v) => new Date(v).toLocaleDateString('en-US', { dateStyle: 'medium' });

/** One picture or video, brought in when the page has room for it. */
export function Seen({ item, load }) {
  const [src, setSrc] = useState(item.image_data || null);
  const [bad, setBad] = useState(false);
  const bring = async () => {
    const r = await load(item.id);
    if (r?.ok && r.data) setSrc(r.data);
    else setBad(true);
  };
  useEffect(() => {
    if (item.picture && !src) bring();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);
  if (bad) return <p role="alert">This one could not be loaded. Open the link again.</p>;
  if (!src)
    return item.picture ? (
      <p>Loading the picture…</p>
    ) : (
      <button type="button" className={`pp-btn ${FOCUS}`} onClick={bring}>
        Play the video
      </button>
    );
  return item.picture || item.image_data ? (
    <img src={src} alt={item.note || 'What the job looks like'} style={{ width: '100%', height: 'auto' }} />
  ) : (
    <video src={src} controls playsInline style={{ width: '100%' }} />
  );
}

export default function JobLook({ token, io = CLOUD }) {
  const [state, setState] = useState({ kind: 'loading' });
  const [a, setA] = useState({ can: true, price: '', when: '', note: '' });
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [yes, setYes] = useState(false);
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    let on = true;
    io.openJobLook(token).then((r) => {
      if (!on) return;
      setState(!r.ok ? { kind: 'failed' } : r.data ? { kind: 'open', page: r.data } : { kind: 'closed' });
      if (r.ok && r.data?.answer) setA((p) => ({ ...p, ...r.data.answer }));
    });
    return () => {
      on = false;
    };
  }, [token, io]);
  const wrap = (body) => (
    <div className="pp-step">
      <div className="pp-panel pp-form" data-testid="job-look">
        <span className="pp-kicker">Poe Properties</span>
        {body}
      </div>
    </div>
  );
  if (state.kind === 'loading') return wrap(<p className="pp-panel-note">Opening the job…</p>);
  if (state.kind === 'failed') return wrap(<p role="alert">The job could not be opened just now. Check your signal and open the link again.</p>);
  if (state.kind === 'closed') return wrap(<p>This job is closed, or the link was turned off. Call us if you think that is a mistake.</p>);
  const { job, place, pictures, history, part, facts } = state.page;
  const where = [place.address, place.unit, place.city, place.state, place.zip].filter(Boolean).join(', ');
  const words = signingWords('this answer about the job');
  const send = async () => {
    setAsked(true);
    if (a.can !== false && !yes) return;
    setBusy(true);
    const r = await io.answerJobLook(token, a, undefined, a.can === false ? '' : storedWords(words));
    setBusy(false);
    setSaid(
      r.ok && r.data ? `Sent: ${answerLine(a)}. You can change it here any time.` : 'That did not send. Everything you typed is still here. Press Send again.'
    );
  };
  return wrap(
    <>
      <h2 className="pp-panel-title">{job.title}</h2>
      <p className="pp-panel-lead">
        {URGENT[job.priority] || ''}
        {job.area ? ` · ${job.area}` : ''} · reported {day(job.created_at)}
      </p>
      <p>
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}`} target="_blank" rel="noreferrer" className={FOCUS}>
          {where}
        </a>
      </p>
      {job.detail && <p style={{ whiteSpace: 'pre-wrap' }}>{job.detail}</p>}
      {pictures && (
        <section>
          <h3 className="pp-panel-title" style={{ fontSize: '1.15rem', marginTop: '1.25rem' }}>
            What it looks like
          </h3>
          {pictures.length === 0 && <p className="pp-panel-note">No pictures yet. Ask us for one if it would help you decide.</p>}
          {pictures.map((p) => (
            <figure key={p.id} style={{ margin: '0 0 1rem' }}>
              <Seen item={p} load={(id) => io.jobLookMedia(token, id)} />
              <figcaption className="pp-panel-note">
                {p.note ? `${p.note}. ` : ''}
                {day(p.at)}
              </figcaption>
            </figure>
          ))}
        </section>
      )}
      {facts && (
        <section>
          <h3 className="pp-panel-title" style={{ fontSize: '1.15rem', marginTop: '1.25rem' }}>
            Good to know before you go
          </h3>
          <FactsList facts={facts} looking={part === 'looking'} />
        </section>
      )}
      {history && (
        <section>
          <h3 className="pp-panel-title" style={{ fontSize: '1.15rem', marginTop: '1.25rem' }}>
            What was done here before
          </h3>
          {history.length === 0 && <p className="pp-panel-note">Nothing on record before this.</p>}
          <ul>
            {history.map((h) => (
              <li key={`${h.at}${h.title}`}>
                {day(h.at)}: {h.title}. {h.did || (h.status === 'resolved' ? 'Closed.' : 'Still open.')}
              </li>
            ))}
          </ul>
        </section>
      )}
      <fieldset className="mt-4">
        <legend>{part === 'looking' ? 'Can you do it?' : 'Before you go'}</legend>
        <label>
          Your answer
          <select value={a.can === false ? 'no' : 'yes'} onChange={(e) => setA({ ...a, can: e.target.value === 'yes' })}>
            <option value="yes">Yes, I can do it</option>
            <option value="no">No, this is not one for me</option>
          </select>
        </label>
        {a.can !== false && (
          <>
            <label>
              How much, about?
              <input value={a.price} maxLength={80} onChange={(e) => setA({ ...a, price: e.target.value })} />
            </label>
            <label>
              When can you be there?
              <input value={a.when} maxLength={120} onChange={(e) => setA({ ...a, when: e.target.value })} />
            </label>
          </>
        )}
        <label>
          What you see and what you have checked. Say what you are not sure of yet
          <textarea rows={3} value={a.note} maxLength={1000} onChange={(e) => setA({ ...a, note: e.target.value })} />
        </label>
      </fieldset>
      <p className="pp-panel-note">Please tell us, not the tenant, what it might be. We find out what is true, make the plan, and tell the tenant ourselves.</p>
      {a.can !== false && <SignYes words={words} checked={yes} onChange={setYes} asked={asked} />}
      <button type="button" className={`pp-btn mt-3 ${FOCUS}`} disabled={busy} onClick={send}>
        {busy ? 'Sending…' : 'Send'}
      </button>
      {said.startsWith('Sent') && a.can !== false && (
        <KeepCopy lines={myCopyLines({ what: `answer about ${job.title}`, name: 'me', words: storedWords(words), answers: { price: a.price, when: a.when, note: a.note } })} name="My answer about the job" />
      )}
      {said && (
        <p role="status" className="pp-panel-note">
          {said}
        </p>
      )}
    </>
  );
}
