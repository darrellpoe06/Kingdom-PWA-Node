// A speaker's own video or sound on their slide (DR-2660): in the slide, or playing over and over behind the words.
import React, { useEffect, useRef } from 'react';

export default function SlideFilm({ film, quiet = false }) {
  const el = useRef(null);
  const silent = quiet || film.silent === true || film.behind === true;
  useEffect(() => {
    const v = el.current;
    if (!v) return undefined;
    v.muted = silent;
    const start = () =>
      v.play()?.catch?.(() => {
        v.muted = true; // a screen nobody has touched plays it with no sound, until somebody touches it
        v.play()?.catch?.(() => {});
      });
    const touched = () => {
      v.muted = silent;
      if (v.paused && !v.ended) start();
    };
    start();
    document.addEventListener('pointerdown', touched, { once: true });
    return () => document.removeEventListener('pointerdown', touched);
  }, [silent, film.src]);
  if (film.sound)
    return <audio ref={el} src={film.src} loop={film.loop === true} controls={!quiet} data-testid="slide-sound" style={{ width: '100%', marginTop: 24 }} />;
  const video = (style, more = {}) => (
    <video
      ref={el}
      src={film.src}
      poster={film.picture || undefined}
      loop={film.loop === true || film.behind === true}
      playsInline
      preload="auto"
      style={style}
      {...more}
    />
  );
  if (!film.behind)
    return video(
      { display: 'block', maxWidth: '100%', maxHeight: '68vh', margin: 'clamp(16px, 2.4vw, 32px) auto 0', borderRadius: 8, background: '#000' },
      { controls: !quiet, 'data-testid': 'slide-film' }
    );
  return (
    <div aria-hidden="true" data-testid="slide-film-behind" style={{ position: 'fixed', inset: 0, zIndex: -1, background: '#000' }}>
      {video({ width: '100%', height: '100%', objectFit: 'cover' })}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(18, 16, 14, 0.62)' }} />
    </div>
  );
}
