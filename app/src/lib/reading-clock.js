// How long a lesson was really open and being used (DR-2654).
//
// Darrell 2027-01-01: "keep a track of the time it takes for them to actually get through the lesson."
// Time counts while the lesson is on the screen and somebody is with it: it is being read aloud, or the screen was touched,
// scrolled or typed on in the last minute and a half (a page takes that long to read). A phone left open on a table stops counting.
// What is sent is a number of seconds. What was touched or typed is never looked at.
import { useEffect, useRef } from 'react';
import defaultClient from './supabase.js';
import { readingReached } from './test-integrity.js';
import { useLessonOpen } from './somebody-here.js';

export const STILL_WITH_IT_MS = 90000;
export const TICK_MS = 5000;
export const SEND_EVERY_MS = 30000;
const READ_CEILING_MS = 12000;
const SIGNS = ['pointerdown', 'scroll', 'keydown', 'touchstart', 'wheel'];

export const countWords = (t) =>
  String(t || '')
    .split(/\s+/)
    .filter(Boolean).length;

/** How far the lesson's own saved place says it was met, 0..1. */
export const placeReach = (tools) => readingReached(tools && tools.place ? tools.place() : null);

/** Is anything being read aloud on this page? */
export function somethingSpeaks(win = window) {
  try {
    if (win.speechSynthesis?.speaking && !win.speechSynthesis.paused) return true;
    return [...win.document.querySelectorAll('audio, video')].some((a) => !a.paused && !a.ended && a.currentTime > 0);
  } catch {
    return false;
  }
}

/** Send time to the record. A miss is kept and sent with the next; signed out, nothing is sent. */
export async function sendReading(row, client = defaultClient) {
  try {
    const { data } = await client.auth.getSession();
    if (!data?.session) return 'signed-out';
    const { error } = await client.rpc('lesson_reading_add', row);
    return error ? 'missed' : 'sent';
  } catch {
    return 'missed';
  }
}

/** One lesson's clock. `facts()` says { listening, reached 0..1, words, band, courseKey } at the moment it is asked. */
export function startReadingClock({ lessonId, facts, send = sendReading, win = window, now = () => Date.now() }) {
  let touched = now();
  let last = now();
  let sentAt = now();
  let seconds = 0;
  let listened = 0;
  let sending = false;
  const sign = () => {
    touched = now();
  };
  const count = () => {
    const t = now();
    const passed = Math.min(t - last, TICK_MS * 2) / 1000; // a phone that slept did not read
    last = t;
    if (win.document.visibilityState === 'hidden') return;
    const heard = facts().listening || somethingSpeaks(win);
    if (heard) listened += passed;
    if (heard || t - touched < STILL_WITH_IT_MS) seconds += passed;
  };
  const flush = async () => {
    const whole = Math.round(Math.min(seconds, 120));
    if (sending || whole < 1) return;
    sending = true;
    sentAt = now();
    const f = facts();
    const met = typeof f.reached === 'function' ? f.reached() : f.reached;
    const aloud = Math.round(Math.min(listened, whole));
    const said = await send({
      p_lesson: lessonId,
      p_course: f.courseKey || null,
      p_band: f.band || null,
      p_seconds: whole,
      p_listened: aloud,
      p_words: Math.round(f.words || 0),
      p_reached: Math.round(Math.max(0, Math.min(1, met || 0)) * 100),
    });
    sending = false;
    if (said !== 'missed') {
      seconds = Math.max(0, seconds - whole);
      listened = Math.max(0, listened - aloud);
    }
  };
  const tick = () => {
    count();
    if (now() - sentAt >= SEND_EVERY_MS) flush();
  };
  const leaving = () => {
    if (win.document.visibilityState === 'hidden') flush();
    else last = now();
  };
  const timer = win.setInterval(tick, TICK_MS);
  for (const s of SIGNS) win.addEventListener(s, sign, { passive: true, capture: true });
  win.document.addEventListener('visibilitychange', leaving);
  return () => {
    count();
    flush();
    win.clearInterval(timer);
    for (const s of SIGNS) win.removeEventListener(s, sign, { capture: true });
    win.document.removeEventListener('visibilitychange', leaving);
  };
}

/** Keep the clock on a lesson while it is open. `lessonId` empty: no lesson is open. */
export function useReadingClock(lessonId, { courseKey = null, band = null, words = 0, listening = false, reached = 0, send = sendReading } = {}) {
  const facts = useRef(null);
  facts.current = { courseKey, band, words, listening, reached };
  // The same open lesson holds the app still: an update never lands on it (DR-2697).
  useLessonOpen(lessonId, () => facts.current.listening || somethingSpeaks());
  useEffect(() => {
    if (!lessonId || typeof window === 'undefined') return undefined;
    return startReadingClock({ lessonId, facts: () => facts.current, send });
  }, [lessonId, send]);
}

/** One person's reading time, newest day first; null when it could not be read. */
export async function fetchReadingDays(userId, client = defaultClient) {
  try {
    // A read that hangs is a read that failed: the lessons never wait on the time.
    const late = new Promise((resolve) => {
      setTimeout(() => resolve({ error: 'late' }), READ_CEILING_MS);
    });
    const asked = client.from('lesson_reading_days').select('*').eq('user_id', userId).order('last_at', { ascending: false }).limit(5000);
    const { data, error } = await Promise.race([asked, late]);
    return error ? null : data || [];
  } catch {
    return null;
  }
}
