// The lessons anyone with a free account may read.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { Go } from './nav.jsx';
import { courseById } from './catalog.js';
import { useSession } from './Account.jsx';
import { loadFreeLessons } from './lms.js';

export default function FreeLessons() {
  const session = useSession();
  const [r, setR] = useState(null);
  const uid = session?.user?.id;
  useEffect(() => {
    if (!uid) return undefined;
    let on = true;
    loadFreeLessons(supabase).then((x) => on && setR(x));
    return () => {
      on = false;
    };
  }, [uid]);
  if (session === undefined) return <p role="status">One moment…</p>;
  if (!session)
    return (
      <p className="pa-row">
        <Go to="login" className="pa-btn pa-btn-red">
          Sign in
        </Go>
        <Go to="register" className="pa-btn pa-btn-line">
          Create a free account
        </Go>
      </p>
    );
  if (!r) return <p role="status">Loading free lessons…</p>;
  if (!r.ok) return <p className="pa-said pa-said-no">{r.message}</p>;
  if (!r.data?.length) return <p className="pa-muted">No free lesson has been chosen yet.</p>;
  return (
    <ul className="pa-list">
      {r.data.map((l) => (
        <li key={l.id}>
          <Go to="lesson" id={l.id}>
            {l.title}
          </Go>{' '}
          <span className="pa-muted">
            ({courseById(l.course_id)?.title}, chapter {l.chapter})
          </span>
        </li>
      ))}
    </ul>
  );
}
