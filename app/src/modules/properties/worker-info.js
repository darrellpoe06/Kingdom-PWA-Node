// What we need from a 1099 worker: the questions, what is still missing, and the calls (DR-2491, 0434).
//
// Darrell, 2026-12-28: "what information should we get from 1099 workers... I don't want to hold them back... we want to make sure
// we have it so we can flow." So nothing here stops a job, a message or a payment. No tax number is ever typed in: the W-9 is paper.
import supabase from '../../lib/supabase.js';
import { ask } from './every-property-cloud.js';
import { HOW } from './worker-year.js';

export const TRADES = Object.freeze([
  'Painting',
  'Plumbing',
  'Electrical',
  'Drywall',
  'Flooring',
  'Carpentry',
  'Roofing',
  'Heating and air',
  'Appliances',
  'Cleaning',
  'Lawn and snow',
  'Hauling',
  'Pest control',
  'Locks',
  'General repairs',
]);
export const DAYS = Object.freeze(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
/** Trades Illinois licenses by the person or the city does: the license box is asked for only then. */
export const LICENSED = Object.freeze(['Plumbing', 'Roofing', 'Electrical', 'Pest control', 'Locks']);
const YES_NO = ['Yes', 'No'];
export const AGREEMENT = Object.freeze([
  'I work for myself. I am a contractor, not an employee of Poe Properties.',
  'I respect the tenant, their home, their things and their privacy.',
  'I take pictures before and after the work.',
  'I say so before I bring anyone with me, and before a price changes.',
  'If something is unsafe, or somebody is hurt, I stop and call right away.',
]);

export const GROUPS = Object.freeze([
  {
    title: 'The work',
    fields: [
      { key: 'work', label: 'What work do you do?', many: TRADES },
      { key: 'days', label: 'Days you can work', many: DAYS },
      { key: 'hours', label: 'Hours', placeholder: 'After 4, or all day Saturday' },
      { key: 'emergencyCalls', label: 'Can we call you for an emergency?', options: YES_NO },
      { key: 'areas', label: 'Where will you go?', placeholder: 'Champaign, Urbana, Rantoul' },
      { key: 'tools', label: 'Do you have your own tools?', options: YES_NO },
      { key: 'truck', label: 'Do you have a truck or van?', options: YES_NO },
      { key: 'helper', label: 'Does anyone come with you?', placeholder: 'Their name' },
    ],
  },
  {
    title: 'Your pay',
    note: 'Only you and the owners see this part.',
    fields: [
      { key: 'rate', label: 'What do you charge?', placeholder: '$' },
      { key: 'rateBy', label: 'By the', options: ['Hour', 'Job'] },
      { key: 'payHow', label: 'How do you want to be paid?', options: Object.keys(HOW).filter((k) => !['card', 'other'].includes(k)), say: HOW },
      { key: 'payTo', label: 'Where do we send it?', placeholder: '$cashtag, or the phone or email on your Zelle. Never a bank account number.' },
      { key: 'business', label: 'Business name, if you have one' },
      { key: 'mailTo', label: 'Mailing address', placeholder: 'Where your tax form would go' },
    ],
  },
  {
    title: 'If something goes wrong',
    fields: [
      { key: 'emergencyName', label: 'Who should we call for you?' },
      { key: 'emergencyPhone', label: 'Their phone', type: 'tel' },
      { key: 'emergencyRelation', label: 'Who are they to you?', placeholder: 'Wife, brother, friend' },
      { key: 'insured', label: 'Do you have insurance for your work?', options: ['Yes', 'No', 'Not sure'] },
      { key: 'insurer', label: 'Which company?', when: (d) => d.insured === 'Yes' },
      { key: 'insuranceEnds', label: 'What day does it run out?', type: 'date', when: (d) => d.insured === 'Yes' },
      {
        key: 'license',
        label: 'Your trade license number',
        placeholder: 'Not your driver’s license',
        when: (d) => (d.work || []).some((w) => LICENSED.includes(w)),
      },
      { key: 'anythingElse', label: 'Anything else we should know?' },
    ],
  },
]);

const has = (v) => (Array.isArray(v) ? v.length > 0 : !!String(v ?? '').trim());
/** What is in hand and what is not yet, in the order to get it. It is a list to read, never a gate. */
export function readyFor(row = {}, today = new Date().toISOString().slice(0, 10)) {
  const d = row.details || {};
  const late = d.insured === 'Yes' && d.insuranceEnds && d.insuranceEnds < today;
  const items = [
    ['What work they do', has(d.work)],
    ['When they can work', has(d.days) || has(d.hours)],
    ['Who to call for them', has(d.emergencyName) && has(d.emergencyPhone)],
    ['How they are paid', has(d.payHow)],
    ['Their mailing address', has(d.mailTo)],
    [late ? `Their insurance ran out ${d.insuranceEnds}` : 'Insurance: yes or no', has(d.insured) && !late],
    ['Their yes to how we work', has(d.agreedOn)],
    ['The signed W-9, on paper', !!row.w9_on],
  ];
  return { have: items.filter(([, ok]) => ok).length, all: items.length, missing: items.filter(([, ok]) => !ok).map(([words]) => words) };
}
/** Only what changed. */
export const changed = (was = {}, now = {}) =>
  Object.fromEntries(Object.entries(now).filter(([k, v]) => JSON.stringify(v ?? '') !== JSON.stringify(was[k] ?? '')));

export const WORKER_OPS = Object.freeze({
  load: (instanceId, c = supabase) => ask(Promise.resolve().then(() => c.rpc('worker_info', { p_instance: instanceId }))),
  save: (instanceId, person, patch, c = supabase) =>
    ask(Promise.resolve().then(() => c.rpc('save_worker_info', { p_instance: instanceId, p_person: person, p_patch: patch }))),
  w9: (instanceId, row, on, c = supabase) =>
    ask(Promise.resolve().then(() => c.rpc('set_worker_tax', { p_instance: instanceId, p_worker: row.worker, p_w9_on: on, p_corporation: !!row.corporation }))),
});
