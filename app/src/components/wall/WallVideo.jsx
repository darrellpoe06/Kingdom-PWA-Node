// A YouTube message or live stream on the wall (DR-2529). The controls say play, pause, where and how loud; the player is told so.
import React, { useEffect, useRef } from 'react';
import { command, listenCommand, readPlayerInfo, withJsApi, YT_ORIGIN } from '../../lib/youtube-embed-control.js';
import { videoAt } from '../../lib/church-wall.js';

export default function WallVideo({ scene, clock = Date.now, onSays }) {
  const frame = useRef(null);
  const told = useRef({});
  const now = useRef(scene);
  now.current = scene;
  const say = (func, args) => {
    try {
      frame.current?.contentWindow?.postMessage(command(func, args), YT_ORIGIN);
    } catch {
      /* the next turn says it again */
    }
  };
  const follow = () => {
    const s = now.current;
    const t = told.current;
    const seek = `${s.from}|${s.since}|${s.playing}`;
    if (t.volume !== s.volume) {
      say('setVolume', [s.volume ?? 100]);
      say(s.volume === 0 ? 'mute' : 'unMute');
    }
    if (t.seek !== seek) {
      if (!s.live && t.seek !== undefined) say('seekTo', [videoAt(s, clock()), true]);
      say(s.playing === false ? 'pauseVideo' : 'playVideo');
    }
    told.current = { volume: s.volume, seek };
  };
  useEffect(() => {
    told.current = {};
    const hear = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      const info = readPlayerInfo(e.data);
      if (info) onSays?.(info);
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [scene.video]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (told.current.seek !== undefined) follow();
  });
  const first = useRef({});
  if (first.current.video !== scene.video) {
    first.current = { video: scene.video, start: Math.floor(videoAt(scene, clock())) };
  }
  const src = `${YT_ORIGIN}/embed/${scene.video}?autoplay=${scene.playing === false ? 0 : 1}&controls=0&rel=0&playsinline=1&iv_load_policy=3&cc_load_policy=0&start=${first.current.start}`;
  return (
    <iframe
      ref={frame}
      key={scene.video}
      title={scene.title || 'Video on the wall'}
      src={withJsApi(src, window.location.origin)}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, pointerEvents: 'none' }}
      onLoad={() => {
        frame.current?.contentWindow?.postMessage(listenCommand(), YT_ORIGIN);
        setTimeout(follow, 600);
      }}
    />
  );
}
