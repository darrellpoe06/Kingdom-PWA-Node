// One press, and this phone is told when there is news. No account (DR-2319; a question before applying, DR-2582).
import React, { useState } from 'react';
import { phoneCanBeTold } from './application-news.js';

const APPLICATION = Object.freeze({
  button: 'Tell this phone when it changes',
  done: 'This phone will be told when your application moves or we write to you.',
  iphone: 'Keep this link: the page changes by itself the moment we do, and we will call or text you.',
  off: 'we will call or text you.',
  also: ' We will also call or text you.',
});
const DOOR = Object.freeze({ note: 'pp-panel-note', button: 'pp-btn' });
export const QUESTION = Object.freeze({
  button: 'Tell this phone when you answer',
  done: 'This phone will be told when we answer.',
  iphone: 'Come back here any time: our answer shows on this page.',
  off: 'our answer still shows here.',
  also: '',
});

/** Told the moment it moves, on this phone, with no account (DR-2319). */
export default function TellMe({ id, io, can = phoneCanBeTold(), about = APPLICATION, look = DOOR }) {
  const [at, setAt] = useState('');
  if (can === 'no') return null;
  if (can === 'home-screen')
    return (
      <p className={look.note} data-testid="tell-home-screen">
        An iPhone does not let a page like this one ring it. {about.iphone}
      </p>
    );
  if (at === 'on')
    return (
      <p role="status" className={look.note} data-testid="tell-on">
        Done. {about.done} It will not say what until you open it.
      </p>
    );
  return (
    <div className="mt-3">
      <button
        type="button"
        className={`${look.button} focus:outline focus:outline-2 focus:outline-offset-2`}
        disabled={at === 'busy'}
        data-testid="tell-me"
        onClick={async () => {
          setAt('busy');
          const r = await io.tellThisPhone(id);
          setAt(r.ok ? 'on' : r.reason === 'not-allowed' ? 'no' : 'failed');
        }}
      >
        {at === 'busy' ? 'One moment…' : about.button}
      </button>
      {at === 'no' && (
        <p role="alert" className={look.note}>
          This phone has alerts turned off for this site. That is all right: {about.off}
        </p>
      )}
      {at === 'failed' && (
        <p role="alert" className={look.note}>
          That did not work just now. You can press it again.{about.also}
        </p>
      )}
    </div>
  );
}
