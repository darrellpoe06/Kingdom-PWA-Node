// A person and their home, tied together: what a tenant says, what an owner answers, and what happened (DR-2497, 0435).
import supabase from '../../lib/supabase.js';
import { ask } from './every-property-cloud.js';
import { tellTheLandlord } from './tell-the-landlord.js';

const call = (c, fn, args) => ask(Promise.resolve().then(() => c.rpc(fn, args)));
const ringing = async (id, r) => {
  if (r.ok) tellTheLandlord('home-ask', id || r.data);
  return r;
};
export const CONNECT = {
  mine: (c = supabase) => call(c, 'my_home_ask'),
  write: (body, name, home, c = supabase) =>
    call(c, 'write_about_my_home', { p_body: body, p_name: name || null, p_home: home || null }).then((r) => ringing(null, r)),
  whoWrote: (instanceId, c = supabase) => call(c, 'people_who_wrote', { p_instance: instanceId }),
  answer: (id, body, c = supabase) => call(c, 'answer_somebody', { p_ask: id, p_body: body }).then((r) => ringing(id, r)),
  notOurs: (id, c = supabase) => call(c, 'not_one_of_ours', { p_ask: id }),
  whoIsIn: (instanceId, c = supabase) => call(c, 'who_is_in', { p_instance: instanceId }),
  emptyHomes: (instanceId, c = supabase) => call(c, 'empty_homes', { p_instance: instanceId }),
  startIn: (rentalId, name, c = supabase) => call(c, 'start_a_tenancy', { p_rental: rentalId, p_name: name }),
  connect: ({ home, askId = null, as = 'tenant', user = null }, c = supabase) =>
    call(c, 'connect_to_home', { p_tenancy: home, p_ask: askId, p_as: as, p_user: user }),
  story: (home, c = supabase) => call(c, 'home_story', { p_tenancy: home }),
};

const STEP = {
  written: () => ['Written down on this home', ''],
  invited: (s) => [`Invited as ${s.who === 'household' ? 'household' : 'the tenant'}`, ''],
  account: () => ['Made an account', ''],
  'came in': (s) => (s.ok ? ['Got into this home', ''] : ['Got into this home, and an owner took it away since', '']),
  'signed in': (s) => (s.ok ? ['Last signed in', ''] : ['Signed in, and could not see this home', 'Their account was not connected to it.']),
  asked: (s) => [`${s.who || 'Somebody'} wrote to say this is their home`, ''],
  'from them': () => ['Wrote to us', ''],
  'cannot open': () => ['We wrote. They could not open it', 'They are not in the app yet. It is kept, and they read it when they come in.'],
  rang: () => ['We wrote, and their phone rang', ''],
  'opened since': () => ['We wrote, and they have opened the app since', ''],
  'no ring': () => ['We wrote. No phone rang', 'Alerts are off on their phone, and they have not opened the app since.'],
};
/** One step in plain words: { title, why, ok }. */
export const sayStep = (s) => {
  const [title, why] = (STEP[s.kind] || (() => [s.kind, '']))(s);
  return { title, why, ok: s.ok };
};
/** What holds them back right now, and what to do. '' when nothing does. */
export const whatIsNext = (story) => {
  if (!story) return '';
  if (!story.in)
    return story.cell || story.email
      ? 'Not in yet. They get in by signing in with the cell or email on this home.'
      : 'Not in yet, and no cell or email is written on this home. Add one so they can get in.';
  return story.alerts ? '' : 'In. Their phone will not ring until they turn on alerts, so text them if it cannot wait.';
};
