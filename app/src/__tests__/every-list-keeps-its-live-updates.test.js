// Seen in a browser on 2026-12-27: "cannot add postgres_changes callbacks after subscribe()". Two parts of one screen watched
// the same list and the second went deaf. Driven here with the real client.
import { describe, it, expect } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { ownChannels } from '../lib/own-channel.js';

const client = () => createClient('http://127.0.0.1:9', 'test-key', { auth: { persistSession: false, autoRefreshToken: false } });
const watch = (c, name) =>
  c
    .channel(name)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'feedback' }, () => {})
    .subscribe();

describe('two parts of a screen watch one list', () => {
  it('PROVEN-TO-CATCH: without this, the second one throws', () => {
    const c = client();
    watch(c, 'feedback-stream');
    expect(() => watch(c, 'feedback-stream')).toThrow(/after `subscribe\(\)`/);
    c.removeAllChannels();
  });
  it('each has its own, and one leaving does not silence the other', () => {
    const c = ownChannels(client());
    const a = watch(c, 'feedback-stream');
    const b = watch(c, 'feedback-stream');
    expect(b.topic).not.toBe(a.topic);
    expect(a.topic).toBe('realtime:feedback-stream');
    c.removeChannel(a);
    expect(c.getChannels().map((x) => x.topic)).toContain(b.topic);
    c.removeAllChannels();
  });
  it('a room shared by name stays one room', () => {
    const c = ownChannels(client());
    const a = c.channel('room-ABCD').on('broadcast', { event: 'move' }, () => {});
    a.subscribe();
    const b = c.channel('room-ABCD').on('broadcast', { event: 'move' }, () => {});
    expect(b.topic).toBe(a.topic);
    c.removeAllChannels();
  });
});
