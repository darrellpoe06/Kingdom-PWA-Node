// The preview door. Until the design is approved only the two stewards see the
// Academy. It READS the existing sign-in and allow-list and changes neither.
// This is a view gate on a static app: it keeps visitors out of the pages, it
// does not keep the page code secret. The Academy holds no private record.
import React, { useEffect, useState } from 'react';
import supabase, { resolveInitialSession, readPersistedSession } from '../../lib/supabase.js';
import { isAdminEmail } from '../../lib/admin-allowlist.js';
import AcademyApp from './AcademyApp.jsx';
import { ACADEMY_CSS } from './theme.js';
import { LAUNCHED } from './launch.js';
import { Wordmark } from './art.jsx';

export const mayPreview = (session, launched = LAUNCHED) => launched || isAdminEmail(session?.user?.email);

export function HoldingPage({ checking, signedIn }) {
  return (
    <div className="pa" style={{ display: 'grid', placeItems: 'center', padding: '2rem' }}>
      <style>{ACADEMY_CSS}</style>
      <main className="pa-center" style={{ maxWidth: '34rem' }}>
        <div className="pa-logo" style={{ justifyContent: 'center' }}>
          <Wordmark />
        </div>
        <div className="pa-rule" />
        {checking ? (
          <p role="status">One moment…</p>
        ) : (
          <>
            <h1 className="pa-h2">The Academy is not open yet</h1>
            <p className="pa-lead" style={{ margin: '1rem auto 2rem' }}>
              {signedIn ? 'This sign-in does not have access to the private preview.' : 'It is in private preview.'}
            </p>
            <div className="pa-row">
              <a className="pa-btn pa-btn-red" href="/properties/">
                Return to Poe Properties
              </a>
              {!signedIn && (
                <a className="pa-btn pa-btn-line" href="/academy/?login=1">
                  Preview sign-in
                </a>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function AcademyGate() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    let on = true;
    const set = (s) => {
      if (on) setSession(s || null);
    };
    resolveInitialSession(set, { getSession: () => supabase.auth.getSession(), readStored: () => readPersistedSession() });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => set(s));
    return () => {
      on = false;
      data?.subscription?.unsubscribe();
    };
  }, []);
  const holding = <HoldingPage checking={session === undefined} signedIn={Boolean(session)} />;
  return <AcademyApp preview={mayPreview(session)} holding={holding} />;
}
