// =============================================================================
// ApplicationPapers — pay stubs and letters with an application (DR-2281)
// =============================================================================
// Darrell, 2026-12-23: "also a place to upload paystubs... etc!!!"
//   PickPapers    in the form, before it is sent, and again on the applicant's page
//   PapersSent    what the landlord opens, inside the application
// =============================================================================
import React, { useCallback, useEffect, useState } from 'react';
import { PdfPages } from '../../components/DocumentViewer.jsx';
import { MOST_PAPERS, PAPER_KINDS, loadPapers, myPapers, openPaper, readyPaper, sendPapers } from './application-papers.js';

const label = (id) => PAPER_KINDS.find((k) => k.id === id)?.label || 'Paper';

/** Choose papers. `papers` waits in the caller until there is an application to send them to. */
export function PickPapers({ papers, setPapers, held = 0 }) {
  const [kind, setKind] = useState('paystub');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const room = MOST_PAPERS - held - papers.length;
  const pick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    const made = [];
    const why = files.length > room ? [`Only ${MOST_PAPERS} papers fit. The first ${Math.max(room, 0)} were added.`] : [];
    for (const f of files.slice(0, Math.max(room, 0))) {
      const r = await readyPaper(f, kind);
      if (r.ok) made.push(r.paper);
      else why.push(r.why);
    }
    setPapers((p) => [...p, ...made]);
    setSaid(why.join(' '));
    setBusy(false);
  };
  return (
    <fieldset className="mb-3" data-testid="pick-papers">
      <legend>Pay stubs and papers</legend>
      <p className="pp-panel-note" style={{ marginTop: 0, marginBottom: '.6rem' }}>
        Add your last two pay stubs, or a benefit or voucher letter. Cover your Social Security and bank account numbers first. Do not send your license or ID
        here: you will show it in person.
      </p>
      <label>
        What is it?
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="What is it?">
          {PAPER_KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Take a picture, or choose a file
        <input
          type="file"
          multiple
          accept="image/*,application/pdf"
          onChange={pick}
          disabled={busy || room <= 0}
          aria-label="Take a picture, or choose a file"
        />
      </label>
      {busy && (
        <p className="pp-panel-note" role="status">
          Getting it ready…
        </p>
      )}
      {said && (
        <p className="pp-panel-note" role="alert">
          {said}
        </p>
      )}
      <ul>
        {papers.map((p, i) => (
          <li key={`${p.title}${i}`} className="pp-panel-note">
            {label(p.kind)}: {p.title}{' '}
            <button
              type="button"
              className="underline min-h-[44px] px-2 focus:outline focus:outline-2"
              onClick={() => setPapers((all) => all.filter((_, n) => n !== i))}
            >
              Take it off
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

/** After it is sent: what went, what did not, and room to add more. */
// ONE ROAD, MADE ONCE (DR-2410). Written inside the line below it was a new one at every draw, so the page read the
// papers, drew, and read them again without end, on the phone of everyone who had just applied.
const ROAD = { myPapers, sendPapers };
const NONE = [];
export function MyPapers({ applicationId, waiting = NONE, io = ROAD }) {
  const [have, setHave] = useState(null);
  const [papers, setPapers] = useState(waiting);
  const [said, setSaid] = useState(waiting.length ? 'Some papers did not send. Press Send these papers to try again.' : '');
  const [busy, setBusy] = useState(false);
  const read = useCallback(() => io.myPapers(applicationId).then((r) => r.ok && setHave(r.papers)), [applicationId, io]);
  useEffect(() => {
    read();
  }, [read]);
  const send = async () => {
    setBusy(true);
    const r = await io.sendPapers(applicationId, papers);
    setPapers(r.left);
    setSaid(r.left.length ? `${r.sent} sent. ${r.left.length} did not go through. Try again.` : 'We have them. Thank you.');
    setBusy(false);
    read();
  };
  return (
    <div className="pp-form mt-3" data-testid="my-papers">
      {have?.length > 0 && <p className="pp-panel-note">Papers we have: {have.map((p) => p.title).join(', ')}.</p>}
      <PickPapers papers={papers} setPapers={setPapers} held={have?.length || 0} />
      {said && (
        <p className="pp-panel-note" role="status">
          {said}
        </p>
      )}
      {papers.length > 0 && (
        <button type="button" className="pp-btn focus:outline focus:outline-2 focus:outline-offset-2" disabled={busy} onClick={send}>
          {busy ? 'Sending…' : 'Send these papers'}
        </button>
      )}
    </div>
  );
}

const pdfBlob = (url) => new Blob([Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0))], { type: 'application/pdf' });

const OURS = { loadPapers, openPaper }; // made once, or the page reads them again at every draw (DR-2410)
/** Inside an application, for whoever reviews it. */
export function PapersSent({ applicationId, io = OURS }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [said, setSaid] = useState('');
  useEffect(() => {
    let here = true;
    io.loadPapers(applicationId).then((r) => here && setList(r.ok ? r.papers : 'failed'));
    return () => {
      here = false;
    };
  }, [applicationId, io]);
  const show = async (p) => {
    if (open?.id === p.id) {
      setOpen(null);
      return;
    }
    setSaid('');
    const r = await io.openPaper(p.id);
    if (r.ok) setOpen(r.doc);
    else setSaid('That paper could not be opened. Try again.');
  };
  if (list === null) return null;
  return (
    <section className="mt-3 border-t border-[#E8E4DC] pt-3 text-sm text-[#1A1815]" data-testid="papers-sent">
      <h4 className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]">Pay stubs and papers</h4>
      {list === 'failed' && (
        <p role="alert" className="text-[#8C2F2F]">
          The papers could not be read. That is not the same as none being sent.
        </p>
      )}
      {Array.isArray(list) && list.length === 0 && <p>None sent yet.</p>}
      {Array.isArray(list) &&
        list.map((p) => (
          <div key={p.id} className="border-t border-[#E8E4DC] py-1">
            <button
              type="button"
              className="underline min-h-[44px] text-left focus:outline focus:outline-2"
              aria-expanded={open?.id === p.id}
              onClick={() => show(p)}
            >
              {label(p.kind)}: {p.title}, {new Date(p.sent_at).toLocaleDateString()}
            </button>
            {open?.id === p.id &&
              (p.mime_type === 'application/pdf' ? (
                <PdfPages blob={pdfBlob(open.storage_path)} title={p.title} />
              ) : (
                <img src={open.storage_path} alt={p.title} className="max-w-full border border-[#E8E4DC]" />
              ))}
          </div>
        ))}
      {said && (
        <p role="alert" className="text-[#8C2F2F]">
          {said}
        </p>
      )}
    </section>
  );
}
