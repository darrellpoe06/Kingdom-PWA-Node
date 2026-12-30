// =============================================================================
// DocReader — the paper itself, and the record that it was opened (DR-2275)
// =============================================================================
// Each opening is written before anything else counts. The end is reached when
// the last of it has been on the screen: text scrolled to the bottom, every page
// of a PDF drawn and passed, a picture loaded. A PDF is drawn as pages, because
// a phone shows nothing where a computer shows its own PDF reader.
// =============================================================================
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PdfPages } from '../../components/DocumentViewer.jsx';
import { dataUrlText, sha256Hex } from './doc-signing.js';
import { atEnd, openedDocument, readSoFar } from './doc-reading.js';

const serif = { fontFamily: '"Fraunces", Georgia, serif' };
const box = 'border border-[#E8E4DC] p-2 max-h-[70vh] overflow-auto';

function pdfBlob(url) {
  try {
    const bytes = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0));
    return new Blob([bytes], { type: 'application/pdf' });
  } catch {
    return null;
  }
}

/** Has all of it been put on the screen yet? A page still loading is not an end. */
function allDrawn(el, kind) {
  if (kind === 'text') return true;
  if (kind === 'image') return Boolean(el.querySelector('img')?.naturalWidth);
  const pdf = el.querySelector('[data-testid="viewer-pdf"]');
  return Boolean(pdf) && !el.querySelector('[data-testid="viewer-pdf-more"]') && [...pdf.querySelectorAll('canvas')].every((c) => c.style.width === '100%');
}

export function DocReader({ doc, onEnd = null, onRecorded = null }) {
  const url = String(doc?.storage_path || '');
  const text = useMemo(() => dataUrlText(url), [url]);
  const kind = text !== null ? 'text' : /^data:image\//.test(url) ? 'image' : /^data:application\/pdf/.test(url) ? 'pdf' : 'other';
  const blob = useMemo(() => (kind === 'pdf' ? pdfBlob(url) : null), [kind, url]);
  const [state, setState] = useState({ id: null, failed: '' });
  const [again, setAgain] = useState(0);
  const el = useRef(null);
  const since = useRef(0);
  const ended = useRef(false);
  const tell = useRef({ onEnd, onRecorded });
  tell.current = { onEnd, onRecorded };

  useEffect(() => {
    let here = true;
    since.current = Date.now();
    (async () => {
      const r = await openedDocument(doc.id, await sha256Hex(url));
      if (here) setState(r.ok ? { id: r.id, failed: '' } : { id: null, failed: r.reason });
    })();
    return () => {
      here = false;
    };
  }, [doc.id, url, again]);

  const look = useCallback(async () => {
    if (ended.current || !state.id || !el.current || !allDrawn(el.current, kind) || !atEnd(el.current)) return;
    ended.current = true;
    const r = await readSoFar(state.id, { end: true, seconds: (Date.now() - since.current) / 1000 });
    if (r.ok) tell.current.onEnd?.();
    else ended.current = false;
  }, [state.id, kind]);

  useEffect(() => {
    if (!state.id) return undefined;
    look();
    const tick = setInterval(look, 1000);
    return () => {
      clearInterval(tick);
      // How long it stood open, written as it closes.
      readSoFar(state.id, { end: ended.current, seconds: (Date.now() - since.current) / 1000 }).then(() => tell.current.onRecorded?.());
    };
  }, [state.id, look]);

  return (
    <div data-testid="doc-reader">
      <div ref={el} onScroll={look} className={box} tabIndex={0} role="region" aria-label={doc.title}>
        {kind === 'text' && (
          <pre className="text-sm whitespace-pre-wrap text-[#1A1815]" style={serif} data-testid="doc-text">
            {text}
          </pre>
        )}
        {kind === 'image' && <img src={url} alt={doc.title} className="max-w-full" onLoad={look} />}
        {kind === 'pdf' && blob && <PdfPages blob={blob} title={doc.title} />}
        {(kind === 'other' || (kind === 'pdf' && !blob)) && (
          <p className="text-sm text-[#1A1815]" style={serif}>
            This kind of file cannot be shown here, so it cannot be signed here.{' '}
            <a href={url} download={doc.title} className="underline text-[#2F5D50]">
              Save {doc.title}
            </a>
            , or ask for it as a PDF.
          </p>
        )}
      </div>
      {state.failed && (
        <p role="alert" className="text-sm text-[#B85838] mt-2" data-testid="reading-not-recorded">
          We could not record that you opened this.{' '}
          <button type="button" className="underline min-h-[44px] focus:outline focus:outline-2" onClick={() => setAgain((n) => n + 1)}>
            Try again
          </button>
        </p>
      )}
    </div>
  );
}
