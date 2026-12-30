// =============================================================================
// ApplicationFields — the application's questions, every one on the page
// (DR-2280), and what was left blank, shown before it is sent
// =============================================================================
// Darrell, 2026-12-23: "there's some sort of drop down that makes it confusing,
// so applicants don't fill out all the information... make sure that everybody
// sees all the information and they can at least know what they did or did not
// put in because they actually saw it."
// =============================================================================
import React from 'react';
import { APPLICATION_SECTIONS, FIVE_YEARS, HOMES, NOT_APPLICABLE, homeAsked, isNeeded, monthsCovered, notNeeded } from './intake.js';

const LONG = new Set(['longtext', 'people']);
const filled = (v) => v !== undefined && v !== null && String(v).trim() !== '';
/** Answered by another answer: no pets, no second address, nothing to explain. */
const NOT_ASKED = {
  'pets.howMany': (v) => v['pets.hasPets'] !== 'yes',
  'pets.describe': (v) => v['pets.hasPets'] !== 'yes',
  'rentalHistory.lateDetail': (v) => v['rentalHistory.late'] !== 'yes',
  'rentalHistory.damageDetail': (v) => v['rentalHistory.damage'] !== 'yes',
  'rentalHistory.noiseDetail': (v) => v['rentalHistory.noise'] !== 'yes',
  'background.evictedDetail': (v) => v['background.evicted'] !== 'yes',
  'background.convictedDetail': (v) => v['background.convicted'] !== 'yes',
};
/** Nice to have. Never listed as something they left out. */
const MINOR = new Set([
  'applicant.middleInitial',
  'applicant.homePhone',
  'applicant.workPhone',
  'vehicles.other',
  'income.endDate',
  'income.otherIncomeDescription',
  'income.otherIncomeMonthly',
  'other.heardAbout',
  'other.anythingElse',
  'currentAddress.dateOut',
  'emergency.address',
  'references.address',
  'secondReference.address',
  'thirdReference.address',
  'fourthReference.address',
  'vehicles.makeModel',
  'vehicles.year',
  'vehicles.license',
]);
/** The people we call and what they pay with: the ones that decide it. */
const CALLS = [...HOMES, 'rentalHistory', 'income', 'references', 'secondReference', 'thirdReference', 'fourthReference'];

/** The order a person answers in: who, where now, when; then everything else as the form has it. */
export const IN_ORDER = [
  ...['applicant', 'unit', 'currentAddress'].map((id) => APPLICATION_SECTIONS.find((s) => s.id === id)),
  ...APPLICATION_SECTIONS.filter((s) => !['applicant', 'unit', 'currentAddress'].includes(s.id)),
];

/** Every question shown to them that has no answer: [{ key, label, section, weSpeakTo }]. */
export function leftBlank(values = {}, { skip = [] } = {}) {
  const out = [];
  for (const s of IN_ORDER) {
    if (!homeAsked(values, s.id)) continue;
    for (const f of s.fields) {
      const key = `${s.id}.${f.id}`;
      if (f.collect !== 'app' || filled(values[key]) || MINOR.has(key) || skip.includes(key) || NOT_ASKED[key]?.(values) || notNeeded(values, key)) continue;
      out.push({ key, label: f.label, section: s.title, weSpeakTo: CALLS.includes(s.id) });
    }
  }
  return out;
}

export function ApplicationFields({ values, set, blankNow = () => false, only = null }) {
  return IN_ORDER.map((section) => {
    if (!only && !homeAsked(values, section.id)) return null;
    const fields = section.fields.filter(
      (f) => f.collect === 'app' && (!only || only.includes(`${section.id}.${f.id}`)) && !NOT_ASKED[`${section.id}.${f.id}`]?.(values)
    );
    if (!fields.length) return null;
    return (
      <fieldset key={section.id} className="mb-3">
        <legend>{section.title}</legend>
        {HOMES.indexOf(section.id) > 0 && (
          <p className="pp-panel-note" style={{ marginTop: 0, marginBottom: '.6rem' }}>
            {fiveYears(values, section.id)}
          </p>
        )}
        {section.note && (
          <p className="pp-panel-note" style={{ marginTop: 0, marginBottom: '.6rem' }}>
            {section.note}
          </p>
        )}
        {fields.map((f) => {
          const key = `${section.id}.${f.id}`;
          const need = isNeeded(f, values, key);
          const blank = blankNow(key);
          const said = { value: values[key] || '', onChange: set(key), 'data-field': key, 'aria-invalid': blank || undefined };
          const box = (
            <label>
              {f.label}
              {/* OBVIOUS (DR-2280): the word itself, until it is answered. A star said it to nobody. */}
              {need && !filled(values[key]) && <span className="pp-red font-semibold"> Needed</span>}
              {blank && filled(values[key]) && <span className="pp-red"> check this</span>}
              {f.type === 'yesno' ? (
                <select {...said}>
                  <option value="">Choose</option>
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              ) : f.type === 'choice' && f.options ? (
                <select {...said}>
                  <option value="">Choose</option>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : LONG.has(f.type) ? (
                <textarea {...said} rows={3} />
              ) : (
                <input
                  {...said}
                  type={f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text'}
                  inputMode={f.type === 'money' ? 'decimal' : f.type === 'number' ? 'numeric' : undefined}
                />
              )}
              {f.help && <span className="pp-help">{f.help}</span>}
              {section.noteWhenYes?.field === f.id && values[key] === 'yes' && <span className="pp-help">{section.noteWhenYes.note}</span>}
            </label>
          );
          return (
            <React.Fragment key={key}>
              {box}
              {f.na && values[key] !== NOT_APPLICABLE && (
                <button
                  type="button"
                  className="underline min-h-[44px] mb-3 text-left focus:outline focus:outline-2"
                  onClick={() => set(key)({ target: { value: NOT_APPLICABLE } })}
                  aria-label={`Not applicable: ${f.label}, ${section.title}`}
                >
                  Not applicable
                </button>
              )}
            </React.Fragment>
          );
        })}
      </fieldset>
    );
  });
}

/** Why an earlier home is being asked for, in their own numbers. */
export function fiveYears(values, sec) {
  const n = monthsCovered(values, HOMES[HOMES.indexOf(sec) - 1]);
  const so =
    n >= 12
      ? `${Math.floor(n / 12)} year${n >= 24 ? 's' : ''}${n % 12 ? ` ${n % 12} month${n % 12 === 1 ? '' : 's'}` : ''}`
      : `${n} month${n === 1 ? '' : 's'}`;
  return n && n < FIVE_YEARS
    ? `What you wrote above covers ${so}. We like to talk with your landlords from the last five years, so please add this one.`
    : 'We like to talk with your landlords from the last five years.';
}

/** What they left blank, seen before it goes. They may still send it. */
export function BeforeItGoes({ blanks, goTo, onSend, busy, ring = '' }) {
  const first = blanks.filter((b) => b.weSpeakTo);
  const rest = blanks.filter((b) => !b.weSpeakTo);
  const list = (rows) => (
    <ul>
      {rows.map((b) => (
        <li key={b.key}>
          <button type="button" className={`underline min-h-[44px] text-left focus:outline focus:outline-2 ${ring}`} onClick={() => goTo(b.key)}>
            {b.label} <span className="font-normal">({b.section})</span>
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div role="alert" className="pp-panel-note mt-3" data-testid="before-it-goes">
      <p className="pp-panel-lead">You left {blanks.length === 1 ? 'one question' : `${blanks.length} questions`} blank.</p>
      {first.length > 0 && (
        <>
          <p>We call these people before we can say yes. Without them your application waits. Tap one to fill it in:</p>
          {list(first)}
        </>
      )}
      {rest.length > 0 && (
        <>
          <p>{first.length ? 'Also blank:' : 'Tap one to fill it in:'}</p>
          {list(rest)}
        </>
      )}
      <button type="button" disabled={busy} onClick={onSend} className={`pp-btn mt-3 focus:outline focus:outline-2 ${ring}`} data-testid="send-as-it-is">
        {busy ? 'Sending…' : 'I do not have these. Send it as it is'}
      </button>
    </div>
  );
}
