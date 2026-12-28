// One form for all thirteen tools. Figures work out as they are typed; a signed-in person may save them.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { Go, useNav } from './nav.jsx';
import { toolById } from './catalog.js';
import { useSession, Frame } from './Account.jsx';
import { TOOL_DEFS, startValues } from './tooldefs.js';
import { loadAnswers, saveAnswers } from './lms.js';

function ToolForm({ tool, user }) {
  const def = TOOL_DEFS[tool.id];
  const [v, setV] = useState(() => startValues(tool.id));
  const [said, setSaid] = useState(null);
  const uid = user?.id;
  useEffect(() => {
    if (!uid) return undefined;
    let on = true;
    loadAnswers(supabase, user, `tool:${tool.id}`).then((r) => {
      if (on && r.ok && r.answers) setV((was) => ({ ...was, ...r.answers }));
      else if (on && !r.ok) setSaid(r);
    });
    return () => {
      on = false;
    };
  }, [uid, tool.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form
      className="pa-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaid(await saveAnswers(supabase, user, `tool:${tool.id}`, v));
      }}
    >
      {def.fields.map((x) => (
        <label key={x.id} className="pa-field">
          <span>{x.label}</span>
          {x.area ? (
            <textarea rows={5} value={v[x.id]} onChange={(e) => setV({ ...v, [x.id]: e.target.value })} />
          ) : (
            <input inputMode="decimal" value={v[x.id]} onChange={(e) => setV({ ...v, [x.id]: e.target.value })} />
          )}
        </label>
      ))}
      <dl className="pa-card" aria-live="polite">
        {def.run(v).map(([label, value]) => (
          <div key={label}>
            <dt className="pa-muted">{label}</dt>
            <dd className="pa-kpi" style={{ fontSize: '1.3rem', margin: '0 0 .75rem' }}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {user ? (
        <button type="submit" className="pa-btn pa-btn-line focus:outline focus:outline-2">
          Save my figures
        </button>
      ) : (
        <p className="pa-muted">Sign in to save your figures.</p>
      )}
      <p role="status" className={said && !said.ok ? 'pa-said pa-said-no' : 'pa-said'}>
        {said?.message || ''}
      </p>
      <p className="pa-muted">
        Estimates for education only. <Go to="disclaimer">Read the disclaimer</Go>.
      </p>
    </form>
  );
}

export default function Tool() {
  const session = useSession();
  const { id } = useNav();
  const tool = toolById(id);
  if (!tool) return <Frame title="Tools" lead="Choose a tool from the list." />;
  return (
    <Frame title={tool.name} lead={tool.text}>
      <p className="pa-row">
        <Go to="tools">All tools</Go>
      </p>
      <ToolForm key={tool.id} tool={tool} user={session?.user} />
    </Frame>
  );
}
