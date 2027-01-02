// The files this person may download. The database returns only those of products they hold.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { loadDownloads, openDownload } from './lms.js';

export default function Downloads() {
  const [files, setFiles] = useState([]);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const take = async (f) => {
    setBusy(true);
    setSaid('');
    const r = await openDownload(supabase, f);
    setBusy(false);
    if (r.ok) window.location.assign(r.url);
    else setSaid(r.message);
  };
  useEffect(() => {
    let on = true;
    loadDownloads(supabase).then((r) => on && r.ok && setFiles(r.files));
    return () => {
      on = false;
    };
  }, []);
  if (!files.length) return null;
  return (
    <div>
      <h2 style={{ fontSize: '1.25rem' }}>My downloads</h2>
      <ul className="pa-list" style={{ paddingLeft: 0 }}>
        {files.map((f) => (
          <li key={f.id} style={{ listStyle: 'none' }}>
            <button type="button" className="pa-btn pa-btn-line focus:outline focus:outline-2" disabled={busy} onClick={() => take(f)}>
              Download {f.label}
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="pa-said pa-said-no">
        {said}
      </p>
      <p className="pa-muted">A file you have downloaded is not refunded unless it is faulty.</p>
      <p className="pa-muted">If a download does not start inside Facebook or Instagram, open this page in your phone’s browser.</p>
    </div>
  );
}
