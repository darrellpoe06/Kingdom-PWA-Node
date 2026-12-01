// =============================================================================
// lesson-parts -- the small pieces every mode of the lesson screen shares
// =============================================================================
// Split out of LessonExperience.jsx (file budget, DR-1729): the line icons, the
// cover picture, device storage, Key Points, the Scripture list and More
// Lessons. Moved, not changed.
// =============================================================================
import React from 'react';
import { shippedSrcSet } from '../../lib/institute-studio.js';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

// Small inline line icons (no icon library -- dependency skepticism) so the
// four mode pills read like the approved reference, not as emoji.
const ICON_PATHS = {
  watch: 'M8 5v14l11-7z',
  read: 'M3 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z',
  listen: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z',
  study: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  scripture: 'M3 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z',
  takeaways: 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8',
  reflect: 'M12 3a7 7 0 0 0-4 12.7V19h8v-3.3A7 7 0 0 0 12 3zM10 22h4',
  practice: 'M4 20h4L19 9l-4-4L4 16z',
  notes: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  check: 'M4 12l5 5L20 6',
  speaker: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  people: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M18 20a6 6 0 0 0-3-5.2',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg className="le-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={ICON_PATHS[name]}
        fill={name === 'watch' ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CoverImage({ image, alt, className, animated = false }) {
  const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
  // Only the sizes that are shipped (w640, w1280): a record may list sizes with no file, and a sharp screen then picks a 404.
  const at = (s) => (typeof s === 'string' ? (s.includes(' ') ? shippedSrcSet(s) : s).replace(/(^|, )learn-thumbs\//g, `$1${BASE}learn-thumbs/`) : s);
  if (!image || !image.src) return <div className={`${className} le-img--empty`} aria-hidden="true" />;
  return (
    <picture>
      {image.srcSet && image.srcSet.webp && <source type="image/webp" srcSet={at(image.srcSet.webp)} sizes="100vw" />}
      <img className={`${className}${animated ? ' le-kenburns' : ''}`} src={at(image.src)} alt={alt || ''} loading="eager" decoding="async" />
    </picture>
  );
}

function themeLines(theme) {
  if (!theme) return [];
  return (theme.match(/\b(?:ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN): [^.]*(?:\([^)]*\)[^.]*)*\./g) || [theme]).map((s) => s.trim());
}

export const saved = {
  get(key, fallback) {
    try {
      const v = window.localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      /* no storage */
    }
  },
};

export function KeyPoints({ lesson }) {
  return (
    <div className="le-points">
      {lesson.bigIdea && <p className="le-points-big">{lesson.bigIdea}</p>}
      {Array.isArray(lesson.benefits) && (
        <ul className="le-points-list">
          {lesson.benefits.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ScriptureList({ lesson, verses }) {
  const theme = themeLines(lesson.anchor?.theme);
  return (
    <div className="le-scrips">
      {lesson.anchor?.ref && (
        <p className="le-scrips-anchor">
          Anchor: <strong>{lesson.anchor.ref}</strong>
        </p>
      )}
      {theme.length > 0 && (
        <ol className="le-anchor">
          {theme.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>
      )}
      {verses.length > 0 && (
        <ul className="le-verse-list">
          {verses.map((v, i) => (
            <li key={i} className="le-verse">
              {v}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// YouTube-style "up next" queue: every available lesson in the same course,
// as a thumbnail + title row, so the whole list of options is visible at a
// glance (Darrell, 2026-11-25: "the all listed should populate like
// YouTube... so all available can be seen in a list of options"). Tapping a
// row exits this overlay and opens that lesson the normal way.
export function MoreLessons({ items, onOpen }) {
  if (!items || !items.length) return null;
  return (
    <section className="le-more">
      <h2 className="le-more-h">More Lessons</h2>
      <div className="le-more-grid ts-grid-collapse">
        {items.map((r) => (
          <button key={r.lessonId} type="button" className={`le-more-card ${RING}`} onClick={() => onOpen && onOpen(r.courseKey, r.lessonId)}>
            <CoverImage image={r.image} alt={r.imageAlt} className="le-more-thumb" />
            <span className="le-more-title">{r.displayTitle}</span>
            <span className="le-more-meta">{r.courseTitle}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
