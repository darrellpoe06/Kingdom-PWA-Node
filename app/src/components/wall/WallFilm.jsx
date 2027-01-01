// The church's own video file on the wall (DR-2636): played, paused, moved, looped and turned up from the controls, like a YouTube one.
import React, { useEffect, useRef } from 'react';
import { videoAt } from '../../lib/church-wall.js';

/** `quiet`: no sound, on somebody's phone. `picture`: what shows until it has loaded. */
export default function WallFilm({ scene, src, picture = '', clock = Date.now, quiet = false, onSays }) {
  const el = useRef(null);
  const now = useRef(scene);
  now.current = scene;
  useEffect(() => {
    const v = el.current;
    if (!v || !src) return undefined;
    const follow = () => {
      const s = now.current;
      const long = v.duration || s.seconds || 0;
      const t = videoAt(s, clock());
      const place = s.loop && long ? t % long : Math.min(t, long || t);
      if (Math.abs(v.currentTime - place) > 1.2) v.currentTime = place;
      v.volume = Math.min(1, Math.max(0, (quiet || s.silent ? 0 : (s.volume ?? 100)) / 100));
      v.muted = quiet || s.silent === true || s.volume === 0;
      if (s.playing === false || (!s.loop && long && t >= long)) v.pause();
      else
        v.play()?.catch?.(() => {
          v.muted = true; // a browser nobody has touched plays it with no sound
          v.play()?.catch?.(() => {});
        });
    };
    const says = () => onSays?.({ currentTime: v.currentTime, duration: v.duration || 0, playerState: v.ended ? 0 : v.paused ? 2 : 1 });
    follow();
    v.addEventListener('loadedmetadata', follow);
    const id = setInterval(says, 1000);
    return () => {
      clearInterval(id);
      v.removeEventListener('loadedmetadata', follow);
    };
  }, [src, scene.from, scene.since, scene.playing, scene.volume, scene.loop, scene.silent, quiet]); // eslint-disable-line react-hooks/exhaustive-deps
  const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: scene.fit === 'whole' ? 'contain' : 'cover', background: '#000' };
  if (!src) return picture ? <img src={picture} alt={scene.title || 'The video'} style={fill} /> : null;
  return (
    <video
      ref={el}
      key={src}
      src={src}
      poster={picture || undefined}
      loop={scene.loop === true}
      playsInline
      preload="auto"
      style={fill}
      data-testid="wall-film"
    />
  );
}
