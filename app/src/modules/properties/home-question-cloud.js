// A question about a home from somebody who has not applied, and our answer (DR-2582, 0464).
import supabase from '../../lib/supabase.js';
import { ask } from './every-property-cloud.js';
import { ringForAQuestion } from './tell-the-landlord.js';
import { tellThisPhone } from './application-news.js';

/** Theirs. The id is made on their phone, so Send pressed twice is one question. */
export async function askAboutAHome({ id, rentalId, name, phone, body }, c = supabase, ring = ringForAQuestion) {
  const r = await ask(c.rpc('ask_about_a_home', { p_id: id, p_rental: rentalId, p_name: name, p_phone: phone, p_body: body }));
  if (r.ok && r.data?.sent) ring(id);
  return r;
}
export const myQuestion = (id, proof, c = supabase) => ask(c.rpc('my_question', { p_question: id, p_proof: proof || '' }));
export async function sayOnMyQuestion(id, proof, body, c = supabase, ring = ringForAQuestion) {
  const r = await ask(c.rpc('say_on_my_question', { p_question: id, p_proof: proof || '', p_body: body }));
  if (r.ok && r.data?.sent) ring(id);
  return r;
}
export const tellThisPhoneOfAnAnswer = (id, proof, more = {}) =>
  tellThisPhone(id, { ...more, about: (q, phone) => ['tell_this_phone_of_an_answer', { p_question: q, p_proof: proof || '', ...phone }] });

/** Ours. The database returns none to anyone who may not read the applications. */
export const loadQuestions = (c = supabase) =>
  ask(
    (async () =>
      c
        .from('home_questions')
        .select('id, rental_id, asker_name, asker_phone, stopped_at, created_at, home_question_messages(id, from_role, sent_at, settled_at)')
        .order('created_at', { ascending: false })
        .limit(300))()
  ); // async, so anything that throws comes back as a reason and is said on the screen
export async function theirQuestion(id, c = supabase) {
  const r = await ask(
    c.from('home_question_messages').select('id, from_role, sender_name, body, sent_at, settled_at').eq('question_id', id).order('sent_at', { ascending: true })
  );
  return r.ok ? { ...r, data: (r.data || []).map((m) => (m.from_role === 'asker' ? { ...m, from_role: 'applicant' } : m)) } : r; // the side of the talk that is not ours
}
export async function answerQuestion(id, body, c = supabase, ring = ringForAQuestion) {
  const r = await ask(c.rpc('answer_question', { p_question: id, p_body: body }));
  if (r.ok) ring(id);
  return r;
}
export const noAnswerToQuestion = (id, c = supabase) => ask(c.rpc('no_answer_to_question', { p_question: id }));
export const stopTheirQuestions = (id, stop = true, c = supabase) => ask(c.rpc('stop_their_questions', { p_question: id, p_stop: stop }));
