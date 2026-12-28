// A message as it is read: the words, links that open, and a video that plays right here (DR-2484).
// The player is made only when it is tapped, so nothing loads, and nobody else's site is told, until then.
import React, { useMemo, useState } from 'react';
import { partsOf } from '../lib/message-links.js';

const RING = 'focus:outline focus:outline-2 focus:outline-current';

function Video({ video }) {
  const [on, setOn] = useState(false);
  if (!on) {
    return (
      <button
        type="button"
        className={`block my-1 min-h-[44px] px-3 border border-current text-sm ${RING}`}
        data-testid="message-play"
        onClick={() => setOn(true)}
      >
        ▶ Play the video
      </button>
    );
  }
  return (
    <span className="block my-1" style={{ width: 'min(30rem, 72vw)', maxWidth: '100%' }} data-testid="message-video">
      <span className="block aspect-video w-full bg-black">
        {video.kind === 'youtube' ? (
          <iframe
            className="w-full h-full"
            src={video.src}
            title="Video in this message"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <video className="w-full h-full" src={video.src} controls autoPlay playsInline aria-label="Video in this message" />
        )}
      </span>
      <button type="button" className={`underline min-h-[44px] text-sm ${RING}`} onClick={() => setOn(false)}>
        Close the video
      </button>
    </span>
  );
}

export default function MessageWords({ text }) {
  const parts = useMemo(() => partsOf(text), [text]);
  return parts.map((p, i) =>
    p.url ? (
      <React.Fragment key={i}>
        <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" className={`underline break-all ${RING}`}>
          {p.url}
        </a>
        {p.video && <Video video={p.video} />}
      </React.Fragment>
    ) : (
      <React.Fragment key={i}>{p.words}</React.Fragment>
    )
  );
}
