// What an applicant and we say to each other about their application (DR-2578, 0463).
import supabase from '../../lib/supabase.js';
import { ask } from './every-property-cloud.js';
import { ringForAnApplicant } from './tell-the-landlord.js';

/** Theirs: { who: 'yes' | 'no' | 'rest', open, words }. The cell number or email they applied with is the key. */
export const myTalk = (id, proof, c = supabase) => ask(c.rpc('my_application_talk', { p_application: id, p_proof: proof || '' }));
export async function sayIt(id, proof, body, c = supabase, ring = ringForAnApplicant) {
  const r = await ask(c.rpc('say_on_my_application', { p_application: id, p_proof: proof || '', p_body: body }));
  if (r.ok && r.data?.sent) ring(id);
  return r;
}
export const myApplications = (c = supabase) => ask((async () => c.rpc('my_applications'))());

/** Ours. The database returns none to anyone who may not read the application. */
export const theirTalk = (id, c = supabase) =>
  ask(
    c
      .from('application_messages')
      .select('id, from_role, sender_name, body, sent_at, settled_at')
      .eq('application_id', id)
      .order('sent_at', { ascending: true })
  );
export async function answerThem(id, body, c = supabase, ring = ringForAnApplicant) {
  const r = await ask(c.rpc('answer_applicant', { p_application: id, p_body: body }));
  if (r.ok) ring(id);
  return r;
}
export const noAnswerNeeded = (id, c = supabase) => ask(c.rpc('no_answer_needed', { p_application: id }));
