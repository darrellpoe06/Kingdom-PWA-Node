// The box that makes a yes a signature, the signer's copy, and our record (DR-2318).
import React, { useState } from 'react';
import { textDataUrl } from './doc-signing.js';
import { loadFormSignatures, signatureLines } from './sign-form.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2';

export function SignYes({ words, checked, onChange, asked = false }) {
  return (
    <div className="mt-4" data-testid="sign-yes">
      <label style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          data-field="sign.yes"
          className={FOCUS}
          style={{ width: '1.5rem', height: '1.5rem', flex: '0 0 auto', marginTop: '0.15rem' }}
        />
        <span>
          <strong>This is your signature.</strong> {words.yes}
        </span>
      </label>
      <p className="pp-panel-note">{words.more}</p>
      {asked && !checked && (
        <p role="alert" className="pp-panel-note" data-testid="sign-needed">
          Check the box above to sign it. Then press Send.
        </p>
      )}
    </div>
  );
}

/** Where one press was always enough, the press is the signature, and it says so first. */
export function PressSigns({ words }) {
  return (
    <div className="mt-4" data-testid="press-signs">
      <p>
        <strong>Your press is your signature.</strong> {words.yes}
      </p>
      <p className="pp-panel-note">{words.more}</p>
    </div>
  );
}

export function KeepCopy({ lines, name }) {
  if (!lines?.length) return null;
  return (
    <p className="pp-panel-note">
      <a className={`underline inline-flex items-center min-h-[44px] ${FOCUS}`} href={textDataUrl(lines)} download={`${name}.txt`} data-testid="keep-copy">
        Save a copy of what you signed
      </a>
    </p>
  );
}

/** Ours: what was signed, word for word, to read, save or hand to a court. */
export function SignedRecord({ subjectId, labels = {}, load = loadFormSignatures }) {
  const [r, setR] = useState(null);
  const [open, setOpen] = useState(false);
  const toggle = async () => {
    setOpen(!open);
    if (!open) setR(await load(subjectId));
  };
  return (
    <div className="mt-2" data-testid="signed-record">
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
        className={`text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815] ${FOCUS}`}
      >
        {open ? 'Hide the signature' : 'See their signature'}
      </button>
      {open && !r && <p className="text-sm text-[#5A5751] mt-1">Reading it…</p>}
      {open && r && !r.ok && <p className="text-sm text-[#8C2F2F] mt-1">It could not be read just now: {r.reason}.</p>}
      {open && r?.ok && r.signatures.length === 0 && (
        <p className="text-sm text-[#1A1815] mt-1">No signature is on record. It was sent before forms were signed here, or one of us filled it in for them.</p>
      )}
      {open &&
        r?.ok &&
        r.signatures.map((s) => {
          const lines = signatureLines(s, labels);
          return (
            <div key={s.id} className="mt-2">
              <pre className="text-sm whitespace-pre-wrap break-words text-[#1A1815] border border-[#E8E4DC] p-2" style={{ fontFamily: 'inherit' }}>
                {lines.join('\n')}
              </pre>
              <a
                className={`underline inline-flex items-center min-h-[44px] text-sm text-[#2F5D50] ${FOCUS}`}
                href={textDataUrl(lines)}
                download={`Signed - ${s.signer_name}.txt`}
              >
                Save this record
              </a>
            </div>
          );
        })}
    </div>
  );
}
