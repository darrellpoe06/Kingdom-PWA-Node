// The room drawn as it looks (DR-2614): small, to find a part or a person's own seats, and large, with every seat ready to tap.
import React from 'react';

const INK = '#1A1815';
const FILL = { screen: INK, floor: '#EFE7DA', thing: '#fff', door: '#fff', rail: 'currentColor', words: 'none' };
const line = (is) =>
  is === 'thing' || is === 'floor' || is === 'screen' ? { stroke: '#8A857C', strokeWidth: 0.12 } : is === 'door' ? { stroke: INK, strokeWidth: 0.16 } : {};

/** The platform, the screens, the doors and the booth. */
export function Around({ plan, words = true, size = 1.05 }) {
  return plan.around.map((o) => (
    <g key={`${o.is}${o.x}${o.y}`} data-around={o.words || o.is}>
      <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={o.is === 'thing' ? 0.3 : 0} fill={FILL[o.is]} {...line(o.is)} />
      {words && o.words && (
        <text
          x={o.x + o.w / 2}
          y={o.y + o.h / 2}
          dy="0.35em"
          textAnchor="middle"
          transform={o.turn ? `rotate(${o.turn} ${o.x + o.w / 2} ${o.y + o.h / 2})` : undefined}
          fontSize={o.small ? size * 0.78 : size}
          fontWeight="700"
          fill={o.is === 'screen' ? '#fff' : o.is === 'words' ? 'currentColor' : INK}
        >
          {o.words}
        </text>
      )}
    </g>
  ));
}

/** The whole room, small. The buttons under it say the same things, so a screen reader is given those. */
export default function RoomPicture({ plan, picked = [], at = null, onPart = null }) {
  return (
    <svg
      viewBox={`${plan.left} ${plan.top} ${plan.wide} ${plan.high}`}
      className="block w-full h-auto mb-2 text-[#1A1815]"
      aria-hidden="true"
      data-testid="room-picture"
    >
      <Around plan={plan} size={1.25} />
      {plan.parts.map((p) => (
        <g key={p.i} data-part={p.i} onClick={onPart ? () => onPart(p.i) : undefined} style={onPart ? { cursor: 'pointer' } : undefined}>
          <rect
            x={p.box.x - p.box.w / 2}
            y={p.box.y - p.box.h / 2}
            width={p.box.w}
            height={p.box.h}
            transform={`rotate(${p.turn} ${p.box.x} ${p.box.y})`}
            fill={at === p.i ? '#F3DDB0' : '#fff'}
            stroke={at === p.i ? INK : '#CFC9BD'}
            strokeWidth={at === p.i ? 0.3 : 0.12}
            rx="0.4"
          />
          {p.seats.map((s) => {
            const mine = picked.includes(s.id);
            return (
              <rect
                key={s.id}
                data-dot={s.id}
                x={s.x - (mine ? 0.6 : 0.38)}
                y={s.y - (mine ? 0.6 : 0.38)}
                width={mine ? 1.2 : 0.76}
                height={mine ? 1.2 : 0.76}
                rx="0.15"
                transform={`rotate(${s.turn} ${s.x} ${s.y})`}
                fill={mine ? INK : s.state === 'open' ? '#B8463C' : s.state === 'taken' ? '#CFC9BD' : 'none'}
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/** The whole room, large. `seat` draws the button of one seat, given its size and place. `u` is how many pixels one chair gets. */
export function RoomLarge({ plan, u, seat }) {
  const px = (x) => (x - plan.left) * u;
  const py = (y) => (y - plan.top) * u;
  const size = u - 2;
  return (
    <div className="relative mx-auto" style={{ width: plan.wide * u, height: plan.high * u }} data-testid="room-large">
      <svg viewBox={`${plan.left} ${plan.top} ${plan.wide} ${plan.high}`} className="absolute inset-0 w-full h-full text-[#1A1815]" aria-hidden="true">
        <Around plan={plan} size={Math.max(0.8, 15 / u)} />
      </svg>
      {plan.parts.map((p) => (
        <div key={p.i} role="group" aria-label={p.name}>
          {p.seats.map((s) => (
            <React.Fragment key={s.id}>
              {s.first && (
                <span
                  aria-hidden="true"
                  className="absolute text-xs font-bold text-[#1A1815]"
                  style={{
                    left: px(s.x - 1.05 * Math.cos((s.turn * Math.PI) / 180)),
                    top: py(s.y - 1.05 * Math.sin((s.turn * Math.PI) / 180)),
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  {s.letter}
                </span>
              )}
              {seat(p, s, {
                position: 'absolute',
                left: px(s.x) - size / 2,
                top: py(s.y) - size / 2,
                width: size,
                height: size,
                fontSize: Math.min(14, size / 2),
                transform: `rotate(${s.turn}deg)`,
              })}
            </React.Fragment>
          ))}
          <p
            className="absolute text-sm font-bold text-[#1A1815] whitespace-nowrap"
            style={{ left: px(p.says.x), top: py(p.says.y), transform: 'translate(-50%, -50%)' }}
          >
            {p.name} · {p.seats.filter((s) => s.state === 'open').length} open
          </p>
        </div>
      ))}
    </div>
  );
}
