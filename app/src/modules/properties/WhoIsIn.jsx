// Who is in the app and who is not, home by home, and the people who wrote to say a home is theirs (DR-2497).
//
// Darrell, 2026-12-28: "What is the metadata show that happened or occurred between the two? We should have some sort of record that
// explain that in detail so we can understand it. So in a way, when the failure happens, we know."
import React, { useCallback, useEffect, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import { smsHref } from '../../lib/dispatch.js';
import { formatPhone } from '../../lib/member-contact.js';
import { POE_PROPERTIES } from './config.js';
import { inviteToProperties } from './cloud.js';
import { CONNECT, sayStep, whatIsNext } from './connect-cloud.js';
import { Words, when } from './MyHomeAsk.jsx';
import WhoTheyAre, { NotConnected } from '../../components/WhoTheyAre.jsx';
import { loadWhoIsWho } from '../../lib/who-is-who.js';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const RING = 'focus:outline focus:outline-2';
const io0 = { ...CONNECT, invite: inviteToProperties, who: loadWhoIsWho };
const Said = ({ children }) =>
  children ? (
    <p role="status" className="text-sm text-[#1A1815] mt-2">
      {children}
    </p>
  ) : null;

/** What happened at one home, the latest first. */
export function HomeStory({ home, io = io0 }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let on = true;
    io.story(home).then((r) => on && setGot(r));
    return () => {
      on = false;
    };
  }, [home, io]);
  if (!got) return <p className={SMALL}>Reading&hellip;</p>;
  if (!got.ok) return <p className="text-sm text-[#8C2F2F]">This could not be read: {got.reason}.</p>;
  const next = whatIsNext(got.data);
  return (
    <div data-testid="home-story">
      {next && <p className="text-sm text-[#1A1815] border-l-2 border-[#B8860B] pl-2 my-2">{next}</p>}
      <ol>
        {got.data.steps.map((s, i) => {
          const { title, why, ok } = sayStep(s);
          return (
            <li key={`${s.at}-${i}`} className="border-t border-[#E8E4DC] py-2">
              <p className="text-[0.75rem] text-[#5A5751]">{when(s.at)}</p>
              <p className={`text-sm ${ok ? 'text-[#1A1815]' : 'text-[#8C2F2F] font-semibold'}`}>{title}</p>
              {why && <p className={SMALL}>{why}</p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Somebody signed in and says a home is theirs. Shown on every page until it is answered. */
export function PeopleWhoWrote({ instanceId, owner = false, onChanged = () => {}, io = io0 }) {
  const [people, setPeople] = useState([]);
  const [homes, setHomes] = useState([]);
  const [at, setAt] = useState({}); // ask id -> { home, as, body }
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const load = useCallback(async () => {
    const r = await io.whoWrote(instanceId);
    const list = r.ok ? r.data || [] : [];
    setPeople(list);
    if (list.length) io.whoIsIn(instanceId).then((h) => h.ok && setHomes(h.data || []));
  }, [instanceId, io]);
  useEffect(() => {
    if (instanceId) load();
  }, [instanceId, load]);
  if (!people.length) return said ? <Said>{said}</Said> : null;
  const go = async (p, words, run) => {
    setBusy(p.id);
    const r = await run();
    setBusy('');
    setSaid(r.ok ? words : `Not done: ${r.reason}. Nothing changed.`);
    if (r.ok) {
      setAt((x) => ({ ...x, [p.id]: { ...x[p.id], body: '' } }));
      load();
      onChanged();
    }
  };
  return (
    <section className={`${CARD} border-2 border-[#B8860B]`} data-testid="people-who-wrote">
      <h3 className={H}>{people.length === 1 ? 'Somebody says a home is theirs' : `${people.length} people say a home is theirs`}</h3>
      {people.map((p) => {
        const mine = { home: p.match || '', as: 'tenant', body: '', ...at[p.id] };
        const set = (patch) => setAt((x) => ({ ...x, [p.id]: { ...mine, ...patch } }));
        const home = homes.find((h) => h.tenancy_id === mine.home);
        return (
          <div key={p.id} className="border-t border-[#E8E4DC] py-2" data-testid={`wrote-${p.id}`}>
            <p className="text-sm text-[#1A1815]">
              <strong>{p.name}</strong> says they live at <strong>{p.home}</strong>
            </p>
            <p className={SMALL}>
              Signs in with {[p.phone && formatPhone(p.phone), p.email].filter(Boolean).join(' and ') || 'an account'}.{' '}
              {p.match ? 'That is written on the home chosen below.' : 'That is not written on any home.'}
            </p>
            <Words words={p.words} them={p.name} />
            {owner && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className={SMALL}>
                  Their home
                  <select className={FIELD} value={mine.home} data-testid="wrote-home" onChange={(e) => set({ home: e.target.value })}>
                    <option value="">Choose the home</option>
                    {homes.map((h) => (
                      <option key={h.tenancy_id} value={h.tenancy_id}>
                        {[h.home, h.who].filter(Boolean).join(', ')}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={SMALL}>
                  They are
                  <select className={FIELD} value={mine.as} data-testid="wrote-as" onChange={(e) => set({ as: e.target.value })}>
                    <option value="tenant">The tenant</option>
                    <option value="household">Somebody in the household</option>
                  </select>
                </label>
              </div>
            )}
            <label className={`block mt-2 ${SMALL}`}>
              Answer them
              <textarea
                className={FIELD}
                rows={2}
                maxLength={4000}
                value={mine.body}
                data-testid="wrote-body"
                onChange={(e) => set({ body: e.target.value })}
              />
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              <button
                type="button"
                className={`${PLAIN} ${RING}`}
                disabled={!!busy || !mine.body.trim()}
                data-testid="wrote-send"
                onClick={() => go(p, 'Sent. They can read it now.', () => io.answer(p.id, mine.body.trim()))}
              >
                Send
              </button>
              {owner && (
                <button
                  type="button"
                  className={`${MAIN} ${RING}`}
                  disabled={!!busy || !mine.home}
                  data-testid="wrote-connect"
                  onClick={() =>
                    go(p, `${p.name} is in ${home?.home || 'their home'} now. You can write to each other.`, () =>
                      io.connect({ home: mine.home, askId: p.id, as: mine.as })
                    )
                  }
                >
                  Yes, let them in
                </button>
              )}
              {owner && (
                <button
                  type="button"
                  className={`${PLAIN} ${RING}`}
                  disabled={!!busy}
                  onClick={() => go(p, `${p.name} was told we could not match them.`, () => io.notOurs(p.id))}
                >
                  Not one of ours
                </button>
              )}
            </div>
          </div>
        );
      })}
      <Said>{said}</Said>
    </section>
  );
}

/** Everybody who has signed in and is on one of this space's records: tenant, applicant, worker, guest, and whether it is connected. */
export function WhoCameIn({ instanceId, io = io0 }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let on = true;
    io.who(instanceId).then((r) => on && setGot(r));
    return () => {
      on = false;
    };
  }, [instanceId, io]);
  if (!got) return null;
  const people = Object.entries(got.data || {});
  return (
    <section className={CARD} data-testid="who-came-in">
      <h3 className={H}>Signed in, and on your records</h3>
      <NotConnected got={got} />
      <ul>
        {people.map(([id, recs]) => (
          <li key={id} className="border-t border-[#E8E4DC] py-2">
            <p className="text-sm text-[#1A1815]">
              <strong>{recs.find((r) => r.name)?.name || recs[0].person || 'No name yet'}</strong>
            </p>
            <WhoTheyAre recs={recs} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const STATE = {
  in: 'In the app',
  found: 'Has an account, not connected',
  invited: 'Invited, not in yet',
  'not asked': 'Not in yet',
};
const ORDER = ['found', 'not asked', 'invited', 'in'];

function BringIn({ h, instanceId, io, done }) {
  const [cell, setCell] = useState(h.phone ? formatPhone(h.phone) : '');
  const [email, setEmail] = useState(h.email || '');
  const [said, setSaid] = useState('');
  const words = `Hi ${String(h.who || '').split(' ')[0]}. Your home is in the Poe Properties app: ${POE_PROPERTIES.shareUrl} Sign in with this cell number${email ? ` or ${email}` : ''} and it opens to your home.`;
  const save = async () => {
    const r = await io.invite({ instanceId, phone: cell, email, roleLabel: 'tenant', tenancyId: h.tenancy_id, scopeRef: h.home_ref, displayName: h.who });
    const there = /duplicate|unique/i.test(String(r.error || ''));
    setSaid(r.ok || there ? 'Saved. They get in when they sign in with it.' : `Not saved: ${r.reason}.`);
    if (r.ok) done();
  };
  const sms = cell.replace(/\D/g, '').length >= 10 ? smsHref(cell, words) : '';
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2" data-testid="bring-in">
      <label className={SMALL}>
        Cell
        <input className={FIELD} type="tel" value={cell} onChange={(e) => setCell(e.target.value)} />
      </label>
      <label className={SMALL}>
        Email
        <input className={FIELD} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        {sms && (
          <a href={sms} className={`${MAIN} ${RING}`} data-testid="bring-text" onClick={save}>
            Text them the link
          </a>
        )}
        <button type="button" className={`${PLAIN} ${RING}`} disabled={!cell.trim() && !email.trim()} onClick={save}>
          Save without a text
        </button>
      </div>
      <Said>{said}</Said>
    </div>
  );
}

export default function WhoIsIn({ instanceId, owner = false, onChanged = () => {}, io = io0 }) {
  const [got, setGot] = useState(null);
  const [open, setOpen] = useState('');
  const [said, setSaid] = useState('');
  const load = useCallback(() => io.whoIsIn(instanceId).then(setGot), [instanceId, io]);
  useEffect(() => {
    load();
  }, [load]);
  if (!got) return <p className={SMALL}>Reading&hellip;</p>;
  if (!got.ok) return <p className="text-sm text-[#8C2F2F]">Who is in could not be read: {got.reason}.</p>;
  const rows = [...(got.data || [])].sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state));
  const inside = rows.filter((h) => h.state === 'in').length;
  const connect = async (h) => {
    const r = await io.connect({ home: h.tenancy_id });
    setSaid(r.ok ? `${h.who} is in ${h.home} now. You can write to each other.` : `Not done: ${r.reason}. Nothing changed.`);
    if (r.ok) {
      load();
      onChanged();
    }
  };
  const flip = (k) => setOpen(open === k ? '' : k);
  return (
    <>
      <section className={CARD} data-testid="who-is-in">
        <h3 className={H}>Tenants in the app</h3>
        <p className="text-sm text-[#1A1815]" data-testid="who-is-in-count">
          {rows.length ? `${inside} of ${rows.length} ${rows.length === 1 ? 'home is' : 'homes are'} in.` : 'No home has a tenant written down yet.'}
          {inside < rows.length && ' The others cannot read what you send them here yet.'}
        </p>
        <Said>{said}</Said>
        <ul className="mt-2">
          {rows.map((h) => (
            <li key={h.tenancy_id} className="border-t border-[#E8E4DC] py-2" data-testid={`in-${h.state.replace(' ', '-')}`}>
              <p className="text-sm text-[#1A1815]">
                <strong>{h.who || 'No name'}</strong> · {h.home}
              </p>
              <p className={SMALL}>{STATE[h.state] || h.state}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {owner && h.state === 'found' && (
                  <button type="button" className={`${MAIN} ${RING}`} data-testid="connect-found" onClick={() => connect(h)}>
                    Connect them
                  </button>
                )}
                {owner && ['not asked', 'invited'].includes(h.state) && (
                  <button
                    type="button"
                    className={`${PLAIN} ${RING}`}
                    aria-expanded={open === `b${h.tenancy_id}`}
                    data-testid="bring-open"
                    onClick={() => flip(`b${h.tenancy_id}`)}
                  >
                    Bring them in
                  </button>
                )}
                {owner && (
                  <button
                    type="button"
                    className={`${PLAIN} ${RING}`}
                    aria-expanded={open === `s${h.tenancy_id}`}
                    data-testid="story-open"
                    onClick={() => flip(`s${h.tenancy_id}`)}
                  >
                    What happened
                  </button>
                )}
              </div>
              {open === `b${h.tenancy_id}` && <BringIn h={h} instanceId={instanceId} io={io} done={load} />}
              {open === `s${h.tenancy_id}` && <HomeStory home={h.tenancy_id} io={io} />}
            </li>
          ))}
        </ul>
      </section>
      {owner && io.who && <WhoCameIn instanceId={instanceId} io={io} />}
    </>
  );
}
