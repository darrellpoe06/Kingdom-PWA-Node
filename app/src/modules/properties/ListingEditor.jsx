// Change what a listing says, and where it says it (DR-2307).
//
// Darrell, 2026-12-24: "editing everything within the app shouldn't be something
// we have to go through AI to do... almost like a website back end... with or
// without AI." The family, or a manager they invited, on the homes they were
// given. The card below the lines is the real one, drawn as a visitor gets it.
import React, { useEffect, useMemo, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import { arrangeLines, linesToSave, watchWords } from './listing-lines.js';
import { loadListing, saveListing } from './listing-cloud.js';
import { loadPublicVacancies } from './cloud.js';
import { vacancyUnit } from './vacancy-unit.js';
import { VacancyCard } from './Storefront.jsx';

const LABEL = 'block text-[0.75rem] text-[#5A5751]';
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const UTIL = { yes: true, no: false, unsaid: null };
const utilWord = (v) => (v === true ? 'yes' : v === false ? 'no' : 'unsaid');

const ROAD = { load: loadListing, save: saveListing, rows: loadPublicVacancies }; // made once (DR-2410)
export default function ListingEditor({ rental, onSaved, onClose, ops = ROAD }) {
  const [start, setStart] = useState(null); // the listing as it was read
  const [row, setRow] = useState(null); // its public row, when advertised
  const [f, setF] = useState(null);
  const [lines, setLines] = useState([]);
  const [state, setState] = useState('reading');
  const [said, setSaid] = useState('');

  const unitOf = (form, saved, publicRow) =>
    vacancyUnit({
      id: rental.id,
      unit: rental.unit,
      city: rental.city,
      state: rental.state,
      offering: rental.offering,
      weekly_rate: rental.weekly_rate,
      biweekly_rate: rental.biweekly_rate,
      nightly_rate: rental.nightly_rate,
      nearby: rental.nearby,
      address_shown: rental.address_visibility !== 'after-application',
      street: rental.address_visibility !== 'after-application' ? rental.address : '',
      ...(publicRow || {}),
      label: form.name,
      rent: form.rent,
      listed_note: undefined,
      note: form.note,
      building_note: form.building,
      utilities_included: UTIL[form.utilities],
      listing_lines: saved,
    });

  useEffect(() => {
    let on = true;
    Promise.all([ops.load(rental.id), ops.rows().catch(() => null)]).then(([r, v]) => {
      if (!on) return;
      if (!r.ok) {
        setState('stopped');
        setSaid(r.reason);
        return;
      }
      const l = r.listing;
      const form = {
        name: l.display_name || '',
        rent: l.monthly_rent ?? '',
        note: l.listed_note || '',
        building: l.building_note || '',
        utilities: utilWord(l.utilities_included),
      };
      const publicRow = (v?.vacancies || []).find((x) => x.id === rental.id) || null;
      setStart({ form, lines: l.listing_lines || null });
      setRow(publicRow);
      setF(form);
      setLines(arrangeLines(unitOf(form, null, publicRow), l.listing_lines));
      setState('ready');
    });
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once for this home
  }, [rental.id]);

  const bare = useMemo(() => (f ? unitOf(f, null, row) : null), [f, row]); // eslint-disable-line react-hooks/exhaustive-deps
  const toSave = useMemo(() => (bare ? linesToSave(lines, bare) : null), [lines, bare]);
  const preview = useMemo(() => (f ? { ...unitOf(f, null, row), lines: toSave } : null), [f, row, toSave]); // eslint-disable-line react-hooks/exhaustive-deps

  if (state === 'reading') return <p className="text-sm text-[#5A5751] p-2">Opening the listing&hellip;</p>;
  if (state === 'stopped')
    return (
      <p className="text-sm text-[#8C2F2F] p-2" role="alert">
        The listing did not open: {said}.
      </p>
    );

  // A changed fact redraws its own usual line and leaves the rest where it is.
  const change = (key, value) => {
    const next = { ...f, [key]: value };
    setF(next);
    setSaid('');
    setLines((cur) =>
      arrangeLines(
        unitOf(next, null, row),
        cur.map((l) => ({
          id: l.id,
          hide: l.hide,
          text: (l.own || l.changed) && !(key === 'utilities' && l.id === 'utilities') ? l.text : undefined,
        }))
      )
    );
  };
  const edit = (id, part) => {
    setSaid('');
    setLines((cur) => cur.map((l) => (l.id === id ? { ...l, ...part } : l)));
  };
  const shift = (i, by) => {
    setSaid('');
    setLines((cur) => {
      const n = [...cur];
      const [l] = n.splice(i, 1);
      n.splice(i + by, 0, l);
      return n;
    });
  };
  const usual = () => {
    setSaid('');
    setLines(arrangeLines(bare, null));
  };
  const addLine = () => {
    const n = 1 + Math.max(0, ...lines.filter((l) => l.own).map((l) => Number(l.id.slice(4)) || 0));
    setLines((cur) => [...cur, { id: `own-${n}`, label: 'Your own line', text: '', how: 'words', own: true, hide: false }]);
  };

  const patch = {};
  if (f.name.trim() !== start.form.name) patch.display_name = f.name.trim();
  if (String(f.rent) !== String(start.form.rent)) patch.monthly_rent = Number(String(f.rent).replace(/[$,\s]/g, ''));
  if (f.note !== start.form.note) patch.listed_note = f.note;
  if (f.building !== start.form.building) patch.building_note = f.building;
  if (f.utilities !== start.form.utilities) patch.utilities_included = UTIL[f.utilities];
  if (!same(toSave, start.lines)) patch.listing_lines = toSave;
  const dirty = Object.keys(patch).length > 0;
  const watch = [...new Set([f.name, f.note, f.building, ...lines.filter((l) => l.own || l.changed).map((l) => l.text)].flatMap(watchWords))];
  const badRent = 'monthly_rent' in patch && !(patch.monthly_rent > 0);

  const save = async () => {
    setState('saving');
    setSaid('');
    const r = await ops.save(rental.id, patch);
    setState('ready');
    if (!r.ok) {
      setSaid(`Not saved: ${r.reason}.`);
      return;
    }
    setStart({ form: { ...f, name: f.name.trim() }, lines: toSave });
    setSaid(row ? 'Saved. Visitors see it now.' : 'Saved. Visitors see it when this home is advertised.');
    onSaved?.(patch);
  };

  return (
    <div className="border-2 border-[#2F5D50] bg-white p-3 mt-2" data-testid="listing-editor">
      <p className="text-[0.8125rem] text-[#1A1815] mb-2">
        Change the words, move a line up or down, or leave it off. The card at the bottom is what people see.
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className={LABEL}>
          Name on the listing
          <input className={FIELD} value={f.name} maxLength={120} data-testid="listing-name" onChange={(e) => change('name', e.target.value)} />
        </label>
        <label className={LABEL}>
          Rent a month
          <input className={FIELD} inputMode="decimal" value={f.rent} data-testid="listing-rent" onChange={(e) => change('rent', e.target.value)} />
        </label>
        <label className={LABEL}>
          Utilities
          <select className={FIELD} value={f.utilities} data-testid="listing-utilities" onChange={(e) => change('utilities', e.target.value)}>
            <option value="no">Tenant pays their own</option>
            <option value="yes">All paid by us</option>
            <option value="unsaid">Say nothing</option>
          </select>
        </label>
      </div>
      <ol className="mt-3 grid gap-2">
        {lines.map((l, i) => (
          <li key={l.id} className={`border border-[#E8E4DC] p-2 ${l.hide ? 'border-dashed' : ''}`} data-testid={`listing-line-${l.id}`}>
            <div className="flex flex-wrap items-center gap-1">
              <span className="flex-1 min-w-[8rem] text-[0.8125rem] text-[#1A1815]">
                <strong>{l.label}</strong>
                {l.hide ? ' (left off)' : ''}
              </span>
              <button type="button" className={PLAIN} disabled={i === 0} aria-label={`Move ${l.label} up`} onClick={() => shift(i, -1)}>
                Up
              </button>
              <button type="button" className={PLAIN} disabled={i === lines.length - 1} aria-label={`Move ${l.label} down`} onClick={() => shift(i, 1)}>
                Down
              </button>
              {l.own ? (
                <button type="button" className={PLAIN} onClick={() => setLines((cur) => cur.filter((x) => x.id !== l.id))}>
                  Take out
                </button>
              ) : (
                !l.keep && (
                  <button type="button" className={PLAIN} aria-pressed={!l.hide} onClick={() => edit(l.id, { hide: !l.hide })}>
                    {l.hide ? 'Put it back' : 'Leave it off'}
                  </button>
                )
              )}
            </div>
            {l.how === 'words' && (
              <textarea
                className={`${FIELD} mt-1`}
                rows={2}
                maxLength={600}
                value={l.text}
                aria-label={l.label}
                placeholder="Type what you want it to say"
                data-testid={`listing-words-${l.id}`}
                onChange={(e) => edit(l.id, { text: e.target.value, changed: !l.own })}
              />
            )}
            {l.how === 'note' && (
              <textarea
                className={`${FIELD} mt-1`}
                rows={3}
                maxLength={1500}
                value={f.note}
                aria-label={l.label}
                placeholder="What makes this home a good one"
                data-testid="listing-words-note"
                onChange={(e) => change('note', e.target.value)}
              />
            )}
            {l.how === 'building' && (
              <input
                className={`${FIELD} mt-1`}
                maxLength={300}
                value={f.building}
                aria-label={l.label}
                placeholder="Laundry, parking, storage"
                data-testid="listing-words-building"
                onChange={(e) => change('building', e.target.value)}
              />
            )}
            {l.how === 'fact' && (l.text || l.from) && (
              <p className="text-[0.75rem] text-[#5A5751] mt-1">
                {l.text}
                {l.text && l.from ? ' · ' : ''}
                {l.from}
              </p>
            )}
            {l.keep && <p className="text-[0.75rem] text-[#5A5751] mt-1">{l.keep} Change the words if you like; it stays on the card.</p>}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2 mt-2">
        <button type="button" className={PLAIN} data-testid="listing-add-line" onClick={addLine}>
          Add a line of your own
        </button>
        <button type="button" className={PLAIN} data-testid="listing-usual" onClick={usual}>
          Back to the usual words and order
        </button>
      </div>
      {watch.map((w) => (
        <p key={w} className="text-[0.8125rem] text-[#8C2F2F] mt-2 border-l-2 border-[#8C2F2F] pl-2" role="status" data-testid="listing-watch">
          {w}
        </p>
      ))}
      {badRent && <p className="text-[0.8125rem] text-[#8C2F2F] mt-2">The rent is a number, like 950.</p>}
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <button type="button" className={MAIN} disabled={!dirty || badRent || !f.name.trim() || state === 'saving'} data-testid="listing-save" onClick={save}>
          {state === 'saving' ? 'Saving…' : 'Save the listing'}
        </button>
        <button type="button" className={PLAIN} onClick={onClose}>
          {dirty ? 'Close without saving' : 'Close'}
        </button>
        {said && (
          <span className="text-[0.8125rem] text-[#1A1815]" role="status" data-testid="listing-said">
            {said}
          </span>
        )}
      </div>
      <h4 className="text-[0.75rem] text-[#5A5751] mt-4 mb-1">What people see{dirty ? ' once you save' : ''}</h4>
      <ul className="list-none max-w-md" data-testid="listing-preview">
        <VacancyCard unit={preview} />
      </ul>
    </div>
  );
}
