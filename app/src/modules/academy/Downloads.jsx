// The files this person may download. The database returns only those of products they hold.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { loadDownloads } from './lms.js';

export default function Downloads() {
  const [files, setFiles] = useState([]);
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
            <a className="pa-btn pa-btn-line" href={f.url} rel="noopener noreferrer">
              Download {f.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="pa-muted">Links last one hour. Reload this page for new ones.</p>
    </div>
  );
}
